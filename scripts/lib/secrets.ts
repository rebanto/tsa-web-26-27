/**
 * Secret detection shared by `npm run check:secrets` (built bundle) and
 * `npm run check:secrets:history` (every commit on every ref).
 *
 * Findings never carry the matched text. They carry a type, a location and a
 * short SHA-256 fingerprint of the match, so a false positive can be allowed
 * by fingerprint without ever writing a candidate secret into a log or a file.
 */
import { createHash } from "node:crypto";

export interface SecretFinding {
  type: string;
  /** First 12 hex characters of SHA-256 over the matched text. */
  fingerprint: string;
}

interface Detector {
  type: string;
  pattern: RegExp;
  /** Return false to drop a match (for example a decoded JWT that is not a service key). */
  accept?: (match: RegExpMatchArray) => boolean;
}

/** Cheap pre-check so a plain line of prose does not run every regex. */
const HINTS = /sk-|AIza|gh[pousr]_|github_pat_|AKIA|ASIA|vc[a-z]_|vercel|eyJ|sb_secret_|PRIVATE KEY|key|secret|token|passw|credential|auth/i;

const B64URL = "[A-Za-z0-9_-]";

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const part = token.split(".")[1];
  if (!part) return null;
  try {
    const parsed: unknown = JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Bits per character. Real keys sit near 4+; words, paths and repeated text sit well below 3.5. */
export function shannonEntropy(text: string): number {
  const counts = new Map<string, number>();
  for (const char of text) counts.set(char, (counts.get(char) ?? 0) + 1);
  let bits = 0;
  for (const count of counts.values()) {
    const p = count / text.length;
    bits -= p * Math.log2(p);
  }
  return bits;
}

const PLACEHOLDER = /^(?:your[_-]|(?:example|placeholder|changeme|dummy|sample)(?:[_-]|$)|x+$)/i;

/** True when a value is obviously documentation text rather than a credential. */
export function looksLikePlaceholder(value: string): boolean {
  return PLACEHOLDER.test(value) || /^(.)\1+$/.test(value);
}

export const DETECTORS: readonly Detector[] = [
  // Anthropic first: its sk-ant- prefix would also satisfy the OpenAI shape.
  { type: "Anthropic API key", pattern: new RegExp(`(?<![A-Za-z0-9_-])sk-ant-${B64URL}{20,}`, "g") },
  {
    type: "OpenAI API key",
    pattern: new RegExp(`(?<![A-Za-z0-9_-])sk-(?!ant-)(?:(?:proj|svcacct|admin)-)?${B64URL}{32,}`, "g"),
  },
  { type: "Google API key", pattern: /(?<![A-Za-z0-9_-])AIza[0-9A-Za-z_-]{35}(?![0-9A-Za-z_-])/g },
  {
    type: "GitHub App installation token",
    pattern: new RegExp(`(?<![A-Za-z0-9_])ghs_[A-Za-z0-9]{1,32}_eyJ${B64URL}{8,}\\.eyJ${B64URL}{8,}\\.${B64URL}{8,}`, "g"),
  },
  { type: "GitHub token", pattern: /(?<![A-Za-z0-9_])gh[pousr]_[A-Za-z0-9]{36,255}/g },
  { type: "GitHub fine-grained token", pattern: /(?<![A-Za-z0-9_])github_pat_[A-Za-z0-9_]{22,255}/g },
  // Vercel prefixes: vcp_ personal, vci_ integration, vca_ access, vcr_ refresh, vck_ AI Gateway; blob read/write.
  { type: "Vercel token", pattern: /(?<![A-Za-z0-9_])vc[piark]_[A-Za-z0-9]{24,}/g },
  { type: "Vercel Blob token", pattern: /(?<![A-Za-z0-9_])vercel_blob_rw_[A-Za-z0-9]+_[A-Za-z0-9]+/g },
  {
    type: "Vercel token",
    // Older Vercel tokens are 24 bare alphanumerics, so require the variable name beside them.
    pattern: /VERCEL_(?:API_)?TOKEN["']?\s*[:=]\s*["']?([A-Za-z0-9]{24})(?![A-Za-z0-9])/g,
    accept: ([, value]) => !!value && !looksLikePlaceholder(value),
  },
  { type: "AWS access key ID", pattern: /(?<![A-Z0-9])(?:AKIA|ASIA)[0-9A-Z]{16}(?![A-Z0-9])/g },
  {
    type: "AWS secret access key",
    pattern: /aws_?secret_?access_?key["']?\s*[:=]\s*["']?([A-Za-z0-9/+=]{40})(?![A-Za-z0-9/+=])/gi,
    accept: ([, value]) => !!value && !looksLikePlaceholder(value),
  },
  { type: "Supabase secret key", pattern: /(?<![A-Za-z0-9_])sb_secret_[A-Za-z0-9_-]{20,}/g },
  {
    type: "Supabase service_role JWT",
    pattern: new RegExp(`(?<![A-Za-z0-9_-])eyJ${B64URL}{8,}\\.eyJ${B64URL}{8,}\\.${B64URL}{8,}`, "g"),
    // A public anon JWT is meant to ship. Only the service role bypasses row-level security.
    accept: ([match]) => decodeJwtPayload(match)?.role === "service_role",
  },
  { type: "Private key block", pattern: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP |ENCRYPTED )?PRIVATE KEY(?: BLOCK)?-----/g },
  {
    type: "High-entropy key assignment",
    // name = "value": the value must be long, mixed letters and digits, and not a reference or placeholder.
    pattern: /(?:api[_-]?key|secret(?:[_-]?key)?|access[_-]?key|auth[_-]?token|access[_-]?token|private[_-]?key|client[_-]?secret|password|passwd)[A-Za-z0-9_]*["']?\s*[:=]\s*(["']?)([A-Za-z0-9_\-+/=.]{20,})\1(?![A-Za-z0-9_\-+/=.])/gi,
    accept: (match) => {
      const value = match[2] ?? "";
      return (
        /[A-Za-z]/.test(value) && /\d/.test(value) &&
        !looksLikePlaceholder(value) && !/^(?:https?:|\/|\.|process\.env|import\.meta)/.test(value) &&
        !value.startsWith("sb_publishable_") && decodeJwtPayload(value)?.role !== "anon" &&
        shannonEntropy(value) >= 3.8
      );
    },
  },
];

export interface AllowEntry {
  /** Finding type this entry covers. */
  type: string;
  /** SHA-256 fingerprint prefix reported for the finding. */
  fingerprint: string;
  /** Why this is not a secret. Required, so every exception is reviewable. */
  reason: string;
  /** Exact repository-relative path. */
  file: string;
  /** Full hash of the commit that produced the finding. */
  commit: string;
}

export interface Where {
  file?: string;
  commit?: string;
}

/** True when an allowlist entry covers this finding at this place. */
export function isAllowed(finding: SecretFinding, where: Where, allow: readonly AllowEntry[]): boolean {
  return allow.some((entry) =>
    entry.type === finding.type && entry.fingerprint === finding.fingerprint &&
    entry.file === where.file && entry.commit === where.commit);
}

export function fingerprint(text: string): string {
  return createHash("sha256").update(text).digest("hex").slice(0, 12);
}

/** Scan one string (a line, or a whole file) and return findings with no secret text in them. */
export function scanText(text: string): SecretFinding[] {
  if (!HINTS.test(text)) return [];
  const found = new Map<string, SecretFinding>();
  for (const detector of DETECTORS) {
    for (const match of text.matchAll(detector.pattern)) {
      if (detector.accept && !detector.accept(match)) continue;
      const finding = { type: detector.type, fingerprint: fingerprint(match[0]) };
      found.set(`${finding.type}:${finding.fingerprint}`, finding);
    }
  }
  return [...found.values()];
}
