import { useState } from "react";
import { useValidPrediction } from "../components/lesson/PredictChoice";
import { BASELINE, inspectReadings, READINGS } from "./f40-anomalies";

export function F40Anomalies({ lessonId }: { lessonId: string }) {
  const unlocked = useValidPrediction(lessonId, 2) !== null;
  const [choice, setChoice] = useState(2);
  const [cutoff, setCutoff] = useState(4);
  const { mean, rows, falseAlarms, missedFaults } = inspectReadings(BASELINE, READINGS, cutoff);

  return (
    <>
      <fieldset className="experiment__controls" disabled={!unlocked} aria-label="Change the flagging rule">
        <label>Cutoff (°C)
          <select value={choice} onChange={(event) => setChoice(Number(event.target.value))}>
            {[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <button className="button" type="button" onClick={() => setCutoff(choice)}>Apply cutoff</button>
      </fieldset>
      <p role="status">At {cutoff}°C: {falseAlarms} {falseAlarms === 1 ? "false alarm" : "false alarms"}, {missedFaults} {missedFaults === 1 ? "missed fault" : "missed faults"}.</p>
      <table className="experiment__table">
        <caption>Baseline average: {mean}°C</caption>
        <thead><tr>
          <th scope="col" className="number">Reading (°C)</th><th scope="col" className="number">Gap (°C)</th>
          <th scope="col">Flagged?</th><th scope="col">Test notes</th>
        </tr></thead>
        <tbody>{rows.map(({ value, score, flagged, fault }) => (
          <tr key={value}>
            <td className="number">{value}</td><td className="number">{score}</td>
            <td data-active={flagged || undefined}>{flagged ? "Yes" : "No"}</td><td>{fault ? "Fault" : "Working"}</td>
          </tr>
        ))}</tbody>
      </table>
    </>
  );
}
