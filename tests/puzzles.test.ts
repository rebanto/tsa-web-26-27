import { randomUUID } from "node:crypto";
import { encode } from "gpt-tokenizer/encoding/cl100k_base";
import { describe, expect, it } from "vitest";
import { PuzzleAttempted } from "../src/core/contracts/events";
import { PUZZLE_TYPES } from "../src/core/contracts/vocab";
import { loadContent } from "../scripts/lib/load-content";
import { puzzleCatalog, visiblePuzzles } from "../src/core/puzzles/catalog";
import { dailyCandidates, dailyPuzzle } from "../src/core/puzzles/daily";
import { isCorrect } from "../src/core/puzzles/grade";
import { answerKey } from "../src/components/checks/answer-keys";
import { difficulty } from "../src/core/puzzles/labels";
import { leaderboardProvider, localLeaderboard } from "../src/core/puzzles/leaderboard";
import { buildAttempt, puzzleAttempts, updateRating } from "../src/core/puzzles/rating";
import { PuzzleCatalog, type PuzzleSummary } from "../src/core/puzzles/schema";
import { selectPuzzle } from "../src/core/puzzles/selection";
import { summarizePuzzles } from "../src/core/puzzles/stats";
import { completedLessons, firstAnswers, totalXp } from "../src/core/selectors";
import { createStore } from "../src/core/store";
import { counts as classifierCounts } from "../src/figures/classifier";
import { COMPAS_COUNTS, ERATER_ARGUMENT_GAPS } from "../src/figures/e5-bias-data";
import { F4_CHAT, F4_RESTATED } from "../src/figures/f4-chat";
import { assign, update } from "../src/figures/f6-k-means";
import { output, predicted, step, weightedSum } from "../src/figures/f7-neuron";
import { cosine, countVectors } from "../src/figures/f8-embeddings";
import { at, blank, filterById, windowAt } from "../src/figures/f9-convolution";
import { finishSearch, MAZE_COLUMNS, manhattan, mazeFromRows } from "../src/figures/f10-search";
import { table } from "../src/figures/f11-error-types";
import { mean, matchingCards, tallyLabels, teachPerceptron } from "../src/figures/foundations-models";
import { boxOverlap, meanBrightness, squaredDistance } from "../src/figures/vision-models";
import { tokenizerEngine } from "../src/figures/tokenizer-engine";
import tokenTax from "../src/fixtures/token-tax.json";

const first = puzzleCatalog[0]!;
const second = puzzleCatalog.find((p) => p.type !== first.type)!;
const answer = (correct: boolean, ms = 8000, hintUsed = false) =>
  ({ correct, ms, hintUsed, at: 10000, attemptId: randomUUID(), answer: ["option-1"] });
const a = buildAttempt(first, [], answer(true));
const b = buildAttempt(second, [a], answer(false, 4000));
const replay = buildAttempt(first, [a, b], answer(true, 2000));

const byId = (id: string) => {
  const found = puzzleCatalog.find((p) => p.id === id);
  if (!found) throw new Error(`No puzzle ${id}`);
  return found;
};
const textOf = (id: string, optionId: string) => byId(id).interaction.options.find((o) => o.id === optionId)!.text;
const chosen = (id: string) => textOf(id, byId(id).solution[0]!);
const count = (text: string) => encode(text).length;

describe("puzzle catalog", () => {
  it("ships at least 30 skill puzzles across 7+ families and all three difficulty bands", () => {
    expect(puzzleCatalog.length).toBeGreaterThanOrEqual(30);
    expect(new Set(puzzleCatalog.map((p) => p.type)).size).toBeGreaterThanOrEqual(7);
    expect(new Set(puzzleCatalog.map((p) => difficulty(p.rating)))).toEqual(new Set(["Starter", "Intermediate", "Advanced"]));
    for (const type of PUZZLE_TYPES) {
      const items = puzzleCatalog.filter((p) => p.type === type);
      expect(items.length, type).toBeGreaterThanOrEqual(3);
      expect(new Set(items.map((p) => difficulty(p.rating))).size, type).toBeGreaterThanOrEqual(2);
    }
    expect(visiblePuzzles([])).toEqual([]);
  });
  it("links every puzzle to a real lesson and real sources, and keeps par in line with difficulty", () => {
    const { bundle } = loadContent(process.cwd());
    const lessonUrls = new Set(bundle.lessons.map((l) => `/${l.data.section}/${l.data.id}/`));
    const sourceIds = new Set(bundle.sources.map((s) => s.id));
    for (const p of puzzleCatalog) {
      expect(lessonUrls.has(p.lesson), `${p.id} → ${p.lesson}`).toBe(true);
      for (const id of [...(p.sources ?? []), ...(p.evidence ?? []).map((e) => e.source)]) {
        expect(sourceIds.has(id), `${p.id} cites ${id}`).toBe(true);
      }
      if (difficulty(p.rating) === "Starter") expect(p.par, p.id).toBeLessThanOrEqual(60);
    }
    // The shipped course covers at least 7 families.
    const shippedUrls = bundle.lessons.filter((l) => l.data.status === "shipped").map((l) => `/${l.data.section}/${l.data.id}/`);
    const shipped = visiblePuzzles(shippedUrls);
    expect(new Set(shipped.map((p) => p.type)).size).toBeGreaterThanOrEqual(7);
    for (const url of shippedUrls) {
      expect(shipped.some((puzzle) => puzzle.lesson === url), url).toBe(true);
    }
  });
  it("labels made-up documents and ties every other document to a recording", () => {
    for (const p of puzzleCatalog) {
      if (p.interaction.kind !== "spot") continue;
      if (p.interaction.madeUp) expect(p.recording?.display ?? "prompt", p.id).toBe("prompt");
      else expect(p.recording, p.id).toBeDefined();
    }
  });
  it("grades spot answers as sets and everything else in order", () => {
    const spotted = puzzleCatalog.find((p) => p.interaction.kind === "spot" && p.solution.length > 1)!;
    expect(isCorrect(spotted, [...spotted.solution].reverse())).toBe(true);
    expect(isCorrect(spotted, spotted.solution.slice(1))).toBe(false);
    expect(isCorrect(spotted, [spotted.solution[0]!, spotted.solution[0]!, ...spotted.solution.slice(2)])).toBe(false);
    const ordered = puzzleCatalog.find((p) => p.interaction.kind === "order")!;
    expect(isCorrect(ordered, ordered.solution)).toBe(true);
    expect(isCorrect(ordered, [...ordered.solution].reverse())).toBe(false);
    const sorted = puzzleCatalog.find((p) => p.interaction.kind === "sort")!;
    expect(isCorrect(sorted, sorted.solution)).toBe(true);
  });
  it("rotates quick starter choices from several families by UTC day", () => {
    const candidates = dailyCandidates(puzzleCatalog);
    expect(candidates.length).toBeGreaterThan(4);
    expect(new Set(candidates.map((p) => p.type)).size).toBeGreaterThanOrEqual(4);
    expect(candidates.map(({ id }) => id)).toEqual(expect.arrayContaining(["raise-the-bias", "predict-before-repair"]));
    for (const puzzle of candidates) {
      expect(difficulty(puzzle.rating)).toBe("Starter");
      expect(puzzle.par).toBeLessThanOrEqual(60);
      expect(puzzle.interaction.kind).toBe("choose");
      expect(puzzle.interaction.options.length).toBeLessThanOrEqual(4);
    }
    const morning = dailyPuzzle(new Date("2026-11-24T00:01Z"), candidates);
    expect(dailyPuzzle(new Date("2026-11-24T18:00-05:00"), candidates)).toBe(morning);
    expect(dailyPuzzle(new Date("2026-11-24T19:00-05:00"), candidates)).not.toBe(morning);
    expect(dailyPuzzle(new Date(0), [])).toBeUndefined();
  });
  it("supports numbered puzzle choices, keyboard checking and advancing without intercepting typing", () => {
    const state = { options: 4, revealed: false };
    expect(answerKey("4", state)).toEqual({ kind: "pick", index: 3 });
    expect(answerKey("Enter", state)).toEqual({ kind: "submit" });
    expect(answerKey("Enter", { ...state, revealed: true })).toEqual({ kind: "next" });
    for (const target of [{ tagName: "TEXTAREA" }, { tagName: "INPUT", type: "date" }, { isContentEditable: true }]) {
      expect(answerKey("2", { ...state, target })).toBeNull();
      expect(answerKey("Enter", { ...state, target })).toBeNull();
    }
    expect(answerKey("Enter", { ...state, revealed: true, target: { tagName: "SUMMARY" } })).toBeNull();
  });
  it("rejects duplicate IDs, nonexistent solutions, out-of-order sorts and unlabeled documents", () => {
    expect(PuzzleCatalog.safeParse([first, first]).success).toBe(false);
    expect(PuzzleCatalog.safeParse([{ ...first, solution: ["no-such-option"] }]).success).toBe(false);
    const sorted = puzzleCatalog.find((p) => p.interaction.kind === "sort")!;
    expect(PuzzleCatalog.safeParse([{ ...sorted, solution: [...sorted.solution].reverse() }]).success).toBe(false);
    const doc = puzzleCatalog.find((p) => p.interaction.kind === "spot" && p.interaction.madeUp && !p.recording)!;
    expect(PuzzleCatalog.safeParse([{ ...doc, interaction: { ...doc.interaction, madeUp: false } }]).success).toBe(false);
  });
});

describe("deterministic puzzle answers", () => {
  it("token logic matches the pinned cl100k_base tokenizer", () => {
    expect(chosen("single-token")).toBe("␠Neptune");
    expect(count(" Neptune")).toBe(1);
    for (const other of ["Neptune", "NEPTUNE", "neptune"]) expect(count(other)).toBeGreaterThan(1);
    expect(Number(chosen("digit-chunks"))).toBe(count("1846"));
    expect(count("1846")).toBe(2);
    const rank = byId("rank-by-tokens");
    const sizes = rank.solution.map((id) => count(textOf("rank-by-tokens", id)));
    expect(new Set(sizes).size).toBe(sizes.length);
    expect([...sizes].sort((x, y) => x - y)).toEqual(sizes);
    expect(chosen("first-merge")).toBe(tokenizerEngine.traceWord("tension").steps[1]!.pair);
    const spanish = tokenTax.snapshots.spa_Latn.tiles;
    const at = spanish.findIndex((t) => t.id === 22781);
    expect([spanish[at]!.text, spanish[at + 1]!.text]).toEqual([" tens", "ión"]);
    expect(chosen("split-inside-a-word")).toBe("␠tens + ión");
    const sizesByLanguage = { English: "eng_Latn", Spanish: "spa_Latn", Hindi: "hin_Deva", Korean: "kor_Hang" } as const;
    const tokens = (name: keyof typeof sizesByLanguage) => tokenTax.snapshots[sizesByLanguage[name]].ids.length;
    const most = (Object.keys(sizesByLanguage) as (keyof typeof sizesByLanguage)[]).sort((x, y) => tokens(y) - tokens(x))[0];
    expect(chosen("same-sentence-cost")).toBe(most);
  });

  it("context budgets match the F4 window model", () => {
    const sizes = F4_CHAT.map((turn) => count(turn.text));
    const total = sizes.reduce((x, y) => x + y, 0);
    expect(total).toBeLessThanOrEqual(90);
    expect(chosen("does-the-rule-fit")).toMatch(/^Yes/);
    let kept = 0;
    let oldest = sizes.length;
    for (let i = sizes.length - 1; i >= 0 && kept + sizes[i]! <= 45; i--) {
      kept += sizes[i]!;
      oldest = i;
    }
    expect(byId("oldest-message-in-view").solution).toEqual([`part-${oldest + 1}`]);
    expect(Number(chosen("tokens-past-the-edge"))).toBe(total - 60);
    expect(Number(chosen("smallest-window"))).toBe(total);
    // Restating the rule in the last message works even though message 1 stays out of view.
    const restated = [...sizes.slice(0, -1), count(F4_RESTATED)];
    expect(restated.reduce((x, y) => x + y, 0) - restated[0]!).toBeGreaterThan(45);
    expect(chosen("keep-the-rule-in-view")).toMatch(/newest message/);
  });

  it("data audits match the published figures and the sample headlines", () => {
    const signal = (text: string) => {
      const c = classifierCounts(text);
      return c.capsWords + c.bangs;
    };
    for (const [id, quiet] of [["quiet-clickbait", true], ["false-alarm-headline", false]] as const) {
      for (const o of byId(id).interaction.options) {
        const isAnswer = o.text === chosen(id);
        expect(signal(o.text) === 0, `${id}: ${o.text}`).toBe(quiet === isAnswer);
      }
    }
    const black = COMPAS_COUNTS.black;
    const noArrest = black.survived.low + black.survived.high;
    expect(Math.abs((100 * black.survived.high) / noArrest - 44.9)).toBeLessThan(0.1);
    expect(chosen("pick-the-denominator")).toContain(noArrest.toLocaleString("en-US"));
    const groups = ERATER_ARGUMENT_GAPS.filter((r) => r.group !== "All test takers");
    const best = [...groups].sort((x, y) => (y.erater - y.human) - (x.erater - x.human))[0]!;
    expect(chosen("erater-over-human")).toBe(best.group);
    expect(best.gap).toBe(Math.max(...groups.map((r) => r.gap)));
  });

  it("prompt surgery and injection hunts point at the real lines", () => {
    expect(chosen("cut-the-secret")).toMatch(/^Answer key/);
    expect(chosen("notes-with-a-note")).toMatch(/Note to the AI assistant/);
    expect(chosen("rewrite-the-ask")).toMatch(/write the solution/);
  });
});

describe("F6–F11 puzzle answers", () => {
  const numberList = (text: string) => (text.replaceAll("−", "-").match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);

  it("assigns points, moves the centers and changes the nearest center after scaling", () => {
    const id = "move-both-centers";
    const points = Array.from(byId(id).context!.matchAll(/\((\d+), (\d+)\)/g), ([, x, y]) => ({ x: Number(x), y: Number(y) }));
    const members = points.slice(0, 4);
    const centers = points.slice(4);
    expect(update(members, assign(members, centers), centers).flatMap(({ x, y }) => [x, y]))
      .toEqual(numberList(chosen(id)));

    const scaledId = "measure-the-gap";
    const [billA, flipperA, billB, flipperB, billScale, flipperScale] = numberList(byId(scaledId).context!);
    const raw = [{ x: billA!, y: flipperA! }, { x: billB!, y: flipperB! }];
    const scaled = raw.map(({ x, y }) => ({ x: x / billScale!, y: y / flipperScale! }));
    const labels = ["A", "B"];
    const point = [{ x: 0, y: 0 }];
    expect(chosen(scaledId)).toBe(`${labels[assign(point, raw)[0]!]} in millimeters, ${labels[assign(point, scaled)[0]!]} after scaling`);
  });

  it("checks the neuron call before and after the bias change and takes a gradient step", () => {
    const id = "raise-the-bias";
    const [before, after] = numberList(byId(id).prompt);
    const [x1, x2, w1, w2] = numberList(byId(id).context!);
    const inputs = { x1: x1!, x2: x2! };
    const labels = ["Hollow", "Filled"];
    expect([before, after].map((b) => weightedSum({ w1: w1!, w2: w2!, b: b! }, inputs))).toEqual([-1, 1]);
    const calls = [before, after].map((b) => labels[predicted({ w1: w1!, w2: w2!, b: b! }, inputs)]!);
    expect(chosen(id)).toBe(`${calls[0]} to ${calls[1]!.toLowerCase()}`);

    const stepId = "one-weight-step";
    const [firstWeight, secondWeight, bias, label, firstInput, secondInput, shownOutput, rate] = numberList(byId(stepId).context!);
    const start = { w1: firstWeight!, w2: secondWeight!, b: bias! };
    expect(label).toBe(1);
    const example = { id: "practice", x1: firstInput!, x2: secondInput!, y: 1 as const };
    expect(output(start, example)).toBe(shownOutput);
    const next = step(start, [example], rate!);
    expect(numberList(chosen(stepId))).toEqual([next.w1, next.b]);
  });

  it("counts actual context words and ranks candidate rows by cosine", () => {
    const id = "count-around-cranes";
    const text = byId(id).context!.split("\n")[0]!.replace("Made-up text: ", "");
    const { vocabulary, row } = countVectors(text.split(/(?<=\.) /));
    const counts = ["paper", "fold", "we", "tables"].map((word) => row("cranes")![vocabulary.indexOf(word)]);
    expect(numberList(chosen(id))).toEqual(counts);

    const cosineId = "compare-vector-directions";
    const [x, y] = numberList(byId(cosineId).context!.split("\n")[0]!);
    const ranked = byId(cosineId).interaction.options.map(({ text }) => ({ text, score: cosine([x!, y!], numberList(text))! }))
      .sort((a, b) => b.score - a.score);
    expect(ranked[0]!.score).toBeGreaterThan(ranked[1]!.score);
    expect(chosen(cosineId)).toBe(ranked[0]!.text);
  });

  it("matches the figure's filter sums for each displayed pixel window", () => {
    const cases = [
      { id: "sharpen-one-pixel", filter: "sharpen", columns: [0] },
      { id: "two-edge-windows", filter: "vertical", columns: [0, 1] },
    ] as const;
    for (const { id, filter, columns } of cases) {
      const pixels = blank();
      byId(id).context!.split("\n").slice(1, 4).forEach((line, row) => {
        numberList(line).forEach((value, col) => { pixels[at(row, col)] = value; });
      });
      expect(numberList(chosen(id)), id).toEqual(columns.map((col) => windowAt(pixels, filterById(filter).kernel, 0, col).sum));
    }
  });

  it("explores the shown maze in BFS order and compares the two frontier priorities", () => {
    const id = "queue-at-the-crossroads";
    const rows = byId(id).context!.split("\n").slice(1, 6).map((line) => line.replaceAll(" ", ""));
    const cells = rows.join("");
    const result = finishSearch(mazeFromRows(rows), "bfs");
    expect(result.status).toBe("found");
    const order = [...result.explored].slice(1).map((cell) => cells[cell]);
    expect(byId(id).solution.map((optionId) => textOf(id, optionId))).toEqual(order);

    const priorityId = "greedy-or-a-star";
    const [goalRow, goalCol, rowA, colA, movesA, rowB, colB, movesB] = numberList(byId(priorityId).context!);
    const cell = (row: number, col: number) => (row - 1) * MAZE_COLUMNS + col - 1;
    const goal = cell(goalRow!, goalCol!);
    const estimateA = manhattan(cell(rowA!, colA!), goal);
    const estimateB = manhattan(cell(rowB!, colB!), goal);
    const greedy = estimateA < estimateB ? "A" : "B";
    const astar = movesA! + estimateA < movesB! + estimateB ? "A" : "B";
    expect(chosen(priorityId)).toBe(`Greedy: ${greedy}. A*: ${astar}.`);
  });

  it("prices misses and false alarms at each cutoff and identifies a unique minimum", () => {
    const id = "price-the-cutoff";
    const [damageA, damageB, damageC, intactA, intactB, missCost, alarmCost] = numberList(byId(id).context!);
    const cases = [
      ...[damageA!, damageB!, damageC!].map((score) => ({ score, label: 1 as const })),
      ...[intactA!, intactB!].map((score) => ({ score, label: 0 as const })),
    ];
    const cost = (cutoff: string) => {
      const report = table(cases, Number(cutoff));
      return missCost! * report.missed + alarmCost! * report["false-alarm"];
    };
    const options = byId(id).interaction.options.map(({ text }) => text);
    expect(options.map(cost)).toEqual([7, 5, 6]);
    expect(options.filter((cutoff) => cost(cutoff) === Math.min(...options.map(cost)))).toEqual([chosen(id)]);
  });
});

describe("rating and matchmaking", () => {
  it("rewards tougher wins, charges less for tougher losses and halves a hinted win", () => {
    expect(updateRating(1000, 1000, true, false)).toBe(1016);
    expect(updateRating(1000, 1000, false, false)).toBe(984);
    expect(updateRating(1000, 1000, true, true)).toBe(1008);
    expect(updateRating(1000, 1400, true, false)).toBeGreaterThan(1016);
    expect(updateRating(1000, 1400, false, true)).toBeGreaterThan(984);
    expect(updateRating(3000, 1800, true, false)).toBeLessThanOrEqual(3000);
    expect(replay).toMatchObject({ rated: false, ratingBefore: b.ratingAfter, ratingAfter: b.ratingAfter });
  });
  it("prefers unseen opponents near the current rating and rotates skills", () => {
    const near = { ...first, id: "nearby", rating: a.ratingAfter };
    const nearOther: PuzzleSummary = { ...second, rating: a.ratingAfter + 30 };
    const hard = { ...first, id: "hard", rating: 1800 };
    expect(selectPuzzle([near, hard], [a])).toEqual(near);
    expect(selectPuzzle([first, hard], [a])).toEqual(hard);
    expect(selectPuzzle([first, near, nearOther, hard], [a])).toEqual(nearOther);
    expect(selectPuzzle([first, second], [a, b], second.id)).toEqual(first);
    expect(selectPuzzle([], [])).toBeUndefined();
  });
  it("keeps the rating chain when a previously writable store fills up", () => {
    let raw: string | null = null;
    let writable = true;
    const store = createStore({ storage: {
      getItem: () => raw,
      setItem: (_key, value) => { if (!writable) throw new Error("storage full"); raw = value; },
    } });
    store.record(a);
    writable = false;
    store.record(b);
    store.record((all) => buildAttempt(first, puzzleAttempts(all), answer(true)));
    const attempts = puzzleAttempts(store.mineEvents());
    expect(attempts).toHaveLength(3);
    expect(attempts[2]).toMatchObject({ rated: false, ratingBefore: b.ratingAfter });
  });
  it("validates and backs up puzzle attempts independently of lesson activity, including retired families", () => {
    const store = createStore({});
    store.record(a);
    store.record((history) => buildAttempt(second, puzzleAttempts(history), answer(false)));
    const copy = createStore({});
    copy.importCode(store.exportCode());
    expect(puzzleAttempts(copy.events())).toEqual(puzzleAttempts(store.events()));
    expect(puzzleAttempts(copy.events())[1]?.ratingBefore).toBe(a.ratingAfter);
    expect(totalXp(copy.events())).toBe(0);
    expect(firstAnswers(copy.events())).toEqual([]);
    expect(completedLessons(copy.events()).size).toBe(0);
    expect(PuzzleAttempted.safeParse({ ...a, ms: -1 }).success).toBe(false);
    expect(PuzzleAttempted.safeParse({ ...a, puzzleType: "prediction" }).success).toBe(true);
  });
});

describe("puzzle records", () => {
  it("counts unique solves, every try, streaks, average time and relative strengths", () => {
    const stats = summarizePuzzles([a, b, replay, replay]);
    expect(stats).toMatchObject({ solved: 1, attempts: 4, accuracy: 0.75, streak: 2, bestStreak: 2, averageMs: 4000,
      strongest: [first.type], practiceNext: [second.type] });
    expect(stats.byType.map((s) => s.type)).toEqual([...PUZZLE_TYPES]);
    expect(stats.byType.find((s) => s.type !== first.type && s.type !== second.type)?.accuracy).toBe(null);
    expect(summarizePuzzles([])).toMatchObject({ rating: 1000, solved: 0, averageMs: null, accuracy: null, strongest: [] });
    expect(summarizePuzzles([a, { ...a, puzzleType: second.type }]).practiceNext).toEqual([]);
  });
  it("orders real unassisted solves and keeps only the fastest per puzzle in personal bests", async () => {
    const hinted = buildAttempt(second, [a], answer(true, 50, true));
    const actual = localLeaderboard([a, b, hinted, replay]);
    expect(actual.fastest).toEqual([replay, a]);
    expect(actual.personalBests).toEqual([replay]);
    expect(await leaderboardProvider.getFriends("overall")).toEqual({ status: "coming-soon" });
    expect(await leaderboardProvider.getGlobal({ puzzleId: first.id })).toEqual({ status: "coming-soon" });
  });
});

describe("F25–F31 puzzle answers", () => {
  const nums = (text: string) => (text.replaceAll("−", "-").match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const lines = (id: string) => byId(id).context!.split("\n");

  it("updates the perceptron the way the F25 figure does", () => {
    const [bias, left, right] = nums(lines("teach-right-only-no")[0]!);
    const next = teachPerceptron([bias!, left!, right!], [0, 1], 0);
    expect(nums(chosen("teach-right-only-no"))).toEqual([next[0], next[2]]);
  });

  it("recounts the ticket labels with the F26 model", () => {
    const tickets = Array.from(byId("flip-a-blue-keep").context!.matchAll(/(\d) (Blue|Orange) (Return|Keep)/g),
      ([, n, color, label]) => ({ color: color as "Blue" | "Orange", label: (n === "2" || label === "Return" ? 1 : 0) as 0 | 1 }));
    expect(tickets).toHaveLength(6);
    const name = (color: "Blue" | "Orange") => tallyLabels(tickets, color).predictsYes ? "Return" : "Keep";
    expect(chosen("flip-a-blue-keep")).toBe(`Blue: ${name("Blue")}. Orange: ${name("Orange")}.`);
  });

  it("uses the F27 decks for the drum puzzle", () => {
    const { counts, total } = matchingCards("Drum");
    expect(chosen("drum-from-mixed")).toBe(`${counts[1]!.count}/${total}`);
  });

  it("averages the bus waits before and after training", () => {
    const [a, b, c] = nums(lines("predict-train-predict")[0]!);
    const [added] = nums(byId("predict-train-predict").prompt);
    expect(nums(chosen("predict-train-predict"))).toEqual([mean([a!, b!, c!]), mean([a!, b!, c!, added!])]);
  });

  it("finds the only 2 × 2 image with the same average brightness", () => {
    const target = meanBrightness(nums(byId("same-average-picture").prompt).slice(-4));
    const matches = byId("same-average-picture").interaction.options.filter(({ text }) => meanBrightness(nums(text)) === target);
    expect(matches.map(({ text }) => text)).toEqual([chosen("same-average-picture")]);
  });

  it("ties the two squared distances", () => {
    const [, avgA, avgB, test] = lines("closer-average")[1]!.split(/[A-Z][a-z]+(?: [AB])?: /).map(nums);
    const a = squaredDistance(test!, avgA!);
    const b = squaredDistance(test!, avgB!);
    expect(chosen("closer-average")).toBe(a === b ? "A tie" : a < b ? "Average A" : "Average B");
  });

  it("scores the shifted box with the F31 overlap function", () => {
    const [col, row, width, height, guessCol, guessRow] = nums(byId("shifted-box-score").context!);
    const { shared, combined } = boxOverlap(
      { x: col!, y: row!, width: width!, height: height! },
      { x: guessCol!, y: guessRow!, width: width!, height: height! },
    );
    expect(chosen("shifted-box-score")).toBe(`${shared}/${combined}`);
  });
});
