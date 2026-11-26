/**
 * F7, part 3: eight toy points in the XOR pattern. One neuron draws one straight
 * line, so it can't get them all; train it and watch the loss stall near ln 2.
 * Then switch on a hidden layer: two neurons whose outputs feed a third, with
 * weights we set by hand. Same arithmetic, two lines, every point right.
 */
import { useId, useState } from "react";
import {
  BIAS_MAX, WEIGHT_MAX, XOR_HIDDEN, XOR_OUT, XOR_POINTS,
  correctCount, decisionLine, descend, loss, twoLayerOutput,
  type Params, type Segment,
} from "./f7-neuron";
import { ChartKey, PointsChart, fmt } from "./F7NeuronParts";

const POINTS = XOR_POINTS;
const XOR_START: Params = { w1: 1, w2: 1, b: 0 };
const TRAIN_STEPS = 200;
const TRAIN_RATE = 1;
const GRID = 40;

/** Which grid cells the two-layer network calls filled, rows from the top. */
const TWO_LAYER_CELLS: boolean[][] = Array.from({ length: GRID }, (_, r) => Array.from({ length: GRID }, (_, c) => {
  const x1 = -2 + ((c + 0.5) * 4) / GRID;
  const x2 = 2 - ((r + 0.5) * 4) / GRID;
  return twoLayerOutput({ x1, x2 }).p >= 0.5;
}));
const HIDDEN_LINES: Segment[] = XOR_HIDDEN.map((n) => decisionLine(n)).filter((s): s is Segment => s !== null);
const twoLayerVerdict = (pt: { x1: number; x2: number }) => (twoLayerOutput(pt).p >= 0.5 ? 1 : 0) as 0 | 1;
const TWO_LAYER_RIGHT = POINTS.filter((pt) => twoLayerVerdict(pt) === pt.y).length;
const TWO_LAYER_LOSS = POINTS.reduce((sum, pt) => {
  const q = twoLayerOutput(pt).p;
  return sum - (pt.y ? Math.log(q) : Math.log(1 - q));
}, 0) / POINTS.length;

export function F7XorDemo() {
  const id = useId();
  const [params, setParams] = useState<Params>(XOR_START);
  const [trained, setTrained] = useState(false);
  const [layer, setLayer] = useState(false);

  const right = correctCount(params, POINTS);
  const currentLoss = loss(params, POINTS);

  const slider = (key: keyof Params, label: string, max: number) => (
    <div className="nw-slider">
      <label htmlFor={`${id}-${key}`}>{label} <span className="mono nw-slider__value">{fmt(params[key])}</span></label>
      <input
        id={`${id}-${key}`}
        type="range"
        min={-max}
        max={max}
        step={0.1}
        value={Math.round(params[key] * 10) / 10}
        disabled={layer}
        aria-valuetext={`${label} ${fmt(params[key])}`}
        onChange={(e) => { setTrained(false); setParams({ ...params, [key]: Number(e.target.value) }); }}
      />
    </div>
  );

  return (
    <div className="nw nw--xor">
      <div className="nw__stage">
        <p className="nw__data">8 toy points placed by hand. XOR means a point is filled when exactly one of x₁ and x₂ is positive.</p>
        {layer
          ? <PointsChart points={POINTS} cells={TWO_LAYER_CELLS} lines={HIDDEN_LINES} verdict={twoLayerVerdict} summary={`The two-layer network’s filled area covers the top-left and bottom-right corners. It gets ${TWO_LAYER_RIGHT} of 8 right.`} />
          : <PointsChart points={POINTS} params={params} summary={`One neuron’s line on the XOR points. It gets ${right} of 8 right.`} />}
        <ChartKey shaded={layer ? "The network says filled" : "The neuron says filled"} line={layer ? "Each hidden neuron’s line (dashed)" : "Its line: weighted sum = 0"} />
        <p className="nw__score" aria-live="polite">
          {layer
            ? <>Two layers: loss <strong className="mono">{fmt(TWO_LAYER_LOSS, 2)}</strong> · <strong className="mono">{TWO_LAYER_RIGHT}</strong> of 8 right</>
            : <>One neuron: loss <strong className="mono">{fmt(currentLoss, 2)}</strong> · <strong className="mono">{right}</strong> of 8 right</>}
        </p>
      </div>

      <div className="nw__panels">
        <section className="nw__panel" aria-labelledby={`${id}-one`}>
          <h3 id={`${id}-one`} className="nw__panel-title"><span className="mono">3</span> Try one neuron on XOR</h3>
          <div className="nw__sliders">
            {slider("w1", "Weight w₁", WEIGHT_MAX)}
            {slider("w2", "Weight w₂", WEIGHT_MAX)}
            {slider("b", "Bias b", BIAS_MAX)}
          </div>
          <div className="nw__run">
            <button
              type="button"
              className="button"
              data-variant="primary"
              disabled={layer}
              onClick={() => { setParams(descend(params, POINTS, TRAIN_RATE, TRAIN_STEPS).at(-1)!); setTrained(true); }}
            >
              Train {TRAIN_STEPS} steps
            </button>
            <button type="button" className="button" data-variant="quiet" disabled={layer} onClick={() => { setParams(XOR_START); setTrained(false); }}>Reset</button>
          </div>
          <p className="nw__status" role="status">
            {trained
              ? `After ${TRAIN_STEPS} steps at rate ${TRAIN_RATE}: w₁ ${fmt(params.w1, 2)}, w₂ ${fmt(params.w2, 2)}, b ${fmt(params.b, 2)}. Loss ${fmt(currentLoss, 3)}, ${right} of 8 right. The neuron assigns probabilities close to 0.5. It can only separate points with one straight line.`
              : "The best any straight line can do here is 6 of 8."}
          </p>
        </section>

        <section className="nw__panel" aria-labelledby={`${id}-two`}>
          <h3 id={`${id}-two`} className="nw__panel-title"><span className="mono">4</span> Add a hidden layer</h3>
          <label className="toggle nw__switch">
            <input type="checkbox" role="switch" checked={layer} onChange={(e) => setLayer(e.target.checked)} />
            <span>Use two hidden neurons that feed a third</span>
          </label>
          {layer && (
            <div className="nw__layer">
              <table className="table nw__weights">
                <caption>The network’s nine numbers, set by hand</caption>
                <thead><tr><th scope="col">Neuron</th><th scope="col" className="num">w₁</th><th scope="col" className="num">w₂</th><th scope="col" className="num">b</th></tr></thead>
                <tbody>
                  {XOR_HIDDEN.map((n, i) => (
                    <tr key={i}><th scope="row">Hidden {i === 0 ? "A" : "B"}</th><td className="num mono">{fmt(n.w1, 0)}</td><td className="num mono">{fmt(n.w2, 0)}</td><td className="num mono">{fmt(n.b, 0)}</td></tr>
                  ))}
                  <tr><th scope="row">Output (inputs: A, B)</th><td className="num mono">{fmt(XOR_OUT.w1, 0)}</td><td className="num mono">{fmt(XOR_OUT.w2, 0)}</td><td className="num mono">{fmt(XOR_OUT.b, 0)}</td></tr>
                </tbody>
              </table>
              <p className="nw__status">
                We chose these weights by hand. Hidden A gives a high output near the bottom-right corner. Hidden B does the same near the top-left. The last neuron adds their weighted outputs and uses that sum to pick out both filled corners.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
