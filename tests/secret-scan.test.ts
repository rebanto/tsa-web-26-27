import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { fingerprint, isAllowed, scanText, shannonEntropy } from "../scripts/lib/secrets";

// Fake credentials are assembled at run time so this file never holds a literal
// key (the history scan would rightly flag it, and so would GitHub push protection).
const rand = (n: number) => Array.from({ length: n }, (_, i) => "aZ3kQ9xT7mB2vL5nR8cW4yH6jD1fG0pS"[(i * 7 + 3) % 32]).join("") + "q8Zk";
const types = (text: string) => scanText(text).map((f) => f.type);

describe("scanText", () => {
  it("finds each provider's key shape", () => {
    expect(types(`OPENAI_API_KEY=${"sk-" + "proj-" + rand(48)}`)).toContain("OpenAI API key");
    expect(types(`key ${"sk-" + "ant-" + "api03-" + rand(40)}`)).toEqual(["Anthropic API key"]);
    expect(types(`k="${"AI" + "za" + rand(35).slice(0, 35)}"`)).toContain("Google API key");
    expect(types(`${"gh" + "p_" + rand(40)}`)).toContain("GitHub token");
    expect(types(`${"gh" + "o_" + rand(40)}`)).toContain("GitHub token");
    const installationToken = "gh" + "s_123_" + ["eyJ" + rand(28), "eyJ" + rand(180), rand(260)].join(".");
    expect(scanText(installationToken)).toEqual([{
      type: "GitHub App installation token", fingerprint: fingerprint(installationToken),
    }]);
    expect(types(`${"github" + "_pat_" + rand(60)}`)).toContain("GitHub fine-grained token");
    expect(types(`${"vc" + "p_" + rand(30)}`)).toContain("Vercel token");
    expect(types(`VERCEL_TOKEN=${rand(20).slice(0, 24)}`)).toContain("Vercel token");
    expect(types(`${"AK" + "IA" + "ABCDEFGHIJKLMNOP"}`)).toContain("AWS access key ID");
    expect(types(`${"sb_" + "secret_" + rand(30)}`)).toContain("Supabase secret key");
    expect(types(`${"-----BEGIN " + "RSA PRIVATE KEY-----"}`)).toContain("Private key block");
  });

  it("flags a Supabase service_role JWT but not the public anon one", () => {
    const jwt = (role: string) => {
      const part = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
      return `${part({ alg: "HS256", typ: "JWT" })}.${part({ iss: "supabase", role })}.${rand(30)}`;
    };
    expect(types(`const k = "${jwt("service_role")}"`)).toContain("Supabase service_role JWT");
    expect(types(`const k = "${jwt("anon")}"`)).toEqual([]);
    expect(types(`api_key=${jwt("anon")}`)).toEqual([]);
  });

  it("flags a high-entropy key assignment but not references, placeholders or plain words", () => {
    expect(types(`const config = { apiKey: "${rand(32)}" }`)).toContain("High-entropy key assignment");
    expect(types(`api_key = '${rand(32)}'`)).toContain("High-entropy key assignment");
    expect(types(`API_KEY=${rand(32)}`)).toContain("High-entropy key assignment");
    expect(types("apiKey: process.env.OPENAI_API_KEY")).toEqual([]);
    expect(types('OPENAI_API_KEY="sk-your-key-here"')).toEqual([]);
    expect(types('password: "correct-horse-battery-staple-words"')).toEqual([]);
    expect(types('apiKey: "your-api-key-goes-in-this-field-1234"')).toEqual([]);
    expect(types("PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_abc123")).toEqual([]);
  });

  it("ignores ordinary prose that merely contains key-like fragments", () => {
    expect(types("https://example.org/risk-assessments-in-criminal-sentencing")).toEqual([]);
    expect(types("ask-the-model about tokens, task-list and disk-usage")).toEqual([]);
    expect(types("Use sk-… or sk-ant-… in your own .env file")).toEqual([]);
  });

  it("never returns the matched text", () => {
    const secret = "gh" + "p_" + rand(40);
    const [finding] = scanText(`token ${secret}`);
    expect(JSON.stringify(finding)).not.toContain(secret);
    expect(finding?.fingerprint).toBe(fingerprint(secret));
  });
});

describe("allowlist", () => {
  const finding = { type: "Private key block", fingerprint: "0123456789ab" };
  const location = { file: "a.ts", commit: "abcd".repeat(10) };
  const entry = { ...finding, ...location, reason: "test" };

  it("matches only the exact fingerprint, path and full commit", () => {
    expect(isAllowed(finding, location, [entry])).toBe(true);
    expect(isAllowed({ ...finding, fingerprint: "ba9876543210" }, location, [entry])).toBe(false);
    expect(isAllowed(finding, { file: location.file }, [entry])).toBe(false);
    expect(isAllowed(finding, { ...location, file: "b.ts" }, [entry])).toBe(false);
    expect(isAllowed(finding, { ...location, commit: location.commit.slice(0, 10) }, [entry])).toBe(false);
  });
});

describe("shannonEntropy", () => {
  it("separates repeated text from random-looking text", () => {
    expect(shannonEntropy("aaaaaaaaaaaaaaaaaaaa")).toBe(0);
    expect(shannonEntropy(rand(32))).toBeGreaterThan(3.8);
  });
});

describe("check-secrets command", () => {
  const script = resolve("scripts/check-secrets.ts");
  const tsxCli = createRequire(import.meta.url).resolve("tsx/cli");
  const run = (cwd: string, ...args: string[]) =>
    spawnSync(process.execPath, [tsxCli, script, ...args], { cwd, encoding: "utf8" });
  const git = (cwd: string, ...args: string[]) =>
    spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", "-c", "commit.gpgsign=false", ...args], { cwd, encoding: "utf8" });

  it("finds a key that was committed and later deleted, and never prints it", () => {
    const dir = mkdtempSync(join(tmpdir(), "secret-scan-"));
    try {
      const secret = "gh" + "p_" + rand(40);
      git(dir, "init", "-q");
      writeFileSync(join(dir, "notes with spaces.txt"), `++ token = ${secret}\n`);
      git(dir, "add", ".");
      git(dir, "commit", "-q", "-m", "add");
      git(dir, "rm", "-q", "notes with spaces.txt");
      git(dir, "commit", "-q", "-m", "remove it again");
      const result = run(dir, "--history");
      expect(result.status).toBe(1);
      expect(result.stderr).toContain("GitHub token");
      expect(result.stderr).toContain("notes with spaces.txt");
      expect(result.stdout + result.stderr).not.toContain(secret);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("checks merge-only additions and complete commit messages, with redacted paths", () => {
    const dir = mkdtempSync(join(tmpdir(), "secret-scan-"));
    try {
      const fileKey = "gh" + "p_" + rand(36);
      const messageKey = "gh" + "o_" + rand(36);
      const mergeKey = "AK" + "IA" + "ABCDEFGHIJKLMNOP";
      expect(git(dir, "init", "-q", "-b", "main").status).toBe(0);
      expect(git(dir, "commit", "-q", "--allow-empty", "-m", "base").status).toBe(0);
      expect(git(dir, "switch", "-q", "-c", "side").status).toBe(0);
      expect(git(dir, "commit", "-q", "--allow-empty", "-m", "side").status).toBe(0);
      expect(git(dir, "switch", "-q", "main").status).toBe(0);
      expect(git(dir, "merge", "--no-ff", "--no-commit", "side").status).toBe(0);
      writeFileSync(join(dir, `${fileKey}.txt`), `key: ${mergeKey}\n`);
      expect(git(dir, "add", ".").status).toBe(0);
      expect(git(dir, "commit", "-q", "-m", "merge", "-m", `@@@end\n${messageKey}`).status).toBe(0);

      const result = run(dir, "--history");
      const output = result.stdout + result.stderr;
      expect(result.status).toBe(1);
      expect(output).toContain("[redacted path]");
      expect(output).toContain("(message)");
      for (const key of [fileKey, messageKey, mergeKey]) {
        expect(output).toContain(fingerprint(key));
        expect(output).not.toContain(key);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("finds a key in a built bundle and passes a clean one", () => {
    const dir = mkdtempSync(join(tmpdir(), "secret-scan-"));
    try {
      mkdirSync(join(dir, "dist"));
      writeFileSync(join(dir, "dist", "index.html"), "<p>nothing here</p>");
      expect(run(dir).status).toBe(0);
      const secret = "AK" + "IA" + "ABCDEFGHIJKLMNOP";
      writeFileSync(join(dir, "dist", `${secret}.js`), `var a="${secret}";`);
      const result = run(dir);
      expect(result.status).toBe(1);
      expect(result.stderr).toContain("AWS access key ID");
      expect(result.stderr).toContain("[redacted path]");
      expect(result.stdout + result.stderr).not.toContain(secret);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
