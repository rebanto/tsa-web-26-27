/**
 * Levels: a name for how far your XP has taken you. Pure presentation over
 * total XP (scoring.ts is still the only thing that awards XP).
 *
 * Each level needs a little more than the last (+100 XP per step), so early
 * levels come quickly and later ones mean more. With 100 XP for a right first
 * answer, Level 2 is three right answers away.
 */
export interface Level {
  /** 1-based. */
  n: number;
  name: string;
  /** Total XP where this level starts. */
  from: number;
}

const NAMES = ["Curious", "Tinkerer", "Tester", "Debugger", "Builder", "Fact-checker", "Analyst", "Researcher", "Mentor", "Show-your-work"] as const;

/** Level n starts at 300 + 400 + … for the steps before it (0, 300, 700, 1200, …). */
export const LEVELS: readonly Level[] = NAMES.map((name, i) => ({
  n: i + 1,
  name,
  from: Array.from({ length: i }, (_, k) => 300 + k * 100).reduce((sum, step) => sum + step, 0),
}));

export interface LevelStatus {
  level: Level;
  next?: Level;
  /** XP earned inside this level, and the XP the level spans (0 at the top). */
  into: number;
  span: number;
}

export function levelFor(xp: number): LevelStatus {
  const total = Math.max(0, xp);
  let index = 0;
  while (index + 1 < LEVELS.length && LEVELS[index + 1]!.from <= total) index += 1;
  const level = LEVELS[index]!;
  const next = LEVELS[index + 1];
  return { level, next, into: total - level.from, span: next ? next.from - level.from : 0 };
}
