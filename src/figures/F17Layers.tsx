// cspell:ignore relu
/**
 * F17 figure: the same 121 points before and after layer 1. Pick an
 * activation and watch the hidden panel bend; the output neuron always draws
 * a straight line there (h₁ + h₂ = 1.2), which comes back to the input panel
 * straight, bent or curved. Every number comes from src/figures/f17-layers.ts.
 */
import { useId, useMemo, useState } from "react";
import { ACTIVATIONS, GRID, OUTPUT, borderAt, forward, hiddenRange, type Activation, type Vec2 } from "./f17-layers";
import { Chart, Segmented, fmt, scales } from "./ShortLessonParts";

const CELLS = 40;
const IN: [number, number] = [-2, 2];
const NAMES: Record<Activation, string> = { relu: "ReLU", sigmoid: "sigmoid", none: "no activation" };

function borderShape(activation: Activation) {
  const rows = [-2, -1, 0, 1, 2].map((x2) => borderAt(x2, activation));
  if (rows.some((r) => r === null)) return "partly outside the panel";
  const spread = Math.max(...(rows as number[])) - Math.min(...(rows as number[]));
  if (spread < 1e-6) return "a straight line";
  return activation === "relu" ? "a bent line made of straight pieces" : "a curve";
}

export function F17Layers() {
  const id = useId();
  const [activation, setActivation] = useState<Activation>("relu");
  const [probe, setProbe] = useState<Vec2>([1, 2]);
  const t = forward(probe, activation);
  const hr = hiddenRange(activation);
  const inFrame = { x: IN, y: IN } as const;
  const hidFrame = { x: hr, y: hr } as const;
  const si = scales(inFrame);
  const sh = scales(hidFrame);
  const hTicks = activation === "sigmoid" ? [0, 0.5, 1] : activation === "relu" ? [0, 1, 2, 3, 4] : [-4, -2, 0, 2, 4];

  const cells = useMemo(() => {
    const size = (IN[1] - IN[0]) / CELLS;
    const out: { x: number; y: number }[] = [];
    for (let r = 0; r < CELLS; r++) for (let c = 0; c < CELLS; c++) {
      const x1 = IN[0] + (c + 0.5) * size;
      const x2 = IN[1] - (r + 0.5) * size;
      if (forward([x1, x2], activation).yes) out.push({ x: IN[0] + c * size, y: IN[1] - r * size });
    }
    return { out, size };
  }, [activation]);
  const yesCount = GRID.filter((x) => forward(x, activation).yes).length;
  const shape = borderShape(activation);
  // The output's line h₁ + h₂ = 1.2, drawn across the hidden panel.
  const c = -OUTPUT.b;
  const borderStart = Math.max(hr[0], c - hr[1]);
  const borderEnd = Math.min(hr[1], c - hr[0]);

  const slider = (i: 0 | 1, label: string) => (
    <div className="slider">
      <label htmlFor={`${id}-x${i}`}>{label} <span className="mono">{fmt(probe[i], 1)}</span></label>
      <input id={`${id}-x${i}`} type="range" min={-2} max={2} step={0.1} value={probe[i]}
        onChange={(e) => setProbe(i === 0 ? [Number(e.target.value), probe[1]] : [probe[0], Number(e.target.value)])} />
    </div>
  );

  return (
    <div className="slf">
      <div className="slf__controls">
        <Segmented legend="Activation between the layers" name={`${id}-act`} value={activation} options={ACTIVATIONS} onChange={setActivation} />
      </div>
      <div className="slf__panels">
        <figure className="slf__panel">
          <figcaption>Input: (x₁, x₂)</figcaption>
          <Chart frame={inFrame} xLabel="x₁" yLabel="x₂" xTicks={[-2, -1, 0, 1, 2]} yTicks={[-2, -1, 0, 1, 2]}
            title={`121 input points. With ${NAMES[activation]}, ${yesCount} are yes. The border between yes and no is ${shape}.`}>
            {cells.out.map((cell, i) => (
              <rect key={i} className="slc__cell" x={si.sx(cell.x)} y={si.sy(cell.y)} width={si.sx(cell.x + cells.size) - si.sx(cell.x) + 0.5} height={si.sy(cell.y - cells.size) - si.sy(cell.y) + 0.5} />
            ))}
            {GRID.map((x, i) => {
              const yes = forward(x, activation).yes;
              return <circle key={i} className={yes ? "slc__yes" : "slc__no"} cx={si.sx(x[0])} cy={si.sy(x[1])} r={3} />;
            })}
            <circle className="slc__probe" cx={si.sx(probe[0])} cy={si.sy(probe[1])} r={7} />
          </Chart>
        </figure>
        <figure className="slf__panel">
          <figcaption>After layer 1 and {NAMES[activation]}: (h₁, h₂)</figcaption>
          <Chart frame={hidFrame} xLabel="h₁" yLabel="h₂" xTicks={hTicks} yTicks={hTicks}
            title={`The same 121 points moved to (h₁, h₂). The output's dashed line h₁ + h₂ = ${fmt(c, 1)} is straight here.`}>
            <line className="slc__guide" x1={sh.sx(borderStart)} y1={sh.sy(c - borderStart)} x2={sh.sx(borderEnd)} y2={sh.sy(c - borderEnd)} />
            {GRID.map((x, i) => {
              const p = forward(x, activation);
              return <circle key={i} className={p.yes ? "slc__yes" : "slc__no"} cx={sh.sx(p.h[0])} cy={sh.sy(p.h[1])} r={3} />;
            })}
            <circle className="slc__probe" cx={sh.sx(t.h[0])} cy={sh.sy(t.h[1])} r={7} />
          </Chart>
        </figure>
      </div>
      <p className="slf__note">Filled dots are yes, hollow dots are no. Shading shows where the network says yes. Dashed line: the output neuron’s border, h₁ + h₂ = {fmt(c, 1)}.</p>
      <div className="slf__controls">
        {slider(0, "Circled point x₁")}
        {slider(1, "Circled point x₂")}
      </div>
      <p className="slf__readout mono" aria-live="polite">
        z = ({fmt(t.z[0])}, {fmt(t.z[1])}) → h = ({fmt(t.h[0])}, {fmt(t.h[1])}) → output = {fmt(t.h[0])} + {fmt(t.h[1])} − {fmt(c, 1)} = {fmt(t.out)} → <strong>{t.yes ? "yes" : "no"}</strong>
      </p>
      <p className="slf__status" role="status">With {NAMES[activation]}, the border in the input panel is {shape}.</p>
    </div>
  );
}
