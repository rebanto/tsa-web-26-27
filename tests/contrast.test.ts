/** WCAG AA contrast for every text/background pair the tokens allow (WP1.4). */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8");
const [light, dark] = css.split("@media (prefers-color-scheme: dark)");
const colorsFrom = (source: string) => Object.fromEntries(
  [...source.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\s*;/gi)].map((m) => [m[1], m[2]]),
);
const lightTokens = colorsFrom(light!);
const themes = { light: lightTokens, dark: { ...lightTokens, ...colorsFrom(dark!) } };

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

const backgrounds = ["paper", "paper-raised", "paper-sunk"];
const textColors = ["ink", "ink-muted", "accent", "ok", "bad", "unsure"];

describe.each(Object.entries(themes))("%s token contrast", (_, tokens) => {
  const color = (name: string) => {
    const value = tokens[name];
    if (!value) throw new Error(`Token --${name} not found`);
    return value;
  };

  for (const bg of backgrounds) {
    for (const fg of textColors) {
      it(`--${fg} on --${bg} is at least 4.5:1`, () => {
        expect(contrast(color(fg), color(bg))).toBeGreaterThanOrEqual(4.5);
      });
    }
    it(`--control on --${bg} is at least 3:1 (non-text)`, () => {
      expect(contrast(color("control"), color(bg))).toBeGreaterThanOrEqual(3);
    });
  }

  for (const s of ["ok", "bad", "unsure"]) {
    it(`--${s} on --${s}-wash is at least 4.5:1`, () => {
      expect(contrast(color(s), color(`${s}-wash`))).toBeGreaterThanOrEqual(4.5);
    });
  }

  it("--accent-ink on --accent is at least 4.5:1", () => {
    expect(contrast(color("accent-ink"), color("accent"))).toBeGreaterThanOrEqual(4.5);
  });

  for (const fg of ["ink", "ink-muted", "accent"]) {
    it(`--${fg} on --accent-wash is at least 4.5:1`, () => {
      expect(contrast(color(fg), color("accent-wash"))).toBeGreaterThanOrEqual(4.5);
    });
  }
});
