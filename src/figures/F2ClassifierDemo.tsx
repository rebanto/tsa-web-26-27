/**
 * F2 figure 4.2: train & break a classifier.
 *
 * Opens already trained (a worked state, rendered on the server). The learner
 * picks a way to damage the training data, predicts what happens to the score
 * on new headlines, runs it, and sees what changed. Every number on screen
 * comes from src/figures/classifier.ts; nothing is precomputed or typed in.
 * Phone first: square chart full width, Break It options as a 2×2 grid.
 */
import { DetailsPortal } from "../components/lesson/DetailsPortal";
import { useEffect, useId, useMemo, useReducer, useRef, useState, type ReactNode, type Ref } from "react";
import {
  BANG_CAP,
  CAPS_CAP,
  DRAWS_PER_RUN,
  OVERFIT_PER_LABEL,
  TRAIN_SETTINGS,
  clickbaitRegion,
  counts,
  fenceContour,
  fenceSegment,
  measure,
  mislabelCount,
  predict,
  probability,
  probabilityGrid,
  runBreakBatch,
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
import { CheckAnswerButton } from "../components/checks/CheckBar";
import { experimentReducer, initialExperiment } from "./f2-experiment";
import { SAMPLE_HEADLINES, SAMPLE_HEADLINES_ARE_PLACEHOLDERS } from "./f2-sample-headlines";
import { spreadTargets } from "./hit-targets";

export interface F2ClassifierDemoProps {
  headlines?: readonly Headline[];
  sample?: boolean;
  /** Shown above the chart when the headlines are not yet the cleared dataset. */
  sampleNote?: string;
  children?: ReactNode;
}

const DEFAULT_SAMPLE_NOTE =
  "Sample headlines we wrote for this lesson. They are not real news headlines.";

const OPTIONS: { id: BreakOption; name: string; detail: string }[] = [
  { id: "flip-labels", name: "Mislabel", detail: "" },
  { id: "drop-half", name: "Drop half", detail: "Train on half the headlines" },
  { id: "add-noise", name: "Add noise", detail: "Shift measurements at random" },
  { id: "overfit", name: "Overfit", detail: `${OVERFIT_PER_LABEL * 2} headlines, curved fence` },
];

const PREDICTIONS: { id: Outcome; name: string }[] = [
  { id: "up", name: "Goes up (at least 2 more right)" },
  { id: "same", name: "About the same (within 1)" },
  { id: "down", name: "Drops (at least 2 fewer right)" },
];

const OUTCOME_WORDS: Record<Outcome, string> = { up: "Went up", same: "Stayed about the same", down: "Dropped" };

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

type FocusTarget = "result" | "predict" | "options" | "inspect" | "headline" | null;

export function F2ClassifierDemo({
  headlines = SAMPLE_HEADLINES, sample = SAMPLE_HEADLINES_ARE_PLACEHOLDERS, sampleNote, children,
}: F2ClassifierDemoProps) {
  const uid = useId();
  const trainPoints = useMemo(() => headlines.filter((h) => h.set === "train").map(toPoint), [headlines]);
  const testPoints = useMemo(() => headlines.filter((h) => h.set === "test").map(toPoint), [headlines]);

  const [added, setAdded] = useState<readonly Point[]>([]);
  const nextHeadline = useRef(0);
  const [flipped, setFlipped] = useState<readonly string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [spotId, setSpotId] = useState<string | null>(null);
  const [{ option, prediction, firstDraw, ran }, dispatch] = useReducer(experimentReducer, initialExperiment);
  const [showTest, setShowTest] = useState(false);
  const [own, setOwn] = useState("FREE Pizza Friday in the Cafeteria!");
  const [ownAnnouncement, setOwnAnnouncement] = useState("");
  const [announcement, setAnnouncement] = useState("");

  // After Run, a new draw or Undo, the button pressed disappears; move focus to what replaced it.
  const focusNext = useRef<FocusTarget>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const inspectRef = useRef<HTMLHeadingElement>(null);
  const headlineRef = useRef<HTMLParagraphElement>(null);
  const ownRef = useRef<HTMLInputElement>(null);
  const predictRef = useRef<HTMLDivElement>(null);
  const optionsRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const target = focusNext.current;
    if (!target) return;
    focusNext.current = null;
    if (target === "result") resultRef.current?.focus();
    else if (target === "inspect") inspectRef.current?.focus();
    else if (target === "headline") headlineRef.current?.focus();
    else (target === "predict" ? predictRef : optionsRef).current?.querySelector("input")?.focus();
  });

  const cleanPoints = useMemo(
    () => [...trainPoints, ...added].map((p) => (flipped.includes(p.id) ? { ...p, label: (1 - p.label) as Label } : p)),
    [trainPoints, added, flipped],
  );
  const cleanModel = useMemo(() => train(cleanPoints, 1), [cleanPoints]);
  const batch = useMemo(
    () => (ran && option ? runBreakBatch(cleanPoints, testPoints, cleanModel, option, firstDraw) : null),
    [cleanPoints, testPoints, cleanModel, option, ran, firstDraw],
  );
  const first = batch?.draws[0];
  const broken = first?.broken;
  const model = first?.model ?? cleanModel;
  const trainedOn = broken?.points ?? cleanPoints;
  const before = batch?.before ?? { train: score(cleanModel, cleanPoints), test: score(cleanModel, testPoints) };
  const predictedRight = prediction !== null && (batch?.winners.includes(prediction) ?? false);
  const verdict = predictedRight ? "Right" : "Not quite";
  const lastDraw = firstDraw + DRAWS_PER_RUN - 1;
  const clickbait = cleanPoints.filter((p) => p.label === 1).length;

  const ownMeasure = measure(own);
  const ownP = own.trim() ? probability(model, ownMeasure.x, ownMeasure.y) : null;
  const ownCall = ownP === null ? null : ownP >= 0.5 ? 1 : 0;
  const lastOwnCall = useRef<Label | null>(ownCall);
  const ownTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(ownTimer.current), [model]);

  /** What the model trained on for a headline (labels or position changed by Break It), if it trained on it. */
  const effective = (p: Point) => trainedOn.find((t) => t.id === p.id);
  const shown = cleanPoints.map((p) => effective(p) ?? p);
  const anchor = shown.find((p) => p.id === spotId);
  const spot = anchor ? shown.filter((p) => !moved(p, anchor)) : [];
  const selectedPoint = selected ? cleanPoints.find((p) => p.id === selected) : undefined;
  const changed = new Set(broken?.changed ?? []);
  const removed = new Set(broken?.removed ?? []);

  function announceTraining(next: readonly Point[], lead: string) {
    const nextModel = train(next, 1);
    const previousTraining = first?.train ?? before.train;
    const previousTest = first?.test ?? before.test;
    setAnnouncement(
      `${lead} Retrained. Training score ${previousTraining.correct} of ${previousTraining.total} to ${score(nextModel, next).correct} of ${next.length}. New headlines ${previousTest.correct} to ${score(nextModel, testPoints).correct} of ${testPoints.length}.`,
    );
  }
  const toggleFlip = (id: string) => {
    const point = cleanPoints.find((p) => p.id === id);
    if (!point) return;
    const label = (1 - point.label) as Label;
    if (selected === id) setSpotId(id);
    dispatch({ type: "edit-data" });
    setFlipped(flipped.includes(id) ? flipped.filter((x) => x !== id) : [...flipped, id]);
    announceTraining(cleanPoints.map((p) => p.id === id ? { ...p, label } : p), `Label changed to ${labelName(label)}.`);
  };
  const addHeadline = (label: Label) => {
    if (!own.trim()) return;
    let id: string;
    do { id = `own-${++nextHeadline.current}`; } while (headlines.some((h) => h.id === id));
    const point = toPoint({ id, text: own.trim(), label });
    setAdded([...added, point]);
    setOwn("");
    lastOwnCall.current = null;
    setOwnAnnouncement("");
    ownRef.current?.focus();
    dispatch({ type: "edit-data" });
    announceTraining([...cleanPoints, point], `Headline added as ${labelName(label)}.`);
  };
  const changeOwn = (text: string) => {
    setOwn(text);
    window.clearTimeout(ownTimer.current);
    if (!text.trim()) {
      lastOwnCall.current = null;
      setOwnAnnouncement("");
      return;
    }
    const { x, y } = measure(text);
    const call = predict(model, x, y);
    if (call === lastOwnCall.current) return;
    ownTimer.current = window.setTimeout(() => {
      lastOwnCall.current = call;
      setOwnAnnouncement(`The model calls your headline ${labelName(call)}.`);
    }, 600);
  };
  const runIt = () => {
    if (!option || !prediction) return;
    setAnnouncement("");
    dispatch({ type: "run" });
    focusNext.current = "result";
  };
  const nextBatch = () => {
    dispatch({ type: "next" });
    setAnnouncement(`Next batch starts at draw ${lastDraw + 1}. Predict again before running.`);
    focusNext.current = "predict";
  };
  const undo = () => {
    dispatch({ type: "undo" });
    setAnnouncement("Back to the clean model.");
    focusNext.current = "options";
  };
  const inspect = (members: readonly Point[]) => {
    const id = members[0]!.id;
    const nextSelected = members.length === 1 ? id : null;
    if (spotId === id && selected === nextSelected) {
      inspectRef.current?.focus();
      return;
    }
    setSpotId(id);
    setSelected(nextSelected);
    focusNext.current = "inspect";
  };

  return (
    <div className="clf">
      <p className="visually-hidden" aria-live="polite">
        {announcement || (batch ? `${verdict}. On ${testPoints.length} new headlines, the clean model got ${batch.before.test.correct} right. Across ${DRAWS_PER_RUN} draws the median was ${batch.medianScore} right. Median log loss ${fmt(batch.medianLoss)}.` : "")}
      </p>

      {sample && (
        <p className="clf__sample">
          <strong>Sample data.</strong> {sampleNote ?? DEFAULT_SAMPLE_NOTE}
        </p>
      )}

      <div className="clf__layout">
        <div className="clf__chart-col">
          <div className="clf__chart-head">
            <h2 className="clf__heading">The decision fence</h2>
            <a href={`#${uid}-table`} onClick={(event) => {
              const table = tableRef.current;
              if (!table) return;
              event.preventDefault();
              table.open = true;
              table.querySelector("summary")?.focus();
            }}>Show as table</a>
          </div>
          <p className="clf__note">Select a dot to inspect its headlines. Flip a label to retrain and see the fence move.</p>
          <Chart
            id={uid}
            model={model}
            points={shown}
            removed={removed}
            changed={changed}
            testPoints={showTest ? testPoints : []}
            selected={selected}
            own={ownP === null ? null : ownMeasure}
            onInspect={inspect}
            summary={`${first ? `Draw ${first.number}` : "Trained model"}. The shaded side is where it says clickbait. It gets ${first?.train.correct ?? before.train.correct} of ${trainedOn.length} training headlines right and ${first?.test.correct ?? before.test.correct} of ${testPoints.length} new headlines right.`}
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
            <li><span className="clf__swatch clf__swatch--normal" aria-hidden="true" />Model says normal</li>
            <li>
              <span className="clf__key-count" aria-hidden="true">3</span>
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
                {option === "flip-labels" ? "Label changed by Break It" : "Moved by Break It"}
              </li>
            )}
            {removed.size > 0 && (
              <li>
                <svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3.5" className="clf__dot clf__dot--bait clf__dot--removed" /></svg>
                Dotted outline: left out of training
              </li>
            )}
          </ul>

          {first && <p className="clf__chart-update">
            <strong>{predictedRight ? "✓ Right" : "✗ Not quite"}</strong>
            {" "}· Draw {first.number} on new headlines <ScoreText s={before.test} /> to <ScoreText s={first.test} /> right
          </p>}
          <dl className="clf__scores">
            <div>
              <dt>Headlines it trained on</dt>
              <dd><ScoreText s={before.train} />{first && <> to <ScoreText s={first.train} /></>}</dd>
            </div>
            <div>
              <dt>New headlines it never saw</dt>
              <dd><ScoreText s={before.test} />{first && <> to <ScoreText s={first.test} /></>}</dd>
            </div>
          </dl>
        </div>

        <div className="clf__panel">
          <fieldset className="clf__fieldset">
            <legend>
              <span className="clf__heading">Break It</span>
              <span className="clf__note">Pick one way to damage the training data.</span>
            </legend>
            <div className="clf__chips mc-list--radio" ref={optionsRef}>
              {OPTIONS.map((o) => (
                <label key={o.id} className="mc-option clf__chip">
                  <input
                    type="radio"
                    name={`${uid}-option`}
                    checked={option === o.id}
                    onChange={() => {
                      setAnnouncement("");
                      dispatch({ type: "choose", option: o.id });
                    }}
                  />
                  <span className="clf__chip-text">
                    {o.name}
                    <span className="clf__chip-detail">
                      {o.id === "flip-labels" ? `${mislabelCount(cleanPoints.length, clickbait)} of ${clickbait} clickbait marked normal` : o.detail}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        {option && <div className="clf__experiment">
          {option && !ran && (
            <fieldset className="clf__fieldset">
              <legend>
                <strong>Predict.</strong> Which result will happen most often on the {testPoints.length} new headlines?
                {" "}<span className="clf__draw">Draws {firstDraw} to {lastDraw}</span>
              </legend>
              <div className="mc-list mc-list--radio" ref={predictRef}>
                {PREDICTIONS.map((p) => (
                  <label key={p.id} className="mc-option">
                    <input
                      type="radio"
                      name={`${uid}-predict`}
                      checked={prediction === p.id}
                      onChange={() => dispatch({ type: "predict", prediction: p.id })}
                    />
                    <span>{p.name}</span>
                  </label>
                ))}
              </div>
              <div className="clf__actions">
                <CheckAnswerButton hint={!prediction ? "Pick an answer first" : undefined} onClick={runIt}>Run it</CheckAnswerButton>
              </div>
            </fieldset>
          )}

          {batch && first && option && (
            <section className="clf__result" aria-labelledby={`${uid}-result`}>
              <h3 className="clf__result-title" id={`${uid}-result`} ref={resultRef} tabIndex={-1}>
                <span className="status" data-status={predictedRight ? "ok" : "bad"}>
                  {predictedRight ? "✓" : "✗"} {verdict}
                </span>
              </h3>
              <p className="clf__draw">Draws {firstDraw} to {lastDraw} ({DRAWS_PER_RUN} total)</p>
              <ul className="clf__tally">
                {PREDICTIONS.map(({ id }) => <li key={id}>{OUTCOME_WORDS[id]} in <strong>{batch.tally[id]}</strong> of {DRAWS_PER_RUN}</li>)}
              </ul>
              {batch.winners.length > 1 && <p>The most frequent outcomes tied. Either tied answer counts.</p>}
              <p>
                <strong>New headlines:</strong> {before.test.correct} of {before.test.total} right before the break.
                {" "}Median after: {batch.medianScore} right. Scores ranged from {batch.minScore} to {batch.maxScore}.
              </p>
              <p>
                <strong>Log loss on new headlines:</strong> {fmt(batch.before.loss)} to a median of {fmt(batch.medianLoss)}.
                {" "}Lower is better. Confident wrong answers add a much larger penalty than uncertain ones.
              </p>
              <p>
                <strong>Draw {first.number} (shown on chart):</strong> Training <ScoreText s={before.train} /> to <ScoreText s={first.train} />.
                {" "}New headlines <ScoreText s={before.test} /> to <ScoreText s={first.test} />.
              </p>
              <p>{explain(option, first.broken, cleanPoints.length, clickbait, first.train)}</p>
              {batch.tally.up > 0 && <p>A break can get more headlines right on this particular sample. Compare the draw results and the log loss before judging whether it helped.</p>}
              {option === "overfit" && fmt(batch.medianLoss) !== fmt(batch.before.loss) && batch.medianLoss > batch.before.loss && (
                <p>Log loss rose on the new headlines. The probabilities got worse overall, with a big penalty when the model was sure and wrong.</p>
              )}
              <details className="clf__details disclosure">
                <summary>See every draw</summary>
                <table className="clf__table clf__draws">
                  <thead><tr><th scope="col">Draw</th><th scope="col">New headlines right</th><th scope="col">Log loss</th></tr></thead>
                  <tbody>
                    {batch.draws.map((draw) => (
                      <tr key={draw.number}>
                        <th scope="row">{draw.number}</th><td className="mono"><ScoreText s={draw.test} /></td>
                        <td className="mono">{fmt(draw.loss)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
              <div className="clf__actions">
                <button type="button" className="button" onClick={nextBatch}>
                  Same break, next 20 draws
                </button>
                <button type="button" className="button" onClick={undo}>
                  Undo: back to the clean model
                </button>
              </div>
            </section>
          )}

        </div>}

        <div className="clf__inspect">
          <label className="toggle clf__toggle">
            <input type="checkbox" checked={showTest} onChange={(e) => setShowTest(e.target.checked)} />
            <span>Show the new headlines on the chart</span>
          </label>
          {spot.length > 0 && (
            <section className="clf__detail" aria-labelledby={`${uid}-inspect`}>
              <h3 id={`${uid}-inspect`} className="clf__result-title" ref={inspectRef} tabIndex={-1}>
                {spot.length === 1 ? spot[0]!.text : `${spot.length} training headlines at this spot`}
              </h3>
              {spot.length > 1 && (
                <ul className="clf__list">
                  {spot.map((p) => (
                    <li key={p.id}>
                      <button
                        type="button" className="clf__item" aria-pressed={selected === p.id}
                        onClick={() => {
                          if (selected === p.id) {
                            headlineRef.current?.focus();
                            return;
                          }
                          setSelected(p.id);
                          focusNext.current = "headline";
                        }}
                      >
                        {p.text}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {selectedPoint && spot.some((p) => p.id === selectedPoint.id) && (
                <HeadlineDetail
                  point={selectedPoint}
                  seen={effective(selectedPoint)}
                  model={model}
                  flipped={flipped.includes(selectedPoint.id)}
                  headlineRef={spot.length > 1 ? headlineRef : undefined}
                  onFlip={() => toggleFlip(selectedPoint.id)}
                />
              )}
            </section>
          )}

        </div>
      </div>

      <div className="clf__own">
        <label className="clf__own-label" htmlFor={`${uid}-own`}>
          Try your own headline
        </label>
        <input
          id={`${uid}-own`}
          ref={ownRef}
          className="clf__input"
          type="text"
          value={own}
          maxLength={160}
          onChange={(e) => changeOwn(e.target.value)}
        />
        <p className="clf__own-result">
          {ownP !== null && ownCall !== null && (
            <>
              <Measured text={own} /> The model gives it <strong>{pctP(ownP)}</strong> clickbait, so it
              says <strong>{labelName(ownCall)}</strong>. It&apos;s the ◆ on the chart. The model only sees these
              two numbers, never the words.
            </>
          )}
        </p>
        <p className="visually-hidden" aria-live="polite">{ownAnnouncement}</p>
        <div className="clf__actions">
          <button type="button" className="button" disabled={ownP === null} onClick={() => addHeadline(1)}>Add to training as clickbait</button>
          <button type="button" className="button" disabled={ownP === null} onClick={() => addHeadline(0)}>Add to training as normal</button>
        </div>
      </div>

      <details id={`${uid}-table`} ref={tableRef} className="clf__details disclosure">
        <summary>Show the chart as a table</summary>
        {/* eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex -- Keyboard users need to scroll wide tables. */}
        <div className="clf__table-wrap" role="region" aria-label="Classifier chart data" tabIndex={0}>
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
                    <td>
                      {labelName(point.label)}
                      {seen && seen.label !== p.label && (
                        <span className="clf__flag"> (changed by Break It from {labelName(p.label)})</span>
                      )}
                      {flipped.includes(p.id) && <span className="clf__flag"> (flipped by you)</span>}
                      {!isTest && (
                        <button type="button" className="button clf__table-action" onClick={() => toggleFlip(p.id)} aria-label={`${flipped.includes(p.id) ? "Undo flip" : "Flip label"} for ${p.text}`}>
                          {flipped.includes(p.id) ? "Undo flip" : "Flip label"}
                        </button>
                      )}
                    </td>
                    <td>{labelName(predict(model, point.x, point.y))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>
      <DetailsPortal id="how-this-works" className="clf__details disclosure">
        <Weights model={model} />
        {children}
      </DetailsPortal>
    </div>
  );
}

/** The inputs a moved dot was trained at, in the learner's units. */
function seenAs(p: Point): string {
  return `${pct(p.x * CAPS_CAP)} ALL-CAPS and ${(p.y * BANG_CAP).toFixed(1)} "!" marks`;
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
      ALL-CAPS words: {c.capsWords} of {c.words}. "!" marks: {c.bangs}.
    </>
  );
}

function HeadlineDetail({
  point,
  seen,
  model,
  flipped,
  headlineRef,
  onFlip,
}: {
  point: Point;
  /** What the model trained on for this headline, or undefined if it was left out. */
  seen: Point | undefined;
  model: Model;
  flipped: boolean;
  headlineRef?: Ref<HTMLParagraphElement>;
  onFlip: () => void;
}) {
  const at = seen ?? point;
  const p = probability(model, at.x, at.y);
  const call = p >= 0.5 ? 1 : 0;
  return (
    <div className="clf__headline">
      {headlineRef && <p className="clf__detail-text" ref={headlineRef} tabIndex={-1}>{point.text}</p>}
      <p>
        <Measured text={point.text} />
        {seen && moved(point, seen) && ` Break It moved this dot: the model trained on it at ${seenAs(seen)}.`}
        {!seen && " Left out of this training run."}
      </p>
      <p>
        Label{seen && seen.label !== point.label ? " in this training run" : ""}: <strong>{labelName(at.label)}</strong>.
        Model: {pctP(p)} clickbait, so {labelName(call)}{" "}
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
        caps = share of ALL-CAPS words ÷ {pct(CAPS_CAP)} (a quarter or more counts as 1). bangs = "!" marks ÷ {BANG_CAP} (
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
function explain(option: BreakOption, broken: BrokenData, total: number, clickbait: number, trainAfter: Score): string {
  switch (option) {
    case "flip-labels": {
      const k = broken.changed.length;
      return `Break It changed ${k} of ${total} training labels (${pct(total ? k / total : 0)}). It marked ${k} of the ${clickbait} clickbait headlines as normal. The model fits the labels it was given.`;
    }
    case "drop-half":
      return `The model trained on ${broken.points.length} of the ${total} headlines, keeping the two labels in roughly the same proportion.`;
    case "add-noise":
      return `Random shifts moved ${broken.changed.length} of the ${total} training dots away from their measured positions. The model got ${trainAfter.correct} of all ${total} training dots right.`;
    case "overfit":
      return `With just ${broken.points.length} training headlines and 10 weights, the curved fence can fit details of a small sample.`;
  }
}

interface ChartProps {
  id: string;
  model: Model;
  /** Every training headline at its effective position, including those left out. */
  points: readonly Point[];
  removed: ReadonlySet<string>;
  changed: ReadonlySet<string>;
  testPoints: readonly Point[];
  selected: string | null;
  own: { x: number; y: number } | null;
  summary: string;
  onInspect: (members: readonly Point[]) => void;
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

/** Express a straight fence in the curved model's centered coordinates to animate between the two. */
function cubicWeights(model: Model): number[] {
  if (model.degree === 3) return model.weights;
  const [bias, caps, bangs] = model.weights as [number, number, number];
  return [bias + caps / 2 + bangs / 2, caps / 2, bangs / 2, 0, 0, 0, 0, 0, 0, 0];
}

function useChartModel(model: Model): Model {
  const [displayed, setDisplayed] = useState(model);
  const current = useRef(model);
  useEffect(() => {
    const from = current.current;
    if (from === model) return;
    const durationToken = getComputedStyle(document.documentElement).getPropertyValue("--duration-2").trim();
    const duration = Number.parseFloat(durationToken) * (durationToken.endsWith("ms") ? 1 : 1000);
    const degree = from.degree === 3 || model.degree === 3 ? 3 : 1;
    const startWeights = degree === 3 ? cubicWeights(from) : from.weights;
    const endWeights = degree === 3 ? cubicWeights(model) : model.weights;
    const start = performance.now();
    let frame = requestAnimationFrame(update);

    function update(now: number) {
      const progress = duration > 0 ? Math.min(1, (now - start) / duration) : 1;
      const ease = 1 - (1 - progress) ** 3;
      const next: Model = progress === 1 ? model : {
        degree,
        weights: startWeights.map((weight, i) => weight + (endWeights[i]! - weight) * ease),
      };
      current.current = next;
      setDisplayed(next);
      if (next !== model) frame = requestAnimationFrame(update);
    }

    return () => cancelAnimationFrame(frame);
  }, [model]);
  return displayed;
}

/** Plot width assumed for the server render, before the browser measures it (a 360px phone). */
const PLOT_PX_BEFORE_MEASURE = 280;

function Chart({ id, model, points, removed, changed, testPoints, selected, own, summary, onInspect }: ChartProps) {
  // A straight fence gets an exact shaded polygon; a curved one is shaded cell by cell and traced as a line.
  const display = useChartModel(model);
  const region = clickbaitRegion(display, LO, HI);
  const gridPath = useMemo(() => {
    if (display.degree === 1) return "";
    const cell = 100 / GRID;
    const width = cell + 0.05;
    return probabilityGrid(display, GRID, LO, HI).map((row, r) =>
      row.map((p, c) => p >= 0.5 ? `M${c * cell} ${r * cell}h${width}v${width}h-${width}z` : "").join(""),
    ).join("");
  }, [display]);
  const contour = useMemo(() => (display.degree === 1 ? [] : fenceContour(display, GRID, LO, HI)), [display]);
  const fence = fenceSegment(display, LO, HI);
  const groups = groupByPosition(points);
  const testGroups = groupByPosition(testPoints);
  // Invisible tap targets, nudged apart where dots sit closer than a finger so no two overlap.
  const plotRef = useRef<HTMLDivElement>(null);
  const [plotPx, setPlotPx] = useState(PLOT_PX_BEFORE_MEASURE);
  useEffect(() => {
    const plot = plotRef.current;
    if (!plot || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width;
      if (width) setPlotPx(width);
    });
    observer.observe(plot);
    return () => observer.disconnect();
  }, []);
  const targets = spreadTargets(groups.map((g) => ({ x: sx(g.x), y: sy(g.y) })), plotPx);

  const inspectNearest = (clientX: number, clientY: number) => {
    const bounds = plotRef.current!.getBoundingClientRect();
    const x = (100 * (clientX - bounds.left)) / bounds.width;
    const y = (100 * (clientY - bounds.top)) / bounds.height;
    const distance = (g: Group) => (sx(g.x) - x) ** 2 + (sy(g.y) - y) ** 2;
    const nearest = groups.reduce((a, b) => distance(a) <= distance(b) ? a : b);
    onInspect(nearest.members);
  };

  const drawGroup = (g: Group, kind: "train" | "test" | "removed") => {
    const cx = sx(g.x);
    const cy = sy(g.y);
    const markers = kind === "train" ? g.members.filter((p) => !removed.has(p.id)) : g.members;
    const hasBait = markers.some((p) => p.label === 1);
    const hasNormal = markers.some((p) => p.label === 0);
    const base = `clf__dot clf__dot--${kind}`;
    const size = kind === "test" ? 1.65 : 1.25;
    return (
      <g key={`${kind}-${g.key}`}>
        {hasNormal && (
          <rect x={cx - size} y={cy - size} width={2 * size} height={2 * size} className={`${base} clf__dot--normal`} />
        )}
        {hasBait && <circle cx={cx} cy={cy} r={hasNormal && kind !== "test" ? 1.1 : size} className={`${base} clf__dot--bait`} />}
        {kind === "train" && g.members.some((p) => changed.has(p.id)) && (
          <circle cx={cx} cy={cy} r={3.2} className="clf__ring clf__ring--changed" />
        )}
        {kind !== "test" && g.members.some((p) => p.id === selected) && (
          <circle cx={cx} cy={cy} r={4.2} className="clf__ring clf__ring--selected" />
        )}
      </g>
    );
  };

  const drawCount = (group: Group, kind: "train" | "test") => {
    if (group.members.length < 2) return null;
    const markerX = sx(group.x);
    const markerY = sy(group.y);
    const badgeX = markerX + (markerX > 90 ? -4.7 : 4.7);
    const badgeY = Math.min(97, markerY + (kind === "test" || markerY < 10 ? 4.5 : -4.5));
    return (
      <g key={`${kind}-${group.key}`} transform={`translate(${badgeX} ${badgeY})`}>
        <rect x="-3.5" y="-2.7" width="7" height="5.4" rx="1.8" className="clf__count-badge" />
        <text textAnchor="middle" dominantBaseline="central" className="clf__count">{group.members.length}</text>
      </g>
    );
  };

  const ownX = own ? Math.min(97, Math.max(3, sx(own.x))) : 0;
  const ownY = own ? Math.min(97, Math.max(3, sy(own.y))) : 0;

  return (
    <div className="clf__chart">
      <p className="clf__axis" aria-hidden="true">
        Exclamation marks
      </p>
      <div className="clf__ticks clf__ticks--y" aria-hidden="true">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <span key={t} style={{ top: `${sy(t)}%` }}>{t * BANG_CAP}{t === 1 && "+"}</span>
        ))}
      </div>
      <div className="clf__plot" ref={plotRef}>
        <svg
          viewBox="0 0 100 100"
          role="img"
          aria-labelledby={`${id}-chart`}
          onClick={(event) => {
            // In a dense plot a visible mark can fall outside every shifted button.
            // The buttons still provide the keyboard equivalent for all training marks.
            if (event.target instanceof SVGElement && event.target.matches(".clf__dot--train, .clf__dot--removed")) {
              inspectNearest(event.clientX, event.clientY);
            }
          }}
        >
          <title id={`${id}-chart`}>{summary}</title>
          <rect x="0" y="0" width="100" height="100" className="clf__bg" />
          {region && region.length > 2 && (
            <polygon points={region.map((p) => `${sx(p.x)},${sy(p.y)}`).join(" ")} className="clf__region" />
          )}
          {gridPath && <path d={gridPath} className="clf__region" />}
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
          {testGroups.map((group) => drawGroup(group, "test"))}
          {groups.map((group) => drawGroup(group, group.members.every((p) => removed.has(p.id)) ? "removed" : "train"))}
          {own && <path d={`M ${ownX} ${ownY - 3} l 3 3 l -3 3 l -3 -3 z`} className="clf__own-mark" />}
          <g aria-hidden="true">
            {testGroups.map((group) => drawCount(group, "test"))}
            {groups.map((group) => drawCount(group, "train"))}
          </g>
        </svg>
        {groups.map((group, i) => (
          <button
            key={group.key}
            type="button"
            className="clf__dot-target"
            style={{ left: `${targets[i]!.x}%`, top: `${targets[i]!.y}%`, width: `${targets[i]!.size}px`, height: `${targets[i]!.size}px` }}
            aria-label={group.members.length === 1
              ? `Inspect ${group.members[0]!.text}`
              : `Inspect ${group.members.length} training headlines at ${pct(group.x * CAPS_CAP)} ALL-CAPS and ${+(group.y * BANG_CAP).toFixed(1)} exclamation marks`}
            onClick={(event) => {
              // A target can sit a few pixels off its dot (see spreadTargets). Select the
              // nearest mark on a pointer click, and the focused button on keyboard activation.
              if (event.detail === 0) {
                onInspect(group.members);
                return;
              }
              inspectNearest(event.clientX, event.clientY);
            }}
          />
        ))}
      </div>
      <div className="clf__ticks clf__ticks--x" aria-hidden="true">
        {[0, 0.5, 1].map((t) => (
          <span key={t} style={{ left: `${sx(t)}%` }}>{t * CAPS_CAP * 100}%{t === 1 && "+"}</span>
        ))}
      </div>
      <p className="clf__axis clf__axis--x" aria-hidden="true">
        Share of ALL-CAPS words
      </p>
    </div>
  );
}
