/**
 * SAMPLE FIXTURE progress, covering every event type, so the Progress page can
 * be built before real lessons exist (WP6.2). This is NOT the Sample Student
 * Profile judges see; WP6.2 builds that dataset against the shipped lessons.
 */
import type { ProgressEvent } from "../core/contracts/events";

const t0 = Date.UTC(2026, 11, 1, 15, 0, 0);
const minutes = (n: number) => t0 + n * 60_000;

export const sampleProgressEvents: ProgressEvent[] = [
  { type: "check.answered", at: minutes(0), lessonId: "sample-fundamentals", checkId: "sample-mc", confidence: 0.95, correct: true },
  { type: "check.answered", at: minutes(2), lessonId: "sample-fundamentals", checkId: "sample-spot", confidence: 0.75, correct: false },
  { type: "lesson.completed", at: minutes(3), lessonId: "sample-fundamentals", section: "fundamentals" },
  { type: "check.answered", at: minutes(10), lessonId: "sample-tools", checkId: "sample-sort", confidence: 0.5, correct: true },
  {
    type: "ethics.ruling",
    at: minutes(12),
    lessonId: "sample-tools",
    checkId: "sample-ruling",
    lenses: ["disclosure", "verification"],
    initialCall: "Sample call 1",
    finalCall: "Sample call 2",
  },
  { type: "lesson.completed", at: minutes(13), lessonId: "sample-tools", section: "tools" },
  { type: "badge.earned", at: minutes(14), badgeId: "sample-badge" },
];
