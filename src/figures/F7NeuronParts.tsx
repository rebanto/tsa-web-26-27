/**
 * F7 figure parts: the points chart, the neuron diagram, the loss curve and the
 * loss landscape. Pure drawing from the numbers in f7-neuron.ts; the islands
 * (F7NeuronDemo, F7XorDemo) own the state.
 */
import { useId } from "react";
import {
  INPUT_MAX, WEIGHT_MAX, decisionLine, filledRegion, gridMinimum, lossGrid, predicted, weightedSum,
  type Params, type Segment, type ToyPoint,
} from "./f7-neuron";

/** A number with a real minus sign and no "−0.0". */
export function fmt(v: number, digits = 1): string {
  const s = v.toFixed(digits);
  return (Number(s) === 0 ? (0).toFixed(digits) : s).replace("-", "−");
}

/** Signed, for terms in a sum: "+ 0.5", "− 1.2". */
export function signed(v: number, digits = 1): string {
  const s = fmt(Math.abs(v), digits);
  return Number(v.toFixed(digits)) < 0 ? `− ${s}` : `+ ${s}`;
}

export const pointName = (pt: ToyPoint) => `Point ${pt.id.slice(1)}`;
export const labelName = (y: 0 | 1) => (y === 1 ? "filled" : "hollow");

// Input space −2..2 maps to 0..100, x2 up.
const sx = (x1: number) => ((x1 + INPUT_MAX) / (2 * INPUT_MAX)) * 100;
const sy = (x2: number) => ((INPUT_MAX - x2) / (2 * INPUT_MAX)) * 100;
const TICKS = [-2, -1, 0, 1, 2];

interface PointsChartProps {
  points: readonly ToyPoint[];
  /** The neuron drawn: its line and the side it calls filled. Omit to draw `cells` and `lines` instead. */
  params?: Params;
  /** A grid of "filled" verdicts (rows top to bottom), for a network whose boundary isn't one line. */
  cells?: boolean[][];
  /** Extra dashed lines, e.g. a hidden layer's neurons. */
  lines?: Segment[];
  /** Which verdict each point gets, when `params` doesn't decide it. */
  verdict?: (pt: ToyPoint) => 0 | 1;
  selected?: string;
  onSelect?: (id: string) => void;
  /** One-sentence summary for screen readers. */
  summary: string;
  className?: string;
}

export function PointsChart({ points, params, cells, lines = [], verdict, selected, onSelect, summary, className }: PointsChartProps) {
  const id = useId();
  const decide = verdict ?? ((pt: ToyPoint) => (params ? predicted(params, pt) : 0));
  const line = params ? decisionLine(params) : null;
  const region = params ? filledRegion(params) : [];
  const n = cells?.length ?? 0;

  return (
    <div className={["nw-chart", className].filter(Boolean).join(" ")}>
      <p className="nw-chart__axis" aria-hidden="true">x₂ ↑</p>
      <div className="nw-chart__plot">
        <svg viewBox="-9 -3 112 113" role="img" aria-labelledby={`${id}-title`}>
          <title id={`${id}-title`}>{summary}</title>
          <rect x="0" y="0" width="100" height="100" className="nw-chart__bg" />
          {region.length > 2 && <polygon points={region.map((v) => `${sx(v.x1)},${sy(v.x2)}`).join(" ")} className="nw-chart__region" />}
          {cells?.map((row, r) => row.map((on, c) => on && (
            <rect key={`${r}-${c}`} x={(c * 100) / n} y={(r * 100) / n} width={100 / n + 0.05} height={100 / n + 0.05} className="nw-chart__region" />
          )))}
          {TICKS.map((t) => (
            <g key={t}>
              <line x1={sx(t)} y1="0" x2={sx(t)} y2="100" className="nw-chart__grid" data-zero={t === 0 || undefined} />
              <line x1="0" y1={sy(t)} x2="100" y2={sy(t)} className="nw-chart__grid" data-zero={t === 0 || undefined} />
              <text x={sx(t)} y="107.5" textAnchor="middle" className="nw-chart__tick">{fmt(t, 0)}</text>
              <text x="-2" y={sy(t)} textAnchor="end" dominantBaseline="central" className="nw-chart__tick">{fmt(t, 0)}</text>
            </g>
          ))}
          {lines.map((s, i) => (
            <line key={i} x1={sx(s.a.x1)} y1={sy(s.a.x2)} x2={sx(s.b.x1)} y2={sy(s.b.x2)} className="nw-chart__line nw-chart__line--hidden" />
          ))}
          {line && <line x1={sx(line.a.x1)} y1={sy(line.a.x2)} x2={sx(line.b.x1)} y2={sy(line.b.x2)} className="nw-chart__line" />}
          {points.map((pt) => {
            const x = sx(pt.x1);
            const y = sy(pt.x2);
            const wrong = decide(pt) !== pt.y;
            return (
              <g key={pt.id}>
                {wrong && <circle cx={x} cy={y} r="4.6" className="nw-chart__wrong" />}
                {pt.y === 1
                  ? <circle cx={x} cy={y} r="2.4" className="nw-chart__dot nw-chart__dot--filled" />
                  : <rect x={x - 2.2} y={y - 2.2} width="4.4" height="4.4" className="nw-chart__dot nw-chart__dot--hollow" />}
                {selected === pt.id && <circle cx={x} cy={y} r="6.2" className="nw-chart__selected" />}
              </g>
            );
          })}
        </svg>
        {onSelect && points.map((pt) => (
          <button
            key={pt.id}
            type="button"
            tabIndex={-1}
            className="nw-chart__target"
            style={{ left: `${((sx(pt.x1) + 9) / 112) * 100}%`, top: `${((sy(pt.x2) + 3) / 113) * 100}%` }}
            aria-label={`Select ${pointName(pt)}`}
            onClick={(event) => {
              // Targets overlap where points are close: pick the nearest point to the tap.
              const box = event.currentTarget.parentElement!.getBoundingClientRect();
              const ux = ((event.clientX - box.left) / box.width) * 112 - 9;
              const uy = ((event.clientY - box.top) / box.height) * 113 - 3;
              const nearest = event.detail === 0 ? pt : points.reduce((a, b) =>
                (sx(a.x1) - ux) ** 2 + (sy(a.x2) - uy) ** 2 <= (sx(b.x1) - ux) ** 2 + (sy(b.x2) - uy) ** 2 ? a : b);
              onSelect(nearest.id);
            }}
          />
        ))}
      </div>
      <p className="nw-chart__axis nw-chart__axis--x" aria-hidden="true">x₁ →</p>
    </div>
  );
}

export function ChartKey({ shaded = "The neuron says filled", line = "Its line: weighted sum = 0" }: { shaded?: string; line?: string }) {
  return (
    <ul className="nw-key" aria-label="Chart key">
      <li><svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3" className="nw-chart__dot nw-chart__dot--filled" /></svg>Filled point</li>
      <li><svg viewBox="0 0 10 10" aria-hidden="true"><rect x="2" y="2" width="6" height="6" className="nw-chart__dot nw-chart__dot--hollow" /></svg>Hollow point</li>
      <li><svg viewBox="0 0 10 10" aria-hidden="true"><rect x="0" y="0" width="10" height="10" className="nw-chart__region" /></svg>{shaded}</li>
      <li><svg viewBox="0 0 10 10" aria-hidden="true"><line x1="0" y1="9" x2="10" y2="1" className="nw-chart__line" /></svg>{line}</li>
      <li><svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4" className="nw-chart__wrong" /></svg>Neuron gets it wrong</li>
    </ul>
  );
}

/**
 * The neuron as a picture: two inputs, weighted edges (thicker for a bigger
 * weight, dashed when negative), the sum with the bias, the sigmoid and the output.
 * Decorative: the equation beside it says the same in text.
 */
export function NeuronDiagram({ params, point }: { params: Params; point: Pick<ToyPoint, "x1" | "x2"> }) {
  const z = weightedSum(params, point);
  const out = 1 / (1 + Math.exp(-z));
  const edge = (w: number) => ({ strokeWidth: 0.8 + Math.min(Math.abs(w), WEIGHT_MAX) * 0.45, strokeDasharray: w < 0 ? "3 2" : undefined });
  // The sigmoid box spans z from −8 to 8.
  const curve = Array.from({ length: 33 }, (_, i) => {
    const zz = -8 + i * 0.5;
    return `${130 + (i / 32) * 40},${58 - (1 / (1 + Math.exp(-zz))) * 32}`;
  }).join(" ");
  const zc = Math.max(-8, Math.min(8, z));
  return (
    <svg className="nw-neuron" viewBox="0 0 220 74" aria-hidden="true">
      <line x1="22" y1="18" x2="88" y2="37" className="nw-neuron__edge" style={edge(params.w1)} />
      <line x1="22" y1="56" x2="88" y2="37" className="nw-neuron__edge" style={edge(params.w2)} />
      <text x="54" y="17" className="nw-neuron__w">w₁ {fmt(params.w1)}</text>
      <text x="54" y="64" className="nw-neuron__w">w₂ {fmt(params.w2)}</text>
      <circle cx="14" cy="18" r="10" className="nw-neuron__node" />
      <circle cx="14" cy="56" r="10" className="nw-neuron__node" />
      <text x="14" y="18" className="nw-neuron__label">{fmt(point.x1)}</text>
      <text x="14" y="56" className="nw-neuron__label">{fmt(point.x2)}</text>
      <circle cx="98" cy="37" r="12" className="nw-neuron__node nw-neuron__node--sum" />
      <text x="98" y="37" className="nw-neuron__label">Σ</text>
      <text x="98" y="61" className="nw-neuron__w nw-neuron__w--mid">+b {fmt(params.b)}</text>
      <line x1="110" y1="37" x2="126" y2="37" className="nw-neuron__edge" />
      <rect x="128" y="22" width="44" height="40" rx="3" className="nw-neuron__box" />
      <polyline points={curve} className="nw-neuron__curve" />
      <circle cx={130 + ((zc + 8) / 16) * 40} cy={58 - out * 32} r="2.6" className="nw-neuron__z" />
      <text x="150" y="17" className="nw-neuron__w nw-neuron__w--mid">σ(z)</text>
      <line x1="174" y1="37" x2="184" y2="37" className="nw-neuron__edge" />
      <text x="202" y="37" className="nw-neuron__label nw-neuron__label--out">{fmt(out, 2)}</text>
    </svg>
  );
}

interface LossCurveProps {
  losses: number[];
  firstStep: number;
  rises: number;
  summary: string;
}

/** Loss after each step, from 0. Straight segments between the measured steps. */
export function LossCurve({ losses, firstStep, rises, summary }: LossCurveProps) {
  const id = useId();
  const top = Math.max(1.2, Math.ceil(Math.max(...losses) * 2) / 2);
  const span = Math.max(20, Math.ceil((losses.length - 1) / 10) * 10);
  const x = (i: number) => (i / span) * 100;
  const y = (v: number) => 50 - (v / top) * 50;
  return (
    <figure className="nw-curve">
      <figcaption className="nw-curve__caption" id={`${id}-cap`}>
        Loss after each step <span className="nw-curve__n">n = {losses.length} {losses.length === 1 ? "position" : "positions"}</span>
        {losses.length > 1 && <span className="nw-curve__n">Loss rose in {rises} of {losses.length - 1} steps shown</span>}
      </figcaption>
      <svg viewBox="-11 -4 115 64" role="img" aria-labelledby={`${id}-title`}>
        <title id={`${id}-title`}>{summary}</title>
        <rect x="0" y="0" width="100" height="50" className="nw-chart__bg" />
        {[0, top / 2, top].map((t) => (
          <g key={t}>
            <line x1="0" y1={y(t)} x2="100" y2={y(t)} className="nw-chart__grid" />
            <text x="-2" y={y(t)} textAnchor="end" dominantBaseline="central" className="nw-chart__tick">{fmt(t, 1)}</text>
          </g>
        ))}
        {[0, span / 2, span].map((t) => (
          <text key={t} x={x(t)} y="56.5" textAnchor={t === span ? "end" : "middle"} className="nw-chart__tick">{firstStep + t}</text>
        ))}
        {losses.length > 1 && <polyline points={losses.map((v, i) => `${x(i)},${y(v)}`).join(" ")} className="nw-curve__line" />}
        {losses.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r={i === losses.length - 1 ? 1.6 : 0.9} className="nw-curve__dot" data-last={i === losses.length - 1 || undefined} />)}
      </svg>
      <p className="nw-curve__x" aria-hidden="true">Step</p>
    </figure>
  );
}

/** Loss bands for the landscape, lowest first. Each band is "below this loss". */
export const LANDSCAPE_BANDS = [0.3, 0.35, 0.45, 0.6, 0.8, 1.2, 2, 4, Infinity] as const;
const bandOf = (v: number) => LANDSCAPE_BANDS.findIndex((edge) => v < edge);
const sw = (w: number) => ((w + WEIGHT_MAX) / (2 * WEIGHT_MAX)) * 100;
const swy = (w: number) => ((WEIGHT_MAX - w) / (2 * WEIGHT_MAX)) * 100;

interface LandscapeProps {
  points: readonly ToyPoint[];
  params: Params;
  /** The positions so far, oldest first. */
  path: Params[];
  cells?: number;
}

/**
 * The loss over (w1, w2) with the bias held at its current value: a slice of
 * the real three-parameter landscape, recomputed whenever the bias changes.
 */
export function Landscape({ points, params, path, cells = 40 }: LandscapeProps) {
  const id = useId();
  const grid = lossGrid(points, params.b, cells);
  const low = gridMinimum(grid);
  const c = 100 / cells;
  const ticks = [-WEIGHT_MAX, -WEIGHT_MAX / 2, 0, WEIGHT_MAX / 2, WEIGHT_MAX];
  const summary = `Loss over w₁ and w₂ with b held at ${fmt(params.b)}. Lowest on this slice: about ${fmt(low.loss, 2)} near w₁ = ${fmt(low.w1)}, w₂ = ${fmt(low.w2)}. You are at w₁ = ${fmt(params.w1)}, w₂ = ${fmt(params.w2)}.`;
  return (
    <figure className="nw-land">
      <figcaption className="nw-land__caption">{summary}</figcaption>
      <div className="nw-chart nw-chart--land">
        <p className="nw-chart__axis" aria-hidden="true">w₂ ↑</p>
        <div className="nw-chart__plot">
          <svg viewBox="-11 -3 114 113" role="img" aria-labelledby={`${id}-title`}>
            <title id={`${id}-title`}>{summary}</title>
            {grid.map((row, r) => row.map((v, col) => (
              <rect key={`${r}-${col}`} x={col * c} y={r * c} width={c + 0.05} height={c + 0.05} className="nw-land__cell" data-band={bandOf(v)} />
            )))}
            {ticks.map((t) => (
              <g key={t}>
                <text x={sw(t)} y="107.5" textAnchor="middle" className="nw-chart__tick">{fmt(t, 0)}</text>
                <text x="-2" y={swy(t)} textAnchor="end" dominantBaseline="central" className="nw-chart__tick">{fmt(t, 0)}</text>
              </g>
            ))}
            <rect x="0" y="0" width="100" height="100" className="nw-land__frame" />
            <path d={`M${sw(low.w1) - 2.4} ${swy(low.w2)}h4.8M${sw(low.w1)} ${swy(low.w2) - 2.4}v4.8`} className="nw-land__low" />
            {path.length > 1 && (
              <>
                <polyline points={path.map((p) => `${sw(p.w1)},${swy(p.w2)}`).join(" ")} className="nw-land__path-halo" />
                <polyline points={path.map((p) => `${sw(p.w1)},${swy(p.w2)}`).join(" ")} className="nw-land__path" />
              </>
            )}
            {path.slice(0, -1).map((p, i) => <circle key={i} cx={sw(p.w1)} cy={swy(p.w2)} r="0.9" className="nw-land__step" />)}
            <circle cx={sw(params.w1)} cy={swy(params.w2)} r="2.2" className="nw-land__you" />
          </svg>
        </div>
        <p className="nw-chart__axis nw-chart__axis--x" aria-hidden="true">w₁ →</p>
      </div>
      <ul className="nw-land__key" aria-label="Landscape key">
        {LANDSCAPE_BANDS.map((edge, i) => (
          <li key={i}>
            <svg viewBox="0 0 10 10" aria-hidden="true"><rect x="0" y="0" width="10" height="10" className="nw-land__cell" data-band={i} /></svg>
            {i === 0 ? `below ${edge}` : edge === Infinity ? `${LANDSCAPE_BANDS[i - 1]} or more` : `${LANDSCAPE_BANDS[i - 1]}–${edge}`}
          </li>
        ))}
        <li><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 5h6M5 2v6" className="nw-land__low" /></svg>lowest cell</li>
        <li><svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3" className="nw-land__you" /></svg>you</li>
      </ul>
    </figure>
  );
}
