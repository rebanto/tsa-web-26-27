import { CONFIDENCE_LABELS } from "../../core/contracts/vocab";
import type { CalibrationBucket } from "../../core/selectors";

const W = 320;
const H = 320;
const PAD = { l: 46, r: 22, t: 18, b: 48 };
const x = (c: number) => PAD.l + ((c - 0.25) / (0.95 - 0.25)) * (W - PAD.l - PAD.r);
const y = (a: number) => H - PAD.b - a * (H - PAD.b - PAD.t);

export function CalibrationChart({ buckets, label }: { buckets: readonly CalibrationBucket[]; label: string }) {
  const points = buckets.flatMap((b) => b.accuracy === null ? [] : [{ ...b, accuracy: b.accuracy }]);
  const path = points.map((b, i) => `${i === 0 ? "M" : "L"} ${x(b.confidence)} ${y(b.accuracy)}`).join(" ");
  const total = points.reduce((n, b) => n + b.n, 0);

  return (
    <figure className="calibration">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Calibration chart for ${label.toLowerCase()}, ${total} answers with a confidence choice. Exact numbers follow below.`}>
        {[0, 0.25, 0.5, 0.75, 1].map((a) => (
          <g key={a}>
            <line className="calibration__grid" x1={PAD.l} x2={W - PAD.r} y1={y(a)} y2={y(a)} />
            <text className="calibration__tick" x={PAD.l - 6} y={y(a) + 4} textAnchor="end">
              {Math.round(a * 100)}%
            </text>
          </g>
        ))}
        {buckets.map((b) => (
          <text key={b.confidence} className="calibration__tick" x={x(b.confidence)} y={H - PAD.b + 18} textAnchor="middle">
            {CONFIDENCE_LABELS[b.confidence].replace("About ", "~")}
          </text>
        ))}
        <text className="calibration__axis" x={(PAD.l + W - PAD.r) / 2} y={H - 7} textAnchor="middle">
          Reported confidence
        </text>
        <text className="calibration__axis" x={12} y={H / 2} textAnchor="middle" transform={`rotate(-90 12 ${H / 2})`}>
          Actual accuracy
        </text>
        <line className="calibration__ideal" x1={x(0.25)} y1={y(0.25)} x2={x(0.95)} y2={y(0.95)} />
        {points.length > 1 && <path className="calibration__line" d={path} />}
        {points.map((b) => (
          <circle key={b.confidence} className="calibration__dot" cx={x(b.confidence)} cy={y(b.accuracy)} r={4 + Math.min(5, Math.sqrt(b.n))}>
            <title>{`${CONFIDENCE_LABELS[b.confidence]}: right ${b.correct} of ${b.n}`}</title>
          </circle>
        ))}
      </svg>
      <figcaption className="calibration__caption">
        {total === 0
          ? "No answers with a confidence choice yet. Your results appear after your first marked check."
          : `${total} answer${total === 1 ? "" : "s"} with a confidence choice. Bigger dots mean more answers. A few answers can move the chart sharply.`}
        {" "}The dashed line shows where confidence and accuracy match.
      </figcaption>
    </figure>
  );
}
