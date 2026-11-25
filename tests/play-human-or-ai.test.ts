import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { parse } from "yaml";
import { RecordedOutput, SourceFile, type Source } from "../src/core/contracts/registry";
import { buildCatalog, PlaySpec, type PlayItem } from "../src/core/play/catalog";
import { createCrowd, parseStats, type CrowdBackend } from "../src/core/play/crowd";
import { buildRound, groupCount, longestRun, MAX_RUN, ROUND_SIZE, seededRng } from "../src/core/play/round";
import { EMPTY_RUN, formatTime, recordGuess, shareText, summarize } from "../src/core/play/score";

const root = process.cwd();
const spec = PlaySpec.parse(parse(readFileSync(join(root, "content/play/human-or-ai.yaml"), "utf8")));
const sources: Source[] = readdirSync(join(root, "content/sources"))
  .filter((name) => name.endsWith(".yaml"))
  .flatMap((name) => SourceFile.parse(parse(readFileSync(join(root, "content/sources", name), "utf8"))));
const outputsDir = join(root, "content/recorded/outputs");
const recordings = readdirSync(outputsDir)
  .filter((name) => name.endsWith(".json"))
  .flatMap((name) => RecordedOutput.array().parse(JSON.parse(readFileSync(join(outputsDir, name), "utf8"))));
const catalog = buildCatalog(spec, sources, recordings);
const sha = (text: string) => createHash("sha256").update(text, "utf8").digest("hex");

describe("Human or AI? provenance", () => {
  it("quotes every human text exactly as hashed, from a licensed, verified source", () => {
    for (const item of spec.items) {
      if (item.kind !== "human") continue;
      expect(sha(item.text), item.id).toBe(item.sha256);
      const source = sources.find((entry) => entry.id === item.source)!;
      expect(source.license, item.id).toMatch(/public domain|CC BY/i);
      expect(source.verified, item.id).toBe(true);
      expect(source.url, item.id).toBeTruthy();
      expect(source.usedIn, item.id).toContain("play-human-or-ai");
    }
  });

  it("shows AI texts exactly as recorded, unedited, with model and date", () => {
    for (const item of catalog.filter((entry) => entry.answer === "ai")) {
      const origin = item.origin;
      if (origin.kind !== "ai") throw new Error("AI item without AI origin");
      const recording = recordings.find((entry) => entry.id === origin.recordingId)!;
      expect(item.text).toBe(recording.output);
      expect(recording.edits).toEqual([]);
      expect(origin.model).toMatch(/\S/);
      expect(origin.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("has at least one tell per item and enough groups for full rounds", () => {
    expect(catalog.every((item) => item.tells.length > 0)).toBe(true);
    expect(groupCount(catalog, "human")).toBeGreaterThanOrEqual(4);
    expect(groupCount(catalog, "human") + groupCount(catalog, "ai")).toBeGreaterThanOrEqual(ROUND_SIZE);
  });

  it("refuses unlicensed sources, unknown recordings and edited recordings", () => {
    const human = spec.items.find((item) => item.kind === "human")!;
    const ai = spec.items.find((item) => item.kind === "ai")!;
    const unlicensed = sources.map((entry) => (human.kind === "human" && entry.id === human.source ? { ...entry, license: undefined } : entry));
    expect(() => buildCatalog({ round: "t", items: [human] }, unlicensed, recordings)).toThrow(/public-domain or Creative Commons/);
    expect(() => buildCatalog({ round: "t", items: [{ ...ai, kind: "ai", recording: "missing" }] }, sources, recordings)).toThrow(/unknown recording/);
    const edited = recordings.map((entry) => (ai.kind === "ai" && entry.id === ai.recording ? { ...entry, edits: ["Trimmed."] } : entry));
    expect(() => buildCatalog({ round: "t", items: [ai] }, sources, edited)).toThrow(/unedited/);
  });
});

describe("Human or AI? item selection", () => {
  it("builds ten distinct items with one per group, a human/AI mix and no long runs", () => {
    for (let seed = 1; seed <= 300; seed++) {
      const round = buildRound(catalog, seededRng(seed));
      expect(round).toHaveLength(ROUND_SIZE);
      expect(new Set(round.map((item) => item.id)).size).toBe(ROUND_SIZE);
      expect(new Set(round.map((item) => item.group)).size).toBe(ROUND_SIZE);
      const humans = round.filter((item) => item.answer === "human").length;
      expect(humans).toBeGreaterThanOrEqual(4);
      expect(humans).toBeLessThanOrEqual(5);
      expect(longestRun(round)).toBeLessThanOrEqual(MAX_RUN);
    }
  });

  it("is deterministic for a seed and varies across seeds", () => {
    const ids = (seed: number) => buildRound(catalog, seededRng(seed)).map((item) => item.id).join();
    expect(ids(42)).toBe(ids(42));
    expect(new Set([1, 2, 3, 4, 5, 6].map(ids)).size).toBeGreaterThan(1);
  });

  it("shrinks gracefully when the catalog is small", () => {
    const small: PlayItem[] = catalog.filter((item) => ["keller", "flores", "t2-coach"].includes(item.group));
    const round = buildRound(small, seededRng(7));
    expect(new Set(round.map((item) => item.group)).size).toBe(round.length);
    expect(round.length).toBe(3);
  });
});

describe("Human or AI? scoring", () => {
  it("tracks right answers, streaks and decision time, ignoring repeat guesses", () => {
    let run = EMPTY_RUN;
    run = recordGuess(run, "a", "human", "human", 1200);
    run = recordGuess(run, "b", "ai", "ai", 800.4);
    run = recordGuess(run, "b", "human", "ai", 100);
    run = recordGuess(run, "c", "human", "ai", 2000);
    run = recordGuess(run, "d", "ai", "ai", 500);
    expect(run.results.map((result) => result.correct)).toEqual([true, true, false, true]);
    expect(run.streak).toBe(1);
    expect(run.bestStreak).toBe(2);
    const summary = summarize(run, {});
    expect(summary).toMatchObject({ correct: 3, total: 4, percent: 75, ms: 4500, crowdPercent: null, crowdItems: 0, hardest: null });
    expect(formatTime(summary.ms)).toBe("0:04");
    expect(formatTime(125_999)).toBe("2:05");
  });

  it("compares with the crowd only on items that have live stats", () => {
    let run = EMPTY_RUN;
    run = recordGuess(run, "a", "human", "human", 1000);
    run = recordGuess(run, "b", "human", "ai", 1000);
    run = recordGuess(run, "c", "ai", "ai", 1000);
    const summary = summarize(run, {
      a: { kind: "live", count: 12, percent: 80 },
      b: { kind: "live", count: 6, percent: 40 },
      c: { kind: "pending" },
    });
    expect(summary.crowdPercent).toBe(60);
    expect(summary.crowdItems).toBe(2);
    expect(summary.playerOnCrowdItems).toBe(50);
    expect(summary.hardest).toEqual({ itemId: "b", percent: 40 });
    expect(shareText(run, summary, "https://example.test/play/")).toBe(
      "Human or AI? 2/3\n■□■\nBest streak: 1. Time: 0:03\nPlayers averaged 60% on 2 of these texts\nhttps://example.test/play/",
    );
  });

  it("leaves crowd numbers out of the share text when there are none", () => {
    const run = recordGuess(EMPTY_RUN, "a", "ai", "ai", 3000);
    const text = shareText(run, summarize(run, { a: { kind: "offline" } }), "u");
    expect(text).not.toMatch(/%/);
  });
});

describe("Human or AI? crowd stats and offline fallback", () => {
  function backend(overrides: Partial<CrowdBackend> = {}): CrowdBackend {
    return {
      signInAnonymously: vi.fn().mockResolvedValue({ user: { id: "p" } }),
      voteHumanOrAi: vi.fn().mockResolvedValue(true),
      getHumanOrAiStats: vi.fn().mockResolvedValue([]),
      ...overrides,
    };
  }

  it("plays offline without calling the vote RPC when the site has no Supabase settings", async () => {
    const api = backend({ signInAnonymously: vi.fn().mockResolvedValue(null) });
    const crowd = createCrowd("hoa-v1", api);
    expect(await crowd.connect()).toBe("offline");
    expect(await crowd.record("x", "human", true)).toEqual({ kind: "offline" });
    expect(api.voteHumanOrAi).not.toHaveBeenCalled();
  });

  it("falls back to offline when anonymous sign-ins are disabled", async () => {
    const error = Object.assign(new Error("Anonymous sign-ins are disabled"), { status: 422, code: "anonymous_provider_disabled" });
    const api = backend({ signInAnonymously: vi.fn().mockRejectedValue(error) });
    const crowd = createCrowd("hoa-v1", api);
    expect(await crowd.record("x", "ai", false)).toEqual({ kind: "offline" });
    expect(crowd.status).toBe("offline");
    expect(api.voteHumanOrAi).not.toHaveBeenCalled();
  });

  it("falls back to offline on a failed vote or a slow reply", async () => {
    const failing = createCrowd("hoa-v1", backend({ voteHumanOrAi: vi.fn().mockRejectedValue(new Error("network")) }));
    expect(await failing.record("x", "ai", true)).toEqual({ kind: "offline" });
    const slow = createCrowd("hoa-v1", backend({ getHumanOrAiStats: () => new Promise(() => {}) }), 20);
    expect(await slow.record("x", "ai", true)).toEqual({ kind: "offline" });
  });

  it("withholds numbers below five votes and reports the server's percentage above", async () => {
    const api = backend({ getHumanOrAiStats: vi.fn().mockResolvedValueOnce([]).mockResolvedValueOnce([{ vote_count: 7, percent_correct: 57.1 }]) });
    const crowd = createCrowd("hoa-v1", api);
    expect(await crowd.record("x", "human", true)).toEqual({ kind: "pending" });
    expect(await crowd.record("y", "ai", false)).toEqual({ kind: "live", count: 7, percent: 57 });
    expect(api.voteHumanOrAi).toHaveBeenCalledWith("hoa-v1", "y", "ai", false);
    expect(api.signInAnonymously).toHaveBeenCalledTimes(1);
  });

  it("never turns malformed rows into a number", () => {
    expect(parseStats(null)).toEqual({ kind: "offline" });
    expect(parseStats({})).toEqual({ kind: "offline" });
    expect(parseStats([{ vote_count: "x", percent_correct: 50 }])).toEqual({ kind: "offline" });
    expect(parseStats([{ vote_count: 9, percent_correct: 140 }])).toEqual({ kind: "offline" });
    expect(parseStats([{ vote_count: 3, percent_correct: 100 }])).toEqual({ kind: "pending" });
  });
});
