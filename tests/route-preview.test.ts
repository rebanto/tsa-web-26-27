import { describe, expect, it } from "vitest";
import type { ProgressEvent } from "../src/core/contracts/events";
import type { Section } from "../src/core/contracts/vocab";
import { learningRoute, type RoutePuzzle } from "../src/core/learning-route";
import { nextLesson, planPath } from "../src/core/onboarding";
import { routePreview } from "../src/core/route-preview";

const lesson = (id: string, section: Section) => ({ id, title: id, url: `/${section}/${id}/`, section });
// Two Fundamentals labs (the first has practice), two Tools lessons, one Ethics case.
const path = [
  lesson("f1-a", "fundamentals"), lesson("f2-b", "fundamentals"),
  lesson("t1-c", "tools"), lesson("t2-d", "tools"),
  lesson("e1-e", "ethics"),
];
const puzzles: RoutePuzzle[] = [{ id: "p1", lesson: "/fundamentals/f1-a/", rating: 900 }];
const done = (...ids: string[]): ProgressEvent[] =>
  ids.map((id, at) => ({ type: "lesson.completed", at, lessonId: id, section: path.find((l) => l.id === id)!.section }));
const view = (events: ProgressEvent[], plan: { start: "beginning" | "tools" } | null = null) =>
  routePreview(path, puzzles, events, plan).stops.map((stop) => `${stop.kind === "lesson" ? stop.lesson.id : `practice:${stop.lesson.id}`}:${stop.state}`);

describe("Home route preview", () => {
  it("previews the first lesson while the main action opens setup", () => {
    expect(view([])).toEqual(["f1-a:ahead", "practice:f1-a:ahead", "f2-b:ahead"]);
    expect(view([], { start: "beginning" })).toEqual(["f1-a:next", "practice:f1-a:ahead", "f2-b:ahead"]);
  });

  it("shows one stop before next and one after", () => {
    expect(view(done("f1-a", "f2-b"))).toEqual(["f2-b:done", "t1-c:next", "t2-d:ahead"]);
  });

  it("keeps skipped practice as the stop before next, still not done", () => {
    expect(view(done("f1-a"))).toEqual(["practice:f1-a:ahead", "f2-b:next", "t1-c:ahead"]);
  });

  it("shifts back at the end of the route", () => {
    expect(view(done("f1-a", "f2-b", "t1-c", "t2-d"))).toEqual(["t1-c:done", "t2-d:done", "e1-e:next"]);
  });

  it("restarts lesson numbers in each section, as Progress and /fundamentals/ do", () => {
    const stops = routePreview(path, puzzles, done("f1-a", "f2-b"), null).stops;
    expect(stops.map((stop) => stop.number)).toEqual([2, 1, 2]);
  });

  it("follows a Tools-first plan", () => {
    expect(view([], { start: "tools" })).toEqual(["t1-c:next", "t2-d:ahead", "e1-e:ahead"]);
    expect(view(done("t1-c", "t2-d", "e1-e"), { start: "tools" })).toEqual(["e1-e:done", "f1-a:next", "practice:f1-a:ahead"]);
  });

  it("when every lesson is done, leaves Next unmarked even with unfinished optional practice", () => {
    const all = done(...path.map((l) => l.id));
    const preview = routePreview(path, puzzles, all, null);
    expect(preview.current).toBeUndefined();
    expect(preview.stops.every((stop) => stop.state !== "next")).toBe(true);
    expect(preview.lessons).toEqual({ done: 5, total: 5 });
  });

  it("its next stop is always the lesson Home's Continue names", () => {
    const histories: ProgressEvent[][] = [[], done("f1-a"), done("f2-b"), done("f1-a", "t1-c"), done("f1-a", "f2-b", "t1-c", "t2-d")];
    for (const events of histories) {
      for (const plan of [null, { start: "beginning" as const }, { start: "tools" as const }]) {
        const continueTo = nextLesson(path, events, plan);
        const preview = routePreview(path, puzzles, events, plan);
        if (events.length === 0 && plan === null) {
          expect(preview.current).toBeUndefined();
          continue;
        }
        expect(preview.current?.kind).toBe("lesson");
        expect(preview.current?.lesson.id).toBe(continueTo?.id);
        // And it is the same stop the whole route marks next.
        expect(learningRoute(planPath(path, plan?.start ?? "beginning"), puzzles, events, continueTo?.id ?? null).current?.key).toBe(preview.current?.key);
      }
    }
  });
});
