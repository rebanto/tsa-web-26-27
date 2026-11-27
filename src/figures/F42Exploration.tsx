import { useState } from "react";
import { useValidPrediction } from "../components/lesson/PredictChoice";
import { MACHINES, playBandit, PULLS } from "./f42-exploration";

export function F42Exploration({ lessonId }: { lessonId: string }) {
  const unlocked = useValidPrediction(lessonId, 2) !== null;
  const [choice, setChoice] = useState(0);
  const [rate, setRate] = useState<number | null>(null);
  const { machines, explorations, newWins } = playBandit((rate ?? 0) / 100, rate === null ? 0 : PULLS);

  return (
    <>
      <fieldset className="experiment__controls" disabled={!unlocked} aria-label="Set the chance of exploring">
        <label>Exploration chance
          <select value={choice} onChange={(event) => setChoice(Number(event.target.value))}>
            {[0, 10, 30, 60, 100].map((value) => <option key={value} value={value}>{value}%</option>)}
          </select>
        </label>
        <button className="button" type="button" onClick={() => setRate(choice)}>Run {PULLS} pulls</button>
      </fieldset>
      <p role="status">{rate === null ? "One starting pull per machine." :
        `At ${rate}%: ${explorations} random picks and ${newWins} points in ${PULLS} new pulls.`}</p>
      <table className="experiment__table">
        <caption>Observed results, including starting pulls</caption>
        <thead><tr>
          <th scope="col">Machine</th><th scope="col" className="number">Pulls</th>
          <th scope="col" className="number">Points</th><th scope="col" className="number">Points per pull</th>
        </tr></thead>
        <tbody>{machines.map(({ name, pulls, wins }) => (
          <tr key={name}>
            <th scope="row">{name}</th><td className="number">{pulls}</td><td className="number">{wins}</td>
            <td className="number">{(wins / pulls).toFixed(2)}</td>
          </tr>
        ))}</tbody>
      </table>
      {rate !== null && <p>True win chances: {MACHINES.map(({ name, chance }) => `${name} ${chance * 100}%`).join(", ")}.</p>}
    </>
  );
}
