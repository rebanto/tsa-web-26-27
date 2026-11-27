/**
 * F33: a tiny STRIPS-style planner for three blocks.
 *
 * A state is a set of facts such as "A on table" or "C is clear". An action
 * has preconditions (facts that must be true first), an add list (facts it
 * makes true) and a delete list (facts it makes false). The planner searches
 * breadth-first over states, so the first plan it finds uses the fewest moves.
 */

export const BLOCKS = ["A", "B", "C"] as const;
export type Block = (typeof BLOCKS)[number];
export type Place = Block | "table";
export type Fact = `${Block} on ${Place}` | `${Block} is clear`;

export interface Action {
  block: Block;
  from: Place;
  to: Place;
  name: string;
  pre: Fact[];
  add: Fact[];
  del: Fact[];
}

export type State = ReadonlySet<Fact>;

const on = (block: Block, place: Place): Fact => `${block} on ${place}`;
const clear = (block: Block): Fact => `${block} is clear`;

/** Every move of one block from one place to another, written as STRIPS operators. */
export const ACTIONS: readonly Action[] = BLOCKS.flatMap((block) =>
  ([...BLOCKS, "table"] as Place[]).flatMap((from) =>
    ([...BLOCKS, "table"] as Place[]).flatMap((to): Action[] => {
      if (from === block || to === block || from === to) return [];
      const pre: Fact[] = [on(block, from), clear(block)];
      const add: Fact[] = [on(block, to)];
      const del: Fact[] = [on(block, from)];
      if (to !== "table") {
        pre.push(clear(to));
        del.push(clear(to));
      }
      if (from !== "table") add.push(clear(from));
      const name = `Move ${block} from ${from === "table" ? "the table" : from} to ${to === "table" ? "the table" : to}`;
      return [{ block, from, to, name, pre, add, del }];
    }),
  ),
);

/** C sits on A. A and B are on the table. */
export const START: State = new Set<Fact>([on("C", "A"), on("A", "table"), on("B", "table"), clear("C"), clear("B")]);
/** A tower: A on B, B on C. */
export const GOAL: readonly Fact[] = [on("A", "B"), on("B", "C")];

export const applicable = (state: State, action: Action) => action.pre.every((fact) => state.has(fact));

/** New state = (state − delete list) + add list. */
export function apply(state: State, action: Action): State {
  const next = new Set(state);
  for (const fact of action.del) next.delete(fact);
  for (const fact of action.add) next.add(fact);
  return next;
}

export const satisfies = (state: State, goal: readonly Fact[]) => goal.every((fact) => state.has(fact));
const keyOf = (state: State) => [...state].sort().join("|");

export interface PlanResult {
  plan: Action[];
  /** States taken off the queue and checked, including the start. */
  checked: number;
}

/** Breadth-first search over states. Returns null when no plan exists. */
export function findPlan(start: State, goal: readonly Fact[]): PlanResult | null {
  const queue: { state: State; plan: Action[] }[] = [{ state: start, plan: [] }];
  const seen = new Set([keyOf(start)]);
  let checked = 0;
  while (queue.length > 0) {
    const { state, plan } = queue.shift()!;
    checked++;
    if (satisfies(state, goal)) return { plan, checked };
    for (const action of ACTIONS) {
      if (!applicable(state, action)) continue;
      const next = apply(state, action);
      const key = keyOf(next);
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push({ state: next, plan: [...plan, action] });
    }
  }
  return null;
}

/** Bottom-to-top stacks, for drawing. Stacks are ordered by their bottom block. */
export function stacks(state: State): Block[][] {
  const bottoms = BLOCKS.filter((block) => state.has(on(block, "table")));
  return bottoms.map((bottom) => {
    const stack: Block[] = [bottom];
    for (;;) {
      const top = stack.at(-1)!;
      const above = BLOCKS.find((block) => state.has(on(block, top)));
      if (!above) return stack;
      stack.push(above);
    }
  });
}

/** Where a block sits, for the readout. */
export const placeOf = (state: State, block: Block): Place =>
  ([...BLOCKS, "table"] as Place[]).find((place) => state.has(on(block, place)))!;

export const isClear = (state: State, block: Block) => state.has(clear(block));

/** The action that moves `block` onto `to` from where it sits now, if that move is allowed. */
export function moveFor(state: State, block: Block, to: Place): Action | undefined {
  const from = placeOf(state, block);
  const action = ACTIONS.find((a) => a.block === block && a.from === from && a.to === to);
  return action && applicable(state, action) ? action : undefined;
}
