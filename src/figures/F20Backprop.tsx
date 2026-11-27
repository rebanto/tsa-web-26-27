// cspell:ignore backprop Backprop
/**
 * F20 figure: a 2-2-1 ReLU network on one example. Forward shows each value;
 * Backward shows each slope of the loss, from the output back. Edges with a
 * zero slope are dashed. The nudge test checks any one slope without the
 * chain rule. All math: src/figures/f20-backprop.ts.
 */
import { useId, useState } from "react";
import { PARAMS, PARAM_LABELS, RATE, START, START_INPUT, TARGET, backward, forward, nudgeSlope, step, type Input, type Net, type Param } from "./f20-backprop";
import { Segmented, fmt, ScrollRegion } from "./ShortLessonParts";

type Mode = "forward" | "backward";
const MODES = [{ id: "forward", label: "Forward: values" }, { id: "backward", label: "Backward: slopes" }] as const;

const NODES = {
  x1: { x: 40, y: 50, label: "x₁" },
  x2: { x: 40, y: 150, label: "x₂" },
  A: { x: 170, y: 50, label: "A" },
  B: { x: 170, y: 150, label: "B" },
  out: { x: 300, y: 100, label: "out" },
} as const;
const EDGES: { p: Param; from: keyof typeof NODES; to: keyof typeof NODES }[] = [
  { p: "wA1", from: "x1", to: "A" }, { p: "wA2", from: "x2", to: "A" },
  { p: "wB1", from: "x1", to: "B" }, { p: "wB2", from: "x2", to: "B" },
  { p: "vA", from: "A", to: "out" }, { p: "vB", from: "B", to: "out" },
];

export function F20Backprop() {
  const id = useId();
  const [net, setNet] = useState<Net>(START);
  const [x, setX] = useState<Input>(START_INPUT);
  const [mode, setMode] = useState<Mode>("forward");
  const [nudge, setNudge] = useState<Param>("wB1");
  const [steps, setSteps] = useState(0);
  const f = forward(net, x);
  const b = backward(net, x);
  const back = mode === "backward";
  const nodeText: Record<keyof typeof NODES, string> = back
    ? { x1: fmt(x[0]), x2: fmt(x[1]), A: `δ ${fmt(b.dA)}`, B: `δ ${fmt(b.dB)}`, out: `δ ${fmt(b.dOut)}` }
    : { x1: fmt(x[0]), x2: fmt(x[1]), A: fmt(f.hA), B: fmt(f.hB), out: fmt(f.out) };
  const off = { A: f.zA <= 0, B: f.zB <= 0 };

  const input = (i: 0 | 1, label: string) => (
    <div className="slider">
      <label htmlFor={`${id}-x${i}`}>{label} <span className="mono">{fmt(x[i], 1)}</span></label>
      <input id={`${id}-x${i}`} type="range" min={-2} max={2} step={0.1} value={x[i]}
        onChange={(e) => setX(i === 0 ? [Number(e.target.value), x[1]] : [x[0], Number(e.target.value)])} />
    </div>
  );

  return (
    <div className="slf">
      <div className="slf__controls">
        <Segmented legend="Show" name={`${id}-mode`} value={mode} options={MODES} onChange={setMode} />
        {input(0, "Input x₁")}
        {input(1, "Input x₂")}
      </div>
      <svg className="slc" viewBox="0 0 400 200" role="img"
        aria-label={back
          ? `Backward pass. Output error signal ${fmt(b.dOut)}. Neuron A passes back ${fmt(b.dA)}, neuron B ${fmt(b.dB)}.`
          : `Forward pass. A outputs ${fmt(f.hA)}${off.A ? " (off)" : ""}, B outputs ${fmt(f.hB)}${off.B ? " (off)" : ""}, the output is ${fmt(f.out)}, the target is ${TARGET}, the loss is ${fmt(f.loss, 3)}.`}>
        {EDGES.map((e) => {
          const a = NODES[e.from];
          const z = NODES[e.to];
          const g = b.grad[e.p];
          const zero = back && g === 0;
          const mx = (a.x + z.x) / 2;
          const my = (a.y + z.y) / 2 + (e.from === "x1" && e.to === "B" ? -14 : e.from === "x2" && e.to === "A" ? 14 : -6);
          return (
            <g key={e.p}>
              <line x1={a.x} y1={a.y} x2={z.x} y2={z.y} className={!back ? "slc__edge" : zero ? "slc__guide" : "slc__accent"}
                style={back && !zero ? { strokeWidth: 1.5 + Math.min(4, Math.abs(g) * 3) } : undefined} />
              <text x={mx} y={my} textAnchor="middle" className="mono">{back ? fmt(g) : fmt(net[e.p])}</text>
            </g>
          );
        })}
        <line x1={NODES.out.x} y1={NODES.out.y} x2={372} y2={100} className="slc__edge" />
        {(Object.keys(NODES) as (keyof typeof NODES)[]).map((k) => {
          const n = NODES[k];
          const dim = (k === "A" && off.A) || (k === "B" && off.B);
          return (
            <g key={k}>
              <circle cx={n.x} cy={n.y} r={24} className={dim ? "slc__node slc__node--off" : "slc__node"} />
              <text x={n.x} y={n.y - 4} textAnchor="middle">{n.label}{dim ? " off" : ""}</text>
              <text x={n.x} y={n.y + 10} textAnchor="middle" className="mono">{nodeText[k]}</text>
            </g>
          );
        })}
        <text x={386} y={96} textAnchor="middle">loss</text>
        <text x={386} y={110} textAnchor="middle" className="mono">{fmt(f.loss, 3)}</text>
      </svg>
      <p className="slf__readout" aria-live="polite">
        {back
          ? <>Output error signal: {fmt(f.out)} − {TARGET} = <strong className="mono">{fmt(b.dOut)}</strong>. A passes back {fmt(b.dOut)} × {fmt(net.vA)} × {off.A ? "0 (off)" : "1"} = <strong className="mono">{fmt(b.dA)}</strong>. B passes back {fmt(b.dOut)} × {fmt(net.vB)} × {off.B ? "0 (off)" : "1"} = <strong className="mono">{fmt(b.dB)}</strong>.</>
          : <>A’s sum {fmt(f.zA)} → {fmt(f.hA)}{off.A ? " (off)" : ""}. B’s sum {fmt(f.zB)} → {fmt(f.hB)}{off.B ? " (off)" : ""}. Output {fmt(f.out)}, target {TARGET}, loss ½({fmt(f.out)} − {TARGET})² = <strong className="mono">{fmt(f.loss, 3)}</strong>.</>}
      </p>
      <div className="slf__buttons">
        <button type="button" className="button" data-variant="primary" onClick={() => { setNet(step(net, x)); setSteps(steps + 1); }}>Take one step (rate {RATE})</button>
        <button type="button" className="button" data-variant="quiet" onClick={() => { setNet(START); setX(START_INPUT); setSteps(0); }}>Start over</button>
      </div>
      <p className="slf__status" role="status">{steps === 0 ? "No steps yet." : `${steps} ${steps === 1 ? "step" : "steps"} taken. Loss now ${fmt(f.loss, 3)}.`}</p>
      <div className="slf__controls slf__results">
        <div className="field">
          <label className="field__label" htmlFor={`${id}-nudge`}>Nudge test: check one slope</label>
          <select id={`${id}-nudge`} className="input" value={nudge} onChange={(e) => setNudge(e.target.value as Param)}>
            {PARAMS.map((p) => <option key={p} value={p}>{PARAM_LABELS[p]}</option>)}
          </select>
        </div>
        <p className="slf__readout mono">backprop {fmt(b.grad[nudge], 4)} · nudge ±0.001 {fmt(nudgeSlope(net, x, nudge), 4)}</p>
        <p className="slf__note">The nudge estimates the slope. Near a ReLU corner it can differ from backprop.</p>
      </div>
      <details className="disclosure slf__results">
        <summary>All nine numbers and their slopes</summary>
        <ScrollRegion label="Weights and slopes">
          <table className="table">
            <thead><tr><th scope="col">Number</th><th scope="col" className="num">Value</th><th scope="col" className="num">Slope of loss</th></tr></thead>
            <tbody>{PARAMS.map((p) => <tr key={p}><th scope="row">{PARAM_LABELS[p]}</th><td className="num mono">{fmt(net[p], 3)}</td><td className="num mono">{fmt(b.grad[p], 3)}</td></tr>)}</tbody>
          </table>
        </ScrollRegion>
      </details>
    </div>
  );
}
