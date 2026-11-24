/**
 * cspell:ignore noninteractive
 * Progress (WP2.4), computed from saved events and a recorded model comparison:
 * - Totals: XP, lessons finished, checks answered (out of the checks on this
 *   build plus the Home warm-up), with the XP working shown underneath
 * - Completion per section, one segment per lesson that exists on this build
 * - Page head actions: the next lesson as the page's one primary button, then
 *   Mixed practice and the sample student. Hidden while viewing the sample:
 *   the sample's next lesson isn't yours, and the ribbon is the way back.
 * - Calibration as a chart (HTML labels, so text stays 12–13px at any width),
 *   a legend that says what each series is and how many answers it rests on,
 *   and the exact numbers as a table behind the page's one disclosure style
 * - Empty state: one message, the warm-up, and the sample student. The one way
 *   into the sample is the button here; the way back is the ribbon's button.
 * - Skill badges (src/core/badges.ts): each rule in plain words, muted until earned
 * - Backup codes as a quiet utility at the bottom
 */
import { memo, useDeferredValue, useMemo, useState } from "react";
import { CONFIDENCE_LABELS, LENS_LABELS, SECTIONS, SECTION_INFO, type Section } from "../../core/contracts/vocab";
import { ETHICS_STEP_XP, FACTUAL_CORRECT_XP } from "../../core/scoring";
import { calibration, completion, ethicsProfile, firstAnswers, totalXp, type CalibrationBucket } from "../../core/selectors";
import { getClientStore, useCanSaveProgress, useMineProgressEvents, useProgressEvents } from "../../core/client-store";
import type { ProgressEvent } from "../../core/contracts/events";
import { WARMUP_CARDS } from "../home/warmup-cards";
import { badges as computeBadges } from "../../core/badges";
import { BadgeArt } from "./BadgeArt";

export interface ProgressLesson {
  id: string;
  section: Section;
  title: string;
  url: string;
  checkIds: string[];
}

export interface ProgressViewProps {
  /** The lessons that count on this build: the same list the header counts. */
  lessons: ProgressLesson[];
  model: ReturnType<typeof import("../../core/recorded").modelCalibration>;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function rulingCount(events: readonly ProgressEvent[]): number {
  return new Set(events.filter((e) => e.type === "ethics.ruling").map((e) => e.checkId)).size;
}

function completedIds(events: readonly ProgressEvent[]): Set<string> {
  return new Set(events.filter((e) => e.type === "lesson.completed").map((e) => e.lessonId));
}

export function ProgressView({ lessons, model }: ProgressViewProps) {
  const live = useProgressEvents();
  const { store } = live;
  // Switching profiles replaces most of this page, which took 100–200 ms of
  // layout and paint on a throttled phone profile. Rendering it from deferred
  // values lets the browser paint the tap's immediate feedback (header and
  // sample ribbon) first and fill in this page in the frame after.
  const events = useDeferredValue(live.events);
  const activeProfile = useDeferredValue(live.activeProfile);
  const canSave = useCanSaveProgress();
  const isSample = activeProfile === "sample";

  const summary = useMemo(() => {
    const counts = completion(events, lessons);
    const done = completedIds(events);
    const answers = firstAnswers(events);
    const availableChecks = new Set([...WARMUP_CARDS.map((card) => card.id), ...lessons.flatMap((lesson) => lesson.checkIds)]);
    return {
      counts,
      done,
      next: lessons.find((lesson) => !done.has(lesson.id)),
      profile: ethicsProfile(events),
      xp: totalXp(events),
      answers,
      rightFirst: answers.filter((a) => a.correct).length,
      rulings: rulingCount(events),
      availableChecks,
      checksAnswered: new Set(events.flatMap((event) =>
        (event.type === "check.answered" || event.type === "ethics.ruling") && availableChecks.has(event.checkId)
          ? [event.checkId]
          : [],
      )).size,
      lessonsDone: SECTIONS.reduce((sum, s) => sum + counts[s].done, 0),
      lessonsTotal: SECTIONS.reduce((sum, s) => sum + counts[s].total, 0),
    };
  }, [events, lessons]);
  const { counts, done, next, profile, xp, answers, rightFirst, rulings, availableChecks, checksAnswered, lessonsDone, lessonsTotal } = summary;
  const lessonIds = useMemo(() => lessons.map((l) => l.id), [lessons]);
  const isEmpty = events.length === 0 && !isSample;

  return (
    <div className="pv">
      {!isSample && !canSave && (
        <p className="pv-storage-note">Progress can’t be saved in this browser. <a href="#backup">Use a backup code</a> before leaving.</p>
      )}
      {isEmpty ? (
        <div className="pv-empty">
          <p className="pv-empty__title">Your course progress starts here.</p>
          <p className="pv-empty__text">Answer one check and this page starts filling in.</p>
          <div className="pv-actions">
            <a className="button button--primary" href="/#warm-up">
              Try the warm-up
            </a>
            <button type="button" className="button" onClick={() => store.setActive("sample")}>
              See a sample student’s progress
            </button>
          </div>
        </div>
      ) : (
        !isSample && (
          <div className="pv-head-actions">
            <div className="pv-actions">
              {next && (
                <a className="button pv-next" data-variant="primary" href={next.url}>
                  {lessonsDone === 0 ? "Start" : "Continue"}: {next.title}
                </a>
              )}
              <a className="button" data-variant={next ? undefined : "primary"} href="/practice/">
                Mixed practice
              </a>
            </div>
            <button type="button" className="button button--quiet pv-profile" onClick={() => store.setActive("sample")}>
              See a sample student’s progress
            </button>
          </div>
        )
      )}

      {!isEmpty && (
        <>
          <section className="pv-summary" aria-label="Totals">
            <div className="pv-stat pv-stat--xp">
              <p className="pv-stat__label">{isSample ? "Sample student’s XP" : "Total XP"}</p>
              <p className="pv-stat__value">
                {xp}
                <span className="pv-stat__unit"> XP</span>
              </p>
            </div>
            <div className="pv-stat">
              <p className="pv-stat__label">Lessons finished</p>
              <p className="pv-stat__value">
                {lessonsDone}
                <span className="pv-stat__unit"> of {lessonsTotal}</span>
              </p>
            </div>
            <div className="pv-stat">
              <p className="pv-stat__label">Checks answered</p>
              <p className="pv-stat__value">
                {checksAnswered}
                <span className="pv-stat__unit"> of {availableChecks.size}</span>
              </p>
            </div>
            <div className="pv-how">
              <p className="pv-how__plain">
                XP are points: {FACTUAL_CORRECT_XP} for each check you get right on the first try, and{" "}
                {ETHICS_STEP_XP} for each Ethics case you rule on.
              </p>
              <details className="pv-details disclosure">
                <summary>How XP is counted</summary>
                <p className="pv-how__working">
                  {isSample ? "The sample student’s" : "Your"} total: {rightFirst} first{" "}
                  {rightFirst === 1 ? "answer" : "answers"} right × {FACTUAL_CORRECT_XP} XP
                  {rulings > 0 && (
                    <>
                      {" "}
                      + {rulings} Ethics {rulings === 1 ? "ruling" : "rulings"} × {ETHICS_STEP_XP} XP
                    </>
                  )}{" "}
                  = {xp} XP
                </p>
                <dl className="pv-rules">
                  <dt>Factual checks</dt>
                  <dd>
                    {FACTUAL_CORRECT_XP} XP when your first answer is right, none when it’s wrong. Answering again
                    adds nothing.
                  </dd>
                  <dt>Ethics rulings</dt>
                  <dd>
                    {ETHICS_STEP_XP} XP for each ruling you make, whatever you decide. Rulings aren’t graded right or
                    wrong.
                  </dd>
                  <dt>How sure you said you were</dt>
                  <dd>Never changes XP. It only feeds “How sure vs. how right” below.</dd>
                </dl>
              </details>
            </div>
          </section>

          <section className="pv-section" aria-labelledby="pv-sections-title">
            <h2 id="pv-sections-title" className="pv-h2">
              Lessons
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

          <Calibration buckets={calibration(answers)} model={model} isSample={isSample} />
          <section className="pv-section" aria-labelledby="progress-ethics-title">
            <h2 id="progress-ethics-title" className="pv-h2">How you judge Ethics cases</h2>
            <p className="pv-lead">
              In Ethics lessons you rule on real cases. There’s no right or wrong ruling: this shows which questions
              {isSample ? " the sample student" : " you"} leaned on and whether new evidence changed{" "}
              {isSample ? "their" : "your"} mind.
            </p>
            {profile.rulings === 0 ? (
              <p className="muted">
                Nothing yet. <a href="/ethics/">Rule on an Ethics case</a> to see this.
              </p>
            ) : (
              <>
                <p className="pv-fact">
                  New evidence changed {isSample ? "their" : "your"} mind in{" "}
                  <strong>{profile.shifted} of {plural(profile.rulings, "ruling")}</strong>.
                </p>
                <p className="pv-lenses__label" id="pv-lenses-label">Questions (lenses) weighed, most used first</p>
                <ul className="pv-lenses" aria-labelledby="pv-lenses-label">
                  {profile.lenses.map(({ lens, count }) => (
                    <li key={lens}>
                      <span>{LENS_LABELS[lens]}</span>
                      <span className="pv-lenses__count">{plural(count, "ruling")}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
          <Badges events={events} lessonIds={lessonIds} />
        </>
      )}
      {isEmpty && model && <Calibration buckets={calibration(answers)} model={model} />}

      <Backup collapsed={canSave} />
    </div>
  );
}

const Badges = memo(function Badges({ events, lessonIds }: { events: readonly ProgressEvent[]; lessonIds: readonly string[] }) {
  const all = computeBadges(events, { lessonIds });
  // Earned first, as on most progress pages; each group keeps course order.
  const list = [...all.filter((b) => b.earned), ...all.filter((b) => !b.earned)];
  const earned = all.filter((b) => b.earned).length;
  return (
    <section className="pv-section" aria-labelledby="pv-badges-title">
      <h2 id="pv-badges-title" className="pv-h2">Skill badges</h2>
      <p className="pv-lead">
        A badge marks a skill, not a click: getting a lesson’s checks right the first time, being honest about how
        sure you are, or changing your mind when the evidence changes. Each one says how to earn it.
      </p>
      <p className="pv-fact"><strong>{earned} of {list.length}</strong> earned.</p>
      <ul className="badge-grid">
        {list.map((b) => (
          <li key={b.id} className="badge" data-earned={b.earned ? "" : undefined}>
            <BadgeArt id={b.id} />
            <div className="badge__text">
              <p className="badge__name">
                {b.name}
                <span className="badge__state">{b.earned ? <><span aria-hidden="true">✓ </span>Earned</> : "Not yet"}</span>
              </p>
              <p className="badge__criteria">{b.criteria}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
});

function Calibration({ buckets, model, isSample = false }: {
  buckets: CalibrationBucket[];
  model: ProgressViewProps["model"];
  isSample?: boolean;
}) {
  const total = buckets.reduce((sum, bucket) => sum + bucket.n, 0);
  const hasPoints = total > 0 || (model?.n ?? 0) > 0;
  const learner = isSample ? "Sample student" : "You";
  const series = [
    { name: learner, kind: "learner", buckets },
    ...(model ? [{ name: model.name, kind: "model", buckets: model.buckets }] : []),
  ];
  // Every recorded reply is parsed, unparsed or failed: n is the parsed ones.
  const modelReplies = model ? model.n + model.unparsed + model.failed : 0;

  const levels = buckets.filter((b) => b.n > 0 && b.accuracy !== null);
  const matched = isSample ? "the sample student’s confidence matched their answers" : "your confidence matched your answers";

  return (
    <section className="pv-section pv-cal" aria-labelledby="pv-cal-title">
      <h2 id="pv-cal-title" className="pv-h2">How sure vs. how right</h2>
      <p className="pv-lead">
        Some checks ask how sure you are before you answer. If you say 75% sure, you should be right about 3 times in 4.
        This shows whether {matched}. It’s also called calibration.
      </p>
      {total === 0 ? (
        <p className="muted">
          Nothing yet. Answer a check that asks how sure you are, like the{" "}
          <a href="/#warm-up">warm-up on the home page</a>, and your results show here.
        </p>
      ) : (
        <>
          <ul className="pv-match" aria-label="Results by how sure the answer was">
            {levels.map((b) => {
              const said = b.confidence;
              const right = b.accuracy!;
              const gap = right - said;
              const verdict = Math.abs(gap) <= 0.1 ? "about as often as said" : gap > 0 ? "more often than said" : "less often than said";
              return (
                <li key={b.confidence} className="pv-match__row">
                  <span className="pv-match__said">Said {CONFIDENCE_LABELS[said].toLowerCase()} sure</span>
                  <span className="pv-match__bar" aria-hidden="true">
                    <span className="pv-match__fill" style={{ width: `${right * 100}%` }} />
                    <span className="pv-match__mark" style={{ left: `${said * 100}%` }} />
                  </span>
                  <span className="pv-match__result">
                    Right <strong>{b.correct} of {b.n}</strong> ({Math.round(right * 100)}%), {verdict}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="small muted pv-match__key">
            <span className="pv-match__key-fill" aria-hidden="true" /> how often right{" "}
            <span className="pv-match__key-mark" aria-hidden="true" /> how sure {isSample ? "they" : "you"} said.{" "}
            {total < 5
              ? `Only ${plural(total, "answer")} so far: too few to show a pattern, since one more can change a lot.`
              : `Based on ${plural(total, "first answer")} with a confidence rating.`}
          </p>
        </>
      )}
      {hasPoints && (
        <details className="pv-details disclosure pv-cal__details">
          <summary>See the details</summary>
          <p className="pv-cal__details-lead">
            The same results as a chart and a table, next to an AI model that answered the same checks, and how the
            score is worked out.
          </p>
          <div className="pv-cal__body">
          <div>
          {(total > 0 || model) && (
            <ul className="pv-cal__legend">
              {total > 0 && (
                <li>
                  <span className="pv-cal__swatch" aria-hidden="true" />
                  <span>
                    <strong>{learner}</strong>
                    <span className="pv-cal__meta">{plural(total, "first answer")} with a confidence rating (n = {total})</span>
                  </span>
                </li>
              )}
              {model && (
                <li>
                  <span className="pv-cal__swatch" data-model aria-hidden="true" />
                  <span>
                    <strong>{model.name}</strong>, an AI model we recorded answering the same checks
                    <span className="pv-cal__meta">
                      Scored on {model.n} of {modelReplies} {modelReplies === 1 ? "reply" : "replies"} (n = {model.n}).
                      {" "}{model.unparsed} unparsed {model.unparsed === 1 ? "reply" : "replies"} had no readable
                      answer and confidence, so {model.unparsed === 1 ? "it’s" : "they’re"} left out
                      {model.failed > 0 && <>; {plural(model.failed, "failed capture")}</>}
                      {model.omitted > 0 && <>; {plural(model.omitted, "check")} omitted</>}.
                    </span>
                    <span className="pv-cal__meta">
                      Recorded {model.firstDate && <time dateTime={model.firstDate}>{model.firstDate}</time>}
                      {model.lastDate && model.lastDate !== model.firstDate && <> to <time dateTime={model.lastDate}>{model.lastDate}</time></>}
                      {" "}· <a href="/about/#calibration-recording">How it was recorded</a>
                    </span>
                  </span>
                </li>
              )}
            </ul>
          )}
          </div>
          <div className="pv-cal__view">
            <CalibrationChart series={series} provisional={total < 5} />
          </div>
          </div>
          <CalibrationTable series={series} />
        </details>
      )}
    </section>
  );
}

interface CalibrationSeries {
  name: string;
  kind: string;
  buckets: CalibrationBucket[];
}

function CalibrationTable({ series }: { series: CalibrationSeries[] }) {
  return (
    <>
      {/* Keyboard users need to reach the horizontal scroll area at narrow widths. */}
      {/* eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex */}
      <div className="pv-table-scroll" tabIndex={0} role="region" aria-label="Calibration table">
        <table className="table pv-table" aria-label="Calibration by confidence level">
          <thead>
            <tr>
              <th scope="col">Confidence</th>
              <th scope="col" className="num">Answers</th>
              <th scope="col" className="num">Right</th>
              <th scope="col" className="num">Right %</th>
              <th scope="col" className="num">Score</th>
            </tr>
          </thead>
          {series.map(({ kind, name, buckets }) => (
            <tbody key={kind}>
              <tr><th scope="rowgroup" colSpan={5}>{name}</th></tr>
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
          ))}
        </table>
      </div>
      <p className="small muted">
        The score averages <code>100 × (1 + log₂₀ p)</code> for each confidence level, where p is the reported chance
        of what actually happened. Confident mistakes score lowest.
      </p>
    </>
  );
}

const TICKS = [0, 25, 50, 75, 100];

function CalibrationChart({ series, provisional }: { series: CalibrationSeries[]; provisional: boolean }) {
  const points = series.flatMap(({ name, kind, buckets }) =>
    buckets.flatMap((b) => b.accuracy === null ? [] : [{ ...b, accuracy: b.accuracy, name, kind }]),
  );
  const maxN = Math.max(1, ...points.filter((b) => b.kind === "learner").map((b) => b.n));
  const label = `Calibration chart. ${points.map((b) =>
    `${b.name} reported ${CONFIDENCE_LABELS[b.confidence]} and got ${b.correct} of ${b.n} right.`,
  ).join(" ")}`;

  return (
    <figure className="pv-chart" data-provisional={provisional || undefined}>
      <div role="img" aria-label={label}>
        <div aria-hidden="true">
          <p className="pv-chart__axis">How often the answers were right</p>
          <div className="pv-chart__plot">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
              <line className="pv-chart__ideal" x1="0" y1="100" x2="100" y2="0" vectorEffect="non-scaling-stroke" />
            </svg>
            {TICKS.map((tick) => (
              <div className="pv-chart__grid" key={tick} style={{ bottom: `${tick}%` }} data-minor={tick % 50 > 0 || undefined}>
                <span className="pv-chart__tick-y">{tick}%</span>
              </div>
            ))}
            {TICKS.map((tick) => (
              <span className="pv-chart__tick-x" key={tick} style={{ left: `${tick}%` }} data-minor={tick % 50 > 0 || undefined}>
                {tick}%
              </span>
            ))}
            {points.map((b) => (
              <span
                key={`${b.kind}-${b.confidence}`}
                className="pv-chart__point"
                data-model={b.kind === "model" || undefined}
                data-flip={b.kind === "learner" && b.confidence > 0.8 || undefined}
                data-upper={b.kind === "learner" && b.accuracy >= 0.9 || undefined}
                style={{ left: `${b.confidence * 100}%`, bottom: `${b.accuracy * 100}%` }}
              >
                <span className="pv-chart__dot" style={b.kind === "learner" ? { width: `${10 + 10 * Math.sqrt(b.n / maxN)}px` } : undefined} />
                <span className="pv-chart__n">
                  {b.correct}/{b.n}
                </span>
              </span>
            ))}
          </div>
          <p className="pv-chart__axis pv-chart__axis--x">Reported confidence</p>
        </div>
      </div>
      <figcaption className="small muted">
        On the dashed line, confidence matches the percent right. Above it: right more often than reported
        (underconfident). Below it: right less often (overconfident). Labels show right/answered.
      </figcaption>
    </figure>
  );
}

/* ---------- Backup and restore ---------- */

function Backup({ collapsed }: { collapsed: boolean }) {
  const store = getClientStore();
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

  const mine = useMineProgressEvents();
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
    <details id="backup" className="disclosure pv-backup" open={!collapsed || undefined}>
      <summary className="pv-backup__title">Back up or move your progress</summary>
      <p className="pv-backup__intro">
        To keep your progress or carry it to another device, make a backup code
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
    </details>
  );
}
