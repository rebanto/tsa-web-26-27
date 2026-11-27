/**
 * F18 figure: gradient descent on a loss curve with one number, w. Each step
 * moves w by −rate × slope; the table shows the moves shrinking as the slope
 * flattens. The two-valley curve shows a start that ends in the higher valley.
 */
import { useId, useState } from "react";
import { CURVES, LINE_POINTS, step, type Curve, type StepRecord } from "./f18-loss";
import { Chart, Segmented, fmt, scales } from "./ShortLessonParts";

const SAMPLES = 160;

function view(curve: Curve) {
  const [lo, hi] = curve.range;
  const ws = Array.from({ length: SAMPLES + 1 }, (_, i) => lo + ((hi - lo) * i) / SAMPLES);
  const losses = ws.map(curve.loss);
  const top = Math.ceil(Math.max(...losses) / 10) * 10 || 10;
  const yMax = curve.id === "line" ? 50 : Math.min(top, 8);
  return { ws, yMax };
}

export function F18Loss() {
  const id = useId();
  const [curveId, setCurveId] = useState<Curve["id"]>("line");
  const curve = CURVES.find((c) => c.id === curveId)!;
  const [start, setStart] = useState(curve.start);
  const [history, setHistory] = useState<StepRecord[]>([]);
  const w = history.at(-1)?.w ?? start;
  const { ws, yMax } = view(curve);
  const frame = { x: curve.range, y: [0, yMax] as const };
  const s = scales(frame);
  const slope = curve.slope(w);
  const loss = curve.loss(w);
  const outside = w < curve.range[0] || w > curve.range[1];

  const choose = (next: Curve["id"]) => {
    const c = CURVES.find((x) => x.id === next)!;
    setCurveId(next);
    setStart(c.start);
    setHistory([]);
  };
  const run = (n: number) => {
    const out = [...history];
    let at = w;
    for (let i = 0; i < n; i++) {
      const next = step(curve, at);
      if (next.w < curve.range[0] || next.w > curve.range[1]) break;
      out.push(next);
      at = next.w;
    }
    setHistory(out);
  };
  // A short piece of the tangent line: the slope you are standing on.
  const half = (curve.range[1] - curve.range[0]) * 0.12;
  const yTicks = curve.id === "line" ? [0, 10, 20, 30, 40, 50] : [0, 2, 4, 6, 8];
  const xTicks = curve.id === "line" ? [0, 1, 2, 3, 4] : [-3, -2, -1, 0, 1, 2, 3];
  const path = ws.map((x, i) => `${i ? "L" : "M"}${s.sx(x).toFixed(1)},${s.sy(Math.min(curve.loss(x), yMax * 1.2)).toFixed(1)}`).join("");
  const trail = [start, ...history.map((h) => h.w)];
  const rows = history.slice(-6).map((h, i, list) => ({ ...h, n: history.length - list.length + i + 1 }));

  return (
    <div className="slf">
      <div className="slf__controls">
        <Segmented legend="Loss curve" name={`${id}-curve`} value={curveId} options={CURVES} onChange={choose} />
        <div className="slider">
          <label htmlFor={`${id}-start`}>Start at w = <span className="mono">{fmt(start, 1)}</span></label>
          <input id={`${id}-start`} type="range" min={curve.range[0]} max={curve.range[1]} step={0.1} value={start}
            onChange={(e) => { setStart(Number(e.target.value)); setHistory([]); }} />
        </div>
      </div>
      <p className="slf__note">{curve.id === "line" ? "Loss: mean squared error of the line y = w × x on 5 made-up points." : "A made-up curve with two valleys, not from any data."} Learning rate {curve.rate}.</p>
      <div className="slf__panels">
        <figure className="slf__panel">
          <figcaption>Loss for each w</figcaption>
          <Chart frame={frame} xLabel="w" yLabel="loss" xTicks={xTicks} yTicks={yTicks}
            title={`Loss curve. w is ${fmt(w)}, loss ${fmt(loss)}, slope ${fmt(slope)}. ${history.length} steps taken.`}>
            <path className="slc__curve" d={path} />
            <line className="slc__guide" x1={s.sx(w - half)} y1={s.sy(loss - slope * half)} x2={s.sx(w + half)} y2={s.sy(loss + slope * half)} />
            {trail.slice(0, -1).map((x, i) => <circle key={i} className="slc__past" cx={s.sx(x)} cy={s.sy(curve.loss(x))} r={3} />)}
            <circle className="slc__yes" cx={s.sx(w)} cy={s.sy(loss)} r={6} />
          </Chart>
        </figure>
        {curve.id === "line" && (
          <figure className="slf__panel">
            <figcaption>The line y = {fmt(w)} × x</figcaption>
            <Chart frame={{ x: [0, 6], y: [0, 12] }} xLabel="x" yLabel="y" xTicks={[0, 2, 4, 6]} yTicks={[0, 4, 8, 12]}
              title={`The 5 made-up points and the line with slope ${fmt(w)}.`}>
              {(() => { const m = scales({ x: [0, 6], y: [0, 12] }); return (
                <>
                  <line className="slc__accent" x1={m.sx(0)} y1={m.sy(0)} x2={m.sx(6)} y2={m.sy(6 * w)} />
                  {LINE_POINTS.map((p) => <circle key={p.x} className="slc__dot" cx={m.sx(p.x)} cy={m.sy(p.y)} r={4} />)}
                </>
              ); })()}
            </Chart>
          </figure>
        )}
      </div>
      <div className="slf__buttons">
        <button type="button" className="button" data-variant="primary" disabled={outside} onClick={() => run(1)}>Take one step</button>
        <button type="button" className="button" disabled={outside} onClick={() => run(10)}>Run 10 steps</button>
        <button type="button" className="button" data-variant="quiet" onClick={() => setHistory([])}>Start over</button>
      </div>
      <p className="slf__readout mono" aria-live="polite">w = {fmt(w, 3)} · loss = {fmt(loss, 3)} · slope = {fmt(slope, 3)} · next move = −{curve.rate} × {fmt(slope, 3)} = {fmt(-curve.rate * slope, 3)}</p>
      {rows.length > 0 && (
        <div className="slf__scroll" role="region" aria-label="Recent steps" tabIndex={0}>
          <table className="table">
            <caption>Last {rows.length} of {history.length} steps</caption>
            <thead><tr><th scope="col">Step</th><th scope="col" className="num">Slope before</th><th scope="col" className="num">Move</th><th scope="col" className="num">New w</th><th scope="col" className="num">Loss</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.n}><th scope="row" className="num">{r.n}</th><td className="num mono">{fmt(r.slope, 3)}</td><td className="num mono">{fmt(r.move, 3)}</td><td className="num mono">{fmt(r.w, 3)}</td><td className="num mono">{fmt(r.loss, 3)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
