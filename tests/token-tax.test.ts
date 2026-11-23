import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { parse as parseYaml } from "yaml";
import { F3TokenTax, tokenTaxSnapshots } from "../src/figures/F3TokenTax";
import { tokenizerEngine } from "../src/figures/tokenizer-engine";
import { TOKEN_ENCODING, TOKENIZER_VERSION } from "../src/figures/tokenizer-model";
import { TOKEN_TAX_PASSAGE, mostTokens, timesEnglish, tokenTaxRow, type TokenTaxRow } from "../src/figures/tokenizer-passage";
import tax from "../src/fixtures/token-tax.json";

const sources = parseYaml(readFileSync("content/sources/fundamentals.yaml", "utf8")) as Array<Record<string, unknown>>;
const registry = sources.find((source) => source.id === TOKEN_TAX_PASSAGE.sourceId)!;

/** SHA-256 of each line as extracted from the FLORES-200 archive on 2026-11-22. */
const ROW_SHA256: Record<string, string> = {
  eng_Latn: "e3bcc25e974f1bf64ea9d21b268e41860aa936d67a390f60474200cc0aae62c7",
  spa_Latn: "293f82aade5df43b800e4069bef4a49880a2f05996bbbb5c9ba9d4c5eed7444e",
  hin_Deva: "2e2caffb7040718c583e332f07bfdd02119ac67e25bf8b96923ebff237e6078c",
  kor_Hang: "7f2454e5f58913c696c9e5943ab86634e9ac542feefb8e142dca1e6cbe61ad35",
};

const liveRows = () => TOKEN_TAX_PASSAGE.versions.map((v) => tokenTaxRow(v, tokenizerEngine.inspect(v.text).ids));

describe("the Token Tax passage", () => {
  it("is the exact FLORES-200 text, never re-typed or normalized", () => {
    expect(TOKEN_TAX_PASSAGE.versions.map((v) => v.code)).toEqual(Object.keys(ROW_SHA256));
    for (const version of TOKEN_TAX_PASSAGE.versions) {
      expect(createHash("sha256").update(version.text, "utf8").digest("hex"), version.code).toBe(ROW_SHA256[version.code]);
    }
  });

  it("matches its source registry entry: revision, row, license and exact text", () => {
    expect(registry).toBeDefined();
    expect(registry.verified).toBe(false);
    expect(registry.license).toBe(TOKEN_TAX_PASSAGE.license);
    expect(registry.url).toBe(TOKEN_TAX_PASSAGE.archive);
    const note = String(registry.note);
    expect(note).toContain(TOKEN_TAX_PASSAGE.archiveSha256);
    expect(note).toContain(`line ${TOKEN_TAX_PASSAGE.row} (1-based)`);
    expect(note).toContain(TOKEN_TAX_PASSAGE.originUrl);
    for (const version of TOKEN_TAX_PASSAGE.versions) expect(note).toContain(`${version.code} «${version.text}»`);
  });
});

describe("Token Tax counts", () => {
  it("come from the pinned tokenizer: the fixture equals the live encoder", () => {
    expect(tax.encoding).toBe(TOKEN_ENCODING);
    expect(tax.packageVersion).toBe(TOKENIZER_VERSION);
    expect(tax.row).toBe(TOKEN_TAX_PASSAGE.row);
    for (const version of TOKEN_TAX_PASSAGE.versions) {
      expect((tax.snapshots as Record<string, unknown>)[version.code], version.code).toEqual(tokenizerEngine.inspect(version.text));
    }
    expect(tokenTaxSnapshots(null)).toEqual(tokenTaxSnapshots(tokenizerEngine));
  });

  it("support what the F3 check says: Hindi needs the most tokens but is not the longest text", () => {
    const rows = liveRows();
    expect(mostTokens(rows).map((row) => row.code)).toEqual(["hin_Deva"]);
    const hindi = rows.find((row) => row.code === "hin_Deva")!;
    expect(hindi.characters).toBeLessThan(Math.max(...rows.map((row) => row.characters)));
    expect(tokenizerEngine.inspect(TOKEN_TAX_PASSAGE.versions[2]!.text).tiles.some((tile) => tile.text === null)).toBe(true);
  });

  it("counts code points and UTF-8 bytes, and keeps ties", () => {
    const row = tokenTaxRow({ code: "x", lang: "x", name: "X", script: "X", text: "a🙂é" }, [1, 2, 3, 4]);
    expect(row).toMatchObject({ tokens: 4, characters: 3, bytes: 7 });
    const rows: TokenTaxRow[] = [
      { ...row, code: "a", tokens: 10 },
      { ...row, code: "b", tokens: 25 },
      { ...row, code: "c", tokens: 25 },
    ];
    expect(mostTokens(rows).map((r) => r.code)).toEqual(["b", "c"]);
    expect(timesEnglish(rows[1]!, rows[0]!)).toBe("2.5×");
  });
});

describe("Token Tax before the vocabulary loads", () => {
  const html = renderToStaticMarkup(createElement(F3TokenTax, { engine: null }));

  it("shows all four texts with their language tags and the attribution", () => {
    for (const version of TOKEN_TAX_PASSAGE.versions) {
      expect(html).toContain(`lang="${version.lang}"`);
      expect(html).toContain(version.text);
    }
    expect(html).toContain(`sentence ${TOKEN_TAX_PASSAGE.row}`);
    expect(html).toContain(TOKEN_TAX_PASSAGE.licenseUrl);
    expect(html).toContain("Wikijunior");
    expect(html).not.toContain("~ Sample");
  });

  it("asks for a prediction and a confidence before revealing any count", () => {
    expect(html).toContain("Which version will this tokenizer split into the most tokens?");
    expect(html).toContain("How sure are you?");
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Reveal the token counts/);
    expect(html).not.toContain("Tokens for this sentence");
    expect(html).not.toContain("tax__bar");
  });
});
