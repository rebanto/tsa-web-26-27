import { useDeferredValue, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { ArrowRight, Award, Check, ChevronDown, Flame, Zap } from "lucide-react";
import { LENS_LABELS, SECTIONS, SECTION_INFO, type Section } from "../../core/contracts/vocab";
import { ETHICS_STEP_XP, FACTUAL_CORRECT_XP } from "../../core/scoring";
import { completedLessons, completion, correctStreak, ethicsProfile, xpBreakdown } from "../../core/selectors";
import { getClientStore, useCanSaveProgress, useDemoAccount, useMineProgressEvents, useProgressEvents } from "../../core/client-store";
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
import { Button, buttonVariants } from "../ui/button";
import { cardClass } from "../ui/card";
import { Progress } from "../ui/progress";
import { cn } from "@/lib/utils";

export interface ProgressLesson {
  id: string;
  section: Section;
  title: string;
  branch?: string;
  url: string;
  checkIds: string[];
  finding?: string;
}

interface ProgressViewProps {
  lessons: ProgressLesson[];
  catalog: PuzzleSummary[];
  practice: RoutePuzzle[];
  initialEvents: ProgressEvent[];
}

function subscribePanel(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}

function currentPanel() {
  return location.hash === "#badges" || location.hash === "#puzzles" ? location.hash.slice(1) : "overview";
}

const link = "text-primary underline underline-offset-4";
const field = "w-full min-w-0 rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const blockTitle = "text-xl font-bold tracking-[-0.015em]";
const meta = "text-sm text-muted-foreground";

function Disclosure({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <details id={id} className="group border-t border-border open:pb-4" open={id === "backup" && !useCanSaveProgress() || undefined}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-semibold focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
        {title}<ChevronDown aria-hidden="true" className="size-4 shrink-0 group-open:rotate-180" />
      </summary>
      {children}
    </details>
  );
}

export function ProgressView({ lessons, catalog, practice, initialEvents }: ProgressViewProps) {
  const live = useProgressEvents(initialEvents);
  const events = useDeferredValue(live.events);
  const isSample = useDeferredValue(live.activeProfile) === "sample";
  const canSave = useCanSaveProgress();
  const demo = useDemoAccount();
  const plan = useLearningPlan();
  const start = isSample ? "beginning" : plan?.start ?? "beginning";
  const panel = useSyncExternalStore(subscribePanel, currentPanel, () => "overview");

  const planned = useMemo(() => planPath(lessons, start), [lessons, start]);
  const route = useMemo(() => learningRoute(planned, practice, events), [planned, practice, events]);
  const parts = useMemo(() => routeSections(route, (lesson) => lesson.section)
    .sort((a, b) => SECTIONS.indexOf(a.part) - SECTIONS.indexOf(b.part)), [route]);
  const here = route.current;
  const counts = completion(events, lessons);
  const lessonCount = SECTIONS.reduce((sum, section) => sum + counts[section].done, 0);
  const availableChecks = new Set([...WARMUP_CARDS.map((card) => card.id), ...lessons.flatMap((lesson) => lesson.checkIds)]);
  const answered = new Set(events.flatMap((event) =>
    (event.type === "check.answered" || event.type === "ethics.ruling") && availableChecks.has(event.checkId) ? [event.checkId] : [],
  )).size;
  const xp = xpBreakdown(events);
  const streak = correctStreak(events);
  const badges = computeBadges(events, { lessonIds: lessons.map((lesson) => lesson.id) });
  const earned = badges.filter((badge) => badge.earned);
  const profile = ethicsProfile(events);
  const attempts = useMemo(() => puzzleAttempts(events), [events]);
  const stats = useMemo(() => summarizePuzzles(attempts), [attempts]);
  const done = completedLessons(events);
  const notebook = lessons.flatMap((lesson) => done.has(lesson.id) && lesson.finding
    ? [{ id: lesson.id, title: lesson.title, url: lesson.url, finding: lesson.finding }]
    : []);

  return (
    <div className="min-w-0 space-y-8" data-ui>
      <header className="space-y-2">
        <h1 className="text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-5xl">Progress</h1>
        <p className="text-lg text-muted-foreground">
          {isSample ? "Sample student profile." : demo ? "Demo Student · Demo account saved in this browser." : "Guest · Progress saved in this browser."}
        </p>
      </header>
      {!isSample && !canSave && <p className={meta}>This browser can’t save progress. <a className={link} href="#backup">Make a backup code</a>.</p>}
      <nav className="flex flex-wrap items-center gap-2 border-b border-border pb-2" aria-label="Progress views">
        {["Overview", "Badges", "Puzzles"].map((name) => {
          const id = name.toLowerCase();
          return <a key={id} id={id} href={`#${id}`} aria-current={panel === id ? "page" : undefined}
            className={cn(buttonVariants({ variant: "ghost" }), "px-3 aria-[current=page]:bg-primary-wash aria-[current=page]:text-primary")}>{name}</a>;
        })}
        {!isSample && <Button variant="ghost" className="px-3 text-primary sm:ml-auto" onClick={() => live.store.setActive("sample")}>View sample</Button>}
      </nav>

      {panel === "overview" && <>
        <section aria-label="Progress totals" className="space-y-2">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Total XP" value={xp.total.toLocaleString("en-US")} icon={<Zap aria-hidden="true" className="size-4" />} earned={xp.total > 0} />
            <Stat label="Correct streak" value={streak} icon={<Flame aria-hidden="true" className="size-4" />} earned={streak > 0} />
            <Stat label="Lessons finished" value={`${lessonCount} / ${lessons.length}`} />
            <Stat label="Checks answered" value={`${answered} / ${availableChecks.size}`} />
          </dl>
          <Disclosure title="How XP counts">
            <div className={cn("space-y-2", meta)}>
              <p>{xp.factualRight} right first answers × {FACTUAL_CORRECT_XP} XP + {xp.rulings} rulings × {ETHICS_STEP_XP} XP.</p>
              <p>Only your first answer can earn XP. Ethics rulings earn XP for weighing the case.</p>
            </div>
          </Disclosure>
        </section>

        <section className={cn(cardClass.root, "flex flex-wrap items-center justify-between gap-4")} aria-label="Next stop">
          <div className="space-y-1">
            <p className={meta}>{here ? here.kind === "lesson" ? "Up next" : "Next practice" : "Done"}</p>
            <h2 className={blockTitle}>{here ? here.lesson.title : "Course complete"}</h2>
            {here?.kind === "practice" && <p className={meta}>{here.solved} of {here.total} puzzles solved</p>}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {here && <JumpToCurrent target={here.key}>Jump to stop</JumpToCurrent>}
            <a className={buttonVariants()} href={here?.href ?? "/puzzles/"}>
              {here?.kind === "lesson" ? "Open lesson" : here ? "Open practice" : "Play a puzzle"} <ArrowRight aria-hidden="true" />
            </a>
          </div>
        </section>

        <div className="grid gap-8 sm:grid-cols-2">
          <section className="space-y-3" aria-labelledby="progress-badges-title">
            <h2 id="progress-badges-title" className={blockTitle}>Skill badges</h2>
            {earned.length ? <ul className="flex flex-wrap gap-2">
              {earned.map(({ id, name }) => <li key={id} className="inline-flex items-center gap-2 rounded-full bg-reward-wash px-3 py-2 text-sm font-semibold text-reward-ink"><Award aria-hidden="true" className="size-4" />{name}</li>)}
            </ul> : <p className={meta}>Finish checks and cases to earn badges.</p>}
            <a className={buttonVariants({ variant: "outline" })} href="#badges">View all badges</a>
          </section>
          <section className="space-y-3" aria-labelledby="progress-ethics-title">
            <h2 id="progress-ethics-title" className={blockTitle}>Ethics profile</h2>
            {profile.rulings === 0 ? <p className={meta}>Make an Ethics ruling to see which lenses you used. <a className={link} href="/ethics/">Open Ethics</a>.</p> : <>
              <p className={meta}>New evidence changed your call in {profile.shifted} of {profile.rulings} rulings.</p>
              <ul className="divide-y divide-border">
                {profile.lenses.map(({ lens, count }) => <li className="flex justify-between gap-2 py-2 text-sm" key={lens}>{LENS_LABELS[lens]} <strong className="tabular-nums">{count}</strong></li>)}
              </ul>
            </>}
          </section>
        </div>

        <div>
          <Disclosure title="View notebook"><Notebook showBench={!isSample} entries={notebook} /></Disclosure>
          <Backup />
        </div>

        <section className="scroll-mt-20 space-y-4" id="modules" aria-labelledby="pv-route-title">
          <div>
            <h2 id="pv-route-title" className={blockTitle}>Your route</h2>
            {route.practice.total > 0 && <p className={meta}>Practice: {route.practice.solved} of {route.practice.puzzles} puzzles solved</p>}
          </div>
          <div className="grid min-w-0 gap-8 lg:grid-cols-3">
            {parts.map((part) => {
              const title = SECTION_INFO[part.part].name;
              return (
                <section key={part.part} className="min-w-0 space-y-3" aria-labelledby={`pv-route-${part.part}`}>
                  <div className="space-y-2">
                    <h3 id={`pv-route-${part.part}`} className="text-lg font-semibold"><a className={link} href={`/${part.part}/`}>{title}</a></h3>
                    <p className={meta}>{part.lessons.done} of {part.lessons.total} finished
                      {part.practice.total > 0 && <> · {part.practice.solved} of {part.practice.puzzles} puzzles solved</>}
                    </p>
                    <Progress label={`${title} completion`} value={part.lessons.done} max={part.lessons.total} />
                  </div>
                  <LearningRoute route={part} noun={lessonNoun(part.part)} label={`${title} route`} />
                </section>
              );
            })}
          </div>
        </section>
      </>}

      {panel === "badges" && <section className="space-y-3" aria-labelledby="pv-badges-title">
        <h2 id="pv-badges-title" className={blockTitle}>Skill badges</h2>
        <p className={meta}>{earned.length} of {badges.length} earned.</p>
        <ul className="divide-y divide-border">
          {badges.map((badge) => <li key={badge.id} className="grid items-center gap-3 py-4 sm:grid-cols-[1fr_2fr_1fr]">
            <div className="flex items-center gap-3">
              <span className={cn("grid size-10 shrink-0 place-items-center rounded-full bg-muted", badge.earned && "bg-reward-wash text-reward-ink")}>
                {badge.earned ? <Check className="size-5" aria-hidden="true" /> : <Award className="size-5" aria-hidden="true" />}
              </span>
              <strong>{badge.name}</strong>
            </div>
            <p className={meta}>{badge.criteria}</p>
            <div className="space-y-2">
              <p className={meta}>{badge.earned ? "Earned" : `${badge.progress} of ${badge.target} steps`}</p>
              <Progress label={badge.name} value={badge.progress} max={badge.target} />
            </div>
          </li>)}
        </ul>
      </section>}

      {panel === "puzzles" && <section className="space-y-4" aria-labelledby="progress-puzzle-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="progress-puzzle-title" className={blockTitle}>Puzzle record</h2>
          <a className={buttonVariants({ variant: "outline" })} href="/puzzles/stats/">View full stats</a>
        </div>
        {attempts.length ? <>
          <RatingChip rating={stats.rating} />
          <RatingHistoryChart attempts={attempts} /><PuzzleStats stats={stats} />
          <MatchArchive compact attempts={attempts} catalog={catalog} />
        </> : <p className={meta}>Play a puzzle to see your rating and matches here. <a className={link} href="/puzzles/">Find a puzzle</a>.</p>}
      </section>}
    </div>
  );
}

function Stat({ label, value, icon, earned }: { label: string; value: string | number; icon?: ReactNode; earned?: boolean }) {
  return <div className="min-w-0 space-y-1 rounded-xl bg-muted p-4">
    <dt className={cn("flex items-center gap-2", meta, earned && "text-reward-ink")}>{icon}{label}</dt>
    <dd className={cn("text-2xl font-bold tabular-nums", earned && "text-reward-ink")}>{value}</dd>
  </div>;
}

function Backup() {
  const store = getClientStore();
  const [code, setCode] = useState("");
  const [input, setInput] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const mine = useMineProgressEvents();

  const restore = () => {
    try {
      store.importCode(input);
      setInput("");
      setCode("");
      setMessage("Progress restored.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "That code didn’t work.");
    }
    setConfirm(false);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setMessage("Backup code copied.");
    } catch {
      const field = document.getElementById("backup-code") as HTMLTextAreaElement | null;
      field?.focus();
      field?.select();
    }
  };

  return <Disclosure id="backup" title="Back up progress">
    <p className={meta}>Use a code to move your saved answers to another browser.</p>
    <div className="mt-3 grid gap-4 sm:grid-cols-2">
      <div className="space-y-2">
        {code && <label className="block text-sm font-semibold">Your backup code
          <textarea id="backup-code" className={cn(field, "mt-2 font-mono")} readOnly rows={3} value={code} />
        </label>}
        <Button variant="outline" onClick={() => code ? void copy() : setCode(store.exportCode())}>{code ? "Copy code" : "Make backup code"}</Button>
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-semibold">Restore from a code
          <input className={cn(field, "mt-2")} value={input} autoComplete="off" spellCheck={false}
            onChange={(event) => { setInput(event.target.value); setConfirm(false); }} />
        </label>
        {confirm ? <div className="space-y-2">
          <p className={meta}>This replaces the progress saved in this browser.</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={restore}>Replace progress</Button>
            <Button variant="ghost" onClick={() => setConfirm(false)}>Cancel</Button>
          </div>
        </div> : <Button variant="outline" disabled={!input.trim()} onClick={() => {
          setMessage("");
          if (mine.length > 0) setConfirm(true);
          else restore();
        }}>Restore progress</Button>}
      </div>
    </div>
    <p className={cn("mt-2", meta)} role="status">{message}</p>
  </Disclosure>;
}
