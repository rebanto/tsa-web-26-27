import { useState } from "react";
import { useValidPrediction } from "../components/lesson/PredictChoice";
import { FAR_EXIT, GRID, NEAR_EXIT, NEAR_REWARD, planRoute, START } from "./f41-rewards";

const farRewards = [2, 4, 6, 8, 10, 12];

export function F41Rewards({ lessonId }: { lessonId: string }) {
  const unlocked = useValidPrediction(lessonId, 2) !== null;
  const [choice, setChoice] = useState(12);
  const [reward, setReward] = useState(4);
  const { values, policy, route } = planRoute(reward);
  const exit = route.at(-1) === FAR_EXIT ? "Far exit" : "Near exit";

  return (
    <>
      <fieldset className="experiment__controls" disabled={!unlocked} aria-label="Change the far exit reward">
        <label>Far exit reward
          <select value={choice} onChange={(event) => setChoice(Number(event.target.value))}>
            {farRewards.map((value) => <option key={value} value={value}>+{value}</option>)}
          </select>
        </label>
        <button className="button" type="button" onClick={() => setReward(choice)}>Replan route</button>
      </fieldset>
      <table className="experiment__table experiment__table--grid">
        <caption>Best moves on the grid</caption>
        <tbody>{GRID.map((row, index) => (
          <tr key={index}>{row.map((square) => {
            const move = policy[square];
            return (
              <td key={square} data-active={route.includes(square) || undefined}>
                {square === START && "Start "}
                {square === NEAR_EXIT && <>Near exit<br />+{NEAR_REWARD}</>}
                {square === FAR_EXIT && <>Far exit<br />+{reward}</>}
                {move && <>
                  <span className="experiment__arrow" aria-hidden="true">{move.arrow}</span>
                  <span className="visually-hidden">Move {move.name}</span>
                </>}
              </td>
            );
          })}</tr>
        ))}</tbody>
      </table>
      <p role="status">{exit} in {route.length - 1} {route.length === 2 ? "move" : "moves"}. Start value: {values[START]!.toFixed(2)} points.</p>
    </>
  );
}
