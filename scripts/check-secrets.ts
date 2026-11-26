/**
 * `npm run check:secrets`          scans the built site in dist/ (part of `npm run ci`).
 * `npm run check:secrets:history`  scans every added line and commit message on every ref
 *                                  (`git log -p --all`), so a key that was committed and later
 *                                  deleted is still found. Slower, so it is a separate command.
 *
 * Limits: `git log -p` shows no diff for merge commits, so text that exists only in a merge's conflict
 * resolution is not seen. Nothing can see a secret that was never committed or built.
 *
 * Output never contains a matched value: only the type, the file, the commit and a short
 * fingerprint. Put a verified false positive in scripts/secrets-allowlist.json by fingerprint.
 *
 * If this reports a real secret, do not paste it anywhere. Rotate it at the provider first.
 * Removing it from the repo does not un-leak it.
 */
import { spawn } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { createInterface } from "node:readline";
import { DETECTORS, isAllowed, scanText, type AllowEntry, type Where } from "./lib/secrets";

const root = process.cwd();
const allowFile = join(dirname(fileURLToPath(import.meta.url)), "secrets-allowlist.json");
const allow = JSON.parse(readFileSync(allowFile, "utf8")) as AllowEntry[];
for (const entry of allow) {
  if (!entry.type || !/^[0-9a-f]{12}$/.test(entry.fingerprint) || !entry.reason?.trim()) {
    console.error("scripts/secrets-allowlist.json: every entry needs type, a 12-character fingerprint and a reason.");
    process.exit(2);
  }
}

interface Hit { type: string; fingerprint: string; where: Set<string>; count: number }
const hits = new Map<string, Hit>();

function check(text: string, place: string, where: Where): void {
  for (const finding of scanText(text)) {
    if (!isAllowed(finding, where, allow)) record(finding.type, finding.fingerprint, place);
  }
}

function record(type: string, fingerprint: string, where: string): void {
  const key = `${type}:${fingerprint}`;
  const hit = hits.get(key) ?? { type, fingerprint, where: new Set<string>(), count: 0 };
  hit.count += 1;
  if (hit.where.size < 5) hit.where.add(where);
  hits.set(key, hit);
}

function report(scope: string, summary: string): never | void {
  console.log(summary);
  if (hits.size === 0) {
    console.log(`\n✓ No secrets found in ${scope}.`);
    return;
  }
  console.error(`\n✗ ${hits.size} possible secret(s) in ${scope}. Values are never printed.\n`);
  for (const hit of hits.values()) {
    console.error(`  ${hit.type}  fingerprint ${hit.fingerprint}  (${hit.count} match${hit.count === 1 ? "" : "es"})`);
    for (const where of hit.where) console.error(`    at ${where}`);
  }
  console.error(
    "\nIf one is real: rotate it at the provider now, then tell the team lead. Deleting it from the repo does not un-leak it." +
    "\nIf one is a verified false positive: add its type, fingerprint and a reason to scripts/secrets-allowlist.json.",
  );
  process.exit(1);
}

const BINARY = /\.(?:woff2?|ttf|otf|png|jpe?g|gif|webp|avif|ico|mp3|mp4|webm|wasm|pdf|zip|gz|br)$/i;

function* walk(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else yield path;
  }
}

function scanDist(): void {
  const dist = join(root, "dist");
  try {
    statSync(dist);
  } catch {
    console.error("dist/ not found. Run `npm run build` first.");
    process.exit(2);
  }
  let files = 0;
  let bytes = 0;
  for (const path of walk(dist)) {
    if (BINARY.test(path)) continue;
    const text = readFileSync(path, "utf8");
    files += 1;
    bytes += Buffer.byteLength(text);
    const name = relative(root, path).replaceAll("\\", "/");
    check(text, name, { file: name });
  }
  report("dist/", `Secret scan of the built site: ${files} text files, ${(bytes / 1024 / 1024).toFixed(1)} MB, ${DETECTORS.length} detectors.`);
}

async function scanHistory(): Promise<void> {
  const git = spawn(
    "git",
    ["-c", "core.quotepath=false", "log", "-p", "--all", "--no-color", "--no-ext-diff", "--no-renames", "-U0",
      "--format=@@@commit %H%n%B%n@@@end"],
    { cwd: root, stdio: ["ignore", "pipe", "inherit"] },
  );
  const exited = new Promise<number>((resolve) => git.on("close", (code) => resolve(code ?? 1)));
  let commit = "";
  let file = "";
  let inMessage = false;
  let commits = 0;
  let addedLines = 0;
  for await (const line of createInterface({ input: git.stdout, crlfDelay: Infinity })) {
    if (line.startsWith("@@@commit ")) {
      commit = line.slice(10, 20); // 10 hex characters: enough to find it, short enough to read
      commits += 1;
      file = "";
      inMessage = true;
      continue;
    }
    if (line === "@@@end") {
      inMessage = false;
      continue;
    }
    if (inMessage) {
      check(line, `commit ${commit} (message)`, { commit });
      continue;
    }
    if (line.startsWith("+++ ")) {
      file = line.startsWith("+++ b/") ? line.slice(6) : file;
      continue;
    }
    if (line.startsWith("--- ")) continue;
    if (line.startsWith("+")) {
      addedLines += 1;
      check(line.slice(1), `${file || "?"} in commit ${commit}`, { file, commit });
    }
  }
  const code = await exited;
  if (code !== 0) {
    console.error("git log failed; the history was not checked.");
    process.exit(2);
  }
  if (commits === 0) {
    console.error("git log returned no commits (a shallow or empty clone?). The history was not checked.");
    process.exit(2);
  }
  report(
    "git history",
    `Secret scan of git history (all refs): ${commits} commits, ${addedLines.toLocaleString("en-US")} added lines, ${DETECTORS.length} detectors.`,
  );
}

if (process.argv.includes("--history")) await scanHistory();
else scanDist();
