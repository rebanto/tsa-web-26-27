import { readFileSync } from "node:fs";
import matter from "gray-matter";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BEATS, CHATBOT_REPLY, DECISION_SOURCE, DESIGNS, REAL_DESIGN, changedBeats } from "../src/figures/e3-replay";
import { LOCKER_BINS, LOCKER_CARDS, LOCKER_TWIST, TWISTED, movedCards } from "../src/figures/e1-locker";
import { E3Replay } from "../src/components/ethics/E3Replay";
import { E1Locker } from "../src/components/ethics/E1Locker";
import { loadContent } from "../scripts/lib/load-content";

const { bundle } = loadContent(process.cwd());
const source = (id: string) => bundle.sources.find((s) => s.id === id);

type Ruling = { id: string; payload: { options: string[]; newEvidence?: string } };
const rulings = (file: string) => matter(readFileSync(file, "utf8")).data.checks as Ruling[];

describe("E3 Replay the question", () => {
  const e3 = rulings("content/lessons/ethics/e3-air-canada.md");
  const disclosure = e3.find((c) => c.id === "e3-ruling-disclosure")!;
  const liability = e3.find((c) => c.id === "e3-ruling-liability")!;

  it("replays the real case and one design per safeguard in the ruling", () => {
    expect(REAL_DESIGN.id).toBe("link");
    expect(changedBeats(REAL_DESIGN)).toEqual([]);
    expect(DESIGNS.map((d) => d.id)).toEqual(["bot", "warning", "link", "staff"]);
    // The three safeguards the ruling offers: staff routing, a warning, a policy link.
    const [staff, warning, link] = disclosure.payload.options;
    expect(staff).toMatch(/staff/);
    expect(warning).toMatch(/warning/);
    expect(link).toMatch(/link/);
  });

  it("changes something in every imagined design and labels each beat's source", () => {
    for (const design of DESIGNS) {
      for (const beat of BEATS) {
        const { paras } = design.beats[beat.key];
        // Paragraphs 1-47 exist in the decision; an empty list means imagined.
        for (const p of paras) expect(p >= 1 && p <= 47, `${design.id} ${beat.key} para ${p}`).toBe(true);
      }
      if (!design.real) {
        expect(changedBeats(design).length, design.id).toBeGreaterThan(0);
        expect(BEATS.filter((b) => design.beats[b.key].paras.length > 0).map((b) => b.key), design.id).toEqual(["asks"]);
      }
    }
    // What happened is reported entirely from the decision.
    expect(BEATS.every((b) => REAL_DESIGN.beats[b.key].paras.length > 0)).toBe(true);
    expect(source(DECISION_SOURCE)?.verified).toBe(true);
  });

  it("keeps the 90-day instruction on screen unless the bot stops answering", () => {
    expect(DESIGNS.filter((d) => d.wrongInstructionShown).map((d) => d.id)).toEqual(["bot", "warning", "link"]);
    expect(CHATBOT_REPLY).toContain("within 90 days of the date your ticket was issued");
  });

  it("doesn't reveal the liability ruling's new evidence (the phone call)", () => {
    const all = DESIGNS.flatMap((d) => BEATS.map((b) => d.beats[b.key].text)).join(" ");
    expect(liability.payload.newEvidence).toMatch(/called/);
    expect(all).not.toMatch(/called|telephone|phone/i);
    expect(all).not.toMatch(/held Air Canada responsible|negligent misrepresentation/i);
    expect(all).not.toMatch(/\$|380/);
  });

  it("renders the real case first and holds the comparison until all four are replayed", () => {
    const html = renderToStaticMarkup(createElement(E3Replay, { sourceHref: "/references/#moffatt-v-air-canada-2024" }));
    expect(html).toContain("Replayed 1 of 4 designs");
    expect(html).not.toContain("<table");
    expect(html).toContain("From the decision");
  });
});

describe("E1 Evidence locker", () => {
  const e1 = rulings("content/lessons/ethics/e1-false-accusations.md");
  const review = e1.find((c) => c.id === "e1-ruling-review")!;

  it("sorts six cards into three bins with no right answer stored", () => {
    expect(LOCKER_CARDS).toHaveLength(6);
    expect(LOCKER_BINS).toHaveLength(3);
    for (const card of LOCKER_CARDS) expect(Object.keys(card)).not.toContain("bin");
  });

  it("cites the registry studies for every detector claim", () => {
    const detector = LOCKER_CARDS.find((c) => c.id === "detector")!;
    expect(detector.cantShow.sources).toEqual(["liang-2023", "al-ali-2026"]);
    for (const id of detector.cantShow.sources!) expect(source(id)?.verified).toBe(true);
    expect(detector.cantShow.text).toContain("18 of 91");
    expect(source("liang-2023")?.note).toMatch(/91 TOEFL/);
    expect(source("liang-2023")?.note).toMatch(/18 unanimous/);
    // No other card makes a detector claim.
    for (const card of LOCKER_CARDS.filter((c) => c.id !== "detector")) {
      expect(`${card.detail} ${card.canShow} ${card.cantShow.text}`).not.toMatch(/detector|study|percent|%/i);
    }
  });

  it("uses a different twist from the review ruling's new evidence", () => {
    expect(review.payload.newEvidence).toMatch(/by hand/);
    expect(LOCKER_TWIST).not.toMatch(/by hand|handwrit/i);
    expect(TWISTED).toEqual(["drafts", "history", "typing"]);
    expect(LOCKER_TWIST).toMatch(/Sam/);
  });

  it("counts only cards that moved between two sorts", () => {
    expect(movedCards({ drafts: "process", history: "process" }, { drafts: "process", history: "depends", typing: "nothing" })).toEqual(["history"]);
  });

  it("renders the cards unsorted, with no notes until a card is placed", () => {
    const html = renderToStaticMarkup(createElement(E1Locker, { cites: {} }));
    for (const card of LOCKER_CARDS) expect(html).toContain(card.title.replace("'", "&#x27;"));
    expect(html).toContain("0 of 6 sorted");
    expect(html).not.toContain("Can show");
  });
});
