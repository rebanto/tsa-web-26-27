import { useState } from "react";
import { BLOCKS, GOAL, START, findPlan, isClear, moveFor, satisfies, stacks, apply, type Block, type Place, type State } from "./f33-planning";

const PLAN = findPlan(START, GOAL);

export function F33Planning() {
  const [state, setState] = useState<State>(START);
  const [moves, setMoves] = useState(0);
  const [held, setHeld] = useState<Block | null>(null);
  const [message, setMessage] = useState("");
  const [showPlan, setShowPlan] = useState(false);
  const done = satisfies(state, GOAL);

  function reset() {
    setState(START);
    setMoves(0);
    setHeld(null);
    setMessage("");
    setShowPlan(false);
  }

  function pick(block: Block) {
    if (done) return;
    if (held === null) {
      if (!isClear(state, block)) {
        setMessage(`${block} has a block on top, so it can’t move yet.`);
        return;
      }
      setHeld(block);
      setMessage(`Holding ${block}. Tap another top block or the table.`);
      return;
    }
    if (held === block) {
      setHeld(null);
      setMessage("Put down.");
      return;
    }
    place(block);
  }

  function place(to: Place) {
    if (held === null) return;
    const action = moveFor(state, held, to);
    if (!action) {
      setMessage(to === "table" ? `${held} is already on the table.` : `${to} has a block on top, so nothing can go on it.`);
      return;
    }
    const next = apply(state, action);
    setState(next);
    setMoves((n) => n + 1);
    setHeld(null);
    setMessage(`${action.name}.${satisfies(next, GOAL) ? " Goal reached." : ""}`);
  }

  const goalFacts = new Set<string>(GOAL);
  return (
    <div className="sl-demo">
      <p><strong>Goal:</strong> A on B, and B on C (a tower with C at the bottom).</p>
      <div className="sl-table-top" role="group" aria-label="Blocks on the table">
        {stacks(state).map((stack) => (
          <div className="sl-stack" key={stack[0]}>
            {stack.map((block) => (
              <button
                key={block}
                type="button"
                className="sl-block"
                aria-pressed={held === block}
                aria-label={`Block ${block}${isClear(state, block) ? "" : ", covered"}`}
                onClick={() => pick(block)}
              >{block}</button>
            ))}
          </div>
        ))}
      </div>
      <div className="sl-row">
        <button type="button" className="button" disabled={held === null} onClick={() => place("table")}>Put on the table</button>
        <button type="button" className="button" onClick={reset}>Start over</button>
      </div>
      <div className="sl-readout" role="status">
        <p><strong>Your moves: {moves}</strong>{done && " · Goal reached"}</p>
        {message && <p>{message}</p>}
      </div>
      <div>
        <p className="sl-note">Facts that are true now (goal facts highlighted):</p>
        <ul className="sl-facts">
          {[...state].sort().map((fact) => <li key={fact} data-goal={goalFacts.has(fact) || undefined}>{fact}</li>)}
        </ul>
      </div>
      {showPlan && PLAN ? (
        <div>
          <p><strong>The planner’s plan: {PLAN.plan.length} moves.</strong> It checked {PLAN.checked} states to find it.</p>
          <ol className="sl-plan">
            {PLAN.plan.map((action) => (
              <li key={action.name}>
                <strong>{action.name}</strong>
                <br /><span className="sl-note">Needs: {action.pre.join(", ")}</span>
                <br /><span className="sl-note">Adds: {action.add.join(", ")} · Removes: {action.del.join(", ")}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <div className="sl-row"><button type="button" className="button" data-variant="primary" onClick={() => setShowPlan(true)}>Run the planner</button></div>
      )}
      <p className="sl-note">Blocks: {BLOCKS.join(", ")}. Tap a top block to pick it up, then tap where it goes.</p>
    </div>
  );
}
