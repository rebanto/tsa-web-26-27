import { afterEach, beforeEach, expect, it } from "vitest";
import { mkdirSync, mkdtempSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { loadContent } from "../scripts/lib/load-content";

let root: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "tsa-content-"));
  mkdirSync(join(root, "content/sources"), { recursive: true });
  writeFileSync(join(root, "content/glossary.yaml"), "[]");
});
afterEach(() => {
  if (!resolve(root).startsWith(resolve(tmpdir()) + sep + "tsa-content-")) throw new Error("Unexpected test cleanup target.");
  rmSync(root, { recursive: true, force: true });
});

it("reports a broken source YAML file and keeps checking other files", () => {
  writeFileSync(join(root, "content/sources/broken.yaml"), "- id: [unfinished");
  writeFileSync(join(root, "content/sources/invalid.yaml"), "- id: invalid id\n  kind: book\n  title: Test\n  verified: false\n");
  const result = loadContent(root);
  expect(result.errors.join()).toMatch(/content\/sources\/broken.yaml.*invalid YAML/);
  expect(result.errors.join()).toContain("content/sources/invalid.yaml");
});

it("reports malformed glossary YAML without throwing a parser stack", () => {
  writeFileSync(join(root, "content/glossary.yaml"), "term: [unfinished");
  expect(loadContent(root).errors.join()).toMatch(/content\/glossary.yaml.*invalid YAML/);
});

it("reports a missing glossary file through normal validation", () => {
  unlinkSync(join(root, "content/glossary.yaml"));
  expect(loadContent(root).errors.join()).toMatch(/content\/glossary.yaml.*could not read/);
});
