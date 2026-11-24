/**
 * cspell:ignore noninteractive
 * Mixed Practice (WP9): short rounds of factual checks you've already answered
 * in lessons, mixed across sections, to practice saying how sure you are.
 * Rules (learning-rules.md, "Mixed Practice"):
 * - only checks with a first answer in their lesson, so a round never shows a
 *   lesson's answer before your scored try and never completes a lesson
 * - every item asks how sure you are; the summary compares that to how often
 *   you were right, this round and across all practice
 * - answers record `practice.answered`: no XP, nothing in Progress's
 *   calibration chart, no lesson completion. Only the first try at each item
 *   in a round is recorded; "Try again" still works for learning
 *
 * The checks render through the lesson check engine (CheckBody) inside a
 * PracticeMode provider, so they look and work exactly like lesson checks,
 * keys included. Focus moves to each new item and then to the summary.
 */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import type { Check } from "../../core/contracts/checks";
import { CONFIDENCE_LABELS, CONFIDENCE_LEVELS, type Section } from "../../core/contracts/vocab";
import { getClientStore, useMineProgressEvents, useProgressEvents } from "../../core/client-store";
import { completedLessons } from "../../core/selectors";
import {
  fixedInRound,
  pickPracticeRound,
  practiceAnswers,
  practicePool,
  practiceRecord,
  practiceStatus,
  ROUND_SIZE,
} from "../../core/practice";
import { CheckBody, type CheckSource } from "../checks/LessonChecks";
import { PracticeMode, type PracticeRecorder } from "../checks/practice-mode";

export interface PracticeItem {
  checkId: string;
  lessonId: string;
  section: Section;
  lessonTitle: string;
  lessonUrl: string;
  check: Check;
  sources: CheckSource[];
}

export interface PracticeRoundProps {
  /** Every factual check in the lessons on this build, in course order. */
  items: PracticeItem[];
  /** The course path, for the empty state's "start here" link. */
  path: { id: string; title: string; url: string }[];
}

interface Round {
  /** When the round started; also its id on every answer. */
  at: number;
  items: PracticeItem[];
  index: number;
  done: boolean;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const noop = () => () => {};

export function PracticeRound({ items, path }: PracticeRoundProps) {
  const events = useMineProgressEvents();
  const { activeProfile } = useProgressEvents();
  // Saved answers only exist in the browser: render a neutral state until then.
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const [round, setRound] = useState<Round | null>(null);
  const recorded = useRef(new Set<string>());
  const cardRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);

  const roundAt = round?.at;
  const recorder = useMemo<PracticeRecorder>(
    () => ({
      record: (check, lessonId, correct, confidence) => {
        const at = Date.now();
        // A second try is for learning; the record keeps the first.
        if (roundAt === undefined || recorded.current.has(check.id)) return at;
        recorded.current.add(check.id);
        getClientStore().record({
          type: "practice.answered",
          at,
          round: roundAt,
          lessonId,
          checkId: check.id,
          ...(confidence !== null ? { confidence } : {}),
          correct,
        });
        return at;
      },
    }),
    [roundAt],
  );

  useEffect(() => {
    if (!round) return;
    if (round.done) summaryRef.current?.focus();
    else cardRef.current?.focus();
  }, [round]);

  const start = () => {
    const at = Date.now();
    recorded.current = new Set();
    setRound({ at, items: pickPracticeRound(items, events, { seed: at }), index: 0, done: false });
  };
  const next = () =>
    setRound((r) => r && (r.index + 1 < r.items.length ? { ...r, index: r.index + 1 } : { ...r, done: true }));

  if (!hydrated) {
    return <p className="practice-loading muted">Loading your saved answers…</p>;
  }

  if (round && !round.done) {
    const item = round.items[round.index]!;
    const results = new Map(practiceAnswers(events).filter((a) => a.round === round.at).map((a) => [a.checkId, a.correct]));
    const last = round.index + 1 === round.items.length;
    return (
      <PracticeMode.Provider value={recorder}>
        <div className="practice-run">
          <ol className="practice-meter" aria-hidden="true">
            {round.items.map((it, i) => (
              <li
                key={it.checkId}
                data-state={i === round.index ? "current" : i < round.index ? "done" : undefined}
                data-result={results.has(it.checkId) ? (results.get(it.checkId) ? "ok" : "bad") : undefined}
              />
            ))}
          </ol>
          <div
            key={item.checkId}
            ref={cardRef}
            className="check-card practice-card"
            role="group"
            aria-labelledby={`practice-kicker-${item.checkId}`}
            tabIndex={-1}
          >
            <p className="check-card__kicker" id={`practice-kicker-${item.checkId}`}>
              Item {round.index + 1} of {round.items.length} · {item.lessonTitle}
            </p>
            <CheckBody
              // Every practice item asks how sure you are: that's what the round practices.
              check={{ ...item.check, confidence: true }}
              lessonId={item.lessonId}
              sources={item.sources}
              onDone={() => {}}
              onNext={next}
              nextLabel={last ? "See your round" : "Next item"}
              cardRef={cardRef}
            />
          </div>
        </div>
      </PracticeMode.Provider>
    );
  }

  if (round?.done) {
    return <RoundSummary round={round} items={items} headingRef={summaryRef} onAgain={start} />;
  }

  // The sample student is something to look at, not someone to be: a round
  // always uses your own answers (learning-rules.md, "Mixed Practice"). Say
  // so, rather than "Nothing to practice yet" under the sample's XP.
  if (activeProfile === "sample") {
    return (
      <div className="practice-start">
        <div className="pv-empty">
          <p className="pv-empty__title">Practice uses your own answers.</p>
          <p className="pv-empty__text">
            You’re viewing the sample student, whose answers are only for looking at. Switch back to practice the checks
            you’ve answered.
          </p>
          <div className="pv-actions">
            <button type="button" className="button" data-variant="primary" onClick={() => getClientStore().setActive("mine")}>
              Switch to my answers
            </button>
          </div>
        </div>
        <HowPracticeCounts />
      </div>
    );
  }

  const pool = practicePool(items, events);
  const missed = pool.filter((i) => practiceStatus(i.checkId, events).reason === "missed").length;
  const overall = practiceRecord(events);
  const done = completedLessons(events);
  const startHere = path.find((l) => !done.has(l.id)) ?? path[0];

  return (
    <div className="practice-start">
      {pool.length === 0 ? (
        <div className="pv-empty">
          <p className="pv-empty__title">Nothing to practice yet.</p>
          <p className="pv-empty__text">
            Practice mixes checks you’ve already answered in a lesson. Answer a lesson’s checks and they show up here.
          </p>
          {startHere && (
            <div className="pv-actions">
              <a className="button" data-variant="primary" href={startHere.url}>
                {done.size === 0 ? "Start" : "Continue"}: {startHere.title}
              </a>
            </div>
          )}
        </div>
      ) : (
        <>
          <p className="practice-start__count">
            <strong>{plural(pool.length, "check")}</strong> ready to practice
            {missed > 0 && <>, including {missed} you missed last time</>}.
          </p>
          <p className="practice-start__text">
            A round is up to {ROUND_SIZE} of them, missed ones first. It’s only practice: it never changes your XP.
          </p>
          <div className="pv-actions">
            <button type="button" className="button" data-variant="primary" onClick={start}>
              Start a round of {Math.min(ROUND_SIZE, pool.length)}
            </button>
          </div>
          {overall.answered > 0 && (
            <p className="practice-start__record">
              Your practice so far: {plural(overall.rounds, "round")}, {plural(overall.answered, "answer")},{" "}
              {overall.correct} right.
            </p>
          )}
        </>
      )}
      <HowPracticeCounts />
    </div>
  );
}

function HowPracticeCounts() {
  return (
    <details className="pv-details disclosure practice-rules">
      <summary>How practice counts</summary>
      <dl className="pv-rules">
        <dt>XP</dt>
        <dd>None. XP comes only from your first answer to each check in its lesson.</dd>
        <dt>Calibration</dt>
        <dd>
          Practice gets its own record, shown after each round. The chart on Progress still uses only first answers in
          lessons, so practicing can’t move it.
        </dd>
        <dt>Which checks</dt>
        <dd>
          Only ones you’ve answered in their lesson, so practice never gives away an answer before your first try and
          never finishes a lesson for you. Ethics rulings stay out: there’s no right answer to be sure of.
        </dd>
      </dl>
    </details>
  );
}

function RoundSummary({
  round,
  items,
  headingRef,
  onAgain,
}: {
  round: Round;
  items: PracticeItem[];
  headingRef: RefObject<HTMLHeadingElement | null>;
  onAgain: () => void;
}) {
  const events = useMineProgressEvents();
  const thisRound = practiceRecord(events, round.at);
  const overall = practiceRecord(events);
  const fixed = fixedInRound(events, round.at).length;
  const tries = new Map(practiceAnswers(events).filter((a) => a.round === round.at).map((a) => [a.checkId, a]));
  const levels = CONFIDENCE_LEVELS.filter((_, i) => overall.buckets[i]!.n > 0);
  const anyAgain = practicePool(items, events).length > 0;

  return (
    <section className="practice-summary" aria-labelledby="practice-summary-title">
      <h2 id="practice-summary-title" className="pv-h2" tabIndex={-1} ref={headingRef}>
        Round done
      </h2>
      <div className="practice-stats">
        <div className="pv-stat">
          <p className="pv-stat__label">Right this round</p>
          <p className="pv-stat__value">
            {thisRound.correct}
            <span className="pv-stat__unit"> of {thisRound.answered}</span>
          </p>
        </div>
        {fixed > 0 && (
          <div className="pv-stat">
            <p className="pv-stat__label">Missed in the lesson, right this time</p>
            <p className="pv-stat__value">{fixed}</p>
          </div>
        )}
      </div>

      <ol className="practice-items">
        {round.items.map((item) => {
          const t = tries.get(item.checkId);
          return (
            <li key={item.checkId}>
              {t ? (
                <span className="status" data-status={t.correct ? "ok" : "bad"}>
                  {t.correct ? "✓" : "✗"}
                  <span className="visually-hidden">{t.correct ? " Right" : " Not quite"}</span>
                </span>
              ) : (
                <span className="status">–<span className="visually-hidden"> Not answered</span></span>
              )}
              <span className="practice-items__body">
                <span className="practice-items__prompt">{item.check.prompt}</span>
                <span className="practice-items__meta">
                  {t?.confidence !== undefined && <span>You said {CONFIDENCE_LABELS[t.confidence]}<span className="visually-hidden">.</span></span>}
                  <a href={item.lessonUrl}>{item.lessonTitle}</a>
                </span>
              </span>
            </li>
          );
        })}
      </ol>

      {levels.length > 0 && (
        <>
          <h3 className="practice-h3">How sure vs. how right</h3>
          <p className="practice-note practice-note--lead">
            If you say 75% sure, you should be right about 3 times in 4. Here’s how your practice answers matched.
          </p>
          {/* Keyboard users need to reach the horizontal scroll area at narrow widths. */}
          {/* eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex */}
          <div className="pv-table-scroll" tabIndex={0} role="region" aria-label="Practice calibration table">
            <table className="table practice-table">
              <thead>
                <tr>
                  <th scope="col">You said</th>
                  <th scope="col">This round</th>
                  <th scope="col">All practice</th>
                </tr>
              </thead>
              <tbody>
                {levels.map((level) => {
                  const i = CONFIDENCE_LEVELS.indexOf(level);
                  const r = thisRound.buckets[i]!;
                  const o = overall.buckets[i]!;
                  return (
                    <tr key={level}>
                      <th scope="row">{CONFIDENCE_LABELS[level]}</th>
                      <td>{r.n > 0 ? `${r.correct} of ${r.n} right` : "–"}</td>
                      <td>
                        {o.correct} of {o.n} right
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="practice-note">
            Fewer than 5 answers at a level is too few to show a pattern.
          </p>
        </>
      )}

      <p className="practice-note">
        Practice never changes your XP or the calibration chart on Progress. Only your first answer in each lesson
        counts there.
      </p>
      <div className="pv-actions">
        {anyAgain && (
          <button type="button" className="button" data-variant="primary" onClick={onAgain}>
            Another round
          </button>
        )}
        <a className="button" href="/progress/">
          Back to Progress
        </a>
      </div>
    </section>
  );
}
