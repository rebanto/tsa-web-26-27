import { seededRandom } from "./classifier";

export const MACHINES = [
  { name: "A", chance: 0.4, firstReward: 1 },
  { name: "B", chance: 0.8, firstReward: 0 },
  { name: "C", chance: 0.2, firstReward: 0 },
] as const;

export const PULLS = 30;
// A worked replay where the agent revisits and learns to favor B at 30%.
const SEED = 1;

export function playBandit(epsilon: number, pulls = PULLS, seed = SEED) {
  const random = seededRandom(seed);
  const machines = MACHINES.map(({ name, firstReward }) => ({ name, pulls: 1, wins: Number(firstReward) }));
  const mean = (machine: (typeof machines)[number]) => machine.wins / machine.pulls;
  let explorations = 0;

  for (let turn = 0; turn < pulls; turn++) {
    // Consume the same three draws every turn, even when the random choice is unused.
    const explore = random() < epsilon;
    const randomIndex = Math.floor(random() * machines.length);
    const result = random();
    const bestIndex = machines.reduce((best, machine, index) => mean(machine) > mean(machines[best]!) ? index : best, 0);
    const index = explore ? randomIndex : bestIndex;
    const selected = machines[index]!;
    selected.pulls++;
    if (result < MACHINES[index]!.chance) selected.wins++;
    if (explore) explorations++;
  }

  const total = machines.reduce((sum, machine) => sum + machine.wins, 0);
  return { machines, explorations, newWins: total - 1 };
}
