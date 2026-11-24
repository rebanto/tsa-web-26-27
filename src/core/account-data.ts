import { z } from "zod";
import { ProgressEvent } from "./contracts/events";

export const AVATARS = ["orbit", "spark", "grid", "wave"] as const;
export const LearningProfile = z.strictObject({
  displayName: z.string().trim().min(1, "Enter a display name.").max(32, "Use 32 characters or fewer."),
  avatar: z.enum(AVATARS),
});
export type LearningProfile = z.infer<typeof LearningProfile>;
export const DEFAULT_PROFILE: LearningProfile = { displayName: "AI Explorer", avatar: "orbit" };

/** Stable event identity across browsers; object insertion order is irrelevant. */
export function eventKey(event: ProgressEvent): string {
  const valid = ProgressEvent.parse(event);
  return JSON.stringify(Object.fromEntries(Object.entries(valid).sort(([a], [b]) => a.localeCompare(b))));
}

/** Append-only reconciliation: distinct attempts remain, exact copies don't. */
export function mergeProgress(...histories: readonly (readonly ProgressEvent[])[]): ProgressEvent[] {
  const events = new Map<string, ProgressEvent>();
  for (const history of histories) {
    for (const event of history) {
      const valid = ProgressEvent.parse(event);
      events.set(eventKey(valid), valid);
    }
  }
  return [...events.entries()].sort(([ka, a], [kb, b]) => a.at - b.at || ka.localeCompare(kb)).map(([, event]) => event);
}
