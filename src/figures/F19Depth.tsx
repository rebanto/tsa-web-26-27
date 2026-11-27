/**
 * F19 figure: stack 1 to 5 layers of the same two ReLU neurons. Each layer
 * folds the last one's output, so the straight pieces double. The table
 * compares that with the most one wide layer can make with the same neurons.
 */
import { useId, useState } from "react";
import { MAX_LAYERS, NEURONS_PER_LAYER, countPieces, deep, oneLayerMax, oneLayerNeeds, trace } from "./f19-depth";
import { Chart, fmt, scales, ScrollRegion } from "./ShortLessonParts";

const LAYERS = Array.from({ length: MAX_LAYERS }, (_, i) => i + 1);
const PIECES = LAYERS.map((k) => countPieces((x) => deep(x, k)));
const POINTS = 1024;

export function F19Depth() {
  const id = useId();
  const [layers, setLayers] = useState(1);
  const [x, setX] = useState(0.3);
  const frame = { x: [0, 1] as const, y: [0, 1] as const };
  const s = scales(frame);
  const path = Array.from({ length: POINTS + 1 }, (_, i) => i / POINTS)
    .map((v, i) => `${i ? "L" : "M"}${s.sx(v).toFixed(2)},${s.sy(deep(v, layers)).toFixed(2)}`).join("");
  const values = trace(x, layers);
  const pieces = PIECES[layers - 1]!;
  const neurons = layers * NEURONS_PER_LAYER;

  return (
    <div className="slf">
      <div className="slf__controls">
        <fieldset className="segmented">
          <legend>Layers (2 ReLU neurons each)</legend>
          {LAYERS.map((k) => (
            <label key={k}>
              <input type="radio" name={`${id}-layers`} value={k} checked={layers === k} onChange={() => setLayers(k)} />
              <span>{k}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <figure className="slf__panel">
        <figcaption>Output of {layers} {layers === 1 ? "layer" : "layers"} for each input from 0 to 1</figcaption>
        <Chart frame={frame} xLabel="input x" yLabel="output" xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[0, 0.5, 1]}
          title={`${layers} layers, ${neurons} neurons: a zigzag with ${pieces} straight pieces.`}>
          <path className="slc__curve" d={path} />
          <line className="slc__guide" x1={s.sx(x)} x2={s.sx(x)} y1={s.sy(0)} y2={s.sy(1)} />
          <circle className="slc__yes" cx={s.sx(x)} cy={s.sy(values.at(-1)!)} r={5} />
        </Chart>
      </figure>
      <p className="slf__status" role="status"><strong className="mono">{pieces}</strong> straight pieces from <strong className="mono">{neurons}</strong> neurons. One layer of {neurons} neurons could make at most {oneLayerMax(neurons)}.</p>
      <div className="slider">
        <label htmlFor={`${id}-x`}>Follow one input: x = <span className="mono">{fmt(x)}</span></label>
        <input id={`${id}-x`} type="range" min={0} max={1} step={0.01} value={x} onChange={(e) => setX(Number(e.target.value))} />
      </div>
      <p className="slf__readout mono" aria-live="polite">{values.map((v, i) => `${i === 0 ? "x" : `layer ${i}`} ${fmt(v)}`).join(" → ")}</p>
      <div className="slf__results"><ScrollRegion label="Pieces by depth">
        <table className="table">
          <caption>Straight pieces, counted by the code</caption>
          <thead><tr><th scope="col" className="num">Layers</th><th scope="col" className="num">Neurons</th><th scope="col" className="num">Pieces</th><th scope="col" className="num">One layer, same neurons: at most</th><th scope="col" className="num">One layer needs</th></tr></thead>
          <tbody>
            {LAYERS.map((k, i) => (
              <tr key={k} data-current={k === layers || undefined}>
                <th scope="row" className="num">{k}</th>
                <td className="num mono">{k * NEURONS_PER_LAYER}</td>
                <td className="num mono">{PIECES[i]}</td>
                <td className="num mono">{oneLayerMax(k * NEURONS_PER_LAYER)}</td>
                <td className="num mono">≥ {oneLayerNeeds(PIECES[i]!)} neurons</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion></div>
    </div>
  );
}
