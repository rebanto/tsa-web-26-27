/**
 * Picks a Human or AI? round: about half people, half model, at most one passage per group
 * (so two excerpts of the same book never share a round), shuffled without long runs.
 */
import type { PlayItem } from "./catalog";

export type Rng = () => number;

/** Small seeded generator so tests and replays are deterministic. */
export function seededRng(seed: number): Rng {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(list: readonly T[], rng: Rng): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

/** One random item from each of `count` random groups. */
function pickByGroup(items: readonly PlayItem[], count: number, rng: Rng): PlayItem[] {
  const groups = new Map<string, PlayItem[]>();
  for (const item of items) groups.set(item.group, [...(groups.get(item.group) ?? []), item]);
  return shuffle([...groups.values()], rng)
    .slice(0, count)
    .map((members) => members[Math.floor(rng() * members.length)]!);
}

export function longestRun(items: readonly PlayItem[]): number {
  let best = 0;
  let run = 0;
  items.forEach((item, index) => {
    run = index > 0 && items[index - 1]!.answer === item.answer ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}

export const ROUND_SIZE = 10;
export const MAX_RUN = 3;

export function groupCount(items: readonly PlayItem[], answer: PlayItem["answer"]): number {
  return new Set(items.filter((item) => item.answer === answer).map((item) => item.group)).size;
}

export function buildRound(catalog: readonly PlayItem[], rng: Rng, size = ROUND_SIZE): PlayItem[] {
  const humanGroups = groupCount(catalog, "human");
  const aiGroups = groupCount(catalog, "ai");
  const total = Math.min(size, humanGroups + aiGroups);
  // Four or five people per ten items, so counting answers doesn't give the last ones away.
  const wantHuman = Math.round(total * 0.4) + Math.floor(rng() * 2);
  const humans = Math.max(total - aiGroups, Math.min(wantHuman, humanGroups));
  const picked = [
    ...pickByGroup(catalog.filter((item) => item.answer === "human"), humans, rng),
    ...pickByGroup(catalog.filter((item) => item.answer === "ai"), total - humans, rng),
  ];
  let order = shuffle(picked, rng);
  for (let attempt = 0; attempt < 50 && longestRun(order) > MAX_RUN; attempt++) order = shuffle(picked, rng);
  return order;
}
