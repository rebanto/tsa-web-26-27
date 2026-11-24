/** WP4.4 secret scan and WP6.4 mechanism audit. */
import { describe, expect, it } from "vitest";
import { findSecrets } from "../scripts/check-secrets";
import { auditMechanisms } from "../scripts/mechanism-map";
import type { LessonEntry } from "../src/core/validate";

describe("findSecrets", () => {
  it("flags real-looking keys", () => {
    expect(findSecrets(`OPENAI_API_KEY=sk-proj-${"a1B2".repeat(10)}`)).toContain("OpenAI key");
    expect(findSecrets(`key: sb_secret_${"x".repeat(20)}`)).toContain("Supabase secret key");
    expect(findSecrets(`ghp_${"A".repeat(36)}`)).toContain("GitHub token");
    expect(findSecrets("-----BEGIN RSA PRIVATE KEY-----")).toContain("Private key");
  });

  it("ignores ordinary words and browser-safe values", () => {
    expect(findSecrets("https://example.org/risk-assessments-in-criminal-sentencing")).toEqual([]);
    expect(findSecrets("PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_abc123")).toEqual([]);
    expect(findSecrets("ask-the-model about tokens")).toEqual([]);
  });
});

const lesson = (id: string, section: LessonEntry["data"]["section"], extra: object): LessonEntry =>
  ({ file: `content/lessons/${section}/${id}.md`, data: { id, section, status: "shipped", ...extra } }) as unknown as LessonEntry;

describe("auditMechanisms", () => {
  it("maps each mechanism to its teacher and the lessons that point back", () => {
    const audit = auditMechanisms([
      lesson("f1-rules", "fundamentals", { mechanisms: ["rules-vs-learned"] }),
      lesson("t1-tools", "tools", { because: ["rules-vs-learned"] }),
    ]);
    expect(audit.rows.find((r) => r.mechanism === "rules-vs-learned")).toMatchObject({ teacher: "F1", downstream: ["T1"] });
  });

  it("fails on an untaught mechanism or a Tools/Ethics lesson with no mechanism", () => {
    const audit = auditMechanisms([lesson("e9-case", "ethics", { because: [] })]);
    expect(audit.errors.join("\n")).toMatch(/isn't taught/);
    expect(audit.errors.join("\n")).toMatch(/traces back to no mechanism/);
  });

  it("warns, without failing, when a taught mechanism has no downstream lesson", () => {
    const audit = auditMechanisms([lesson("f3-tokens", "fundamentals", { mechanisms: ["tokens"] })]);
    expect(audit.warnings.join()).toMatch(/"tokens" \(F3\) has no downstream lesson/);
  });

  it("ignores drafts", () => {
    const draft = { ...lesson("f1-rules", "fundamentals", { mechanisms: ["rules-vs-learned"] }) };
    (draft.data as { status: string }).status = "draft";
    expect(auditMechanisms([draft]).errors.join()).toMatch(/"rules-vs-learned" isn't taught/);
  });
});
