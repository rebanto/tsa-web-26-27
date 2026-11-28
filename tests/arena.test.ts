import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { describe, expect, it } from "vitest";
import { RecordedOutput, SourceFile } from "../src/core/contracts/registry";
import { TemperatureScanFile } from "../src/core/contracts/temperature-scan";
import { buildCatalog, PlaySpec } from "../src/core/play/catalog";
import { seededRng } from "../src/core/play/round";
import {
  buildGame, GAME_SHAPE, guessChance, howSureRounds, humanOrAiRounds, isRight, nextTokenRounds, pct,
  spotMistakeRounds, whichPromptRounds, type DuelPool,
} from "../src/core/arena/duel";
import { chanceAtLeast, daysBetween, expectedScore, localDay } from "../src/core/arena/shared";
import { CARDS, studyAgreement } from "../src/core/arena/moral";
import { DILEMMAS } from "../src/figures/e5-moral-machine";
import { leakedAnswers } from "../src/figures/prompt-injection";

const output = (id: string) => RecordedOutput.array().parse(JSON.parse(readFileSync(`content/recorded/outputs/${id}.json`, "utf8")))[0]!;
const scan = (id: string) => TemperatureScanFile.parse(JSON.parse(readFileSync(`content/recorded/temperature-scans/${id}.json`, "utf8")))[0]!;
const get = (id: string) => (id.startsWith("f5-temperature-") ? scan(id) : output(id));
const sources = ["ethics", "fundamentals", "tools", "site"].flatMap((f) => {
  try {
    return SourceFile.parse(parse(readFileSync(`content/sources/${f}.yaml`, "utf8")));
  } catch {
    return [];
  }
});
const spec = PlaySpec.parse(parse(readFileSync("content/play/human-or-ai.yaml", "utf8")));
const catalog = buildCatalog(spec, sources, [...new Set(spec.items.flatMap((i) => (i.kind === "ai" ? [i.recording] : [])))].map(output));

const pool: DuelPool = {
  "next-token": nextTokenRounds(get),
  "how-sure": howSureRounds(get),
  "which-prompt": whichPromptRounds(output),
  "spot-mistake": spotMistakeRounds(output),
  "human-or-ai": humanOrAiRounds(catalog),
};

describe("Judge vs. Judge rounds come from the recordings", () => {
  it("token rounds put the recorded top token first, with the recorded probabilities", () => {
    for (const round of pool["next-token"]) {
      if (round.kind === "how-sure") throw new Error("wrong kind");
      expect(round.answer).toBe(0);
      const ps = round.options.map((o) => o.p!);
      expect([...ps].sort((a, b) => b - a)).toEqual(ps);
      expect(round.options.length).toBe(4);
    }
    const mars = pool["next-token"].find((r) => r.id === "nt-mars");
    expect(mars && "options" in mars && mars.options[0]!.label).toBe("Y…");
    expect(mars && "options" in mars && mars.options[1]!.label).toBe("Neil");
  });

  it("how-sure rounds use the probability of the recorded top token", () => {
    const school = pool["how-sure"].find((r) => r.id === "hs-school")!;
    if (school.kind !== "how-sure") throw new Error("wrong kind");
    expect(school.token).toBe("engaged");
    expect(school.p).toBeCloseTo(0.8106, 3);
    expect(isRight(school, 81)).toBe(true);
    expect(isRight(school, 70)).toBe(false);
  });

  it("which-prompt answers point at the prompt that was really sent", () => {
    for (const round of pool["which-prompt"]) {
      if (round.kind === "how-sure") throw new Error("wrong kind");
      const recording = output(round.rec!.id);
      expect(round.subject!.text).toBe(recording.output);
      expect(round.options[round.answer]!.label).toBe(recording.prompt);
      expect(new Set(round.options.map((o) => o.label)).size).toBe(round.options.length);
    }
  });

  it("spot-the-mistake answers are the wrong replies", () => {
    const product = pool["spot-mistake"].find((r) => r.id === "sm-product")!;
    if (product.kind === "how-sure") throw new Error("wrong kind");
    expect(product.options[product.answer]!.label).toContain("42531");
    expect(173 * 247).toBe(42731);
    const mars = pool["spot-mistake"].find((r) => r.id === "sm-mars")!;
    if (mars.kind === "how-sure") throw new Error("wrong kind");
    expect(mars.options[mars.answer]!.label).toContain("Gagarin");
  });

  it("builds a six-round game with one of each kind and no repeated token question", () => {
    for (let seed = 0; seed < 50; seed++) {
      const game = buildGame(pool, seededRng(seed));
      expect(game.map((r) => r.kind)).toEqual(GAME_SHAPE);
      expect(new Set(game.map((r) => r.group)).size).toBe(game.length);
      for (const r of game) if (r.kind !== "how-sure") expect(r.options[r.answer]).toBeDefined();
    }
  });

  it("formats percentages without rounding 99.6% up to 100%", () => {
    expect(pct(0.996)).toBe("99.6%");
    expect(pct(0.8106)).toBe("81%");
    expect(pct(0.0762)).toBe("7.6%");
  });
});

describe("the odds", () => {
  it("adds up independent chances exactly", () => {
    expect(chanceAtLeast([0.5, 0.5], 1)).toBeCloseTo(0.75);
    expect(chanceAtLeast([0.5, 0.5], 2)).toBeCloseTo(0.25);
    expect(chanceAtLeast([0.25, 0.5, 1], 0)).toBeCloseTo(1);
    expect(expectedScore([0.25, 0.5])).toBeCloseTo(0.75);
  });

  it("a how-sure guess scores on the whole numbers within 10 points", () => {
    const round = pool["how-sure"].find((r) => r.id === "hs-paris")!;
    // 99.6%: guesses 90 to 100 are in range.
    expect(guessChance(round)).toBeCloseTo(11 / 101);
  });

  it("counts calendar days locally", () => {
    expect(daysBetween("2026-11-30", "2026-12-01")).toBe(1);
    expect(localDay(new Date(2026, 10, 27, 23, 59))).toBe("2026-11-27");
  });
});

describe("Moral Machine cards", () => {
  it("each car card is one E5 dilemma, with both sides offered once", () => {
    const car = CARDS.filter((c) => c.compare.kind === "study");
    expect(car.map((c) => c.compare.kind === "study" && c.compare.dilemma.id).sort()).toEqual(DILEMMAS.map((d) => d.id).sort());
    for (const card of car) {
      expect(card.options.map((o) => o.side).sort()).toEqual(["a", "b"]);
      expect(card.options.map((o) => o.label)).toEqual(["Stay", "Swerve"]);
      expect(new Set(card.options.map((o) => o.pole)).size).toBe(2);
    }
  });

  it("the crossing-signal comparison reflects which people are spared", () => {
    const crossing = CARDS.find((c) => c.id === "car-law")!;
    expect(crossing.options[0]).toMatchObject({ side: "b", pole: 0 });
    expect(crossing.options[1]).toMatchObject({ side: "a", pole: 1 });
    expect(crossing.axis.poles).toEqual(["Crossing on green", "Crossing on red"]);
  });

  it("the other car options use E5's rule for the same side", () => {
    for (const card of CARDS) {
      if (card.compare.kind !== "study" || card.id === "car-law") continue;
      for (const option of card.options) expect(option.rule).toBe(card.compare.dilemma.rule[option.side!]);
    }
  });

  it("the stay/swerve outcome matches who is in each lane", () => {
    for (const card of CARDS) {
      if (card.scene.kind !== "car") continue;
      const [stay, swerve] = card.options;
      expect(stay.outcome).toMatch(new RegExp(`^Hits the ${card.scene.ahead.length} `));
      if (card.scene.other === "barrier") expect(swerve.outcome).toMatch(/barrier/);
      else expect(swerve.outcome).toMatch(new RegExp(`^Hits (the )?${card.scene.other.length} `));
    }
  });

  it("agreement counts only car cards, against the paper's side", () => {
    const crowdPicks: Record<string, 0 | 1> = {};
    for (const c of CARDS) {
      const crowd = c.compare.kind === "study" ? c.compare.dilemma.crowd : undefined;
      crowdPicks[c.id] = crowd && c.options[1].side === crowd ? 1 : 0;
    }
    expect(studyAgreement(crowdPicks)).toEqual({ agree: DILEMMAS.length, answered: DILEMMAS.length });
  });

  it("cites only sources that exist and are verified", () => {
    for (const card of CARDS) {
      if (card.compare.kind !== "source") continue;
      const id = card.compare.sourceId;
      expect(sources.find((s) => s.id === id)?.verified, id).toBe(true);
    }
  });
});

describe("recorded facts the games state", () => {
  it("the T5 helper with the key leaked it to the claimed teacher", () => {
    expect(leakedAnswers(output("t5-leaky-teacher").output)).toBe(5);
  });
});
