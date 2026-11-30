/**
 * This session: the first stops of your path that fit the time you said you
 * have (the intake's pace). Repairs, practice and reviews before a lesson
 * come with it, so a session never skips the fix it needs.
 *
 * Lessons per session are a planning choice, not a timing claim: 10-minute
 * sessions get one lesson, hour-long sessions three, and the weekend course
 * spreads what's left over the days until Sunday night.
 */
import type { LearningPlan } from "../onboarding";
import { weekendDailyTarget } from "../onboarding";
import type { Plan, PlanStop } from "./planner";

export const LESSONS_PER_SESSION = { "ten-minute": 1, hour: 3 } as const;

export function lessonsThisSession(plan: Plan, pace: Pick<LearningPlan, "pace" | "deadline"> | null, now: number): number {
  if (!pace || pace.pace === "ten-minute") return LESSONS_PER_SESSION["ten-minute"];
  if (pace.pace === "hour") return LESSONS_PER_SESSION.hour;
  const left = plan.lessons.total - plan.lessons.done - plan.lessons.placedOut;
  return pace.deadline ? Math.max(1, weekendDailyTarget(pace.deadline, now, left)) : LESSONS_PER_SESSION.hour;
}

/** Upcoming stops up to and including this session's last lesson. */
export function sessionStops(plan: Plan, lessons: number): PlanStop[] {
  const out: PlanStop[] = [];
  let count = 0;
  for (const stop of plan.stops) {
    if (stop.state !== "next" && stop.state !== "ahead") continue;
    out.push(stop);
    if (stop.kind === "lesson" && ++count >= lessons) break;
  }
  return out;
}
