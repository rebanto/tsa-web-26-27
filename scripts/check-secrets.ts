/**
 * `npm run check:secrets`          scans the built site in dist/ (part of `npm run ci`).
 * `npm run check:secrets:history`  scans every added line and commit message on every ref
 *                                  (`git log -p --all`), so a key that was committed and later
 *                                  deleted is still found. Slower, so it is a separate command.
 *
 * History checks text patches (including merges against their first parent) and commit messages.
 * The scans cover the available refs and built files. Binary file contents are outside their scope.
 *
 * Output never contains a matched value: only the type, the file, the commit and a short
 * fingerprint. History exceptions require an exact path and full commit ID.
 *
 * If this reports a real secret, do not paste it anywhere. Rotate it at the provider first.
 * Removing it from the repo does not un-leak it.
 */
import { execFileSync, spawn } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { createInterface } from "node:readline";
import { DETECTORS, isAllowed, scanText, type AllowEntry, type Where } from "./lib/secrets";

const root = process.cwd();
const allowFile = join(dirname(fileURLToPath(import.meta.url)), "secrets-allowlist.json");
const commitHash = /^[0-9a-f]{40}$/;

function readAllowlist(): AllowEntry[] {
  const entries = JSON.parse(readFileSync(allowFile, "utf8")) as AllowEntry[];
  if (!Array.isArray(entries) || entries.some((entry) =>
    !entry || !DETECTORS.some(({ type }) => type === entry.type) ||
    typeof entry.fingerprint !== "string" || !/^[0-9a-f]{12}$/.test(entry.fingerprint) ||
    typeof entry.file !== "string" || !entry.file.trim() ||
    typeof entry.commit !== "string" || !commitHash.test(entry.commit) ||
    typeof entry.reason !== "string" || !entry.reason.trim()
  )) {
    throw new Error("Invalid allowlist");
  }
  return entries;
}

let allow: AllowEntry[];
try {
  allow = readAllowlist();
} catch {
  console.error("scripts/secrets-allowlist.json needs a type, fingerprint, exact file, full commit hash and reason for each entry.");
  process.exit(2);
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
    "\nFor a verified history false positive: add its type, fingerprint, exact file, full commit hash and a reason to scripts/secrets-allowlist.json.",
  );
  process.exit(1);
}

const BINARY = /\.(?:woff2?|ttf|otf|png|jpe?g|gif|webp|avif|ico|mp3|mp4|webm|wasm|pdf|zip|gz|br)$/i;

function safePath(file: string): string {
  return scanText(file).length ? "[redacted path]" : JSON.stringify(file);
}

function* walk(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (entry.isFile()) yield path;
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
    const name = relative(root, path).replaceAll("\\", "/");
    const place = safePath(name);
    check(name, place, { file: name });
    if (BINARY.test(path)) continue;
    const text = readFileSync(path, "utf8");
    files += 1;
    bytes += Buffer.byteLength(text);
    check(text, place, { file: name });
  }
  report("dist/", `Secret scan of the built site: ${files} text files, ${(bytes / 1024 / 1024).toFixed(1)} MB, ${DETECTORS.length} detectors.`);
}

async function scanHistory(): Promise<void> {
  if (execFileSync("git", ["rev-parse", "--is-shallow-repository"], {
    cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"],
  }).trim() === "true") {
    console.error("Secret history scan requires a full checkout.");
    process.exit(2);
  }
  const git = spawn(
    "git",
    ["-c", "core.quotepath=false", "log", "-p", "--all", "--no-color", "--no-ext-diff", "--no-renames", "-U0",
      "--diff-merges=first-parent", "--no-textconv", "--src-prefix=a/", "--dst-prefix=b/", "--format=%x00%H%n%B%n%x00"],
    { cwd: root, stdio: ["ignore", "pipe", "ignore"] },
  );
  const exited = new Promise<number>((resolve) => {
    git.on("error", () => resolve(1));
    git.on("close", (code) => resolve(code ?? 1));
  });
  let commit = "";
  let file = "";
  let place = "";
  let inMessage = false;
  let inHunk = false;
  let commits = 0;
  let addedLines = 0;
  for await (const line of createInterface({ input: git.stdout, crlfDelay: Infinity })) {
    if (line.startsWith("\0") && commitHash.test(line.slice(1))) {
      commit = line.slice(1);
      commits += 1;
      file = "";
      inMessage = true;
      continue;
    }
    if (line === "\0") {
      inMessage = false;
      continue;
    }
    if (inMessage) {
      check(line, `commit ${commit} (message)`, { commit });
      continue;
    }
    if (line.startsWith("diff --git ")) {
      file = "";
      place = "";
      inHunk = false;
      check(line, `[redacted path] in commit ${commit}`, { commit });
      continue;
    }
    if (!inHunk && line.startsWith("+++ ")) {
      // Git may quote control characters or append a tab to delimit paths with spaces.
      file = line.slice(4).replace(/\t$/, "").replace(/^"(.*)"$/, "$1").replace(/^b\//, "");
      place = safePath(file);
      continue;
    }
    if (line.startsWith("@@ ")) inHunk = true;
    if (inHunk && line.startsWith("+")) {
      addedLines += 1;
      check(line.slice(1), `${place || "[unknown path]"} in commit ${commit}`, { file, commit });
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

try {
  if (process.argv.includes("--history")) await scanHistory();
  else scanDist();
} catch {
  // Filesystem and Git errors can contain unsanitized paths or input.
  console.error("Secret scan failed while reading its input.");
  process.exit(2);
}
