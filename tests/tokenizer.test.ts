import { describe, expect, it } from "vitest";
import { tokenizerEngine } from "../src/figures/tokenizer-engine";
import { hexBytes, limitTokenText, showTokenText, TOKEN_ENCODING, TOKEN_TEXT_LIMIT, TOKENIZER_VERSION } from "../src/figures/tokenizer-model";
import worked from "../src/fixtures/tokenizer-worked.json";
import packageJson from "../package.json";

const texts = [
  "", "hello world", " Hello\tworld\r\n", "café", "e\u0301", "हिन्दी", "한국어", "你好",
  "🙂", "👨‍👩‍👧‍👦", "\uFEFFkeep the leading character", "<|endoftext|>", "<|fim_prefix|>",
];

describe("real browser tokenizer", () => {
  it.each(texts)("preserves text and bytes: %j", (text) => {
    const result = tokenizerEngine.inspect(text);
    expect(result.decoded).toBe(text);
    expect(result.tiles.flatMap((tile) => tile.bytes)).toEqual(Array.from(new TextEncoder().encode(text)));
    expect(result.ids).toEqual(result.tiles.map((tile) => tile.id));
  });

  it("matches a known cl100k_base vector", () => {
    expect(tokenizerEngine.inspect("hello world").ids).toEqual([15339, 1917]);
  });

  it("labels a partial Unicode character as bytes rather than replacement text", () => {
    const result = tokenizerEngine.inspect("🙂");
    expect(result.tiles.some((tile) => tile.text === null)).toBe(true);
    expect(result.tiles.filter((tile) => tile.text !== null).every((tile) => !tile.text!.includes("�"))).toBe(true);
    expect(result.decoded).toBe("🙂");
  });

  it("treats special-token spellings as ordinary typed text", () => {
    const result = tokenizerEngine.inspect("<|endoftext|>");
    expect(result.ids).not.toContain(100257);
    expect(result.decoded).toBe("<|endoftext|>");
  });

  it("keeps generated worked state and the pinned package in sync", () => {
    expect(worked.encoding).toBe(TOKEN_ENCODING);
    expect(worked.packageVersion).toBe(TOKENIZER_VERSION);
    expect(packageJson.dependencies["gpt-tokenizer"]).toBe(TOKENIZER_VERSION);
    expect(worked.snapshot).toEqual(tokenizerEngine.inspect(worked.snapshot.text));
    expect(worked.trace).toEqual(tokenizerEngine.traceWord(worked.trace.word));
  });
});

describe("actual vocabulary merge trace", () => {
  it.each(["a", "tokenization", "unbelievable", "Hello", "HELLO", "aaaaaa", "antidisestablishment", "abcdefghijklmnopqrstuvwxyz"])("traces %s", (word) => {
    if (word.length > 24) word = word.slice(0, 24);
    const trace = tokenizerEngine.traceWord(word);
    expect(trace.ids).toEqual(tokenizerEngine.inspect(word).ids);
    expect(trace.steps[0]!.pieces).toEqual(word.split(""));
    for (let i = 1; i < trace.steps.length; i++) {
      expect(trace.steps[i]!.pieces.join("")).toBe(word);
      expect(trace.steps[i]!.pieces.length).toBe(trace.steps[i - 1]!.pieces.length - 1);
    }
  });

  it.each(["", "two words", "word!", "123", "हिन्दी", "a".repeat(25)])("rejects unsupported trace input: %j", (word) => {
    expect(() => tokenizerEngine.traceWord(word)).toThrow(/1 to 24 English letters/);
  });
});

describe("light display helpers", () => {
  it("limits input without splitting surrogate pairs", () => {
    const result = limitTokenText("🙂".repeat(TOKEN_TEXT_LIMIT + 1));
    expect(Array.from(result)).toHaveLength(TOKEN_TEXT_LIMIT);
    expect(result.endsWith("🙂")).toBe(true);
  });

  it("makes whitespace and byte fragments visible without losing the underlying data", () => {
    expect(showTokenText(" a\n\t")).toBe("␠a↵⇥");
    expect(showTokenText(null)).toBe("UTF-8 fragment");
    expect(hexBytes([0, 15, 255])).toBe("00 0f ff");
  });
});
