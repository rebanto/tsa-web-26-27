import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parse as parseYaml } from "yaml";
import { describe, expect, it } from "vitest";
import { loadContent } from "../scripts/lib/load-content";
import type { ProgressEvent } from "../src/core/contracts/events";
import { buildEngineCatalog } from "../src/core/engine/catalog-build";
import {
  BKT, bktUpdate, PATHWAY_INFO, plan, priorFor, timeline, traceKnowledge, type EngineCatalog,
} from "../src/core/engine";

const root = resolve(__dirname, "..");
const { bundle, errors } = loadContent(root);
const placementPath = resolve(root, "content/placement.yaml");
const catalog: EngineCatalog = buildEngineCatalog(
  bundle.lessons.filter((l) => l.data.status === "shipped").map((l) => ({ data: l.data, url: `/${l.data.section}/${l.data.id}/` })),
  existsSync(placementPath) ? parseYaml(readFileSync(placementPath, "utf8")) : [],
);

const T0 = Date.UTC(2026, 10, 20, 15);
const profile = (over: Partial<Extract<ProgressEvent, { type: "profile.set" }>> = {}): ProgressEvent => ({
  type: "profile.set", at: T0, grade: 10, pathway: "science", goals: ["how-it-works"], aiUse: "sometimes", coded: false, math: "ok", ...over,
});
const first = (section: string) => catalog.lessons.filter((l) => l.section === section).sort((a, b) => a.order - b.order)[0]!;
const answer = (lessonId: string, checkId: string, correct: boolean, at: number, choice?: number): ProgressEvent =>
  ({ type: "check.answered", at, lessonId, checkId, correct, ...(choice === undefined ? {} : { choice }) });

describe("engine catalog", () => {
  it("loads the course without content errors", () => {
    expect(errors).toEqual([]);
    expect(catalog.lessons.length).toBeGreaterThan(40);
  });

  it("only names pathway lessons that exist", () => {
    const ids = new Set(catalog.lessons.map((l) => l.id));
    for (const info of Object.values(PATHWAY_INFO)) {
      for (const id of [...info.lessons, info.firstCase]) expect(ids, `${info.id}: ${id}`).toContain(id);
    }
  });

  it("has no prerequisite cycles", () => {
    const teacher = new Map<string, string>();
    for (const l of catalog.lessons.filter((l) => l.section === "fundamentals").sort((a, b) => a.order - b.order)) {
      for (const m of l.teaches) if (!teacher.has(m)) teacher.set(m, l.id);
    }
    const byId = new Map(catalog.lessons.map((l) => [l.id, l]));
    const visiting = new Set<string>();
    const done = new Set<string>();
    const visit = (id: string, trail: string[]) => {
      if (done.has(id)) return;
      if (visiting.has(id)) throw new Error(`cycle: ${[...trail, id].join(" → ")}`);
      visiting.add(id);
      const l = byId.get(id)!;
      for (const m of [...l.requires, ...(l.section === "fundamentals" ? [] : l.uses)]) {
        const t = teacher.get(m);
        if (t && t !== id) visit(t, [...trail, id]);
      }
      visiting.delete(id);
      done.add(id);
    };
    for (const l of catalog.lessons) visit(l.id, []);
  });
});

describe("knowledge tracing", () => {
  it("follows the BKT update", () => {
    const right = bktUpdate(0.5, true);
    const posterior = (0.5 * 0.9) / (0.5 * 0.9 + 0.5 * 0.2);
    expect(right).toBeCloseTo(posterior + (1 - posterior) * BKT.learn, 10);
    expect(bktUpdate(0.5, false)).toBeLessThan(0.5);
  });

  it("reaches mastery after three right answers from the base prior", () => {
    let p = priorFor("tokens", null);
    for (let i = 0; i < 3; i++) p = bktUpdate(p, true);
    expect(p).toBeGreaterThanOrEqual(BKT.mastered);
  });

  it("tilts priors from the intake, within bounds", () => {
    const daily = profile({ aiUse: "daily", grade: 12 }) as Extract<ProgressEvent, { type: "profile.set" }>;
    expect(priorFor("tokens", daily)).toBeGreaterThan(priorFor("tokens", null));
    expect(priorFor("tokens", daily)).toBeLessThanOrEqual(0.5);
  });

  it("counts only the first answer to a check", () => {
    const f1 = first("fundamentals");
    const check = f1.checks[0]!.id;
    const tracer = traceKnowledge(catalog, [answer(f1.id, check, false, T0), answer(f1.id, check, true, T0 + 1)]);
    expect(tracer.observations.every((o) => !o.correct)).toBe(true);
  });
});

describe("planner", () => {
  it("builds a path for everyone, with exactly one next stop", () => {
    const result = plan({ catalog, events: [], knowledge: new Map(), profile: null, now: T0 });
    expect(result.stops.filter((s) => s.state === "next")).toHaveLength(1);
    expect(result.next?.lessonId).toBe(first("fundamentals").id);
  });

  it("gives different learners different paths", () => {
    const pathFor = (p: ProgressEvent) => {
      const events = [p];
      const tracer = traceKnowledge(catalog, events);
      return plan({ catalog, events, knowledge: tracer.knowledge, profile: tracer.currentProfile(), now: T0 }).stops.map((s) => s.lessonId);
    };
    const scientist = pathFor(profile());
    const student = pathFor(profile({ pathway: "business", goals: ["school"], grade: 9, math: "low" }));
    expect(scientist).not.toEqual(student);
    // A school-first learner meets a Tools lesson sooner.
    const firstTool = (path: string[]) => path.findIndex((id) => id.startsWith("t"));
    expect(firstTool(student)).toBeLessThan(firstTool(scientist));
  });

  it("keeps prerequisites before the lessons that need them", () => {
    const events = [profile({ goals: ["judge"], pathway: "business" })];
    const tracer = traceKnowledge(catalog, events);
    const result = plan({ catalog, events, knowledge: tracer.knowledge, profile: tracer.currentProfile(), now: T0 });
    const position = new Map(result.stops.filter((s) => s.kind === "lesson").map((s, i) => [s.lessonId, i]));
    for (const lesson of catalog.lessons) {
      if (!position.has(lesson.id)) continue;
      for (const m of lesson.section === "fundamentals" ? lesson.requires : [...lesson.requires, ...lesson.uses]) {
        const teacher = catalog.lessons.filter((l) => l.section === "fundamentals" && l.teaches.includes(m)).sort((a, b) => a.order - b.order)[0];
        if (!teacher || teacher.id === lesson.id || !position.has(teacher.id)) continue;
        expect(position.get(teacher.id)!, `${teacher.id} before ${lesson.id}`).toBeLessThan(position.get(lesson.id)!);
      }
    }
  });

  it("adds a repair stop after repeated misses, and removes it once shown", () => {
    const lesson = catalog.lessons.find((l) => l.section === "fundamentals" && l.checks.length >= 2 && l.teaches.length === 1)!;
    const [a, b] = lesson.checks;
    const missed: ProgressEvent[] = [profile(), answer(lesson.id, a!.id, false, T0 + 1000), answer(lesson.id, b!.id, false, T0 + 2000)];
    const t = timeline(catalog, missed);
    expect(t.final.stops.some((s) => s.kind === "repair" && s.mechanism === lesson.teaches[0])).toBe(true);
    expect(t.changes.some((c) => c.kind === "added" && c.stopKey === `repair:${lesson.teaches[0]}`)).toBe(true);
  });

  it("places out of a lesson once its mechanism is shown", () => {
    const item = catalog.placement[0];
    if (!item) return;
    const events: ProgressEvent[] = [profile(), ...[0, 1, 2, 3].map((i): ProgressEvent => ({ type: "placement.answered", at: T0 + i, itemId: item.id, mechanism: item.mechanism, correct: true }))];
    const t = timeline(catalog, events);
    expect(t.final.stops.some((s) => s.state === "placed-out")).toBe(true);
  });

  it("is deterministic", () => {
    const events = [profile()];
    const a = timeline(catalog, events);
    const b = timeline(catalog, events);
    expect(a.final.stops).toEqual(b.final.stops);
  });
});

describe("demo switch", () => {
  it("clears the same learning-plan key onboarding saves", async () => {
    const { ONBOARDING_KEY } = await import("../src/core/onboarding");
    const { PLAN_KEY } = await import("../src/core/client-store");
    expect(PLAN_KEY).toBe(ONBOARDING_KEY);
  });
});

describe("engine speed", () => {
  it("replays a long history quickly enough for every page load", () => {
    const events: ProgressEvent[] = [profile()];
    let at = T0;
    for (const lesson of catalog.lessons) {
      lesson.checks.forEach((check, i) => events.push(answer(lesson.id, check.id, (i + lesson.order) % 3 !== 0, (at += 60_000))));
      events.push({ type: "lesson.completed", at: (at += 60_000), lessonId: lesson.id, section: lesson.section });
    }
    const start = performance.now();
    const t = timeline(catalog, events);
    const ms = performance.now() - start;
    expect(events.length).toBeGreaterThan(150);
    expect(t.final.lessons.done).toBe(catalog.lessons.length);
    // A whole course (about 170 events) must replay well under a second, even on a school laptop.
    expect(ms).toBeLessThan(400);
  });
});
