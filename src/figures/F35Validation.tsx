import { useMemo, useState } from "react";
import { CANDIDATE_STEPS, TEST_SIZE, VALIDATION_SIZES, makeExperiment, selectBest } from "./f35-validation";

const W = 320;
const H = 120;
const PAD = 28;
/** x position for an accuracy between 20% and 80%. */
const xOf = (pct: number) => PAD + ((Math.min(80, Math.max(20, pct)) - 20) / 60) * (W - 2 * PAD);

export function F35Validation() {
  const [sizeIndex, setSizeIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [tested, setTested] = useState(false);
  const size = VALIDATION_SIZES[sizeIndex]!;
  const tried = CANDIDATE_STEPS[stepIndex]!;
  const experiment = useMemo(() => makeExperiment(size), [size]);
  const pick = selectBest(experiment, tried);
  const scoreCounts = new Map<number, number>();
  for (const score of pick.validationScores) scoreCounts.set(score, (scoreCounts.get(score) ?? 0) + 1);

  return (
    <div className="sl-demo">
      <p className="sl-note">Made-up data: every answer is a coin flip, and every model guesses with its own coin. No model can really do better than 50%.</p>
      <fieldset className="segmented">
        <legend>Models tried</legend>
        {CANDIDATE_STEPS.map((n, i) => (
          <label key={n}><input type="radio" name="f35-tried" checked={stepIndex === i} onChange={() => { setStepIndex(i); setTested(false); }} /><span>{n}</span></label>
        ))}
      </fieldset>
      <fieldset className="segmented">
        <legend>Validation examples</legend>
        {VALIDATION_SIZES.map((n, i) => (
          <label key={n}><input type="radio" name="f35-size" checked={sizeIndex === i} onChange={() => { setSizeIndex(i); setTested(false); }} /><span>{n}</span></label>
        ))}
      </fieldset>
      <svg className="sl-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Validation scores of ${tried} models. The best scored ${pick.winnerValidation.toFixed(0)}%.`}>
        <line x1={xOf(50)} x2={xOf(50)} y1={10} y2={H - 26} stroke="var(--ink-muted)" strokeDasharray="3 3" />
        <line x1={PAD} x2={W - PAD} y1={H - 26} y2={H - 26} stroke="var(--rule-strong)" />
        {[20, 35, 50, 65, 80].map((t) => <text key={t} x={xOf(t)} y={H - 10} textAnchor="middle">{t}%</text>)}
        {pick.validationScores.map((score, i) => (
          <circle key={i} cx={xOf(score)} cy={20 + ((i * 37) % 60)} r={i === pick.winner ? 6 : 3.5}
            fill={i === pick.winner ? "var(--accent)" : "var(--paper)"} stroke={i === pick.winner ? "var(--ink)" : "var(--ink-muted)"} />
        ))}
        {tested && <rect x={xOf(pick.winnerTest) - 5} y={H - 31} width={10} height={10} fill="var(--ink)" />}
      </svg>
      <ul className="sl-legend" aria-label="Key">
        <li><span className="sl-swatch" style={{ background: "var(--paper)" }} />A model’s validation score</li>
        <li><span className="sl-swatch" style={{ background: "var(--accent)" }} />The one you’d pick</li>
        {tested && <li><span className="sl-swatch" style={{ background: "var(--ink)" }} />Its test score</li>}
      </ul>
      <div className="sl-readout" role="status">
        <p>Best of {tried} on {size} validation examples: <strong className="sl-big">{pick.winnerValidation.toFixed(0)}%</strong></p>
        {tested
          ? <p>Same model on {TEST_SIZE.toLocaleString("en-US")} test examples it was never picked with: <strong className="sl-big">{pick.winnerTest.toFixed(0)}%</strong></p>
          : <p className="sl-note">Now check the winner on the test set.</p>}
      </div>
      {!tested && <div className="sl-row"><button type="button" className="button" data-variant="primary" onClick={() => setTested(true)}>Run the test set</button></div>}
      <details>
        <summary>Validation scores as a table</summary>
        <table className="sl-table">
          <thead><tr><th scope="col">Score</th><th scope="col" className="num">Models with that score</th></tr></thead>
          <tbody>
            {[...scoreCounts].sort(([a], [b]) => b - a).map(([score, count]) => (
              <tr key={score}><th scope="row">{score}%</th><td className="num">{count}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
