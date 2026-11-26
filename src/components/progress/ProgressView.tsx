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
import { useLearningPlan } from "../lesson/CourseResume";
import { planPath } from "../../core/onboarding";
import type { PuzzleSummary } from "../../core/puzzles/schema";
import { puzzleAttempts } from "../../core/puzzles/rating";
import { summarizePuzzles } from "../../core/puzzles/stats";
import { RatingChip } from "../puzzles/RatingChip";
import { RatingHistoryChart } from "../puzzles/RatingHistoryChart";
import { PuzzleStats } from "../puzzles/PuzzleStats";
import { MatchArchive } from "../puzzles/MatchArchive";
import { learningRoute, routeSections, type RoutePuzzle } from "../../core/learning-route";
import { lessonNoun } from "../../core/lesson-numbers";
import { JumpToCurrent, LearningRoute } from "../path/LearningRoute";
import { Notebook } from "../bench/Notebook";
import "../../styles/learning-route.css";

export interface ProgressLesson {
  id: string;
  section: Section;
  title: string;
  branch?: string;
  url: string;
  checkIds: string[];
  /** The lesson's takeaway ("So"), shown in the notebook once it's finished. */
  finding?: string;
}

export interface ProgressViewProps {
  /** The lessons that count on this build: the same list the header counts. */
  lessons: ProgressLesson[];
  catalog: PuzzleSummary[];
  /** Puzzles for the route's practice stops: id, lesson URL and rating only. */
  practice?: RoutePuzzle[];
}

function subscribePanel(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}
function currentPanel() {
  return location.hash === "#badges" || location.hash === "#puzzles" ? location.hash.slice(1) : "overview";
}
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function rulingCount(events: readonly ProgressEvent[]): number {
  return new Set(events.filter((e) => e.type === "ethics.ruling").map((e) => e.checkId)).size;
}

function completedIds(events: readonly ProgressEvent[]): Set<string> {
  return new Set(events.filter((e) => e.type === "lesson.completed").map((e) => e.lessonId));
}

const NO_PRACTICE: RoutePuzzle[] = [];

export function ProgressView({ lessons, catalog, practice = NO_PRACTICE }: ProgressViewProps) {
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
  const start = isSample ? "beginning" : plan?.start ?? "beginning";
  const plannedPath = useMemo(() => planPath(lessons, start), [lessons, start]);
  const summary = useMemo(() => {
    const counts = completion(events, lessons);
    const answers = firstAnswers(events);
    const availableChecks = new Set([...WARMUP_CARDS.map((card) => card.id), ...lessons.flatMap((lesson) => lesson.checkIds)]);
    return {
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
  }, [events, lessons]);
  const { profile, xp, rightFirst, rulings, availableChecks, checksAnswered, lessonsDone, lessonsTotal } = summary;
  const lessonIds = useMemo(() => lessons.map((l) => l.id), [lessons]);
  const attempts = useMemo(() => puzzleAttempts(events), [events]);
  const stats = useMemo(() => summarizePuzzles(attempts), [attempts]);
  // One route across the whole course, so the page has one "next" stop; drawn as one part per section.
  const route = useMemo(() => learningRoute(plannedPath, practice, events), [plannedPath, practice, events]);
  const parts = useMemo(() => routeSections(route, (lesson) => lesson.section)
    .sort((a, b) => SECTIONS.indexOf(a.part) - SECTIONS.indexOf(b.part)), [route]);
  const here = route.current;
  const notebook = useMemo(() => {
    const done = completedIds(events);
    return lessons.flatMap((l) => done.has(l.id) && l.finding ? [{ id: l.id, title: l.title, url: l.url, finding: l.finding }] : []);
  }, [events, lessons]);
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
        {here ? <><div><span className="eyebrow">{here.kind === "practice" ? "Next stop" : "Next lesson"}</span>
            <strong>{here.kind === "practice" ? `Practice: ${here.lesson.title}` : here.lesson.title}</strong>
            {here.kind === "practice" && <p>{here.solved} of {here.total} {plural(here.total, "puzzle")} solved</p>}
            {here.kind === "practice" && lessonsDone === lessonsTotal && <p>All lessons complete.</p>}
            {isEmpty && <p>Finish this lesson to mark your first step on your route.</p>}</div>
            <div className="pv-resume__actions">
              <a className="button button--primary" href={here.href}>{here.kind === "practice" ? (here.solved ? "Continue practice" : "Start practice") : "Open lesson"} →</a>
              <JumpToCurrent target={here.key} />
            </div></>
          : <><strong>Course complete</strong><a className="button button--primary" href="/puzzles/">Play a puzzle →</a></>}
      </div>
      <section className="pv-summary pv-totals" aria-label="Totals">
        {attempts.length > 0 && <RatingChip rating={stats.rating} />}
        <div className="pv-stat pv-stat--xp">
          <p className="pv-stat__label">{isSample ? "Sample student's XP" : "Total XP"}</p>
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
      <section className="pv-route" id="modules" aria-labelledby="pv-route-title">
        <div className="pz-section-head"><h2 id="pv-route-title">Your route</h2>
          {route.practice.total > 0 && <span>Practice: {route.practice.solved} of {route.practice.puzzles} puzzles solved</span>}</div>
        <p className="pv-route__key">Each lesson, then a practice stop when the lesson has puzzles. ✓ marks a finished stop.</p>
        <div className="pv-route__parts">
          {parts.map((part) => {
            const section = part.part;
            const noun = lessonNoun(section);
            return (
              <section key={section} className="pv-route__part" aria-labelledby={`pv-route-${section}`}>
                <header className="route-head">
                  <h3 id={`pv-route-${section}`}><a className="pv-sec__name" href={`/${section}/`}>{SECTION_INFO[section].name}</a></h3>
                  <p className="route-head__counts"><strong>{part.lessons.done} of {part.lessons.total}</strong> {section === "ethics" ? "cases" : "lessons"} finished
                    {part.practice.total > 0 && <> · {part.practice.solved} of {part.practice.puzzles} puzzles</>}</p>
                  <progress className="route-meter" aria-label={`${SECTION_INFO[section].name} lessons finished`} value={part.lessons.done} max={part.lessons.total} />
                </header>
                <LearningRoute route={part} noun={noun} label={`${SECTION_INFO[section].name} route`} />
              </section>
            );
          })}
        </div>
      </section>
      <Notebook showBench={!isSample} entries={notebook} />
      {!attempts.length && <p>Puzzle stats unlock after your first puzzle. <a href="/puzzles/">Try one →</a></p>}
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
  const list = computeBadges(events, { lessonIds });
  const earned = list.filter((b) => b.earned).length;
  return (
    <section className="pv-section" aria-labelledby="pv-badges-title">
      <h2 id="pv-badges-title" className="pv-h2">Skill badges</h2>
      <p className="muted">
        {earned} of {list.length} earned. Each row shows what earns the badge and how close you are.
      </p>
      <ul className="badge-list">
        {list.map((b) => (
          <li key={b.id} className="badge-row" data-earned={b.earned ? "" : undefined}>
            <div className="badge__text">
              <p className="badge__name">
                {b.name}
                <span className="badge__state">{b.earned ? <><span aria-hidden="true">✓ </span>Earned</> : "Not yet"}</span>
              </p>
              <p className="badge__criteria">{b.criteria}</p>
              <progress aria-label={`${b.name} progress`} value={b.progress} max={b.target} />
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
