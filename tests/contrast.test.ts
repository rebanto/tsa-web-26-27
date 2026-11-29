/** WCAG AA contrast for every text/background pair the tokens allow (WP1.4; design-system.md). */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8");
// The site is dark only: the dark block overrides the base values.
const [base, dark] = css.split("/* Dark theme: the only theme the site shows.");
const colorsFrom = (source: string) => Object.fromEntries(
  [...source.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\s*;/gi)].map((m) => [m[1], m[2]]),
);
const themes = { dark: { ...colorsFrom(base!), ...colorsFrom(dark!) } };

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

const backgrounds = ["background", "card", "muted"];
const textColors = ["foreground", "muted-foreground", "primary", "ok", "bad", "unsure", "reward-ink"];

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
    for (const mark of ["input", "reward"]) {
      it(`--${mark} on --${bg} is at least 3:1 (non-text)`, () => {
        expect(contrast(color(mark), color(bg))).toBeGreaterThanOrEqual(3);
      });
    }
  }

  // Hover surfaces carry text too.
  for (const fg of ["foreground", "muted-foreground"]) {
    it(`--${fg} on --subtle is at least 4.5:1`, () => {
      expect(contrast(color(fg), color("subtle"))).toBeGreaterThanOrEqual(4.5);
    });
  }

  for (const s of ["ok", "bad", "unsure"]) {
    it(`--${s} on --${s}-wash is at least 4.5:1`, () => {
      expect(contrast(color(s), color(`${s}-wash`))).toBeGreaterThanOrEqual(4.5);
    });
  }

  it("--reward-ink on --reward-wash is at least 4.5:1", () => {
    expect(contrast(color("reward-ink"), color("reward-wash"))).toBeGreaterThanOrEqual(4.5);
  });

  it("--primary-foreground on --primary is at least 4.5:1", () => {
    expect(contrast(color("primary-foreground"), color("primary"))).toBeGreaterThanOrEqual(4.5);
  });

  it("--background on --foreground is at least 4.5:1 (tooltips, the active tab)", () => {
    expect(contrast(color("background"), color("foreground"))).toBeGreaterThanOrEqual(4.5);
  });

  // The three parts' colors (design-system.md, "Section colors").
  for (const part of ["fundamentals", "tools", "ethics"]) {
    for (const bg of [...backgrounds, `${part}-wash`]) {
      it(`--${part}-ink on --${bg} is at least 4.5:1`, () => {
        expect(contrast(color(`${part}-ink`), color(bg))).toBeGreaterThanOrEqual(4.5);
      });
    }
    for (const bg of ["background", "card"]) {
      it(`--${part} on --${bg} is at least 3:1 (dots, bars, rules)`, () => {
        expect(contrast(color(part), color(bg))).toBeGreaterThanOrEqual(3);
      });
    }
    for (const fg of ["foreground", "muted-foreground"]) {
      it(`--${fg} on --${part}-wash is at least 4.5:1`, () => {
        expect(contrast(color(fg), color(`${part}-wash`))).toBeGreaterThanOrEqual(4.5);
      });
    }
  }

  it("--board-foreground and --board-muted on --board are at least 4.5:1", () => {
    expect(contrast(color("board-foreground"), color("board"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color("board-muted"), color("board"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(color("board-primary"), color("board"))).toBeGreaterThanOrEqual(4.5);
  });

  for (const fg of ["foreground", "muted-foreground", "primary"]) {
    it(`--${fg} on --primary-wash is at least 4.5:1`, () => {
      expect(contrast(color(fg), color("primary-wash"))).toBeGreaterThanOrEqual(4.5);
    });
  }
});
