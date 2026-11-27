/**
 * F7 figure 4.18: one neuron on 16 toy points. Tune its two weights and bias by
 * hand, then let gradient descent take real steps on the same loss, at a
 * learning rate you pick. Everything is computed here, in the browser, by
 * f7-neuron.ts: the line, the loss, the gradient and every step.
 *
 * The lesson prose for each part arrives as the named slots `tune` and `steps`.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useValidPrediction } from "../components/lesson/PredictChoice";
import {
  BIAS_MAX, DEFAULT_RATE, RATES, START, TOY_POINTS, WEIGHT_MAX,
  correctCount, inRange, loss, output, predicted, step, weightedSum,
  type Params,
} from "./f7-neuron";
import { ChartKey, Landscape, LossCurve, NeuronDiagram, PointsChart, fmt, labelName, pointName, signed } from "./F7NeuronParts";

export interface F7NeuronDemoProps {
  lessonId: string;
  choices: { label: string; reply: string }[];
  tune?: ReactNode;
  steps?: ReactNode;
}

const POINTS = TOY_POINTS;
const RUN_STEPS = 20;
const TWEEN_MS = 240;
const PAUSE_MS = 90;
/** The longest history the curve keeps. */
const MAX_HISTORY = 201;
interface Position {
  params: Params;
  step: number;
  rate?: number;
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const lerp = (a: Params, b: Params, t: number): Params => ({ w1: a.w1 + (b.w1 - a.w1) * t, w2: a.w2 + (b.w2 - a.w2) * t, b: a.b + (b.b - a.b) * t });
const ease = (t: number) => 1 - (1 - t) ** 3;
/** A factor in a product: negatives in parentheses. */
const paren = (v: number) => (Number(v.toFixed(1)) < 0 ? `(${fmt(v)})` : fmt(v));
const rateText = (r: number) => (r < 1 ? String(r) : r.toFixed(0));

export function F7NeuronDemo({ lessonId, choices, tune, steps }: F7NeuronDemoProps) {
  const id = useId();
  const prediction = useValidPrediction(lessonId, choices.length);
  // `shown` is what's drawn (it glides during a step); `history` holds the real positions.
  const [shown, setShown] = useState<Params>(START);
  const [history, setHistory] = useState<Position[]>([{ params: START, step: 0 }]);
  const [rateIndex, setRateIndex] = useState<number>(RATES.indexOf(DEFAULT_RATE as (typeof RATES)[number]));
  const [selectedId, setSelectedId] = useState("p8");
  const [running, setRunning] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [landscape, setLandscape] = useState(false);
  const runToken = useRef(0);
  const frame = useRef<number | null>(null);
  /** The latest real position, so a stopped glide can snap to it. */
  const latest = useRef<Params>(START);

  const last = history.at(-1)!;
  const current = last.params;
  const rate = RATES[rateIndex]!;
  const locked = prediction === null;
  const selected = POINTS.find((p) => p.id === selectedId) ?? POINTS[0]!;
  const currentLoss = loss(current, POINTS);
  const right = correctCount(current, POINTS);
  const losses = history.map(({ params }) => loss(params, POINTS));
  const rises = losses.slice(1).filter((value, i) => value - losses[i]! > 1e-12).length;

  useEffect(() => () => {
    runToken.current++;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
  }, []);

  function stopRun() {
    runToken.current++;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    setShown(latest.current);
    setRunning(false);
  }

  /** Glide the drawing from `from` to `to`, then resolve. Instant under reduced motion. */
  function glide(from: Params, to: Params, token: number): Promise<boolean> {
    if (reducedMotion()) {
      setShown(to);
      return Promise.resolve(token === runToken.current);
    }
    return new Promise((resolve) => {
      const start = performance.now();
      const tick = (now: number) => {
        if (token !== runToken.current) return resolve(false);
        const t = Math.min(1, (now - start) / TWEEN_MS);
        setShown(lerp(from, to, ease(t)));
        if (t < 1) frame.current = requestAnimationFrame(tick);
        else setTimeout(() => resolve(token === runToken.current), PAUSE_MS);
      };
      frame.current = requestAnimationFrame(tick);
    });
  }

  async function takeSteps(count: number) {
    stopRun();
    const token = ++runToken.current;
    setRunning(true);
    setNotice(null);
    let from = current;
    let path = history;
    for (let i = 0; i < count; i++) {
      const next = step(from, POINTS, rate);
      if (!inRange(next)) {
        const key = (["w1", "w2", "b"] as const).find((k) => Math.abs(next[k]) > (k === "b" ? BIAS_MAX : WEIGHT_MAX))!;
        const name = key === "b" ? "b" : key === "w1" ? "w₁" : "w₂";
        setNotice(`The next step would move ${name} to ${fmt(next[key])}, past this figure’s range. Lower the rate or reset.`);
        break;
      }
      path = [...path, { params: next, step: last.step + i + 1, rate }].slice(-MAX_HISTORY);
      latest.current = next;
      setHistory(path);
      if (reducedMotion() && count > 1) {
        from = next;
        continue;
      }
      const ok = await glide(from, next, token);
      from = next;
      if (!ok) return;
    }
    setShown(from);
    if (token === runToken.current) setRunning(false);
  }

  function setByHand(next: Params) {
    stopRun();
    latest.current = next;
    setNotice(null);
    setShown(next);
    setHistory([{ params: next, step: 0 }]);
  }

  function reset() {
    setByHand(START);
  }

  const slider = (key: keyof Params, label: string, max: number) => (
    <div className="nw-slider">
      <label htmlFor={`${id}-${key}`}>
        {label} <span className="mono nw-slider__value">{fmt(shown[key])}</span>
      </label>
      <input
        id={`${id}-${key}`}
        type="range"
        min={-max}
        max={max}
        step={0.1}
        value={Math.round(shown[key] * 10) / 10}
        aria-valuetext={`${label} ${fmt(shown[key])}`}
        onChange={(e) => setByHand({ ...current, [key]: Number(e.target.value) })}
      />
    </div>
  );

  const z = weightedSum(current, selected);
  const p = output(current, selected);
  const verdict = predicted(current, selected);
  const chartSummary = `16 toy points and the neuron’s line. It gets ${right} of 16 right. Loss ${fmt(currentLoss, 2)}.`;

  return (
    <div className="nw">
      <div className="nw__stage">
        <p className="nw__data">16 toy points made by code for this lesson, not measurements. Each is filled or hollow.</p>
        <PointsChart points={POINTS} params={shown} selected={selected.id} onSelect={setSelectedId} summary={chartSummary} />
        <ChartKey />
        <p className="nw__score" aria-live="polite">
          Loss <strong className="mono">{fmt(currentLoss, 2)}</strong> · <strong className="mono">{right}</strong> of 16 right
        </p>
      </div>

      <div className="nw__panels">
        <section className="nw__panel" aria-labelledby={`${id}-tune`}>
          <h2 id={`${id}-tune`} className="nw__panel-title">Tune it by hand</h2>
          {tune && <div className="fx-prose nw__notes">{tune}</div>}
          <details>
            <summary>Try the weights</summary>
            <p>On these 16 made-up points, the lowest log loss is about 0.29 and gets 13 right. The best straight line gets 14 right.</p>
            <p>Reset and raise w₂ from 1 to 3 for point 8, then point 7. Their x₂ values have opposite signs. Set w₂ to 0 to ignore x₂ and turn the line upright.</p>
          </details>
          <div className="nw__sliders">
            {slider("w1", "Weight w₁", WEIGHT_MAX)}
            {slider("w2", "Weight w₂", WEIGHT_MAX)}
            {slider("b", "Bias b", BIAS_MAX)}
          </div>
          <div className="nw__point">
            <div className="nw__point-head">
              <label htmlFor={`${id}-point`}>Follow one point</label>
              <select id={`${id}-point`} value={selected.id} onChange={(e) => setSelectedId(e.target.value)}>
                {POINTS.map((pt) => <option key={pt.id} value={pt.id}>{pointName(pt)} ({fmt(pt.x1)}, {fmt(pt.x2)}), {labelName(pt.y)}</option>)}
              </select>
            </div>
            <NeuronDiagram params={shown} point={selected} />
            <p className="nw__eq mono" aria-live="polite">
              <span>z = w₁·x₁ + w₂·x₂ + b</span>
              <span>= {paren(current.w1)}×{paren(selected.x1)} + {paren(current.w2)}×{paren(selected.x2)} {signed(current.b)} = {fmt(z, 2)}</span>
              <span className="nw__eq-out">σ(z) = {fmt(p, 2)} → says {labelName(verdict)}. {pointName(selected)} is {labelName(selected.y)}: {verdict === selected.y ? "right" : "wrong"}.</span>
            </p>
          </div>
          <details className="disclosure nw__table">
            <summary>The points as a table</summary>
            {/* eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex -- a table that scrolls sideways must be reachable by keyboard (axe scrollable-region-focusable) */}
            <div className="nw__scroll" tabIndex={0} role="region" aria-label="Points table, scrolls sideways">
              <table className="table">
                <caption>Each point, its weighted sum z and the neuron’s output σ(z)</caption>
                <thead><tr><th scope="col">Point</th><th scope="col" className="num">x₁</th><th scope="col" className="num">x₂</th><th scope="col">Label</th><th scope="col" className="num">z</th><th scope="col" className="num">σ(z)</th><th scope="col">Neuron</th></tr></thead>
                <tbody>
                  {POINTS.map((pt) => {
                    const says = predicted(current, pt);
                    return (
                      <tr key={pt.id}>
                        <th scope="row">{pt.id.slice(1)}</th>
                        <td className="num mono">{fmt(pt.x1)}</td>
                        <td className="num mono">{fmt(pt.x2)}</td>
                        <td>{labelName(pt.y)}</td>
                        <td className="num mono">{fmt(weightedSum(current, pt), 2)}</td>
                        <td className="num mono">{fmt(output(current, pt), 2)}</td>
                        <td>{labelName(says)}{says === pt.y ? "" : " (wrong)"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </details>
          <button type="button" className="button" data-variant="quiet" onClick={reset}>Reset to the start</button>
        </section>

        <section className="nw__panel" aria-labelledby={`${id}-steps`}>
          <h2 id={`${id}-steps`} className="nw__panel-title">Try gradient descent</h2>
          {steps && <div className="fx-prose nw__notes">{steps}</div>}
          <p>Step at rate 1. Reset and compare 20 steps at rates 20 and 0.1.</p>

          <PointsChart className="nw__mini" points={POINTS} params={shown} summary={chartSummary} />

          <div className="nw__run">
            <button type="button" className="button" data-variant="primary" onClick={() => takeSteps(1)} disabled={running}>Take one step</button>
            {running
              ? <button type="button" className="button" onClick={stopRun}>Stop</button>
              : <button type="button" className="button" onClick={() => takeSteps(RUN_STEPS)}>Run {RUN_STEPS} steps</button>}
            <button type="button" className="button" data-variant="quiet" onClick={reset}>Reset</button>
          </div>
          <p className="nw__status" role="status">
            {notice ?? (last.rate === undefined
              ? `Learning rate ${rateText(rate)}. No steps yet from here.`
              : `Step ${last.step} at learning rate ${rateText(last.rate)}: loss ${fmt(losses.at(-2)!, 2)} → ${fmt(currentLoss, 2)}.`)}
          </p>

          <div className="nw-slider nw-slider--rate" data-locked={locked || undefined}>
            <label htmlFor={`${id}-rate`}>
              Learning rate <span className="mono nw-slider__value">{rateText(rate)}</span>
            </label>
            <input
              id={`${id}-rate`}
              type="range"
              min={0}
              max={RATES.length - 1}
              step={1}
              value={rateIndex}
              disabled={locked}
              aria-valuetext={`Learning rate ${rateText(rate)}`}
              onChange={(e) => { stopRun(); setNotice(null); setRateIndex(Number(e.target.value)); }}
            />
            <ol className="nw-slider__ticks mono" aria-hidden="true">
              {RATES.map((r, i) => <li key={r} data-current={i === rateIndex || undefined}>{rateText(r)}</li>)}
            </ol>
            {locked && <a className="nw__unlock" href="#step-predict-title">Make a prediction to set the learning rate</a>}
          </div>

          <LossCurve
            losses={losses}
            firstStep={history[0]!.step}
            rises={rises}
            summary={history.length > 1
              ? `Loss over ${history.length - 1} steps: from ${fmt(losses[0]!, 2)} to ${fmt(currentLoss, 2)}, lowest ${fmt(Math.min(...losses), 2)}.`
              : `One position so far, loss ${fmt(currentLoss, 2)}.`}
          />
          {rises > 0 && <p className="nw__status">The slope points downhill where the step starts. If the step is too big, it can go past the low point and land higher.</p>}
          <details className="disclosure nw__table">
            <summary>Steps as a table</summary>
            {/* eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex -- a table that scrolls sideways must be reachable by keyboard (axe scrollable-region-focusable) */}
            <div className="nw__scroll" tabIndex={0} role="region" aria-label="Steps table, scrolls sideways">
              <table className="table">
                <caption>Weights, bias and loss after each step</caption>
                <thead><tr><th scope="col" className="num">Step</th><th scope="col" className="num">w₁</th><th scope="col" className="num">w₂</th><th scope="col" className="num">b</th><th scope="col" className="num">Loss</th></tr></thead>
                <tbody>
                  {history.map(({ params: h, step: index }, i) => (
                    <tr key={index}>
                      <th scope="row" className="num">{index}</th>
                      <td className="num mono">{fmt(h.w1, 2)}</td>
                      <td className="num mono">{fmt(h.w2, 2)}</td>
                      <td className="num mono">{fmt(h.b, 2)}</td>
                      <td className="num mono">{fmt(losses[i]!, 3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>

          <details className="disclosure nw__landscape" onToggle={(e) => setLandscape(e.currentTarget.open)}>
            <summary>Optional: see the loss landscape</summary>
            <p className="nw__land-note">
              Stronger color means lower loss at the current bias. The trail shows where the weights have been. Earlier steps may have used a different bias, so their losses are on the curve above.
            </p>
            {landscape && <Landscape points={POINTS} params={shown} path={history.map(({ params }) => params)} />}
          </details>
        </section>
      </div>
    </div>
  );
}
