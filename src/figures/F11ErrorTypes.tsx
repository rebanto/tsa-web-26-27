/**
 * F11 figure 4.22: measure Lesson 2's classifier four ways. Four small
 * islands, one per station, all reading the same live numbers from
 * f11-error-types.ts:
 *
 * - F11Sort: tap each held-back headline into its box (locked until the
 *   learner predicts, because the 92% → 59% surprise is the hook).
 * - F11Cutoff: move the score cutoff and watch the two kinds of mistake trade.
 * - F11Feed: take clickbait out of the test; compare "always say normal".
 * - F11Leak: switch on two leaks and watch the reported score.
 *
 * Every number is computed in the browser; the four-box table is the text
 * alternative for the score strip.
 */
import { useId, useMemo, useState, type ReactNode } from "react";
import { usePrediction } from "../components/lesson/PredictChoice";
import {
  DEFAULT_CUTOFF, FEED_SIZES, HELD_BACK, HELD_BACK_CASES, HONEST_REPORT, JOBS, SORT_ORDER, TRAINING,
  TRAINING_REPORT, alwaysNormal, cellOf, cutoffsMeeting, feed, leakReport, pct, right, table, total,
  type Case, type Cell, type Job, type Table,
} from "./f11-error-types";

const CELL_NAME: Record<Cell, string> = {
  caught: "Caught",
  missed: "Missed",
  "false-alarm": "False alarm",
  passed: "Passed",
};
const CELL_MEANS: Record<Cell, string> = {
  caught: "clickbait it flagged",
  missed: "clickbait it let through",
  "false-alarm": "normal headline it flagged",
  passed: "normal headline it let through",
};
const CELL_REAL: Record<Cell, string> = { caught: "clickbait", missed: "clickbait", "false-alarm": "normal", passed: "normal" };
const CELL_SAID: Record<Cell, string> = { caught: "clickbait", missed: "normal", "false-alarm": "clickbait", passed: "normal" };
const isMistake = (cell: Cell) => cell === "missed" || cell === "false-alarm";
const labelName = (label: 0 | 1) => (label === 1 ? "Clickbait" : "Normal");

const SAMPLE_NOTE = "Sample headlines written for Lesson 2.";

/** "33 of 56 (59%)" */
const score = (t: Table) => `${right(t)} of ${total(t)} (${pct(right(t), total(t))}%)`;

// ---------------------------------------------------------------------------
// The four-box table
// ---------------------------------------------------------------------------

interface MatrixProps {
  counts: Table;
  caption: string;
  /** Sorting: each box is a button. */
  onPick?: (cell: Cell) => void;
  disabled?: boolean;
  /** Boxes whose name is shown. All of them when not sorting. */
  named?: ReadonlySet<Cell>;
  /** The box the last headline went into. */
  lit?: Cell | null;
}

function Matrix({ counts, caption, onPick, disabled, named, lit }: MatrixProps) {
  const box = (cell: Cell) => {
    const shown = !named || named.has(cell);
    const body = (
      <>
        <span className="f11-box__name">{shown ? CELL_NAME[cell] : "?"}</span>
        <span className="f11-box__count mono">{counts[cell]}</span>
      </>
    );
    return (
      <td key={cell} className="f11-box" data-cell={cell} data-mistake={isMistake(cell) || undefined} data-lit={lit === cell || undefined}>
        {onPick ? (
          <button
            type="button"
            className="f11-box__button"
            disabled={disabled}
            onClick={() => onPick(cell)}
          >
            {/* The visible name and count stay in the accessible name (WCAG 2.5.3, label in name). */}
            <span className="visually-hidden">Really {CELL_REAL[cell]}, model said {CELL_SAID[cell]}{shown ? ": " : ", unnamed box, "}</span>
            <span className="f11-box__name">{shown ? CELL_NAME[cell] : <span aria-hidden="true">?</span>}</span>
            <span className="visually-hidden"> </span>
            <span className="f11-box__count mono">{counts[cell]}</span>
            <span className="visually-hidden"> so far</span>
          </button>
        ) : (
          <div className="f11-box__static">{body}</div>
        )}
      </td>
    );
  };
  return (
    <table className="f11-matrix">
      <caption className="visually-hidden">{caption}</caption>
      <thead>
        <tr>
          <td className="f11-matrix__corner" />
          <th scope="col" colSpan={2} className="f11-matrix__said">Model said</th>
        </tr>
        <tr>
          <th scope="col" className="f11-matrix__corner f11-matrix__really">Really</th>
          <th scope="col">Clickbait</th>
          <th scope="col">Normal</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Clickbait</th>
          {box("caught")}
          {box("missed")}
        </tr>
        <tr>
          <th scope="row">Normal</th>
          {box("false-alarm")}
          {box("passed")}
        </tr>
      </tbody>
    </table>
  );
}

function Headline({ c, children }: { c: Case; children?: ReactNode }) {
  return (
    <div className="f11-case">
      <p className="f11-case__text">“{c.text}”</p>
      <dl className="f11-case__facts">
        <div><dt>Really</dt><dd>{labelName(c.label)}</dd></div>
        <div><dt>Score</dt><dd className="mono">{c.score}</dd></div>
        <div><dt>Model said</dt><dd>{c.score >= DEFAULT_CUTOFF ? "Clickbait" : "Normal"}</dd></div>
      </dl>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Station 1: sort the mistakes
// ---------------------------------------------------------------------------


export function F11Sort({ lessonId }: { lessonId: string }) {
  const prediction = usePrediction(lessonId);
  const locked = prediction === null;
  const [sorted, setSorted] = useState(0);
  const [miss, setMiss] = useState<Cell | null>(null);
  const [lit, setLit] = useState<Cell | null>(null);
  const done = sorted >= SORT_ORDER.length;
  const current = SORT_ORDER[sorted];
  const counts = useMemo(() => table(SORT_ORDER.slice(0, sorted), DEFAULT_CUTOFF), [sorted]);
  const named = useMemo(() => new Set(SORT_ORDER.slice(0, sorted).map((c) => cellOf(c, DEFAULT_CUTOFF))), [sorted]);
  const last = sorted > 0 ? SORT_ORDER[sorted - 1]! : null;

  function pick(cell: Cell) {
    if (!current) return;
    const answer = cellOf(current, DEFAULT_CUTOFF);
    if (cell !== answer) {
      setMiss(cell);
      return;
    }
    setMiss(null);
    setLit(cell);
    setSorted(sorted + 1);
  }

  const mistakes = SORT_ORDER.filter((c) => isMistake(cellOf(c, DEFAULT_CUTOFF)));

  return (
    <div className="f11-sort" data-locked={locked || undefined}>
      <p className="f11-note">{SAMPLE_NOTE}</p>
      <div className="f11-sort__layout">
        <div className="f11-sort__card">
          {done ? (
            <div className="f11-result">
              <p className="f11-result__big"><span className="mono">{pct(right(HONEST_REPORT), total(HONEST_REPORT))}%</span> on headlines it never saw</p>
              <p>
                Right on {score(HONEST_REPORT)}. On the {total(TRAINING_REPORT)} it trained on, it got {score(TRAINING_REPORT)}.
                Its {HONEST_REPORT.missed + HONEST_REPORT["false-alarm"]} mistakes: <strong>{HONEST_REPORT.missed} missed</strong> and{" "}
                <strong>{HONEST_REPORT["false-alarm"]} false alarms</strong>.
              </p>
            </div>
          ) : current ? (
            <>
              <p className="f11-sort__count mono">Headline {sorted + 1} of {SORT_ORDER.length}</p>
              <Headline c={current} />
              <p className="f11-sort__ask">Tap the box where it belongs.</p>
            </>
          ) : null}
          <p className="f11-status" role="status">
            {miss && current
              ? `Not that box. It’s really ${labelName(current.label).toLowerCase()}: use the ${labelName(current.label)} row. The model said ${current.score >= DEFAULT_CUTOFF ? "clickbait" : "normal"}: use the ${current.score >= DEFAULT_CUTOFF ? "Clickbait" : "Normal"} column.`
              : last && !done
                ? `${CELL_NAME[cellOf(last, DEFAULT_CUTOFF)]}: ${CELL_MEANS[cellOf(last, DEFAULT_CUTOFF)]}.`
                : ""}
          </p>
        </div>
        <div className="f11-sort__table">
          <Matrix
            counts={done ? HONEST_REPORT : counts}
            caption={`Held-back headlines sorted so far: ${sorted} of ${SORT_ORDER.length}`}
            onPick={done ? undefined : pick}
            disabled={locked}
            named={done ? undefined : named}
            lit={done ? null : lit}
          />
        </div>
      </div>
      {locked && <a className="button f11-unlock" href="#step-predict-title">Make a prediction to start sorting</a>}
      {!locked && !done && (
        <div className="f11-actions">
          {sorted >= 4 && (
            <button type="button" className="button" onClick={() => { setSorted(SORT_ORDER.length); setMiss(null); }}>
              Sort the other {SORT_ORDER.length - sorted} at once
            </button>
          )}
        </div>
      )}
      {done && (
        <div className="f11-actions">
          <details className="disclosure f11-more">
            <summary>Show the {mistakes.length} mistakes</summary>
            <ul className="f11-list">
              {mistakes.map((c) => (
                <li key={c.id}>
                  <span className="f11-list__tag">{CELL_NAME[cellOf(c, DEFAULT_CUTOFF)]}</span> “{c.text}” <span className="mono">score {c.score}</span>
                </li>
              ))}
            </ul>
          </details>
          <button type="button" className="button" data-variant="quiet" onClick={() => { setSorted(0); setLit(null); setMiss(null); }}>
            Sort again
          </button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Station 2: move the cutoff
// ---------------------------------------------------------------------------

const STRIP_W = 340;
const PAD = 12;
const R = 3.6;
const STEP = 8;
const sx = (s: number) => PAD + (s / 100) * (STRIP_W - 2 * PAD);

/** A swarm of dots: each dot at its exact score, lifted until it clears earlier dots. */
function stack(cases: readonly Case[]) {
  const placed: { c: Case; x: number; level: number }[] = [];
  for (const c of [...cases].sort((a, b) => a.score - b.score || a.id.localeCompare(b.id))) {
    const x = sx(c.score);
    let level = 0;
    while (placed.some((p) => p.level === level && Math.abs(p.x - x) < 2 * R + 0.6)) level++;
    placed.push({ c, x, level });
  }
  return placed;
}

function ScoreStrip({ cutoff }: { cutoff: number }) {
  const bait = useMemo(() => stack(HELD_BACK_CASES.filter((c) => c.label === 1)), []);
  const normal = useMemo(() => stack(HELD_BACK_CASES.filter((c) => c.label === 0)), []);
  const rows = Math.max(...bait.map((p) => p.level), ...normal.map((p) => p.level)) + 1;
  const half = rows * STEP + 6;
  const axis = 22 + half;
  const height = axis + half + 54;
  const line = sx(cutoff - 0.5);
  return (
    <svg className="f11-strip" viewBox={`0 0 ${STRIP_W} ${height}`} aria-hidden="true" focusable="false">
      <rect x={line} y={18} width={Math.max(0, STRIP_W - PAD - line)} height={height - 66} className="f11-strip__flag" />
      <text x={PAD} y={12} className="f11-strip__label">Really clickbait ▲</text>
      <text x={PAD} y={height - 38} className="f11-strip__label">Really normal ▼</text>
      <line x1={PAD} x2={STRIP_W - PAD} y1={axis} y2={axis} className="f11-strip__axis" />
      {[0, 25, 50, 75, 100].map((t) => (
        <g key={t}>
          <line x1={sx(t)} x2={sx(t)} y1={axis - 3} y2={axis + 3} className="f11-strip__axis" />
        </g>
      ))}
      {bait.map(({ c, x, level }) => (
        <circle key={c.id} cx={x} cy={axis - 7 - level * STEP} r={R} className="f11-dot" data-flagged={c.score >= cutoff || undefined} />
      ))}
      {normal.map(({ c, x, level }) => (
        <rect key={c.id} x={x - R} y={axis + 7 - R + level * STEP} width={2 * R} height={2 * R} className="f11-dot" data-flagged={c.score >= cutoff || undefined} />
      ))}
      <line x1={line} x2={line} y1={18} y2={height - 48} className="f11-strip__cut" />
      {[0, 25, 50, 75, 100].map((t) => (
        <text key={t} x={sx(t)} y={height - 20} textAnchor="middle" className="f11-strip__tick">{t}</text>
      ))}
      <text x={STRIP_W / 2} y={height - 4} textAnchor="middle" className="f11-strip__label">Clickbait score · {HELD_BACK_CASES.length} held-back headlines</text>
    </svg>
  );
}

function jobRange(job: Job): string {
  const cuts = cutoffsMeeting(job);
  if (cuts.length === 0) return "no cutoff";
  const lo = cuts[0]!;
  const hi = cuts.at(-1)!;
  return lo === 0 ? `${hi} or lower` : hi === 100 ? `${lo} or higher` : `${lo} to ${hi}`;
}

export function F11Cutoff() {
  const id = useId();
  const [cutoff, setCutoff] = useState(DEFAULT_CUTOFF);
  const [jobId, setJobId] = useState<Job["id"]>("hide");
  const [met, setMet] = useState<ReadonlySet<Job["id"]>>(new Set());
  const counts = table(HELD_BACK_CASES, cutoff);
  const job = JOBS.find((j) => j.id === jobId)!;
  const ok = job.met(counts);

  function move(value: number) {
    setCutoff(value);
    const t = table(HELD_BACK_CASES, value);
    const now = JOBS.filter((j) => j.met(t)).map((j) => j.id);
    if (now.some((j) => !met.has(j))) setMet(new Set([...met, ...now]));
  }

  return (
    <div className="f11-cutoff">
      <fieldset className="segmented f11-jobs">
        <legend>Job for the filter</legend>
        {JOBS.map((j) => (
          <label key={j.id}>
            <input type="radio" name={`${id}-job`} value={j.id} checked={jobId === j.id} onChange={() => setJobId(j.id)} />
            <span>{j.title}{met.has(j.id) ? " ✓" : ""}</span>
          </label>
        ))}
      </fieldset>
      <div className="f11-job" data-met={ok || undefined}>
        <p>{job.what}</p>
        <p><strong>Goal:</strong> {job.goal}</p>
        <p className="f11-job__status" role="status">
          {ok
            ? `✓ Done at cutoff ${cutoff}: ${counts["false-alarm"]} false alarms, ${counts.caught} of 28 clickbait caught.`
            : jobId === "hide"
              ? `Not yet: ${counts["false-alarm"]} normal headlines would be hidden.`
              : `Not yet: ${counts.caught} of 28 clickbait tagged.`}
        </p>
      </div>

      <div className="f11-cutoff__control">
        <label className="f11-cutoff__label" htmlFor={`${id}-cut`}>
          Cutoff <span className="mono f11-cutoff__value">{cutoff}</span>
        </label>
        <input
          id={`${id}-cut`}
          className="f11-range"
          type="range"
          min={0}
          max={100}
          step={1}
          value={cutoff}
          aria-describedby={`${id}-cut-help`}
          onChange={(e) => move(Number(e.target.value))}
        />
        <p id={`${id}-cut-help`} className="f11-note">Headlines that score at or above the cutoff get flagged as clickbait (the shaded side).</p>
      </div>

      <ScoreStrip cutoff={cutoff} />

      <div className="f11-cutoff__table">
        <Matrix counts={counts} caption={`The 56 held-back headlines at cutoff ${cutoff}`} />
        <p className="f11-accuracy">Accuracy: <strong className="mono">{pct(right(counts), total(counts))}%</strong> ({right(counts)} of {total(counts)})</p>
      </div>

      {met.size === JOBS.length && (
        <p className="f11-callout">
          <strong>One cutoff can’t do both jobs.</strong> Hide it works at {jobRange(JOBS[0]!)}. Tag it works at {jobRange(JOBS[1]!)}.
          Somebody has to choose which mistake to live with.
        </p>
      )}

      <details className="disclosure f11-more">
        <summary>All 56 scores as a table</summary>
        <div className="f11-scroll">
          <table className="table f11-scores">
            <caption>Held-back headlines by score, at cutoff {cutoff}</caption>
            <thead><tr><th scope="col">Headline</th><th scope="col">Really</th><th scope="col" className="num">Score</th><th scope="col">Box</th></tr></thead>
            <tbody>
              {[...HELD_BACK_CASES].sort((a, b) => b.score - a.score).map((c) => (
                <tr key={c.id}><td>{c.text}</td><td>{labelName(c.label)}</td><td className="num mono">{c.score}</td><td>{CELL_NAME[cellOf(c, cutoff)]}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Station 3: rare clickbait
// ---------------------------------------------------------------------------

export function F11Feed() {
  const id = useId();
  const [size, setSize] = useState<(typeof FEED_SIZES)[number]>(28);
  const cases = feed(size);
  const lazy = alwaysNormal(cases);
  const model = table(cases, DEFAULT_CUTOFF);
  const lazyWins = right(lazy) > right(model);
  return (
    <div className="f11-feed">
      <fieldset className="segmented">
        <legend>Clickbait headlines in the test (all 28 normal ones stay)</legend>
        {FEED_SIZES.map((n) => (
          <label key={n}>
            <input type="radio" name={`${id}-feed`} checked={size === n} onChange={() => setSize(n)} />
            <span>{n}</span>
          </label>
        ))}
      </fieldset>
      <table className="table f11-compare">
        <caption>{size} clickbait and 28 normal headlines</caption>
        <thead>
          <tr><th scope="col"><span className="visually-hidden">Measure</span></th><th scope="col" className="num">Always say normal</th><th scope="col" className="num">The model</th></tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Accuracy</th>
            <td className="num"><strong className="mono" data-win={lazyWins || undefined}>{pct(right(lazy), total(lazy))}%</strong><br /><small>{right(lazy)} of {total(lazy)}</small></td>
            <td className="num"><strong className="mono" data-win={right(model) > right(lazy) || undefined}>{pct(right(model), total(model))}%</strong><br /><small>{right(model)} of {total(model)}</small></td>
          </tr>
          <tr>
            <th scope="row">Clickbait caught</th>
            <td className="num"><strong className="mono">{lazy.caught}</strong> of {size}</td>
            <td className="num"><strong className="mono">{model.caught}</strong> of {size}</td>
          </tr>
          <tr>
            <th scope="row">False alarms</th>
            <td className="num mono">{lazy["false-alarm"]}</td>
            <td className="num mono">{model["false-alarm"]}</td>
          </tr>
        </tbody>
      </table>
      <p className="f11-status" role="status">
        {lazyWins
          ? `With ${size} clickbait, the rule that never flags anything scores ${pct(right(lazy), total(lazy))}% and catches none of it.`
          : `With equal amounts, always saying normal scores ${pct(right(lazy), total(lazy))}%. Now take some clickbait out.`}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Station 4: spot the leak
// ---------------------------------------------------------------------------

const NAME_EXAMPLES = ["c4", "n4", "tc3", "tn12"] as const;
const byId = (pid: string) => [...TRAINING, ...HELD_BACK].find((p) => p.id === pid)!;

interface Choice {
  label: string;
  value: number;
  honest: boolean;
  reply: string;
}

export function F11Leak() {
  const id = useId();
  const [mixTraining, setMix] = useState(false);
  const [readName, setRead] = useState(false);
  const [choice, setChoice] = useState<number | null>(null);
  const report = leakReport({ mixTraining, readName });
  const leaky = mixTraining || readName;
  const mixed = leakReport({ mixTraining: true, readName: false });
  const named = leakReport({ mixTraining: false, readName: true });
  const honest = pct(right(HONEST_REPORT), total(HONEST_REPORT));

  const choices: Choice[] = [
    { label: `${pct(right(TRAINING_REPORT), total(TRAINING_REPORT))}%: the ${total(TRAINING_REPORT)} headlines it trained on`, value: 0, honest: false, reply: "It already learned from those. That’s the hook’s number, and it says little about new headlines." },
    { label: `${pct(right(mixed), total(mixed))}%: held-back headlines with the training ones mixed in`, value: 1, honest: false, reply: "Part of that test is headlines it trained on, so the score leans toward its training score." },
    { label: `${pct(right(named), total(named))}%: held-back headlines, reading the names`, value: 2, honest: false, reply: "Tomorrow’s headlines come with no name that gives the answer away. The model would lose its best input." },
    { label: `${honest}%: held-back headlines, no names`, value: 3, honest: true, reply: "Yes. New headlines, and only inputs it will really have. It’s the lowest number and the only fair one." },
  ];

  return (
    <div className="f11-leak">
      <div className="f11-leak__switches">
        <label className="toggle">
          <input type="checkbox" role="switch" checked={mixTraining} onChange={(e) => setMix(e.target.checked)} />
          <span>Mix the {TRAINING.length} training headlines into the test</span>
        </label>
        <label className="toggle">
          <input type="checkbox" role="switch" checked={readName} onChange={(e) => setRead(e.target.checked)} aria-describedby={`${id}-names`} />
          <span>Let the model read each headline’s name</span>
        </label>
        <div id={`${id}-names`} className="f11-names">
          <p className="f11-note">In our file, clickbait names start with c or tc. Normal names start with n or tn.</p>
          <ul className="f11-names__list">
            {NAME_EXAMPLES.map((n) => (
              <li key={n}><span className="mono f11-names__id">{n}</span> {byId(n).text}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="f11-report" data-leaky={leaky || undefined}>
        <p className="f11-report__title">The team’s report</p>
        <p className="f11-report__big"><span className="mono">{pct(right(report), total(report))}%</span> right</p>
        <p className="f11-report__n">{right(report)} of {total(report)} test headlines{readName ? ", with the name as an input" : ""}</p>
        <p className="f11-report__honest" role="status">
          {mixTraining && readName
            ? "Training headlines are in the test, and the model can read the names."
            : mixTraining
              ? "Training headlines are in the test."
              : readName
                ? "The model can read the names."
                : "Held-back headlines, using only their text."}
        </p>
      </div>

      <fieldset className="f11-practice">
        <legend>Which result is the best estimate of how the filter will do on new headlines?</legend>
        <div className="f11-practice__options">
          {choices.map((c) => (
            <label key={c.value} className="option">
              <input type="radio" className="visually-hidden" name={`${id}-pick`} checked={choice === c.value} onChange={() => setChoice(c.value)} />
              <span>{c.label}</span>
            </label>
          ))}
        </div>
        <p className="f11-status" role="status">
          {choice !== null && (
            <>
              <strong>{choices[choice]!.honest ? "✓ That’s the fair one." : "Not that one."}</strong> {choices[choice]!.reply}
            </>
          )}
        </p>
      </fieldset>
    </div>
  );
}
