import { completedLessons } from "./selectors";
import { engineTimeline } from "./engine/client";
import type { ProgressEvent } from "./contracts/events";
import type { Section } from "./contracts/vocab";

export const ONBOARDING_KEY = "show-your-work:onboarding:v1";
export type Pace = "ten-minute" | "hour" | "weekend";
export type StartingPoint = "beginning" | "tools";

export const PACES: Record<Pace, { label: string; detail: string }> = {
  "ten-minute": { label: "10-minute sessions", detail: "One lesson or a few puzzles per day." },
  hour: { label: "Hour-long sessions", detail: "Complete one section per session." },
  weekend: { label: "Weekend course", detail: "Finish the whole course by Sunday night." },
};

export interface OnboardingChoices {
  pace: Pace;
  start: StartingPoint;
}

export type LearningPlan = OnboardingChoices & { deadline: number | null };


/** Find Sunday at 23:59 in the learner's local time, including across DST. */
export function weekendDeadline(now: Date): number {
  const sunday = new Date(now);
  sunday.setDate(sunday.getDate() + (7 - sunday.getDay()) % 7);
  sunday.setHours(23, 59, 0, 0);
  if (sunday <= now) sunday.setDate(sunday.getDate() + 7);
  return sunday.getTime();
}

export function createLearningPlan(choices: OnboardingChoices, now: Date, previous?: LearningPlan | null): LearningPlan {
  return {
    ...choices,
    deadline: choices.pace === "weekend" ? previous?.deadline ?? weekendDeadline(now) : null,
  };
}

const HOUR = 60 * 60 * 1000;
const MINUTE = 60 * 1000;
type TokenMood = "calm" | "impatient" | "angry";

/** Spread the remaining lessons over local calendar days, including today. */
export function weekendDailyTarget(deadline: number, now: number, lessonsLeft: number): number {
  const localDay = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const daysLeft = (localDay(new Date(deadline)) - localDay(new Date(now))) / (24 * HOUR);
  return Math.ceil(lessonsLeft / Math.max(1, daysLeft + 1));
}

export function weekendStatus(deadline: number, now: number, done: number, total: number): {
  remaining: number;
  mood: TokenMood;
} {
  const remaining = Math.max(0, deadline - now);
  if (done >= total) return { remaining, mood: "calm" };

  // A nearly finished course can stay calm longer than a largely unfinished one.
  const unfinished = (total - done) / total;
  if (remaining <= HOUR || (remaining <= 6 * HOUR && unfinished >= 0.25)) {
    return { remaining, mood: "angry" };
  }
  if (remaining <= 12 * HOUR || (remaining <= 36 * HOUR && unfinished >= 0.5)) {
    return { remaining, mood: "impatient" };
  }
  return { remaining, mood: "calm" };
}

export function timeLeft(remaining: number): string {
  if (remaining <= 0) return "Time's up";
  if (remaining < MINUTE) return "Less than a minute left";
  const minutes = Math.floor(remaining / MINUTE);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  const remainingMinutes = minutes % 60;
  if (days > 0) return `${days} ${days === 1 ? "day" : "days"}, ${remainingHours} ${remainingHours === 1 ? "hour" : "hours"} left`;
  if (hours > 0) return `${hours} ${hours === 1 ? "hour" : "hours"}, ${remainingMinutes} ${remainingMinutes === 1 ? "minute" : "minutes"} left`;
  return `${minutes} ${minutes === 1 ? "minute" : "minutes"} left`;
}

/** A Tools start moves Fundamentals later in the path if the learner still needs it. */
export function planPath<T extends { section: Section }>(path: readonly T[], start: StartingPoint): readonly T[] {
  if (start === "beginning") return path;
  const firstTool = path.findIndex(({ section }) => section === "tools");
  return firstTool > 0 ? [...path.slice(firstTool), ...path.slice(0, firstTool)] : path;
}

/**
 * The next lesson. In the browser the adaptive engine decides (its first
 * lesson stop that isn't done or placed out); elsewhere, the plain course order.
 */
export function nextLesson<T extends { id: string; section: Section }>(path: readonly T[], events: readonly ProgressEvent[], plan: Pick<LearningPlan, "start"> | null, useEngine = true) {
  const engine = useEngine ? engineTimeline(events) : null;
  if (engine) {
    const ids = new Set(path.map((l) => l.id));
    const stop = engine.final.stops.find((s) => s.kind === "lesson" && (s.state === "next" || s.state === "ahead") && ids.has(s.lessonId));
    return stop ? path.find((l) => l.id === stop.lessonId) : undefined;
  }
  const done = completedLessons(events);
  return planPath(path, plan?.start ?? "beginning").find((lesson) => !done.has(lesson.id));
}

export function needsLearningSetup(events: readonly ProgressEvent[], plan: Pick<LearningPlan, "start"> | null): boolean {
  if (events.some((event) => event.type === "profile.set")) return false;
  return !plan && !events.some((event) => event.type === "lesson.completed" || event.type === "ethics.ruling" || (event.type === "check.answered" && event.lessonId !== "home-warmup"));
}

let cachedRaw: string | null = null;
let cachedPlan: LearningPlan | null = null;

function parsePlan(raw: string): LearningPlan | null {
  const plan = JSON.parse(raw) as Partial<LearningPlan> | null;
  if (!plan) return null;
  if (plan.pace !== "ten-minute" && plan.pace !== "hour" && plan.pace !== "weekend") return null;
  if (plan.start !== "beginning" && plan.start !== "tools") return null;
  if (plan.pace === "weekend"
    ? typeof plan.deadline !== "number" || !Number.isFinite(new Date(plan.deadline).getTime()) || plan.deadline <= 0
    : plan.deadline !== null) return null;
  return plan as LearningPlan;
}

export function readLearningPlan(): LearningPlan | null {
  try {
    const raw = window.localStorage.getItem(ONBOARDING_KEY);
    if (raw !== cachedRaw) {
      cachedPlan = raw === null ? null : parsePlan(raw);
      cachedRaw = raw;
    }
    return cachedPlan;
  } catch {
    return null;
  }
}

export function subscribeLearningPlan(notify: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === ONBOARDING_KEY || event.key === null) notify();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("pageshow", notify);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pageshow", notify);
  };
}

export function saveLearningPlan(plan: LearningPlan): void {
  try {
    window.localStorage.setItem(ONBOARDING_KEY, JSON.stringify(plan));
  } catch {
    // The learner can finish setup and open a lesson without storage.
  }
}
