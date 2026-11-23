/**
 * Progress (WP2.4), computed entirely from saved events by src/core/selectors:
 * - Total XP, with the working shown (first answers right × points, rulings × points)
 * - Completion per section, one segment per lesson that exists on this build
 * - Confidence calibration as a chart (accuracy against reported confidence),
 *   with a table behind a toggle and a designed empty state
 * - Yours / Sample student switch, an empty state, and backup codes as a quiet
 *   utility at the bottom
 * No recorded-model overlay yet: there are no recorded model check answers to plot.
 */
import { useState } from "react";
import { CONFIDENCE_LABELS, SECTIONS, SECTION_INFO, type Section } from "../../core/contracts/vocab";
import { ETHICS_STEP_XP, FACTUAL_CORRECT_XP } from "../../core/scoring";
import { calibration, completion, firstAnswers, totalXp, type CalibrationBucket } from "../../core/selectors";
import { useProgressEvents } from "../../core/client-store";
import type { ProgressEvent } from "../../core/contracts/events";

export interface ProgressLesson {
  id: string;
  section: Section;
  title: string;
  url: string;
}

export interface ProgressViewProps {
  /** The lessons that count on this build: the same list the header counts. */
  lessons: ProgressLesson[];
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function rulingCount(events: readonly ProgressEvent[]): number {
  return new Set(events.filter((e) => e.type === "ethics.ruling").map((e) => e.checkId)).size;
}

function completedIds(events: readonly ProgressEvent[]): Set<string> {
  return new Set(events.filter((e) => e.type === "lesson.completed").map((e) => e.lessonId));
}

export function ProgressView({ lessons }: ProgressViewProps) {
  const { events, activeProfile, store } = useProgressEvents();
  const isSample = activeProfile === "sample";

  const counts = completion(events, lessons);
  const done = completedIds(events);
  const xp = totalXp(events);
  const answers = firstAnswers(events);
  const rightFirst = answers.filter((a) => a.correct).length;
  const rulings = rulingCount(events);
  const buckets = calibration(answers);
  const confident = answers.filter((a) => a.confidence !== undefined).length;
  const lessonsDone = SECTIONS.reduce((sum, s) => sum + counts[s].done, 0);
  const lessonsTotal = SECTIONS.reduce((sum, s) => sum + counts[s].total, 0);
  const isEmpty = events.length === 0 && !isSample;

  return (
    <div className="pv">
      <fieldset className="segmented pv-switch">
        <legend className="visually-hidden">Whose progress to show</legend>
        <label>
          <input
            type="radio"
            name="profile"
            checked={!isSample}
            onChange={() => store.setActive("mine")}
          />
          <span>Yours</span>
        </label>
        <label>
          <input
            type="radio"
            name="profile"
            checked={isSample}
            onChange={() => store.setActive("sample")}
          />
          <span>Sample student</span>
        </label>
      </fieldset>

      {isEmpty && (
        <div className="pv-empty">
          <p className="pv-empty__title">Nothing saved yet.</p>
          <p className="pv-empty__text">
            Answer a check in any lesson and this page fills in by itself. Your first answer to each check
            earns XP, finished lessons fill the section bars, and checks that ask how sure you are build your
            calibration chart.
          </p>
          <div className="pv-actions">
            <a className="button button--primary" href="/">
              Try the 15-second warm-up
            </a>
            <button type="button" className="button" onClick={() => store.setActive("sample")}>
              Show the sample student
            </button>
          </div>
        </div>
      )}

      <section className="pv-summary" aria-label="Totals">
        <div className="pv-stat pv-stat--xp">
          <p className="pv-stat__label">{isSample ? "Sample student’s XP" : "Total XP"}</p>
          <p className="pv-stat__value">
            {xp}
            <span className="pv-stat__unit"> XP</span>
          </p>
          <p className="pv-stat__working">
            {xp === 0 ? (
              <>Your first right answer to a check earns {FACTUAL_CORRECT_XP} XP.</>
            ) : (
              <>
                <span className="num">{rightFirst}</span> first {rightFirst === 1 ? "answer" : "answers"} right ×{" "}
                {FACTUAL_CORRECT_XP}
                {rulings > 0 && (
                  <>
                    {" "}
                    + <span className="num">{rulings}</span> Ethics {rulings === 1 ? "ruling" : "rulings"} ×{" "}
                    {ETHICS_STEP_XP}
                  </>
                )}
              </>
            )}
          </p>
          <details className="pv-details pv-how">
            <summary>How XP is counted</summary>
            <p>
              The first answer to a factual check earns {FACTUAL_CORRECT_XP} XP when it’s right and 0 when it’s wrong.
              Answering again adds nothing. Each finished Ethics ruling earns {ETHICS_STEP_XP} XP whatever position you
              take, because rulings aren’t graded right or wrong. How sure you said you were never changes XP.
            </p>
          </details>
        </div>
        <div className="pv-stat">
          <p className="pv-stat__label">Lessons finished</p>
          <p className="pv-stat__value pv-stat__value--small">
            {lessonsDone}
            <span className="pv-stat__unit"> of {lessonsTotal}</span>
          </p>
        </div>
        <div className="pv-stat">
          <p className="pv-stat__label">Checks answered</p>
          <p className="pv-stat__value pv-stat__value--small">{answers.length + rulings}</p>
        </div>
      </section>

      <section className="pv-section" aria-labelledby="pv-sections-title">
        <h2 id="pv-sections-title" className="pv-h2">
          By section
        </h2>
        <ul className="pv-sections">
          {SECTIONS.map((sec) => {
            const c = counts[sec];
            const list = lessons.filter((l) => l.section === sec);
            return (
              <li key={sec} className="pv-sec">
                <div className="pv-sec__head">
                  <a className="pv-sec__name" href={`/${sec}/`}>
                    {SECTION_INFO[sec].name}
                  </a>
                  <span className="pv-sec__count">
                    {c.done} of {c.total}
                  </span>
                </div>
                {list.length > 0 ? (
                  <>
                    <span className="pv-meter" aria-hidden="true">
                      {list.map((l) => (
                        <span key={l.id} className="pv-meter__seg" data-done={done.has(l.id) || undefined} />
                      ))}
                    </span>
                    <ul className="pv-lessons">
                      {list.map((l) => {
                        const isDone = done.has(l.id);
                        return (
                          <li key={l.id} data-done={isDone || undefined}>
                            <span className="pv-lessons__mark" aria-hidden="true">
                              {isDone ? "✓" : ""}
                            </span>
                            <a href={l.url}>{l.title}</a>
                            <span className="visually-hidden">{isDone ? ", done" : ", not done yet"}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                ) : (
                  <p className="pv-sec__none">No lessons on this build yet.</p>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="pv-section pv-cal" aria-labelledby="pv-cal-title">
        <div className="pv-cal__text">
          <h2 id="pv-cal-title" className="pv-h2">
            Calibration
          </h2>
          <p>
            When you say you’re 75% sure, are you right about 75% of the time? Only checks that ask how sure you
            are count here, and only your first answer to each.
          </p>
          {confident > 0 && (
            <>
              <p className="pv-cal__read">
                <strong>Reading it:</strong> a dot above the dashed line means you were right more often than you
                said. A dot below it means you were overconfident. Bigger dots hold more answers.
              </p>
              <p className="small muted">
                Based on {plural(confident, "answer")}. A handful of answers can’t show a real pattern yet.
              </p>
            </>
          )}
        </div>
        <div className="pv-cal__chart">
          <CalibrationChart buckets={buckets} total={confident} />
          <details className="pv-details">
            <summary>Show as a table</summary>
            <table className="table pv-table">
              <thead>
                <tr>
                  <th scope="col">You said</th>
                  <th scope="col" className="num">
                    Answers
                  </th>
                  <th scope="col" className="num">
                    Right
                  </th>
                  <th scope="col" className="num">
                    Right %
                  </th>
                  <th scope="col" className="num">
                    Score
                  </th>
                </tr>
              </thead>
              <tbody>
                {buckets.map((b) => (
                  <tr key={b.confidence}>
                    <th scope="row">{CONFIDENCE_LABELS[b.confidence]}</th>
                    <td className="num">{b.n}</td>
                    <td className="num">{b.correct}</td>
                    <td className="num">{b.accuracy === null ? "–" : `${Math.round(b.accuracy * 100)}%`}</td>
                    <td className="num">{b.meanScore === null ? "–" : b.meanScore.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="small muted">
              Score is <code>100 × (1 + log₂₀ p)</code>, where p is the chance you gave to what actually
              happened, averaged per level. Confident mistakes score lowest. It never changes XP and doesn’t
              certify mastery.
            </p>
          </details>
        </div>
      </section>


      <Backup />
    </div>
  );
}

/* ---------- Calibration chart ---------- */

const W = 360;
const H = 280;
const M = { top: 16, right: 16, bottom: 48, left: 48 };
const X0 = 20;
const X1 = 100;
const sx = (pct: number) => M.left + ((pct - X0) / (X1 - X0)) * (W - M.left - M.right);
const sy = (pct: number) => H - M.bottom - (pct / 100) * (H - M.top - M.bottom);

function CalibrationChart({ buckets, total }: { buckets: CalibrationBucket[]; total: number }) {
  const points = buckets
    .filter((b) => b.n > 0 && b.accuracy !== null)
    .map((b) => ({ b, x: sx(b.confidence * 100), y: sy((b.accuracy ?? 0) * 100) }));
  const maxN = Math.max(1, ...points.map((p) => p.b.n));
  const radius = (n: number) => 4 + 5 * Math.sqrt(n / maxN);
  const label =
    total === 0
      ? "Calibration chart, empty: no answers with a confidence level yet."
      : `Calibration chart. ${points
          .map((p) => `Said ${CONFIDENCE_LABELS[p.b.confidence]}: right ${p.b.correct} of ${p.b.n}`)
          .join("; ")}.`;

  return (
    <figure className="pv-chart" data-empty={total === 0 || undefined}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
        {[0, 25, 50, 75, 100].map((y) => (
          <g key={y}>
            <line className="pv-chart__grid" x1={M.left} x2={W - M.right} y1={sy(y)} y2={sy(y)} />
            <text className="pv-chart__tick" x={M.left - 8} y={sy(y)} dy="0.32em" textAnchor="end">
              {y}%
            </text>
          </g>
        ))}
        {buckets.map((b) => (
          <text
            key={b.confidence}
            className="pv-chart__tick"
            x={sx(b.confidence * 100)}
            y={H - M.bottom + 18}
            textAnchor="middle"
          >
            {Math.round(b.confidence * 100)}%
          </text>
        ))}
        <text className="pv-chart__axis" x={(M.left + W - M.right) / 2} y={H - 8} textAnchor="middle">
          How sure you said you were
        </text>
        <text
          className="pv-chart__axis"
          transform={`translate(12 ${(M.top + H - M.bottom) / 2}) rotate(-90)`}
          textAnchor="middle"
        >
          How often you were right
        </text>
        <line className="pv-chart__ideal" x1={sx(X0)} y1={sy(X0)} x2={sx(X1)} y2={sy(X1)} />
        <text
          className="pv-chart__ideal-label"
          x={sx(24)}
          y={sy(24)}
          dy="1.3em"
          textAnchor="start"
          transform={`rotate(${-Math.atan((sy(X0) - sy(X1)) / (sx(X1) - sx(X0))) * (180 / Math.PI)} ${sx(24)} ${sy(24)})`}
        >
          right as often as you said
        </text>
        {points.map((p) => {
          const r = radius(p.b.n);
          const left = p.x > W - M.right - 40;
          return (
            <g key={p.b.confidence}>
              <circle className="pv-chart__dot" cx={p.x} cy={p.y} r={r} />
              <text
                className="pv-chart__n"
                x={left ? p.x - r - 5 : p.x + r + 5}
                y={p.y}
                dy="0.32em"
                textAnchor={left ? "end" : "start"}
              >
                {p.b.correct}/{p.b.n}
              </text>
            </g>
          );
        })}
      </svg>
      {total === 0 && (
        <figcaption className="pv-chart__empty">
          <strong>No answers here yet.</strong>
          <span>
            Checks that ask “How sure are you?” each add to a dot. The warm-up on Home is one.
          </span>
        </figcaption>
      )}
    </figure>
  );
}

/* ---------- Backup and restore ---------- */

function Backup() {
  const { store } = useProgressEvents();
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [input, setInput] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const make = () => {
    setCode(store.exportCode());
    setCopied(false);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      const field = document.getElementById("backup-code") as HTMLTextAreaElement | null;
      field?.select();
    }
  };

  const mine = store.mineEvents();
  const mineAnswers = firstAnswers(mine).length + rulingCount(mine);
  const mineLessons = completedIds(mine).size;

  const restore = () => {
    try {
      store.importCode(input);
      setInput("");
      setConfirming(false);
      setMessage({ ok: true, text: "✓ Progress restored from the code." });
    } catch (e) {
      setConfirming(false);
      setMessage({ ok: false, text: `✗ ${e instanceof Error ? e.message : "That code didn’t work."}` });
    }
  };
  const askRestore = () => {
    setMessage(null);
    if (mine.length > 0) setConfirming(true);
    else restore();
  };

  return (
    <section className="pv-backup" aria-labelledby="pv-backup-title">
      <h2 id="pv-backup-title" className="pv-backup__title">
        Back up or move your progress
      </h2>
      <p className="pv-backup__intro">
        Your progress lives only in this browser. To keep it or carry it to another device, make a backup code
        and paste it there. The code holds your own answers, never the sample.
      </p>
      <div className="pv-backup__grid">
        <div className="pv-backup__part">
          <h3 className="pv-backup__h3">Make a code</h3>
          {code ? (
            <>
              <label htmlFor="backup-code" className="visually-hidden">
                Your backup code
              </label>
              <textarea id="backup-code" className="pv-code" readOnly rows={3} value={code} onFocus={(e) => e.target.select()} />
              <div className="pv-actions">
                <button type="button" className="button" onClick={copy}>
                  Copy code
                </button>
                <span className="small pv-copied" role="status">
                  {copied ? "✓ Copied" : ""}
                </span>
              </div>
            </>
          ) : (
            <button type="button" className="button" onClick={make}>
              Make a backup code
            </button>
          )}
        </div>
        <div className="pv-backup__part">
          <label htmlFor="import-code" className="pv-backup__h3">
            Restore from a code
          </label>
          <div className="pv-restore">
            <input
              id="import-code"
              type="text"
              className="input pv-restore__input"
              autoComplete="off"
              spellCheck={false}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setConfirming(false);
              }}
            />
            <button type="button" className="button" onClick={askRestore} disabled={!input.trim() || confirming}>
              Restore
            </button>
          </div>
          {confirming && (
            <div className="pv-confirm" role="alert">
              <p>
                This replaces the progress saved in this browser ({plural(mineAnswers, "check")} answered,{" "}
                {plural(mineLessons, "lesson")} finished) with the progress in the code.
              </p>
              <div className="pv-actions">
                <button type="button" className="button" onClick={restore}>
                  Replace my progress
                </button>
                <button type="button" className="button button--quiet" onClick={() => setConfirming(false)}>
                  Keep what I have
                </button>
              </div>
            </div>
          )}
          {message && (
            <p className="pv-message" role="status" data-ok={message.ok}>
              {message.text}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
