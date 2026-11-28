// cspell:ignore noninteractive
/** Progress is derived from the selected profile’s saved events. */
import { memo, useDeferredValue, useMemo, useState, useSyncExternalStore } from "react";
import { LENS_LABELS, SECTIONS, SECTION_INFO, type Section } from "../../core/contracts/vocab";
import { ETHICS_STEP_XP, FACTUAL_CORRECT_XP } from "../../core/scoring";
import { completion, ethicsProfile, firstAnswers, totalXp } from "../../core/selectors";
import { getClientStore, useCanSaveProgress, useMineProgressEvents, useProgressEvents } from "../../core/client-store";
import type { ProgressEvent } from "../../core/contracts/events";
import { WARMUP_CARDS } from "../home/warmup-cards";
import { badges as computeBadges } from "../../core/badges";
import { BadgeArt } from "./BadgeArt";
import { bestKey } from "../../core/play/score";
import { useLearningPlan } from "../lesson/CourseResume";
import { nextLesson } from "../../core/onboarding";
import type { PuzzleSummary } from "../../core/puzzles/schema";
import { puzzleAttempts } from "../../core/puzzles/rating";
import { summarizePuzzles } from "../../core/puzzles/stats";
import { RatingChip } from "../puzzles/RatingChip";
import { RatingHistoryChart } from "../puzzles/RatingHistoryChart";
import { PuzzleStats } from "../puzzles/PuzzleStats";
import { MatchArchive } from "../puzzles/MatchArchive";

export interface ProgressLesson {
  id: string;
  section: Section;
  title: string;
  branch?: string;
  url: string;
  checkIds: string[];
}

export interface ProgressViewProps {
  /** The lessons that count on this build: the same list the header counts. */
  lessons: ProgressLesson[];
  catalog: PuzzleSummary[];
}

function subscribePanel(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}
function currentPanel() {
  return location.hash === "#badges" || location.hash === "#puzzles" ? location.hash.slice(1) : "overview";
}
const noSubscribe = () => () => {};
function readHumanOrAiBest(): number | null {
  try {
    const value = Number(window.localStorage.getItem(bestKey("hoa-v1")));
    return Number.isInteger(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function rulingCount(events: readonly ProgressEvent[]): number {
  return new Set(events.filter((e) => e.type === "ethics.ruling").map((e) => e.checkId)).size;
}

function completedIds(events: readonly ProgressEvent[]): Set<string> {
  return new Set(events.filter((e) => e.type === "lesson.completed").map((e) => e.lessonId));
}

export function ProgressView({ lessons, catalog }: ProgressViewProps) {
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

  const plan = useLearningPlan();
  const summary = useMemo(() => {
    const counts = completion(events, lessons);
    const done = completedIds(events);
    const answers = firstAnswers(events);
    const availableChecks = new Set([...WARMUP_CARDS.map((card) => card.id), ...lessons.flatMap((lesson) => lesson.checkIds)]);
    return {
      counts,
      done,
      next: nextLesson(lessons, events, isSample ? null : plan),
      profile: ethicsProfile(events),
      xp: totalXp(events),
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
  }, [events, lessons, plan, isSample]);
  const { counts, done, next, profile, xp, rightFirst, rulings, availableChecks, checksAnswered, lessonsDone, lessonsTotal } = summary;
  const lessonIds = useMemo(() => lessons.map((l) => l.id), [lessons]);
  const earnedBadges = useMemo(() => {
    const list = computeBadges(events, { lessonIds }).filter((b) => b.id !== "calibrated-thinker" || b.earned);
    return { earned: list.filter((b) => b.earned).length, total: list.length };
  }, [events, lessonIds]);
  const hoaBest = useSyncExternalStore(noSubscribe, readHumanOrAiBest, () => null);
  const attempts = useMemo(() => puzzleAttempts(events), [events]);
  const stats = useMemo(() => summarizePuzzles(attempts), [attempts]);
  const [lessonNames, setLessonNames] = useState(true);
  const panel = useSyncExternalStore(subscribePanel, currentPanel, () => "overview");
  const isEmpty = events.length === 0 && !isSample;

  return (
    <div className="pv">
      {!isSample && !canSave && (
        <p className="pv-storage-note">Progress can't be saved in this browser. <a href="#backup">Use a backup code</a> before leaving.</p>
      )}
      <header className="pz-mast pv-mast">
        <h1>Progress</h1>
        <nav className="pz-nav" aria-label="Dashboard shortcuts">
          {(["overview", "puzzles", "badges"] as const).map((key) => <a key={key} id={key} href={`#${key}`} aria-current={panel === key ? "page" : undefined}>{key === "overview" ? "Overview" : key === "puzzles" ? "Puzzles" : "Badges"}</a>)}
          {!isSample && <button type="button" className="pv-sample-link" onClick={() => store.setActive("sample")}>Sample profile</button>}
        </nav>
      </header>
      {panel === "overview" && <>
      <div className="pv-resume">
        {next ? <><div><span className="eyebrow">Next lesson</span><strong>{next.title}</strong>{isEmpty && <p>Finish this lesson to mark your first step on the module map.</p>}</div>
            <a className="button button--primary" href={next.url}>Open lesson →</a></>
          : <><strong>Course complete</strong><a className="button button--primary" href="/puzzles/">Play a puzzle →</a></>}
      </div>
      <section className="pv-summary pv-totals" aria-label="Totals">
        {attempts.length > 0 && <RatingChip rating={stats.rating} />}
        <div className="pv-stat pv-stat--xp">
          <p className="pv-stat__label">{isSample ? "Sample student's XP" : "Total XP"}</p>
          <p className="pv-stat__value">
            {xp.toLocaleString("en-US")}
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
          <details className="pv-details disclosure">
            <summary>How XP is counted</summary>
          <p className="pv-how__working">
            {rightFirst} first {rightFirst === 1 ? "answer" : "answers"} right × {FACTUAL_CORRECT_XP} XP
            {rulings > 0 && (
              <>
                {" "}
                + {rulings} Ethics {rulings === 1 ? "ruling" : "rulings"} × {ETHICS_STEP_XP} XP
              </>
            )}
          </p>
            <dl className="pv-rules">
              <dt>Factual checks</dt>
              <dd>
                {FACTUAL_CORRECT_XP} XP when your first answer is right, none when it's wrong. Answering again
                adds nothing.
              </dd>
              <dt>Ethics rulings</dt>
              <dd>
                {ETHICS_STEP_XP} XP for each ruling you make, whatever you decide. Rulings aren't graded right or
                wrong.
              </dd>
            </dl>
          </details>
        </div>
      </section>
      <div className="pv-map-rating">
        <section className="pv-module-map" id="modules">
          <div className="pz-section-head"><h2>Module map</h2><span>{lessonsDone} of {lessonsTotal} finished</span></div>
          <div className="pv-meter" role="img" aria-label={`${lessonsDone} of ${lessonsTotal} lessons finished`}>
            {lessons.map((l) => <span key={l.id} className="pv-meter__seg" data-done={done.has(l.id) ? "" : undefined} />)}
          </div>
          <ul className="pv-module-rows" data-names={lessonNames || undefined}>{SECTIONS.map((section) => <li key={section}>
            <div><a className="pv-sec__name" href={`/${section}/`}>{SECTION_INFO[section].name}</a>
              <small>{counts[section].done} of {counts[section].total}</small></div>
            <ol>{lessons.filter((l) => l.section === section).map((l, i) => {
              const state = done.has(l.id) ? "Finished" : next?.id === l.id ? "Next" : "Open";
              return <li key={l.id}><a href={l.url} title={l.title} data-state={state}
                aria-label={lessonNames ? undefined : `${String(i + 1).padStart(2, "0")} ${l.title}. ${state}.`}>
                <span>{String(i + 1).padStart(2, "0")}</span>{lessonNames && <span>{l.title}</span>}
                <small>{lessonNames ? (state === "Finished" ? "✓ Done" : state === "Next" ? "Up next" : "Not started") : (state === "Finished" ? "✓" : state === "Next" ? "→" : "")}</small>
              </a></li>;
            })}</ol>
          </li>)}</ul>
          <div className="pv-map-key"><span>✓ Done · → Up next</span>
            <button type="button" aria-pressed={lessonNames} onClick={() => setLessonNames(!lessonNames)}>{lessonNames ? "Hide lesson titles" : "Show lesson titles"}</button></div>
        </section>
      </div>
      <section className="pv-section" aria-labelledby="pv-practice-title">
        <h2 id="pv-practice-title" className="pv-h2">Practice, badges &amp; play</h2>
        <div className="pv-activity-strip">
          <a className="pv-activity-card" href="#badges">
            <span className="pv-stat__label">Skill badges</span>
            <strong>{earnedBadges.earned} of {earnedBadges.total} earned</strong>
            <small>View all badges →</small>
          </a>
          <a className="pv-activity-card" href={attempts.length > 0 ? "#puzzles" : "/puzzles/"}>
            <span className="pv-stat__label">AI puzzles</span>
            <strong>{attempts.length > 0 ? `${stats.rating.toLocaleString("en-US")} rating · ${stats.solved} solved` : "Not started"}</strong>
            <small>{attempts.length > 0 ? "View puzzle record →" : "Try a puzzle →"}</small>
          </a>
          {!isSample && (
            <a className="pv-activity-card" href="/play/">
              <span className="pv-stat__label">Human or AI?</span>
              <strong>{hoaBest !== null ? `Best round: ${hoaBest}/10` : "Not played yet"}</strong>
              <small>Play a 10-text round →</small>
            </a>
          )}
        </div>
      </section>
      </>}
      {panel === "puzzles" && <>
      <section className="pv-puzzles"><div className="pz-section-head"><h2>Puzzle record</h2><a className="pz-link" href="/puzzles/stats/">Full stats →</a></div>
        {attempts.length ? <><RatingHistoryChart attempts={attempts} /><PuzzleStats stats={stats} />
        <MatchArchive compact attempts={attempts} catalog={catalog} /></> : <p>Your rating history and match archive unlock after your first puzzle. <a href="/puzzles/">Try one →</a></p>}
      </section>
      </>}
      {panel === "badges" && <Badges events={events} lessonIds={lessonIds} />}
      {panel === "overview" && <>
      <section className="pv-section" aria-labelledby="progress-ethics-title">
        <h2 id="progress-ethics-title" className="pv-h2">Ethics profile</h2>
        {profile.rulings === 0 ? <p className="muted">Finish an Ethics ruling to see which lenses you chose.</p> : (
          <>
            <p>New evidence changed your call in {profile.shifted} of {plural(profile.rulings, "ruling")}.</p>
            <ul className="pv-lenses">
              {profile.lenses.map(({ lens, count }) => <li key={lens}>{LENS_LABELS[lens]} <strong>{count}</strong></li>)}
            </ul>
          </>
        )}
      </section>


      <Backup collapsed={isEmpty && canSave} />
      </>}
    </div>
  );
}

const Badges = memo(function Badges({ events, lessonIds }: { events: readonly ProgressEvent[]; lessonIds: readonly string[] }) {
  const list = computeBadges(events, { lessonIds }).filter((badge) => badge.id !== "calibrated-thinker" || badge.earned);
  const earned = list.filter((b) => b.earned).length;
  return (
    <section className="pv-section" aria-labelledby="pv-badges-title">
      <h2 id="pv-badges-title" className="pv-h2">Skill badges</h2>
      <p className="muted">
        {earned} of {list.length} earned. Each row shows what earns the badge and how close you are.
      </p>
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
              <progress className="badge__meter" aria-label={`${b.name} progress`} value={b.progress} max={b.target} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
});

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
      setMessage({ ok: false, text: `✗ ${e instanceof Error ? e.message : "That code didn't work."}` });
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
