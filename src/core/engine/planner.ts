/**
 * The planner: your path through the course, rebuilt after every answer.
 *
 * Inputs are the course catalog, your intake answers and the knowledge
 * estimates (./knowledge.ts). Output is an ordered list of stops, each with
 * the reason it is where it is. Pure and deterministic: the same history
 * always gives the same path, so a replay can show exactly when it changed.
 *
 * How the order is built:
 * 1. Finished lessons come first, in the order you finished them.
 * 2. Every remaining lesson gets a priority from your goals and pathway.
 * 3. Take the highest-priority lesson. Before it, schedule any lesson that
 *    teaches something it needs and you haven't shown yet (just in time).
 * 4. Lessons whose every mechanism you've already shown (P(L) ≥ 0.95) are
 *    placed out: still on the path, marked skipped, never required.
 * 5. Repairs come first (fix it before building on it); one practice stop
 *    follows the latest finished lesson you haven't shown yet; one review of the longest-unseen mastered mechanism goes after the next
 *    lesson.
 */
import type { ProgressEvent, ProfileSetEvent } from "../contracts/events";
import type { Goal, MechanismId, Section } from "../contracts/vocab";
import { completedLessons } from "../selectors";
import { ACTIVITIES, evidenceMechanisms, PATHWAY_INFO, puzzleMechanisms, prerequisites, teachers, type EngineCatalog, type EngineLesson } from "./catalog";
import { BKT, estimate, type Knowledge, type MechanismState } from "./knowledge";

export type StopKind = "lesson" | "practice" | "repair" | "review" | "explore";
export type StopState = "done" | "next" | "ahead" | "placed-out";

export type ReasonCode =
  | "done" | "course-order" | "goal" | "pathway" | "first-case" | "prerequisite"
  | "placed-out" | "stretch" | "repair" | "misconception" | "review" | "practice" | "explore";

export interface Reason {
  code: ReasonCode;
  /** One plain sentence. */
  text: string;
  mechanism?: MechanismId;
}

export interface PlanStop {
  /** Stable across re-plans: `lesson:<id>`, `practice:<id>`, `repair:<mechanism>`, `review:<mechanism>`. */
  key: string;
  kind: StopKind;
  lessonId: string;
  mechanism?: MechanismId;
  /** Explore stops: the lab or Arena game (ACTIVITIES), and its name. */
  activityId?: string;
  title?: string;
  href: string;
  state: StopState;
  reason: Reason;
}

export interface Plan {
  stops: PlanStop[];
  next: PlanStop | undefined;
  /** Stretch lessons left off the path, with why. */
  extras: { lessonId: string; reason: Reason }[];
  stretch: boolean;
  lessons: { done: number; placedOut: number; total: number };
}

const SECTION_RANK: Record<Section, number> = { fundamentals: 0, tools: 1, ethics: 2 };
const GOAL_WEIGHT: Record<Goal, Partial<Record<Section, number>>> = {
  "how-it-works": { fundamentals: 3 },
  school: { tools: 3 },
  judge: { ethics: 3 },
  careers: { tools: 1, ethics: 1 },
};
const GOAL_TEXT: Record<Goal, string> = {
  "how-it-works": "You want to know how AI works",
  school: "You want to use AI well at school",
  judge: "You want to judge what AI changes for people",
  careers: "You're thinking about careers",
};
/** Practice is suggested below this estimate: less with short lessons, more with deep dives. */
export const PRACTICE_BELOW = { quick: 0.6, standard: 0.8, deep: 0.9 } as const;
/** Reviews come back after this long without seeing a mastered mechanism. */
export const REVIEW_AFTER = 2 * 86_400_000;

export interface PlanInput {
  catalog: EngineCatalog;
  events: readonly ProgressEvent[];
  knowledge: Knowledge;
  profile: ProfileSetEvent | null;
  /** The time the plan is for. The latest event's time, so replays are deterministic. */
  now: number;
}

/** Whether stretch lessons belong on this learner's path. */
export function stretchFits(profile: ProfileSetEvent | null, knowledge: Knowledge, events: readonly ProgressEvent[]): Reason | null {
  const depth = profile?.depth ?? "standard";
  if (depth === "deep") return { code: "stretch", text: "Added because you chose deep-dive lessons." };
  // Short lessons: math-heavy extras join only when your answers show you're ready.
  if (depth === "quick") return unlocked(knowledge, events);
  if (profile && profile.grade >= 11 && profile.math !== "low") return { code: "stretch", text: `Added because you're in grade ${profile.grade} and comfortable with math.` };
  if (profile?.math === "high") return { code: "stretch", text: "Added because you said math comes easily." };
  return unlocked(knowledge, events);
}

function unlocked(knowledge: Knowledge, events: readonly ProgressEvent[]): Reason | null {
  const mastered = [...knowledge.values()].filter((s) => s.p >= BKT.mastered).length;
  if (mastered >= 4) return { code: "stretch", text: `Unlocked: you've shown ${mastered} mechanisms already.` };
  const rated = events.filter((e) => e.type === "puzzle.attempted" && e.rated);
  const rating = rated.at(-1)?.type === "puzzle.attempted" ? (rated.at(-1) as { ratingAfter: number }).ratingAfter : 1000;
  if (rating >= 1150) return { code: "stretch", text: `Unlocked: your puzzle rating reached ${rating}.` };
  return null;
}

const pct = (p: number) => `${Math.round(p * 100)}%`;

export function plan({ catalog, events, knowledge, profile, now }: PlanInput): Plan {
  const done = completedLessons(events);
  const label = (m: MechanismId) => catalog.labels[m] ?? m;
  const teacherOf = teachers(catalog);
  const byId = new Map(catalog.lessons.map((l) => [l.id, l]));
  const p = (m: MechanismId) => estimate(knowledge, m, profile);
  const shown = (m: MechanismId) => p(m) >= BKT.mastered;

  const stretchReason = stretchFits(profile, knowledge, events);
  const extras: Plan["extras"] = [];
  const onPath = catalog.lessons.filter((lesson) => {
    if (lesson.level === "core" || done.has(lesson.id) || stretchReason) return true;
    extras.push({ lessonId: lesson.id, reason: { code: "stretch", text: "An optional math-heavy extra. It joins your path if you show the basics quickly." } });
    return false;
  });
  const onPathIds = new Set(onPath.map((l) => l.id));

  // Priority from goals and pathway; ties keep course order.
  const pathway = profile ? PATHWAY_INFO[profile.pathway] : PATHWAY_INFO.undecided;
  const courseRank = (l: EngineLesson) => SECTION_RANK[l.section] * 1000 + l.order;
  function priority(lesson: EngineLesson): { score: number; reason: Reason } {
    let score = 0;
    let reason: Reason = { code: "course-order", text: "Next in the course." };
    if (!profile) return { score: -courseRank(lesson) / 1e4, reason };
    const defaults: Record<Section, number> = { fundamentals: 2, tools: 1, ethics: 0 };
    score += defaults[lesson.section];
    let best = 0;
    for (const goal of profile.goals) {
      const w = GOAL_WEIGHT[goal][lesson.section] ?? 0;
      score += w;
      if (w > best) { best = w; reason = { code: "goal", text: `${GOAL_TEXT[goal]}.` }; }
    }
    if (pathway.lessons.includes(lesson.id)) {
      score += profile.goals.includes("careers") ? 3 : 2;
      reason = { code: "pathway", text: `Its examples come from ${pathway.label.toLowerCase()}, your pathway.` };
    }
    if (pathway.firstCase === lesson.id) {
      score += 2.5;
      reason = { code: "first-case", text: `The Ethics case closest to ${pathway.label.toLowerCase()}.` };
    }
    return { score: score - courseRank(lesson) / 1e4, reason };
  }

  const stops: PlanStop[] = [];
  const scheduled = new Set<string>();
  const lessonStop = (lesson: EngineLesson, reason: Reason): PlanStop => ({
    key: `lesson:${lesson.id}`, kind: "lesson", lessonId: lesson.id, href: lesson.url, state: "ahead", reason,
  });

  // 1. Finished lessons, in the order finished.
  for (const event of events) {
    if (event.type !== "lesson.completed" || scheduled.has(event.lessonId)) continue;
    const lesson = byId.get(event.lessonId);
    if (!lesson) continue;
    scheduled.add(lesson.id);
    stops.push({ ...lessonStop(lesson, { code: "done", text: "Finished." }), state: "done" });
  }

  // A mechanism is covered once a scheduled lesson teaches it, or you've shown it.
  const covered = (m: MechanismId) => shown(m) || !teacherOf.has(m) || !onPathIds.has(teacherOf.get(m)!.id)
    || [...scheduled].some((id) => byId.get(id)?.teaches.includes(m));

  function schedule(lesson: EngineLesson, reason: Reason, depth = 0) {
    if (scheduled.has(lesson.id) || depth > 12) return;
    scheduled.add(lesson.id);
    for (const m of prerequisites(lesson)) {
      if (covered(m)) continue;
      const teacher = teacherOf.get(m)!;
      schedule(teacher, { code: "prerequisite", text: `Comes before ${lesson.title}, which uses ${label(m).toLowerCase()}.`, mechanism: m }, depth + 1);
    }
    const placedOut = lesson.section === "fundamentals" && lesson.teaches.length > 0 && lesson.teaches.every(shown);
    stops.push(placedOut
      ? { ...lessonStop(lesson, { code: "placed-out", text: `Skipped: you've already shown ${lesson.teaches.map((m) => `${label(m).toLowerCase()} (${pct(p(m))})`).join(" and ")}.` }), state: "placed-out" }
      : lessonStop(lesson, reason));
  }

  const remaining = onPath.filter((l) => !scheduled.has(l.id)).map((l) => ({ lesson: l, ...priority(l) }))
    .sort((a, b) => b.score - a.score);
  for (const { lesson, reason } of remaining) schedule(lesson, lesson.level === "stretch" && stretchReason ? stretchReason : reason);

  // 4b. Labs and Arena games: each right after the lesson it builds on, if it fits you.
  const visited = new Set(events.flatMap((e) => (e.type === "activity.visited" ? [e.activityId] : [])));
  // Of the ones after lessons you already finished, only the newest unvisited one stays,
  // so finished lessons don't stack up a queue of extras in front of what's next.
  const finishedAt = new Map(events.flatMap((e) => (e.type === "lesson.completed" ? [[e.lessonId, e.at] as const] : [])));
  let catchUp: string | null = null;
  let catchUpAt = -1;
  for (const activity of ACTIVITIES) {
    if (visited.has(activity.id)) continue;
    const at = Math.max(-1, ...activity.after.map((id) => finishedAt.get(id) ?? -1));
    if (at > catchUpAt) { catchUpAt = at; catchUp = activity.id; }
  }
  for (const activity of ACTIVITIES) {
    const afterFinished = activity.after.some((id) => finishedAt.has(id));
    if (afterFinished && !visited.has(activity.id) && activity.id !== catchUp) continue;
    if (activity.pathways && !(profile && activity.pathways.includes(profile.pathway))) continue;
    if (activity.goals && !(profile && profile.goals.some((g) => activity.goals!.includes(g)))) continue;
    const at = stops.findIndex((s) => s.kind === "lesson" && s.state !== "placed-out" && activity.after.includes(s.lessonId));
    if (at < 0) continue;
    const lesson = byId.get(stops[at]!.lessonId)!;
    const fit = activity.pathways ? ` Picked for ${pathway.label.toLowerCase()}.` : activity.goals ? " Picked for your goals." : "";
    stops.splice(at + 1, 0, {
      key: `explore:${activity.id}`, kind: "explore", lessonId: lesson.id, activityId: activity.id, title: activity.title, href: activity.href,
      state: visited.has(activity.id) ? "done" : "ahead",
      reason: { code: "explore", text: `${activity.does} It builds on ${lesson.title}.${fit}` },
    });
  }

  // Lesson length sets how sure the engine must be before practice is skipped.
  const practiceBelow = PRACTICE_BELOW[profile?.depth ?? "standard"];
  // 5a. One practice stop, before moving on, on the weakest idea from your
  // finished lessons that you haven't shown yet (and isn't up for repair).
  const solved = new Set(events.flatMap((e) => (e.type === "puzzle.attempted" && e.correct ? [e.puzzleId] : [])));
  const puzzlesFor = (lessonId: string) => catalog.puzzles.filter((z) => z.lessonId === lessonId).sort((a, b) => a.rating - b.rating);
  const states = [...knowledge.values()];
  const weak = states.filter((s) => s.answers >= 1 && teacherOf.has(s.mechanism)
    && ((s.answers >= 2 && s.p < BKT.weak) || (s.misconception !== null && s.p < 0.6)))
    .sort((a, b) => a.p - b.p).slice(0, 3);
  const repairing = new Set(weak.map((s) => s.mechanism));
  // Unsolved puzzles on an idea; a missed one still counts once when you get it right.
  const puzzlesOn = (m: MechanismId) => catalog.puzzles
    .filter((z) => !solved.has(z.id) && puzzleMechanisms(z, byId.get(z.lessonId)).includes(m))
    .sort((a, b) => a.rating - b.rating);
  const practised = [...new Set(stops.filter((s) => s.state === "done").flatMap((s) => evidenceMechanisms(byId.get(s.lessonId)!)))]
    .filter((m) => (knowledge.get(m)?.answers ?? 0) > 0 && p(m) < practiceBelow && !repairing.has(m) && puzzlesOn(m).length > 0)
    .sort((a, b) => p(a) - p(b));
  const weakest = practised[0];
  if (weakest) {
    const puzzle = puzzlesOn(weakest)[0]!;
    const firstAhead = stops.findIndex((s) => s.state === "ahead");
    stops.splice(firstAhead >= 0 ? firstAhead : stops.length, 0, {
      key: `practice:${weakest}`, kind: "practice", lessonId: puzzle.lessonId, mechanism: weakest, href: `/puzzles/${puzzle.id}/`, state: "ahead",
      reason: { code: "practice", text: `Practice before moving on: the engine puts ${label(weakest).toLowerCase()} at ${pct(p(weakest))}. A puzzle or two will show it.`, mechanism: weakest },
    });
  }

  // 5b. Repairs before the next lesson that needs a weak mechanism.
  for (const state of weak) insertRepair(state);
  function insertRepair(state: MechanismState) {
    const m = state.mechanism;
    const teacher = teacherOf.get(m)!;
    const open = puzzlesOn(m);
    const reason: Reason = state.misconception
      ? { code: "misconception", text: `Your last answer suggests a common mix-up: “${state.misconception}.” A quick repair before moving on.`, mechanism: m }
      : { code: "repair", text: `${state.right} of ${state.answers} right on ${label(m).toLowerCase()}; the engine's estimate is ${pct(state.p)}. A quick repair before moving on.`, mechanism: m };
    const stop: PlanStop = { key: `repair:${m}`, kind: "repair", lessonId: teacher.id, mechanism: m, href: open[0] ? `/puzzles/${open[0].id}/` : teacher.url, state: "ahead", reason };
    // Repairs come first: fix it before building on it.
    const firstAhead = stops.findIndex((s) => s.state === "ahead");
    stops.splice(firstAhead >= 0 ? firstAhead : stops.length, 0, stop);
  }

  // 5c. One review of a mastered mechanism you haven't seen in a while, after the next lesson.
  const due = states.filter((s) => s.p >= BKT.mastered && s.lastAt !== null && now - s.lastAt >= REVIEW_AFTER && teacherOf.has(s.mechanism))
    .sort((a, b) => (a.lastAt ?? 0) - (b.lastAt ?? 0))[0];
  if (due) {
    const teacher = teacherOf.get(due.mechanism)!;
    const days = Math.floor((now - (due.lastAt ?? now)) / 86_400_000);
    const open = puzzlesFor(teacher.id).filter((z) => !solved.has(z.id));
    const firstAhead = stops.findIndex((s) => s.state === "ahead" && s.kind === "lesson");
    stops.splice(firstAhead >= 0 ? firstAhead + 1 : stops.length, 0, {
      key: `review:${due.mechanism}`, kind: "review", lessonId: teacher.id, mechanism: due.mechanism,
      href: open[0] ? `/puzzles/${open[0].id}/` : teacher.url, state: "ahead",
      reason: { code: "review", text: `Review: you showed ${label(due.mechanism).toLowerCase()}, ${days} days ago. One quick puzzle keeps it fresh.`, mechanism: due.mechanism },
    });
  }

  const next = stops.find((s) => s.state === "ahead");
  if (next) next.state = "next";
  const lessonStops = stops.filter((s) => s.kind === "lesson");
  return {
    stops,
    next,
    extras,
    stretch: stretchReason !== null,
    lessons: {
      done: lessonStops.filter((s) => s.state === "done").length,
      placedOut: lessonStops.filter((s) => s.state === "placed-out").length,
      total: lessonStops.length,
    },
  };
}
