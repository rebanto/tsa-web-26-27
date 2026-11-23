/**
 * Confidence vs. how often you were right (Artificial Analysis-style line
 * chart, on the ink panel). The dashed diagonal is perfect calibration: say
 * 75%, be right 75% of the time. Points are drawn only where there are
 * answers, sized by how many, and labelled at the end of the line.
 * The table version stays available below for screen readers and exact numbers.
 */
/* cspell:words noninteractive */
import { CONFIDENCE_LABELS } from "../../core/contracts/vocab";
import type { CalibrationBucket } from "../../core/selectors";

const W = 560;
const H = 360;
const PAD = { l: 52, r: 96, t: 20, b: 48 };
const x = (c: number) => PAD.l + ((c - 0.2) / 0.8) * (W - PAD.l - PAD.r);
const y = (a: number) => H - PAD.b - a * (H - PAD.t - PAD.b);

export function CalibrationChart({ buckets, label }: { buckets: CalibrationBucket[]; label: string }) {
  const points = buckets.filter((b) => b.n > 0 && b.accuracy !== null);
  const path = points.map((b, i) => `${i ? "L" : "M"}${x(b.confidence).toFixed(1)} ${y(b.accuracy!).toFixed(1)}`).join(" ");
  const last = points.at(-1);
  const total = points.reduce((n, b) => n + b.n, 0);

  return (
    <figure className="calibration">
      {/* Keyboard users need to be able to scroll this plot even though it has no controls. */}
      {/* eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex */}
      <div className="calibration__plot" role="region" tabIndex={0} aria-label="Calibration chart; scroll horizontally on a small screen">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Calibration chart, ${total} answers with a confidence choice.`}>
        {[0, 0.25, 0.5, 0.75, 1].map((a) => (
          <g key={a}>
            <line className="calibration__grid" x1={PAD.l} x2={W - PAD.r} y1={y(a)} y2={y(a)} />
            <text className="calibration__tick" x={PAD.l - 10} y={y(a) + 4} textAnchor="end">
              {Math.round(a * 100)}%
            </text>
          </g>
        ))}
        {buckets.map((b) => (
          <text key={b.confidence} className="calibration__tick" x={x(b.confidence)} y={H - PAD.b + 20} textAnchor="middle">
            {CONFIDENCE_LABELS[b.confidence].replace("About ", "~")}
          </text>
        ))}
        <text className="calibration__axis" x={(PAD.l + W - PAD.r) / 2} y={H - 6} textAnchor="middle">
          How sure you said you were
        </text>
        <text className="calibration__axis" x={14} y={H / 2} textAnchor="middle" transform={`rotate(-90 14 ${H / 2})`}>
          How often you were right
        </text>

        <line className="calibration__ideal" x1={x(0.25)} y1={y(0.25)} x2={x(0.95)} y2={y(0.95)} />
        <text className="calibration__ideal-label" x={x(0.95) + 8} y={y(0.95) + 4}>
          perfectly
        </text>
        <text className="calibration__ideal-label" x={x(0.95) + 8} y={y(0.95) + 18}>
          calibrated
        </text>

        {points.length > 1 && <path className="calibration__line" d={path} />}
        {points.map((b) => (
          <circle
            key={b.confidence}
            className="calibration__dot"
            cx={x(b.confidence)}
            cy={y(b.accuracy!)}
            r={4 + Math.min(6, Math.sqrt(b.n) * 1.6)}
          >
            <title>{`${CONFIDENCE_LABELS[b.confidence]}: right ${b.correct} of ${b.n}`}</title>
          </circle>
        ))}
        {last && (
          <text className="calibration__label" x={x(last.confidence) + 14} y={y(last.accuracy!) + 5}>
            {label}
          </text>
        )}
      </svg>
      </div>
      <figcaption className="calibration__caption">
        {total === 0
          ? "No answers with a confidence choice yet. Your line appears after your first marked check."
          : `${total} answer${total === 1 ? "" : "s"} with a confidence choice. Bigger dots mean more answers. Above the dashed line, you were underconfident; below it, overconfident.`}
        {total > 0 && " A few answers can move the line sharply; this is a record of attempts, not a mastery rating."}
      </figcaption>
    </figure>
  );
}
