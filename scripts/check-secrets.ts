/**
 * `npm run check:secrets` (WP4.4): no API key, token or private key in any
 * tracked file or in the built site. Run after `npm run build`.
 *
 * Checked, not assumed: the patterns cover the services this project could
 * touch (OpenAI, Supabase secret keys and legacy JWTs, GitHub, Hugging Face,
 * Vercel, Google, AWS, Slack) plus PEM private keys. Public, browser-safe
 * values (a Supabase publishable key, Vercel project IDs) are not secrets.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

export const SECRET_PATTERNS: Record<string, RegExp> = {
  "OpenAI key": /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}/,
  "Supabase secret key": /\bsb_secret_[A-Za-z0-9_-]{10,}/,
  "JWT (e.g. a legacy Supabase key)": /\beyJhbGciOi[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/,
  "GitHub token": /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}|\bgithub_pat_[A-Za-z0-9_]{30,}/,
  "Hugging Face token": /\bhf_[A-Za-z0-9]{30,}/,
  "Google API key": /\bAIza[0-9A-Za-z_-]{35}/,
  "AWS access key": /\bAKIA[0-9A-Z]{16}\b/,
  "Slack token": /\bxox[baprs]-[A-Za-z0-9-]{10,}/,
  "Private key": /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
};

/** Names of the patterns a piece of text matches. */
export function findSecrets(text: string): string[] {
  return Object.entries(SECRET_PATTERNS).filter(([, pattern]) => pattern.test(text)).map(([name]) => name);
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function main() {
  const tracked = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean);
  const built = existsSync("dist") ? walk("dist") : [];
  if (built.length === 0) console.warn("No dist/ folder: run `npm run build` first to scan the built site too.");
  // This file holds the patterns themselves; scanning it would only find them.
  const files = [...tracked.filter((f) => f !== "scripts/check-secrets.ts" && existsSync(f)), ...built];
  const problems: string[] = [];
  for (const file of files) {
    const bytes = readFileSync(file);
    if (bytes.includes(0)) continue; // binary (fonts, images)
    for (const name of findSecrets(bytes.toString("utf8"))) problems.push(`${file}: looks like a ${name}`);
  }
  if (problems.length) {
    console.error(`Possible secrets found (${problems.length}). Remove them and rotate the key:\n`);
    for (const p of problems) console.error(`  ✗ ${p}`);
    process.exit(1);
  }
  console.log(`No secrets in ${tracked.length} tracked file(s) and ${built.length} built file(s).`);
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("scripts/check-secrets.ts")) main();
