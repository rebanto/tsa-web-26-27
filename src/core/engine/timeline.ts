/**
 * The engine over time: replay the history event by event, re-plan after
 * each one, and write down every change with its evidence. This feeds the
 * "Why did my path change?" feed, the estimate chart and the replay scrubber.
 */
import type { ProgressEvent } from "../contracts/events";
import type { MechanismId } from "../contracts/vocab";
import { ACTIVITIES, type EngineCatalog } from "./catalog";
import { Tracer, type Observation } from "./knowledge";
import { plan, type Plan, type PlanStop } from "./planner";

export type ChangeKind = "profile" | "added" | "removed" | "placed-out" | "moved-up" | "stretch";

export interface Change {
  at: number;
  /** Index of the event that caused it. */
  event: number;
  kind: ChangeKind;
  text: string;
  stopKey?: string;
  mechanism?: MechanismId;
  /** The answers behind it (estimate before → after). */
  evidence: { mechanism: MechanismId; before: number; after: number; correct: boolean; source: Observation["source"] }[];
}

export interface Frame {
  event: number;
  at: number;
  plan: Plan;
}

export interface Timeline {
  changes: Change[];
  /** The plan after each event that changed something, plus the first and last. */
  frames: Frame[];
  tracer: Tracer;
  final: Plan;
}

/** Events that can't change the plan don't cost a re-plan. */
const QUIET = new Set<ProgressEvent["type"]>(["badge.earned"]);

function ahead(plan: Plan): PlanStop[] {
  return plan.stops.filter((s) => s.state === "ahead" || s.state === "next");
}

function describe(stop: PlanStop, catalog: EngineCatalog): string {
  const lesson = catalog.lessons.find((l) => l.id === stop.lessonId);
  const name = stop.mechanism ? (catalog.labels[stop.mechanism] ?? stop.mechanism).toLowerCase() : "";
  switch (stop.kind) {
    case "repair": return `a repair stop on ${name}`;
    case "review": return `a review of ${name}`;
    case "practice": return `practice on ${name}`;
    case "explore": return ACTIVITIES.find((a) => a.id === stop.activityId)?.title ?? stop.href;
    default: return lesson?.title ?? stop.lessonId;
  }
}

export function diffPlans(before: Plan, after: Plan, catalog: EngineCatalog): Omit<Change, "at" | "event" | "evidence">[] {
  const out: Omit<Change, "at" | "event" | "evidence">[] = [];
  const was = new Map(before.stops.map((s) => [s.key, s]));
  const now = new Map(after.stops.map((s) => [s.key, s]));
  if (!before.stretch && after.stretch) {
    const reason = after.stops.find((s) => catalog.lessons.find((l) => l.id === s.lessonId)?.level === "stretch" && s.state !== "done")?.reason.text;
    out.push({ kind: "stretch", text: `Math-heavy extras joined your path. ${reason ?? ""}`.trim() });
  }
  // One practice stop at a time: a lower estimate takes the slot, said as one switch.
  const oldPractice = ahead(before).find((s) => s.kind === "practice");
  const newPractice = ahead(after).find((s) => s.kind === "practice");
  const switched = oldPractice && newPractice && oldPractice.key !== newPractice.key;
  if (switched) {
    out.push({ kind: "added", text: `Switched practice from ${(catalog.labels[oldPractice.mechanism!] ?? "").toLowerCase()} to ${(catalog.labels[newPractice.mechanism!] ?? "").toLowerCase()}, which the engine now puts lower. ${newPractice.reason.text}`, stopKey: newPractice.key, mechanism: newPractice.mechanism });
  }
  for (const stop of ahead(after)) {
    const old = was.get(stop.key);
    if (switched && stop.key === newPractice.key) continue;
    if (!old && stop.kind !== "lesson") out.push({ kind: "added", text: `Added ${describe(stop, catalog)}. ${stop.reason.text}`, stopKey: stop.key, mechanism: stop.mechanism });
  }
  for (const stop of after.stops) {
    const old = was.get(stop.key);
    if (stop.state === "placed-out" && old && old.state !== "placed-out") {
      out.push({ kind: "placed-out", text: `${describe(stop, catalog)}: ${stop.reason.text}`, stopKey: stop.key });
    }
  }
  for (const stop of ahead(before)) {
    if (now.has(stop.key) || stop.kind === "lesson" || stop.kind === "explore" || (switched && stop.key === oldPractice.key)) continue;
    const text = stop.kind === "repair" ? `Removed ${describe(stop, catalog)}: your answers since show it.`
      : stop.kind === "review" ? `Done reviewing ${(catalog.labels[stop.mechanism!] ?? stop.mechanism!).toLowerCase()}.`
        : `Removed ${describe(stop, catalog)}: you've shown it.`;
    out.push({ kind: "removed", text, stopKey: stop.key, mechanism: stop.mechanism });
  }
  // Big jumps forward (a lesson moved up 3+ places) are worth a line.
  const posBefore = new Map(ahead(before).filter((s) => s.kind === "lesson").map((s, i) => [s.key, i]));
  ahead(after).filter((s) => s.kind === "lesson").forEach((stop, i) => {
    const old = posBefore.get(stop.key);
    if (old !== undefined && old - i >= 3) out.push({ kind: "moved-up", text: `Moved ${describe(stop, catalog)} up ${old - i} places. ${stop.reason.text}`, stopKey: stop.key });
  });
  return out;
}

/**
 * `now` (optional) is the time the final plan is for. Replays leave it out, so
 * every frame uses its own event's time; the live site passes the clock, so a
 * review comes due while you're away even with no new answers.
 */
export function timeline(catalog: EngineCatalog, events: readonly ProgressEvent[], now?: number): Timeline {
  const tracer = new Tracer(catalog);
  const changes: Change[] = [];
  const frames: Frame[] = [];
  const make = (index: number, at: number) => plan({ catalog, events: events.slice(0, index + 1), knowledge: tracer.knowledge, profile: tracer.currentProfile(), now: at });
  let current = plan({ catalog, events: [], knowledge: tracer.knowledge, profile: null, now: events[0]?.at ?? 0 });
  frames.push({ event: -1, at: events[0]?.at ?? 0, plan: current });

  events.forEach((event, index) => {
    const observations = tracer.push(event);
    if (QUIET.has(event.type)) return;
    const next = make(index, event.at);
    const evidence = observations.map((o) => ({ mechanism: o.mechanism, before: o.before, after: o.after, correct: o.correct, source: o.source }));
    if (event.type === "profile.set") {
      const first = next.next ? catalog.lessons.find((l) => l.id === next.next!.lessonId)?.title : undefined;
      const extras = next.extras.length ? ` ${next.extras.length} math-heavy extras stay optional for now.` : "";
      changes.push({ at: event.at, event: index, kind: "profile", evidence: [], text: `Built your path from your answers: ${next.lessons.total} lessons${first ? `, starting with ${first}` : ""}.${extras}` });
    }
    // A new profile reorders everything; the line above says so once.
    const diff = event.type === "profile.set" ? [] : diffPlans(current, next, catalog);
    for (const change of diff) changes.push({ ...change, at: event.at, event: index, evidence: evidence.filter((e) => !change.mechanism || e.mechanism === change.mechanism) });
    if (diff.length || event.type === "profile.set" || observations.length) frames.push({ event: index, at: event.at, plan: next });
    current = next;
  });
  const lastAt = events.at(-1)?.at ?? 0;
  const final = now !== undefined && now > lastAt && events.length > 0 ? make(events.length - 1, now) : current;
  return { changes, frames, tracer, final };
}
