import { describe, expect, it } from "vitest";
import {
  createLearningPlan, nextLesson, planPath, timeLeft, weekendDailyTarget, weekendDeadline, weekendStatus,
} from "../src/core/onboarding";

const hour = 60 * 60 * 1000;

describe("onboarding pace", () => {
  it("selects the same next unfinished lesson for each starting point", () => {
    const path = [{ id: "f1", section: "fundamentals" }, { id: "t1", section: "tools" }] as const;
    expect(nextLesson(path, [], null)).toEqual(path[0]);
    expect(nextLesson(path, [], { start: "tools" })).toEqual(path[1]);
    const event = { type: "lesson.completed", lessonId: "t1", section: "tools", at: 42 } as const;
    expect(nextLesson(path, [event], { start: "tools" })).toEqual(path[0]);
    expect(nextLesson([], [], null)).toBeUndefined();
  });

  it("uses the chosen pace and keeps an existing weekend deadline when the plan is edited", () => {
    const saturday = new Date(2026, 10, 28, 13);
    const choices = { pace: "weekend", start: "beginning" } as const;
    const plan = createLearningPlan(choices, saturday);
    expect(plan.deadline).toBe(weekendDeadline(saturday));
    const monday = new Date(2026, 10, 30, 8);
    expect(createLearningPlan({ ...choices, start: "tools" }, monday, plan).deadline).toBe(plan.deadline);
    expect(createLearningPlan({ ...choices, pace: "hour" }, monday, plan).deadline).toBeNull();
  });

  it("moves Tools to the front but keeps the whole course reachable", () => {
    const path = [{ section: "fundamentals" }, { section: "tools" }, { section: "ethics" }] as const;
    expect(planPath(path, "beginning")).toEqual(path);
    expect(planPath(path, "tools")).toEqual([path[1], path[2], path[0]]);
    expect(planPath([path[0]], "tools")).toEqual([path[0]]);
  });
});

describe("weekend plan", () => {
  it("uses the next local Sunday at 23:59, including the same Sunday before the deadline", () => {
    const sunday = new Date(2026, 10, 29, 23, 59).getTime();
    expect(weekendDeadline(new Date(2026, 10, 23, 8))).toBe(sunday);
    expect(weekendDeadline(new Date(2026, 10, 29, 23, 58))).toBe(sunday);
    expect(weekendDeadline(new Date(sunday))).toBe(new Date(2026, 11, 6, 23, 59).getTime());
  });

  it("keeps the local deadline through an offset change", () => {
    const deadline = new Date(weekendDeadline(new Date(2027, 2, 12, 12)));
    expect([deadline.getDay(), deadline.getDate(), deadline.getHours(), deadline.getMinutes()]).toEqual([0, 14, 23, 59]);
  });

  it("splits remaining work across calendar days and puts any overdue work on today", () => {
    const deadline = new Date(2027, 2, 14, 23, 59).getTime();
    expect(weekendDailyTarget(deadline, new Date(2027, 2, 13, 15).getTime(), 9)).toBe(5);
    expect(weekendDailyTarget(deadline, new Date(2027, 2, 14, 18).getTime(), 9)).toBe(9);
    expect(weekendDailyTarget(deadline, new Date(2027, 2, 15, 8).getTime(), 9)).toBe(9);
  });

  it("escalates as time runs short and accounts for work still left", () => {
    const deadline = new Date(2026, 10, 29, 23, 59).getTime();
    expect(weekendStatus(deadline, deadline - 40 * hour, 1, 10)).toEqual({ remaining: 40 * hour, mood: "calm" });
    expect(weekendStatus(deadline, deadline - 24 * hour, 1, 10).mood).toBe("impatient");
    expect(weekendStatus(deadline, deadline - 24 * hour, 9, 10).mood).toBe("calm");
    expect(weekendStatus(deadline, deadline - hour, 1, 10).mood).toBe("angry");
    expect(weekendStatus(deadline, deadline - 4 * hour, 9, 10).mood).toBe("impatient");
    expect(weekendStatus(deadline, deadline + hour, 9, 10)).toEqual({ remaining: 0, mood: "angry" });
    expect(weekendStatus(deadline, deadline + hour, 10, 10).mood).toBe("calm");
  });

  it("formats the countdown without displaying a negative duration", () => {
    expect(timeLeft(28 * hour)).toBe("1 day, 4 hours left");
    expect(timeLeft(2 * hour + 5 * 60_000)).toBe("2 hours, 5 minutes left");
    expect(timeLeft(61_000)).toBe("1 minute left");
    expect(timeLeft(59_000)).toBe("Less than a minute left");
    expect(timeLeft(0)).toBe("Time's up");
  });
});
