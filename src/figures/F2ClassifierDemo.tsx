/**
 * F2 figure 4.2: train & break a classifier.
 *
 * Opens already trained (a worked state, rendered on the server). The learner
 * picks a way to damage the training data, predicts what happens to the score
 * on new headlines, runs it, and sees what changed. Every number on screen
 * comes from src/figures/classifier.ts; nothing is precomputed or typed in.
 * Phone first: square chart full width, Break It options as a 2×2 grid.
 */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  BANG_CAP,
  CAPS_CAP,
  OVERFIT_PER_LABEL,
  TRAIN_SETTINGS,
  breakData,
  clickbaitRegion,
  counts,
  fenceContour,
  fenceSegment,
  measure,
  outcome,
  predict,
  probability,
  probabilityGrid,
  score,
  toPoint,
  train,
  type BreakOption,
  type BrokenData,
  type Headline,
  type Label,
  type Model,
  type Outcome,
  type Point,
  type Score,
} from "./classifier";
import { SAMPLE_HEADLINES, SAMPLE_HEADLINES_ARE_PLACEHOLDERS } from "./f2-sample-headlines";

export interface F2ClassifierDemoProps {
  headlines?: readonly Headline[];
  /** Shown above the chart when the headlines are not yet the cleared dataset. */
  sampleNote?: string;
}

const DEFAULT_SAMPLE_NOTE =
  "Sample headlines written for this draft. The real labeled dataset is waiting on license review.";

const OPTIONS: { id: BreakOption; name: string; detail: string }[] = [
  { id: "flip-labels", name: "Mislabel 30%", detail: "Clickbait marked normal" },
  { id: "drop-half", name: "Drop half", detail: "Train on half the headlines" },
  { id: "add-noise", name: "Add noise", detail: "Move every dot at random" },
  { id: "overfit", name: "Overfit", detail: `${OVERFIT_PER_LABEL * 2} headlines, curved fence` },
];

const PREDICTIONS: { id: Outcome; name: string }[] = [
  { id: "up", name: "Goes up (2 or more extra right)" },
  { id: "same", name: "About the same (within 1)" },
  { id: "down", name: "Drops (2 or more fewer right)" },
];

const OUTCOME_WORDS: Record<Outcome, string> = { up: "went up", same: "stayed about the same", down: "dropped" };

/** Terms of the curved model, in the order of `expand(…, 3)`. */
const CUBIC_TERMS = ["1", "u", "v", "u²", "u·v", "v²", "u³", "u²·v", "u·v²", "v³"];

const GRID = 40;
const labelName = (label: Label) => (label === 1 ? "clickbait" : "normal");
const pct = (n: number) => `${Math.round(n * 100)}%`;
/** A model probability; one decimal near the 50% cutoff, so 49.6% and 50.4% don't both read "50%". */
const pctP = (p: number) => (p > 0.45 && p < 0.55 ? `${(p * 100).toFixed(1)}%` : pct(p));
const fmt = (w: number) => (Math.abs(w) >= 100 ? w.toFixed(0) : w.toFixed(2)).replace("-", "−");
const moved = (a: Point, b: Point) => a.x !== b.x || a.y !== b.y;

/**
 * Chart units → SVG 0..100 with y pointing up. The chart shows a little past
 * 0 and 1 on each side (LO..HI), so marks at the edges stay fully visible.
 */
const LO = -0.06;
const HI = 1.06;
const sx = (x: number) => ((x - LO) / (HI - LO)) * 100;
const sy = (y: number) => 100 - sx(y);

interface Run {
  option: BreakOption;
  prediction: Outcome;
  seed: number;
}

type FocusTarget = "result" | "predict" | "options" | null;

export function F2ClassifierDemo({ headlines = SAMPLE_HEADLINES, sampleNote }: F2ClassifierDemoProps) {
  const uid = useId();
  const trainPoints = useMemo(() => headlines.filter((h) => h.set === "train").map(toPoint), [headlines]);
  const testPoints = useMemo(() => headlines.filter((h) => h.set === "test").map(toPoint), [headlines]);

  // Labels the learner flipped by hand (the data decides what it learns).
  const [flipped, setFlipped] = useState<readonly string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [option, setOption] = useState<BreakOption | null>(null);
  const [prediction, setPrediction] = useState<Outcome | null>(null);
  /** The random draw the next run uses. A new draw needs a new prediction. */
  const [seed, setSeed] = useState(1);
  const [run, setRun] = useState<Run | null>(null);
  const [showTest, setShowTest] = useState(false);
  const [own, setOwn] = useState("FREE Pizza Friday in the Cafeteria!");
  const [announcement, setAnnouncement] = useState("");

  // After Run, a new draw or Undo, the button pressed disappears; move focus to what replaced it.
  const focusNext = useRef<FocusTarget>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const predictRef = useRef<HTMLDivElement>(null);
  const optionsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const target = focusNext.current;
    if (!target) return;
    focusNext.current = null;
    if (target === "result") resultRef.current?.focus();
    else (target === "predict" ? predictRef : optionsRef).current?.querySelector("input")?.focus();
  });

  const cleanPoints = useMemo(
    () => trainPoints.map((p) => (flipped.includes(p.id) ? { ...p, label: (1 - p.label) as Label } : p)),
    [trainPoints, flipped],
  );
  const cleanModel = useMemo(() => train(cleanPoints, 1), [cleanPoints]);
  const broken: BrokenData | null = useMemo(
    () => (run ? breakData(cleanPoints, run.option, run.seed) : null),
    [cleanPoints, run],
  );
  const brokenModel = useMemo(() => (broken ? train(broken.points, broken.degree) : null), [broken]);

  const model = brokenModel ?? cleanModel;
  const trainedOn = broken?.points ?? cleanPoints;
  const before = { train: score(cleanModel, cleanPoints), test: score(cleanModel, testPoints) };
  const after = brokenModel && broken ? { train: score(brokenModel, broken.points), test: score(brokenModel, testPoints) } : null;
  const result = after ? outcome(before.test, after.test) : null;
  const callsChanged = brokenModel
    ? testPoints.filter((p) => predict(cleanModel, p.x, p.y) !== predict(brokenModel, p.x, p.y)).length
    : 0;

  const ownMeasure = measure(own);
  const ownP = own.trim() ? probability(model, ownMeasure.x, ownMeasure.y) : null;

  /** What the model trained on for a headline (labels or position changed by Break It), if it trained on it. */
  const effective = (p: Point) => trainedOn.find((t) => t.id === p.id);
  const selectedPoint = selected ? cleanPoints.find((p) => p.id === selected) : undefined;
  const changed = new Set(broken?.changed ?? []);
  const removed = new Set(broken?.removed ?? []);

  const chooseOption = (id: BreakOption) => {
    setOption(id);
    setPrediction(null);
    setSeed(1);
    setRun(null);
  };
  const toggleFlip = (id: string) => {
    setRun(null);
    setPrediction(null);
    setFlipped((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };
  const runIt = () => {
    if (!option || !prediction) return;
    const next = { option, prediction, seed };
    const b = breakData(cleanPoints, option, seed);
    const m = train(b.points, b.degree);
    const testAfter = score(m, testPoints);
    setRun(next);
    setAnnouncement(
      `Score on new headlines ${OUTCOME_WORDS[outcome(before.test, testAfter)]}: ${before.test.correct} to ${testAfter.correct} of ${testAfter.total}.`,
    );
    focusNext.current = "result";
  };
  const newDraw = () => {
    if (!run) return;
    setSeed(run.seed + 1);
    setRun(null);
    setPrediction(null);
    setAnnouncement(`Random draw ${run.seed + 1}. Predict again before running.`);
    focusNext.current = "predict";
  };
  const undo = () => {
    setRun(null);
    setPrediction(null);
    setOption(null);
    setSeed(1);
    setAnnouncement("Back to the clean model.");
    focusNext.current = "options";
  };

  return (
    <div className="clf">
      <p className="visually-hidden" aria-live="polite">
        {announcement}
      </p>

      {SAMPLE_HEADLINES_ARE_PLACEHOLDERS && headlines === SAMPLE_HEADLINES && (
        <p className="clf__sample">
          <span className="status" data-status="unsure">~ Sample</span> {sampleNote ?? DEFAULT_SAMPLE_NOTE}
        </p>
      )}

      <div className="clf__layout">
        <div className="clf__chart-col">
          <Chart
            id={uid}
            model={model}
            points={cleanPoints}
            trainedOn={trainedOn}
            removed={removed}
            changed={changed}
            testPoints={showTest ? testPoints : []}
            selected={selected}
            own={ownP === null ? null : ownMeasure}
            summary={`${run ? "Broken" : "Trained"} model. The shaded side is where it says clickbait. It gets ${after?.train.correct ?? before.train.correct} of ${trainedOn.length} training headlines right and ${after?.test.correct ?? before.test.correct} of ${testPoints.length} new headlines right.`}
          />
          <ul className="clf__key">
            <li>
              <svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3.5" className="clf__dot clf__dot--bait" /></svg>
              Labeled clickbait
            </li>
            <li>
              <svg viewBox="0 0 10 10" aria-hidden="true"><rect x="1.5" y="1.5" width="7" height="7" className="clf__dot clf__dot--normal" /></svg>
              Labeled normal
            </li>
            <li>
              <span className="clf__swatch" aria-hidden="true" />
              Model says clickbait
            </li>
            <li>
              <span className="mono clf__key-count" aria-hidden="true">3</span>
              Headlines on the same spot
            </li>
            {showTest && (
              <li>
                <svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3.5" className="clf__dot clf__dot--bait clf__dot--test" /></svg>
                Dashed outline: new headline
              </li>
            )}
            {changed.size > 0 && (
              <li>
                <svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4" className="clf__ring clf__ring--changed clf__ring--key" /></svg>
                {run?.option === "flip-labels" ? "Label changed by Break It" : "Moved by Break It"}
              </li>
            )}
            {removed.size > 0 && (
              <li>
                <svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3.5" className="clf__dot clf__dot--bait clf__dot--removed" /></svg>
                Faded: left out of training
              </li>
            )}
          </ul>

          <dl className="clf__scores">
            <div>
              <dt>Headlines it trained on</dt>
              <dd className="mono">
                <ScoreText s={before.train} />
                {after && (
                  <>
                    {" → "}
                    <ScoreText s={after.train} />
                  </>
                )}
              </dd>
            </div>
            <div>
              <dt>New headlines it never saw</dt>
              <dd className="mono">
                <ScoreText s={before.test} />
                {after && (
                  <>
                    {" → "}
                    <ScoreText s={after.test} />
                  </>
                )}
              </dd>
            </div>
          </dl>

          <label className="toggle clf__toggle">
            <input type="checkbox" checked={showTest} onChange={(e) => setShowTest(e.target.checked)} />
            <span>Show the new headlines on the chart</span>
          </label>
        </div>

        <div className="clf__panel">
          <fieldset className="clf__fieldset">
            <legend>
              <strong>Break it.</strong> Pick one way to damage the training data.
            </legend>
            <div className="clf__chips" ref={optionsRef}>
              {OPTIONS.map((o) => (
                <label key={o.id} className="clf__chip">
                  <input
                    type="radio"
                    name={`${uid}-option`}
                    checked={option === o.id}
                    onChange={() => chooseOption(o.id)}
                  />
                  <span className="clf__chip-text">
                    {o.name}
                    <span className="clf__chip-detail">{o.detail}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {option && !run && (
            <fieldset className="clf__fieldset">
              <legend>
                <strong>Predict.</strong> What happens to the score on the {testPoints.length} new headlines?
                {seed > 1 && <span className="clf__draw"> (random draw #{seed})</span>}
              </legend>
              <div className="mc-list" ref={predictRef}>
                {PREDICTIONS.map((p) => (
                  <label key={p.id} className="mc-option">
                    <input
                      type="radio"
                      name={`${uid}-predict`}
                      checked={prediction === p.id}
                      onChange={() => setPrediction(p.id)}
                    />
                    <span>{p.name}</span>
                  </label>
                ))}
              </div>
              <button type="button" className="button" data-variant="primary" disabled={!prediction} onClick={runIt}>
                Run it
              </button>
            </fieldset>
          )}

          {run && after && broken && result && (
            <section className="clf__result" aria-labelledby={`${uid}-result`}>
              <h3 className="clf__result-title" id={`${uid}-result`} ref={resultRef} tabIndex={-1}>
                <span className="status" data-status={run.prediction === result ? "ok" : "bad"}>
                  {run.prediction === result ? "✓ As you predicted" : "✗ Not what you predicted"}
                </span>
              </h3>
              <p>
                The score on new headlines {OUTCOME_WORDS[result]}: {before.test.correct} → {after.test.correct} of{" "}
                {after.test.total}. Its call changed on {callsChanged} of the {testPoints.length} new headlines.
              </p>
              <p>{explain(run.option, result, broken, cleanPoints.length, after.train)}</p>
              <p className="clf__draw mono">Random draw #{run.seed}</p>
              <div className="clf__actions">
                <button type="button" className="button" onClick={newDraw}>
                  Same break, new random draw
                </button>
                <button type="button" className="button" onClick={undo}>
                  Undo: back to the clean model
                </button>
              </div>
            </section>
          )}

          <Weights model={model} />
        </div>
      </div>

      <details className="clf__details">
        <summary>Inspect a training headline, or flip its label</summary>
        <ul className="clf__list">
          {cleanPoints.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                className="clf__item"
                aria-pressed={selected === p.id}
                onClick={() => setSelected(selected === p.id ? null : p.id)}
              >
                <span aria-hidden="true">{p.label === 1 ? "●" : "■"}</span> {p.text}
                {flipped.includes(p.id) && <span className="clf__flag"> (label flipped)</span>}
              </button>
            </li>
          ))}
        </ul>
        {selectedPoint && (
          <HeadlineDetail
            point={selectedPoint}
            seen={effective(selectedPoint)}
            model={model}
            flipped={flipped.includes(selectedPoint.id)}
            onFlip={() => toggleFlip(selectedPoint.id)}
          />
        )}
      </details>

      <div className="clf__own">
        <label className="clf__own-label" htmlFor={`${uid}-own`}>
          Try your own headline
        </label>
        <input
          id={`${uid}-own`}
          className="clf__input"
          type="text"
          value={own}
          maxLength={160}
          onChange={(e) => setOwn(e.target.value)}
        />
        <p className="clf__own-result" aria-live="polite">
          {ownP !== null && (
            <>
              <Measured text={own} /> The model gives it <strong className="mono">{pctP(ownP)}</strong> clickbait, so it
              says <strong>{labelName(ownP >= 0.5 ? 1 : 0)}</strong>. It&apos;s the ◆ on the chart. The model only sees these
              two numbers, never the words.
            </>
          )}
        </p>
      </div>

      <details className="clf__details">
        <summary>Show the chart as a table</summary>
        <div className="clf__table-wrap">
          <table className="clf__table">
            <thead>
              <tr>
                <th scope="col">Headline</th>
                <th scope="col">ALL-CAPS</th>
                <th scope="col">!</th>
                <th scope="col">Label</th>
                <th scope="col">Model says</th>
              </tr>
            </thead>
            <tbody>
              {[...cleanPoints, ...testPoints].map((p) => {
                const c = counts(p.text);
                const isTest = testPoints.includes(p);
                const seen = isTest ? p : effective(p);
                const point = seen ?? p;
                return (
                  <tr key={p.id}>
                    <th scope="row">
                      {p.text}
                      {isTest && <span className="clf__flag"> (new)</span>}
                      {!isTest && !seen && <span className="clf__flag"> (left out)</span>}
                      {seen && moved(p, seen) && (
                        <span className="clf__flag"> (moved by noise: the model saw {seenAs(seen)})</span>
                      )}
                    </th>
                    <td className="mono">
                      {c.capsWords}/{c.words}
                    </td>
                    <td className="mono">{c.bangs}</td>
                    <td>{labelName(point.label)}</td>
                    <td>{labelName(predict(model, point.x, point.y))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

/** The inputs a moved dot was trained at, in the learner's units. */
function seenAs(p: Point): string {
  return `${pct(p.x * CAPS_CAP)} ALL-CAPS and ${(p.y * BANG_CAP).toFixed(1)} “!” marks`;
}

function ScoreText({ s }: { s: Score }) {
  return (
    <>
      {s.correct}/{s.total} ({pct(s.total ? s.correct / s.total : 0)})
    </>
  );
}

function Measured({ text }: { text: string }) {
  const c = counts(text);
  return (
    <>
      ALL-CAPS words: <span className="mono">{c.capsWords} of {c.words}</span>. “!” marks:{" "}
      <span className="mono">{c.bangs}</span>.
    </>
  );
}

function HeadlineDetail({
  point,
  seen,
  model,
  flipped,
  onFlip,
}: {
  point: Point;
  /** What the model trained on for this headline, or undefined if it was left out. */
  seen: Point | undefined;
  model: Model;
  flipped: boolean;
  onFlip: () => void;
}) {
  const at = seen ?? point;
  const p = probability(model, at.x, at.y);
  const call = p >= 0.5 ? 1 : 0;
  return (
    <div className="clf__detail" aria-live="polite">
      <p className="clf__detail-text">{point.text}</p>
      <p>
        <Measured text={point.text} />
        {seen && moved(point, seen) && ` Break It moved this dot: the model trained on it at ${seenAs(seen)}.`}
        {!seen && " Left out of this training run."}
      </p>
      <p>
        Label{seen && seen.label !== point.label ? " in this training run" : ""}: <strong>{labelName(at.label)}</strong>.
        Model: <span className="mono">{pctP(p)}</span> clickbait, so {labelName(call)}{" "}
        <span className="status" data-status={call === at.label ? "ok" : "bad"}>
          {call === at.label ? "✓ right" : "✗ wrong"}
        </span>
      </p>
      <button type="button" className="button" onClick={onFlip}>
        {flipped ? "Undo the flip" : "Flip this label and retrain"}
      </button>
    </div>
  );
}

function Weights({ model }: { model: Model }) {
  const settings = TRAIN_SETTINGS[model.degree];
  const [w0, w1, w2] = model.weights as [number, number, number];
  return (
    <section className="clf__weights" aria-label="The model's current weights">
      <h3 className="clf__weights-title">The model right now</h3>
      <p className="clf__note">
        caps = share of ALL-CAPS words (0 to 1; {pct(CAPS_CAP)} or more counts as 1). bangs = “!” marks ÷ {BANG_CAP} (
        {BANG_CAP} or more counts as 1).
      </p>
      {model.degree === 1 ? (
        <p className="mono clf__math">
          score = {fmt(w0)} + {fmt(w1)} × caps + {fmt(w2)} × bangs
        </p>
      ) : (
        <>
          <p className="clf__note">
            Curved fence: u = 2 × caps − 1 and v = 2 × bangs − 1 (centered on the chart). The score adds up each term
            times its weight:
          </p>
          <ul className="clf__terms mono">
            {model.weights.map((w, i) => (
              <li key={CUBIC_TERMS[i]}>
                {fmt(w)} × {CUBIC_TERMS[i]}
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="clf__note">
        probability = 1 ÷ (1 + e<sup>−score</sup>). Clickbait when the score is 0 or more (probability 50% or more). The fence
        is where the score is exactly 0.
      </p>
      <p className="clf__note">
        Learned in {settings.steps.toLocaleString("en-US")} steps. Each step works out, for every weight, {settings.rate} ×
        the average of (label − probability) × its input, using the weights from the start of the step, then applies all
        the changes at once. Weights move most for the headlines the model gets most wrong.
      </p>
    </section>
  );
}

/** What was done to the data, in measured counts. Never claims a cause the numbers don't show. */
function explain(option: BreakOption, result: Outcome, broken: BrokenData, total: number, trainAfter: Score): string {
  const chance = result === "up" ? " A better score after damage can happen by chance; try a new random draw." : "";
  switch (option) {
    case "flip-labels": {
      const k = broken.changed.length;
      return `${k} of the ${total} training labels (${pct(k / total)}) were changed from clickbait to normal. The model can't tell a wrong label from a right one, so it fits whatever labels it's given.${chance}`;
    }
    case "drop-half":
      return `The model trained on ${broken.points.length} of the ${total} headlines.${result === "same" ? " The ones left still showed much the same pattern." : ""}${chance}`;
    case "add-noise":
      return `${broken.changed.length} of the ${total} training dots were moved a random amount, so they no longer match their headlines. It gets ${trainAfter.correct} of those moved dots right.${chance}`;
    case "overfit": {
      const perfect = trainAfter.correct === trainAfter.total;
      const lead = `The model kept ${broken.points.length} training headlines and could bend its fence using 10 numbers instead of 3. It gets ${trainAfter.correct} of those ${trainAfter.total} right.`;
      const lesson =
        perfect && result !== "up" ? " A perfect training score didn't make it better on new headlines." : "";
      return `${lead}${lesson}${chance}`;
    }
  }
}

interface ChartProps {
  id: string;
  model: Model;
  /** Every training headline (clean labels), so removed ones can be drawn faintly. */
  points: readonly Point[];
  /** What the model actually trained on (broken labels or positions). */
  trainedOn: readonly Point[];
  removed: ReadonlySet<string>;
  changed: ReadonlySet<string>;
  testPoints: readonly Point[];
  selected: string | null;
  own: { x: number; y: number } | null;
  summary: string;
}

interface Group {
  key: string;
  x: number;
  y: number;
  members: Point[];
}

/** Headlines with the same measurements sit on the same spot; group them so the chart can show how many. */
function groupByPosition(points: readonly Point[]): Group[] {
  const map = new Map<string, Group>();
  for (const p of points) {
    const key = `${p.x}|${p.y}`;
    const g = map.get(key);
    if (g) g.members.push(p);
    else map.set(key, { key, x: p.x, y: p.y, members: [p] });
  }
  return [...map.values()];
}

function Chart({ id, model, points, trainedOn, removed, changed, testPoints, selected, own, summary }: ChartProps) {
  // A straight fence gets an exact shaded polygon; a curved one is shaded cell by cell and traced as a line.
  const region = clickbaitRegion(model, LO, HI);
  const grid = useMemo(() => (model.degree === 1 ? [] : probabilityGrid(model, GRID, LO, HI)), [model]);
  const contour = useMemo(() => (model.degree === 1 ? [] : fenceContour(model, GRID, LO, HI)), [model]);
  const fence = fenceSegment(model, LO, HI);
  const cell = 100 / GRID;
  const shown = points.map((p) => trainedOn.find((t) => t.id === p.id) ?? p);

  const drawGroup = (g: Group, kind: "train" | "test" | "removed") => {
    const cx = sx(g.x);
    const cy = sy(g.y);
    const hasBait = g.members.some((p) => p.label === 1);
    const hasNormal = g.members.some((p) => p.label === 0);
    const base = `clf__dot clf__dot--${kind}`;
    return (
      <g key={`${kind}-${g.key}`}>
        {hasNormal && (
          <rect x={cx - 1.8} y={cy - 1.8} width={3.6} height={3.6} className={`${base} clf__dot--normal`} />
        )}
        {hasBait && <circle cx={cx} cy={cy} r={hasNormal ? 1.1 : 1.9} className={`${base} clf__dot--bait`} />}
        {g.members.length > 1 && kind !== "removed" && (
          <text x={cx + 2.4} y={cy - 2.2} className="clf__count">
            {g.members.length}
          </text>
        )}
        {kind === "train" && g.members.some((p) => changed.has(p.id)) && (
          <circle cx={cx} cy={cy} r={3.2} className="clf__ring clf__ring--changed" />
        )}
        {kind !== "test" && g.members.some((p) => p.id === selected) && (
          <circle cx={cx} cy={cy} r={4.2} className="clf__ring clf__ring--selected" />
        )}
      </g>
    );
  };

  const ownX = own ? Math.min(97, Math.max(3, sx(own.x))) : 0;
  const ownY = own ? Math.min(97, Math.max(3, sy(own.y))) : 0;

  return (
    <div className="clf__chart">
      <p className="clf__axis" aria-hidden="true">
        ↑ “!” marks (bottom 0, top {BANG_CAP}+)
      </p>
      <div className="clf__plot">
        <svg viewBox="0 0 100 100" role="img" aria-labelledby={`${id}-chart`}>
          <title id={`${id}-chart`}>{summary}</title>
          <rect x="0" y="0" width="100" height="100" className="clf__bg" />
          {region && region.length > 2 && (
            <polygon points={region.map((p) => `${sx(p.x)},${sy(p.y)}`).join(" ")} className="clf__region" />
          )}
          {grid.map((row, r) =>
            row.map((p, c) =>
              p >= 0.5 ? (
                <rect key={`${r}-${c}`} x={c * cell} y={r * cell} width={cell + 0.05} height={cell + 0.05} className="clf__region" />
              ) : null,
            ),
          )}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <g key={t}>
              <line x1={sx(t)} y1="0" x2={sx(t)} y2="100" className="clf__grid-line" />
              <line x1="0" y1={sy(t)} x2="100" y2={sy(t)} className="clf__grid-line" />
            </g>
          ))}
          {fence && (
            <line
              x1={sx(fence[0].x)}
              y1={sy(fence[0].y)}
              x2={sx(fence[1].x)}
              y2={sy(fence[1].y)}
              className="clf__fence"
            />
          )}
          {contour.length > 0 && (
            <path
              d={contour.map(([a, b]) => `M${sx(a.x).toFixed(2)} ${sy(a.y).toFixed(2)}L${sx(b.x).toFixed(2)} ${sy(b.y).toFixed(2)}`).join("")}
              className="clf__fence"
            />
          )}
          {groupByPosition(shown.filter((p) => removed.has(p.id))).map((g) => drawGroup(g, "removed"))}
          {groupByPosition(shown.filter((p) => !removed.has(p.id))).map((g) => drawGroup(g, "train"))}
          {groupByPosition(testPoints).map((g) => drawGroup(g, "test"))}
          {own && <path d={`M ${ownX} ${ownY - 3} l 3 3 l -3 3 l -3 -3 z`} className="clf__own-mark" />}
        </svg>
      </div>
      <p className="clf__axis clf__axis--x" aria-hidden="true">
        ALL-CAPS words → (left 0%, right {pct(CAPS_CAP)}+)
      </p>
    </div>
  );
}
