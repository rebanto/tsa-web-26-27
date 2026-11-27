import { useState } from "react";
import { MAX_DEGREE, RESULTS, TRAIN, VALIDATION, evaluate } from "./f36-overfitting";

const W = 320;
const H = 200;
const PAD = 16;
const Y_MIN = -3.5;
const Y_MAX = 3.5;
const sx = (x: number) => PAD + ((x + 1) / 2) * (W - 2 * PAD);
const sy = (y: number) => PAD + ((Y_MAX - y) / (Y_MAX - Y_MIN)) * (H - 2 * PAD);

function curvePath(weights: readonly number[]) {
  const points: string[] = [];
  for (let i = 0; i <= 160; i++) {
    const x = -1 + (2 * i) / 160;
    points.push(`${i === 0 ? "M" : "L"}${sx(x).toFixed(1)},${sy(evaluate(weights, x)).toFixed(1)}`);
  }
  return points.join(" ");
}

const errorMax = Math.max(...RESULTS.map((r) => Math.max(r.train, r.validation)));
const EW = 320;
const EH = 120;
const ex = (d: number) => 54 + (d / MAX_DEGREE) * (EW - 68);
const ey = (e: number) => 14 + (1 - e / errorMax) * (EH - 38);
const linePath = (key: "train" | "validation") => RESULTS.map((r, i) => `${i === 0 ? "M" : "L"}${ex(r.degree)},${ey(r[key])}`).join(" ");

export function F36Overfitting() {
  const [degree, setDegree] = useState(1);
  const result = RESULTS[degree]!;

  return (
    <div className="sl-demo">
      <label className="slider">
        <span>Curve degree: <strong>{degree}</strong> ({degree + 1} adjustable numbers)</span>
        <input type="range" min={0} max={MAX_DEGREE} step={1} value={degree} onChange={(event) => setDegree(Number(event.target.value))} />
      </label>
      <div className="sl-split">
        <svg className="sl-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Degree ${degree} curve fitted to ${TRAIN.length} training points, drawn with ${VALIDATION.length} validation points.`}>
          <rect x={PAD} y={PAD} width={W - 2 * PAD} height={H - 2 * PAD} fill="var(--paper)" stroke="var(--rule-strong)" />
          {VALIDATION.map((p, i) => <circle key={`t${i}`} cx={sx(p.x)} cy={sy(p.y)} r={3} fill="none" stroke="var(--ink-muted)" />)}
          <path d={curvePath(result.weights)} fill="none" stroke="var(--accent)" strokeWidth={2.5} />
          {TRAIN.map((p, i) => <circle key={`r${i}`} cx={sx(p.x)} cy={sy(p.y)} r={4.5} fill="var(--ink)" />)}
        </svg>
        <svg className="sl-chart" viewBox={`0 0 ${EW} ${EH}`} role="img" aria-label="Training and validation error for every degree from 0 to 9.">
          <line x1={46} x2={EW - 8} y1={EH - 24} y2={EH - 24} stroke="var(--rule-strong)" />
          {RESULTS.map((r) => <text key={r.degree} x={ex(r.degree)} y={EH - 8} textAnchor="middle">{r.degree}</text>)}
          <text x={2} y={18}>error</text>
          <text x={2} y={EH - 8}>degree</text>
          <line x1={ex(degree)} x2={ex(degree)} y1={8} y2={EH - 24} stroke="var(--accent)" strokeWidth={2} />
          <path d={linePath("train")} fill="none" stroke="var(--ink)" strokeWidth={2} />
          <path d={linePath("validation")} fill="none" stroke="var(--ink-muted)" strokeWidth={2} strokeDasharray="5 4" />
        </svg>
      </div>
      <ul className="sl-legend" aria-label="Key">
        <li><span className="sl-swatch" style={{ background: "var(--ink)" }} />Training points, training error (solid)</li>
        <li><span className="sl-swatch" style={{ background: "var(--paper)" }} />Validation points, validation error (dashed)</li>
      </ul>
      <div className="sl-readout" role="status">
        <p>Training error <strong>{result.train.toFixed(3)}</strong> · Validation error <strong>{result.validation.toFixed(3)}</strong></p>
        <p className="sl-note">Error is the average of the squared gaps between the curve’s predictions and the actual values. Lower is better.</p>
      </div>
    </div>
  );
}
