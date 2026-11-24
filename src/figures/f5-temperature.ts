/**
 * F5 figure 4.5: shapes and display helpers. Every number comes from a
 * recorded temperature scan (src/core/contracts/temperature-scan.ts); nothing
 * here computes a probability. The slider moves between recorded rows only.
 */
import type { TemperatureScan } from "../core/contracts/temperature-scan";

/** The recordings the figure shows, in picker order, with a short label for each. */
export const F5_PROMPTS = [
  { id: "f5-temperature-learn", label: "Students learn best when they" },
  { id: "f5-temperature-subject", label: "My favorite school subject is" },
  { id: "f5-temperature-paris", label: "The capital of France is" },
] as const;

export interface TemperatureView {
  candidates: string[];
  rows: { temperature: number; p: number[]; rest: number }[];
}

/** Only what the island needs: tokens, recorded probabilities and recorded remainders. */
export function temperatureView(scan: TemperatureScan): TemperatureView {
  return {
    candidates: scan.scan.candidates.map((c) => c.token),
    rows: scan.scan.rows.map(({ temperature, p, rest }) => ({ temperature, p, rest })),
  };
}

/** One shared position on the slider, so switching prompts keeps the temperature. */
let index = 0;
const listeners = new Set<() => void>();
export const temperatureStore = {
  get: () => index,
  set(next: number) {
    if (next === index) return;
    index = next;
    for (const listener of listeners) listener();
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

/** "0.2" not "0.20"; "1" stays "1". */
export const showTemperature = (t: number): string => String(t);
