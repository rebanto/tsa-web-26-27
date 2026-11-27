// cspell:ignore conv grayscale noninteractive
/**
 * F9: pixels and convolution, in three parts that share one drawing.
 *
 * 1. Pixels: a 16 × 16 grid you draw on (tap, drag, or arrow keys and Space),
 *    with the number behind every pixel one switch away.
 * 2. Slide one filter: the vertical-edge filter steps across the drawing one
 *    position at a time, showing the nine multiplications and the sum, then
 *    runs to fill the whole map. Unlocks after the prediction.
 * 3. Compare filters: four hand-written filters on the same drawing, plus one
 *    whose weights you type.
 *
 * Every number is computed here by src/figures/f9-convolution.ts. No model, no photo.
 */
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { usePrediction } from "../components/lesson/PredictChoice";
import {
  COPY_KERNEL, DRAWINGS, FILTERS, K, OUT, PENS, SIZE, STEPS, WEIGHT_MAX, WEIGHT_MIN,
  at, blank, convolve, describeMap, drawingById, filterById, kernelScale, parseWeight, showNumber, showSigned,
  stepPosition, windowAt, type Kernel, type Picture,
} from "./f9-convolution";

export interface F9ConvolutionProps {
  lessonId: string;
  /** Lesson prose for each part (server-rendered slots). */
  pixels?: ReactNode;
  predict?: ReactNode;
  slide?: ReactNode;
  compare?: ReactNode;
}

const SLIDE = filterById("vertical");
const START_DRAWING = "letter-t";
const LINE = drawingById("vertical-line");
const LINE_COLUMN = LINE.picture.indexOf(1);

const gray = (v: number) => {
  const c = Math.round(v * 255);
  return `rgb(${c} ${c} ${c})`;
};
const brightnessName = (v: number) => (v >= 1 ? "white" : v <= 0 ? "black" : "gray");

/** Background for one output value on a fixed scale: blue positive, amber negative, page color at 0. */
function mapColor(v: number, scale: number): string {
  const share = Math.min(1, Math.abs(v) / scale);
  if (share < 1e-9) return "var(--conv-zero)";
  const pct = Math.round(18 + share * 82);
  return `color-mix(in srgb, ${v > 0 ? "var(--conv-pos)" : "var(--conv-neg)"} ${pct}%, var(--conv-zero))`;
}

function reducedMotion(): boolean {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

export function F9Convolution({ lessonId, pixels, predict, slide, compare }: F9ConvolutionProps) {
  const id = useId();
  const prediction = usePrediction(lessonId);
  const locked = prediction === null;

  const [picture, setPicture] = useState<number[]>(() => [...drawingById(START_DRAWING).picture]);
  const [drawingName, setDrawingName] = useState<string>(drawingById(START_DRAWING).name);
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);

  function resetSlide() {
    setRunning(false);
    setStep(0);
  }

  function loadDrawing(preset: string | null) {
    resetSlide();
    if (preset === null) {
      setPicture(blank());
      setDrawingName("Blank");
    } else {
      const d = drawingById(preset);
      setPicture([...d.picture]);
      setDrawingName(d.name);
    }
  }

  return (
    <div className="conv">
      <section className="conv-part" aria-labelledby={`${id}-pixels`}>
        <h2 id={`${id}-pixels`}><span className="conv-part__n mono">1</span> Pixels are numbers</h2>
        <div className="fx-prose">{pixels}</div>
        <DrawingBoard
          picture={picture}
          drawingName={drawingName}
          onPaint={(index, value) => {
            resetSlide();
            // From the latest state, so fast keys and drags never paint over each other.
            setPicture((prev) => {
              if (prev[index] === value) return prev;
              const next = [...prev];
              next[index] = value;
              return next;
            });
            setDrawingName("Your drawing");
          }}
          onPreset={loadDrawing}
        />
      </section>

      <section className="conv-part" aria-labelledby={`${id}-slide`}>
        <h2 id={`${id}-slide`}><span className="conv-part__n mono">2</span> Slide one filter</h2>
        <div className="fx-prose">{slide}</div>
        <div className="fx-predict conv-predict" id="step-predict-title" tabIndex={-1}>{predict}</div>
        <Slider
          picture={picture}
          drawingName={drawingName}
          locked={locked}
          step={step}
          setStep={setStep}
          running={running}
          setRunning={setRunning}
          onPreset={loadDrawing}
        />
      </section>

      <section className="conv-part" aria-labelledby={`${id}-compare`}>
        <h2 id={`${id}-compare`}><span className="conv-part__n mono">3</span> Compare filters</h2>
        <div className="fx-prose">{compare}</div>
        <Compare picture={picture} drawingName={drawingName} locked={locked} onPreset={loadDrawing} />
      </section>
    </div>
  );
}

/* ---------------------------------------------------------------- Part 1 */

function DrawingBoard({ picture, drawingName, onPaint, onPreset }: {
  picture: number[];
  drawingName: string;
  onPaint: (index: number, value: number) => void;
  onPreset: (id: string | null) => void;
}) {
  const id = useId();
  const [pen, setPen] = useState(0);
  const [numbers, setNumbers] = useState(false);
  const [cursor, setCursor] = useState(at(7, 7));
  const [focused, setFocused] = useState(false);
  const drawing = useRef(false);
  const gridRef = useRef<HTMLDivElement>(null);

  const value = PENS[pen]!.value;
  const lit = picture.filter((v) => v > 0).length;

  const paintAt = (index: number) => onPaint(index, value);

  function cellFrom(e: PointerEvent<HTMLDivElement>): number | null {
    const box = gridRef.current?.getBoundingClientRect();
    if (!box || box.width === 0) return null;
    const col = Math.floor(((e.clientX - box.left) / box.width) * SIZE);
    const row = Math.floor(((e.clientY - box.top) / box.height) * SIZE);
    if (row < 0 || row >= SIZE || col < 0 || col >= SIZE) return null;
    return at(row, col);
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    const cell = cellFrom(e);
    if (cell === null) return;
    drawing.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setCursor(cell);
    paintAt(cell);
  }
  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!drawing.current) return;
    const cell = cellFrom(e);
    if (cell === null) return;
    setCursor(cell);
    paintAt(cell);
  }
  const stop = () => {
    drawing.current = false;
  };

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const row = Math.floor(cursor / SIZE);
    const col = cursor % SIZE;
    const moves: Record<string, [number, number]> = {
      ArrowUp: [row - 1, col], ArrowDown: [row + 1, col], ArrowLeft: [row, col - 1], ArrowRight: [row, col + 1],
      Home: [row, 0], End: [row, SIZE - 1],
    };
    const move = moves[e.key];
    if (move) {
      e.preventDefault();
      const [r, c] = move;
      const next = at(Math.min(SIZE - 1, Math.max(0, r)), Math.min(SIZE - 1, Math.max(0, c)));
      setCursor(next);
      if (e.shiftKey) paintAt(next);
      return;
    }
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      paintAt(cursor);
    }
  }

  const cRow = Math.floor(cursor / SIZE);
  const cCol = cursor % SIZE;
  const cValue = picture[cursor]!;

  return (
    <div className="conv-board" data-numbers={numbers || undefined}>
      <div className="conv-board__tools">
        <fieldset className="segmented conv-pens">
          <legend>Pen</legend>
          {PENS.map((p, i) => (
            <label key={p.id}>
              <input type="radio" name={`${id}-pen`} checked={pen === i} onChange={() => setPen(i)} />
              <span><span className="conv-swatch" style={{ background: gray(p.value) }} aria-hidden="true" />{p.label} <span className="mono">{p.value}</span></span>
            </label>
          ))}
        </fieldset>
        <DrawingPicker label="Start from" onPreset={onPreset} withBlank />
      </div>

      <div className="conv-board__stage">
        <div
          ref={gridRef}
          className="conv-grid conv-grid--draw"
          role="grid"
          tabIndex={0}
          aria-label={`Drawing, ${SIZE} by ${SIZE} pixels. Use the arrow keys to move and Space to paint with the ${PENS[pen]!.label.toLowerCase()} pen. Hold Shift while pressing an arrow key to paint as you move.`}
          aria-activedescendant={`${id}-px-${cursor}`}
          data-focused={focused || undefined}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={stop}
          onPointerCancel={stop}
          onLostPointerCapture={stop}
          onKeyDown={onKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        >
          {Array.from({ length: SIZE }, (_, r) => (
            <div role="row" key={r} className="conv-grid__row">
              {Array.from({ length: SIZE }, (_, c) => {
                const i = at(r, c);
                const v = picture[i]!;
                return (
                  <span
                    key={c}
                    id={`${id}-px-${i}`}
                    role="gridcell"
                    aria-label={`Row ${r + 1}, column ${c + 1}: ${showNumber(v)}`}
                    className="conv-grid__cell"
                    data-cursor={i === cursor || undefined}
                    data-light={v >= 0.5 || undefined}
                    style={{ background: gray(v) }}
                  >
                    {numbers && <span aria-hidden="true">{showNumber(v)}</span>}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="conv-board__foot">
        <label className="toggle conv-switch">
          <input type="checkbox" role="switch" checked={numbers} onChange={(e) => setNumbers(e.target.checked)} />
          <span>Show numbers</span>
        </label>
        <p className="conv-board__readout" aria-live="polite">
          <span className="conv-board__pixel">Row {cRow + 1}, column {cCol + 1}: <strong className="mono">{showNumber(cValue)}</strong> ({brightnessName(cValue)})</span>{" "}
          <span>{drawingName}: {SIZE} × {SIZE} = <strong className="mono">{SIZE * SIZE}</strong> numbers, {lit} of them above 0.</span>
        </p>
      </div>
    </div>
  );
}

/** Preset drawings, made in code. */
function DrawingPicker({ label, onPreset, withBlank = false, disabled = false }: {
  label: string;
  onPreset: (id: string | null) => void;
  withBlank?: boolean;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="conv-presets" role="group" aria-labelledby={`${id}-label`}>
      <span className="conv-presets__label" id={`${id}-label`}>{label}</span>
      {DRAWINGS.map((d) => (
        <button key={d.id} type="button" className="chip" disabled={disabled} onClick={() => onPreset(d.id)}>{d.name}</button>
      ))}
      {withBlank && <button type="button" className="chip" disabled={disabled} onClick={() => onPreset(null)}>Clear</button>}
    </div>
  );
}

/* ---------------------------------------------------------------- Part 2 */

function Slider({ picture, drawingName, locked, step, setStep, running, setRunning, onPreset }: {
  picture: number[];
  drawingName: string;
  locked: boolean;
  step: number;
  setStep: (fn: (s: number) => number) => void;
  running: boolean;
  setRunning: (r: boolean) => void;
  onPreset: (id: string | null) => void;
}) {
  const id = useId();
  const map = useMemo(() => convolve(picture, SLIDE.kernel), [picture]);
  const scale = kernelScale(SLIDE.kernel);
  const { row, col } = stepPosition(step);
  const win = windowAt(picture, SLIDE.kernel, row, col);
  const last = step === STEPS - 1;
  const showLineResult = !locked && !running && drawingName === LINE.name && step >= LINE_COLUMN;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setStep((s) => Math.min(STEPS - 1, s + 1));
    }, 14);
    return () => window.clearInterval(timer);
  }, [running, setRunning, setStep]);

  useEffect(() => {
    if (last && running) setRunning(false);
  }, [last, running, setRunning]);

  function runRest() {
    if (running) {
      setRunning(false);
      return;
    }
    if (reducedMotion()) setStep(() => STEPS - 1);
    else setRunning(true);
  }

  const nonzero = win.products.filter((product) => product !== 0);
  const meaning = win.sum > 0 ? "Positive: the right column has a higher total brightness."
    : win.sum < 0 ? "Negative: the left column has a higher total brightness."
      : "Zero: the left and right columns have equal totals.";

  return (
    <div className="conv-slide" data-locked={locked || undefined}>
      <DrawingPicker label="Drawing" onPreset={onPreset} disabled={locked} />

      <div className="conv-slide__views">
        <figure className="conv-view">
          <figcaption>Drawing: {drawingName}</figcaption>
          <div className="conv-grid conv-grid--view" aria-hidden="true">
            {picture.map((v, i) => <span key={i} className="conv-grid__cell" style={{ background: gray(v) }} />)}
            <span
              className="conv-window"
              style={{ left: `${(col / SIZE) * 100}%`, top: `${(row / SIZE) * 100}%`, width: `${(K / SIZE) * 100}%`, height: `${(K / SIZE) * 100}%` }}
            />
          </div>
        </figure>
        <figure className="conv-view">
          <figcaption>Output map, {OUT} × {OUT}</figcaption>
          <div className="conv-grid conv-grid--map" aria-hidden="true">
            {map.map((v, i) => (
              <span
                key={i}
                className="conv-grid__cell"
                data-empty={i > step || undefined}
                data-current={i === step || undefined}
                style={i > step ? undefined : { background: mapColor(v, scale) }}
              />
            ))}
          </div>
        </figure>
      </div>

      <div className="conv-math" aria-labelledby={`${id}-math`}>
        <p className="conv-math__title" id={`${id}-math`}>
          Step <strong className="mono">{step + 1}</strong> of {STEPS}. The window covers rows {row + 1}–{row + K}, columns {col + 1}–{col + K}.
        </p>
        <div className="conv-math__body">
          {/* eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex -- Keyboard users need to scroll wide tables. */}
          <div className="conv-math__scroll" role="region" aria-label="Pixel and filter products" tabIndex={0}>
            <table className="conv-math__table">
              <caption className="visually-hidden">Each pixel under the window times the filter weight on top of it</caption>
              <tbody>
                {[0, 1, 2].map((i) => (
                  <tr key={i}>
                    {[0, 1, 2].map((j) => {
                      const k = i * K + j;
                      return (
                        <td key={j} data-zero={Math.abs(win.products[k]!) < 1e-9 || undefined}>
                          <span className="conv-swatch" style={{ background: gray(win.pixels[k]!) }} aria-hidden="true" />
                          <span className="mono">{showNumber(win.pixels[k]!)} × {showNumber(win.weights[k]!)}</span>
                          <span className="conv-math__product mono">= {showNumber(win.products[k]!)}</span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <KernelTable kernel={SLIDE.kernel} caption={`${SLIDE.name} filter weights`} />
        </div>
        <p className="conv-math__sum" aria-live={running ? "off" : "polite"}>
          {nonzero.length === 0
            ? <>Add them up: all nine products are 0, so the sum is <strong className="mono">0</strong>.</>
            : <>Add them up: {nonzero.map(showNumber).join(" + ").replace(/\+ −/g, "− ")} = <strong className="mono">{showSigned(win.sum)}</strong>.</>} {meaning} It goes in the map at row {row + 1}, column {col + 1}.
        </p>
      </div>

      <div className="conv-controls">
        <button type="button" className="button" disabled={locked || running || step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>Back</button>
        <button type="button" className="button" data-variant="primary" disabled={locked || running || last} onClick={() => setStep((s) => Math.min(STEPS - 1, s + 1))}>Next step</button>
        <button type="button" className="button" disabled={locked || (last && !running)} onClick={runRest}>{running ? "Stop" : "Run the rest"}</button>
        <button type="button" className="button" disabled={locked || running || step === 0} onClick={() => setStep(() => 0)}>Start over</button>
      </div>
      {locked && <a className="button conv-unlock" href="#step-predict-title">Make a prediction to unlock the filter</a>}

      <p className="conv-legend"><span className="conv-key" data-sign="pos" aria-hidden="true" /> positive <span className="conv-key" data-sign="neg" aria-hidden="true" /> negative <span className="conv-key" data-sign="zero" aria-hidden="true" /> 0 <span className="conv-key" data-sign="empty" aria-hidden="true" /> not computed yet</p>

      <div className="conv-line-result" role="status">
        {showLineResult && <p className="conv-math__sum">
          The map lights up on both sides of the line. In the first row of the map, column {LINE_COLUMN - 1} is {showSigned(map[LINE_COLUMN - 2]!)},
          column {LINE_COLUMN} is {showSigned(map[LINE_COLUMN - 1]!)} and column {LINE_COLUMN + 1} is {showSigned(map[LINE_COLUMN]!)}.
          When the window is centered on the line, the white pixels sit under the middle weights, which are all 0.
          On either side, the line sits under one of the outer columns, which have opposite weights.
        </p>}
      </div>
      <details className="disclosure conv-numbers">
        <summary>The output map as numbers</summary>
        <MapNumbers name={`${SLIDE.name} on ${drawingName}`} map={map} count={step + 1} />
      </details>
    </div>
  );
}

function MapNumbers({ name, map, count = STEPS }: { name: string; map: number[]; count?: number }) {
  return (
    // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex -- Keyboard users need to scroll wide tables.
    <div className="conv-numbers__scroll" role="region" aria-label={`${name} output values`} tabIndex={0}>
      <table className="table conv-numbers__table">
        <caption>{name} ({count} of {STEPS} positions shown)</caption>
        <thead>
          <tr>
            <th scope="col"><span className="visually-hidden">Row</span></th>
            {Array.from({ length: OUT }, (_, c) => <th key={c} scope="col" className="num">{c + 1}</th>)}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: OUT }, (_, r) => (
            <tr key={r}>
              <th scope="row" className="num">{r + 1}</th>
              {Array.from({ length: OUT }, (_, c) => {
                const i = r * OUT + c;
                return <td key={c} className="num mono">{i >= count ? "·" : showNumber(map[i]!)}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function KernelTable({ kernel, caption, small = false }: { kernel: Kernel; caption: string; small?: boolean }) {
  return (
    <table className="conv-kernel" data-small={small || undefined}>
      <caption className={small ? "visually-hidden" : undefined}>{caption}</caption>
      <tbody>
        {[0, 1, 2].map((i) => (
          <tr key={i}>{[0, 1, 2].map((j) => {
            const w = kernel[i * K + j]!;
            return <td key={j} className="mono" data-sign={w > 0 ? "pos" : w < 0 ? "neg" : undefined}>{showNumber(w)}</td>;
          })}</tr>
        ))}
      </tbody>
    </table>
  );
}

/* ---------------------------------------------------------------- Part 3 */

function MapView({ name, map, scale, kernel }: { name: string; map: number[]; scale: number; kernel: Kernel }) {
  const text = describeMap(name, map);
  return (
    <figure className="conv-compare__item">
      <figcaption>
        <strong>{name}</strong>
        <KernelTable kernel={kernel} caption={`${name} weights`} small />
      </figcaption>
      <div className="conv-grid conv-grid--map" role="img" aria-label={text}>
        {map.map((v, i) => <span key={i} className="conv-grid__cell" style={{ background: mapColor(v, scale) }} />)}
      </div>
      <p className="conv-compare__note">{text.replace(`${name} map: `, "")}</p>
    </figure>
  );
}

function Compare({ picture, drawingName, locked, onPreset }: {
  picture: Picture;
  drawingName: string;
  locked: boolean;
  onPreset: (id: string | null) => void;
}) {
  const id = useId();
  const [raw, setRaw] = useState<string[]>(() => COPY_KERNEL.map(String));
  const [mine, setMine] = useState<number[]>(() => [...COPY_KERNEL]);
  const [mapIndex, setMapIndex] = useState(0);
  const maps = useMemo(() => FILTERS.map((f) => convolve(picture, f.kernel)), [picture]);
  const myMap = useMemo(() => convolve(picture, mine), [picture, mine]);

  function setWeight(k: number, text: string) {
    const nextRaw = [...raw];
    nextRaw[k] = text;
    setRaw(nextRaw);
    const n = parseWeight(text);
    if (n !== null) {
      const next = [...mine];
      next[k] = n;
      setMine(next);
    }
  }
  function load(kernel: Kernel) {
    setRaw(kernel.map(String));
    setMine([...kernel]);
  }

  if (locked) {
    return (
      <div className="conv-compare" data-locked>
        <p className="conv-compare__locked">The four maps appear after your prediction in part 2.</p>
        <a className="button conv-unlock" href="#step-predict-title">Make a prediction to unlock the filters</a>
      </div>
    );
  }

  return (
    <div className="conv-compare">
      <DrawingPicker label="Drawing" onPreset={onPreset} />
      <div className="conv-compare__grid">
        <figure className="conv-compare__item conv-compare__item--input">
          <figcaption><strong>Drawing</strong> <span>{drawingName}</span></figcaption>
          <div className="conv-grid conv-grid--view" aria-hidden="true">
            {picture.map((v, i) => <span key={i} className="conv-grid__cell" style={{ background: gray(v) }} />)}
          </div>
        </figure>
        {FILTERS.map((f, i) => <MapView key={f.id} name={f.name} map={maps[i]!} scale={kernelScale(f.kernel)} kernel={f.kernel} />)}
      </div>

      <p className="conv-legend"><span className="conv-key" data-sign="pos" aria-hidden="true" /> positive <span className="conv-key" data-sign="neg" aria-hidden="true" /> negative <span className="conv-key" data-sign="zero" aria-hidden="true" /> 0. Full color is the most each filter can give.</p>

      <div className="conv-mine" role="group" aria-labelledby={`${id}-mine`}>
        <h3 id={`${id}-mine`}>Your filter</h3>
        <div className="conv-mine__body">
          <div>
            <fieldset className="conv-mine__weights">
              <legend>Weights, whole numbers from {showNumber(WEIGHT_MIN)} to {WEIGHT_MAX}</legend>
              {raw.map((text, k) => (
                <input
                  key={k}
                  type="number"
                  inputMode="numeric"
                  min={WEIGHT_MIN}
                  max={WEIGHT_MAX}
                  step={1}
                  value={text}
                  aria-label={`Weight, row ${Math.floor(k / K) + 1}, column ${(k % K) + 1}`}
                  onChange={(e) => setWeight(k, e.target.value)}
                  onBlur={() => setRaw(mine.map(String))}
                />
              ))}
            </fieldset>
            <div className="conv-presets" role="group" aria-label="Load weights">
              <span className="conv-presets__label">Load</span>
              <button type="button" className="chip" onClick={() => load(COPY_KERNEL)}>Copy</button>
              {FILTERS.map((f) => <button key={f.id} type="button" className="chip" onClick={() => load(f.kernel)}>{f.name}</button>)}
            </div>
          </div>
          <MapView name="Your filter" map={myMap} scale={kernelScale(mine)} kernel={mine} />
        </div>
      </div>
      <details className="disclosure conv-numbers">
        <summary>Compare maps as numbers</summary>
        <label>
          Filter{" "}
          <select value={mapIndex} onChange={(e) => setMapIndex(Number(e.target.value))}>
            {FILTERS.map((filter, i) => <option key={filter.id} value={i}>{filter.name}</option>)}
            <option value={FILTERS.length}>Your filter</option>
          </select>
        </label>
        <MapNumbers name={FILTERS[mapIndex]?.name ?? "Your filter"} map={maps[mapIndex] ?? myMap} />
      </details>
    </div>
  );
}
