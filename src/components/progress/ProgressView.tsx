/**
 * Progress: everything here is derived from the selected profile's saved
 * events (the demo or guest account, or the labeled sample student).
 * Overview: XP and level, lessons by part, the skill tree, what's next,
 * badges and the Ethics Profile, then the backup code. Badges and Puzzles are
 * hash views.
 */
import { useDeferredValue, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { ArrowRight, Award, Check, ChevronDown, Flame, Zap } from "lucide-react";
import { levelFor } from "../../core/levels";
import { BadgeMedal } from "./BadgeMedal";
import { LENS_LABELS, SECTIONS, SECTION_INFO, type Section } from "../../core/contracts/vocab";
import { ETHICS_STEP_XP, FACTUAL_CORRECT_XP } from "../../core/scoring";
import { completion, correctStreak, ethicsProfile, xpBreakdown } from "../../core/selectors";
import { getClientStore, useCanSaveProgress, useMineProgressEvents, useProgressEvents } from "../../core/client-store";
import type { ProgressEvent } from "../../core/contracts/events";
import { WARMUP_CARDS } from "../home/warmup-cards";
import { badges as computeBadges, type BadgeStatus } from "../../core/badges";
import { useLearningPlan } from "../../core/use-learning-plan";
import { planPath } from "../../core/onboarding";
import type { PuzzleSummary } from "../../core/puzzles/schema";
import { puzzleAttempts } from "../../core/puzzles/rating";
import { summarizePuzzles } from "../../core/puzzles/stats";
import { RatingChip } from "../puzzles/RatingChip";
import { RatingHistoryChart } from "../puzzles/RatingHistoryChart";
import { PuzzleStats } from "../puzzles/PuzzleStats";
import { MatchArchive } from "../puzzles/MatchArchive";
import { adaptiveRoute, learningRoute, type RoutePuzzle } from "../../core/learning-route";
import { engineTimeline, useEngineReady } from "../../core/engine/client";
import { Button, buttonVariants } from "../ui/button";
import { badgeVariants } from "../ui/badge";
import { cardClass } from "../ui/card";
import { Progress } from "../ui/progress";
import { cn } from "@/lib/utils";
import { firstActivity } from "../../core/store";
import { ProfileHeader } from "./ProfileHeader";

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

interface ProgressViewProps {
  /** The lessons that count on this build: the same list the header counts. */
  lessons: ProgressLesson[];
  catalog: PuzzleSummary[];
  /** Puzzles for the route's practice stops: id, lesson URL and rating only. */
  practice: RoutePuzzle[];
  /** What the page shows before the browser's own progress loads (the demo account). */
  initialEvents: ProgressEvent[];
  children?: ReactNode;
}

type Panel = "overview" | "badges" | "puzzles";
const PANELS: { id: Panel; name: string }[] = [
  { id: "overview", name: "Overview" },
  { id: "badges", name: "Badges" },
  { id: "puzzles", name: "Puzzles" },
];

function subscribePanel(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}
function currentPanel(): Panel {
  return location.hash === "#badges" || location.hash === "#puzzles" ? (location.hash.slice(1) as Panel) : "overview";
}

const noSubscribe = () => () => {};
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const link = "font-semibold text-primary underline-offset-4 hover:underline";
const field = "w-full min-w-0 rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const blockTitle = "text-xl font-bold tracking-[-0.015em] text-balance";
const meta = "text-sm text-muted-foreground";

/** Badges this browser has already celebrated, so a new one pops once. */
const SEEN_KEY = "progress:v1:seen-badges";
let seenAtLoad: string | undefined;
/** Read once per page load: badges seen before this visit. */
function readSeen(): string {
  if (seenAtLoad === undefined) {
    try {
      seenAtLoad = localStorage.getItem(SEEN_KEY) ?? "";
    } catch {
      seenAtLoad = "*"; // Storage blocked: never celebrate, keep the badges.
    }
  }
  return seenAtLoad;
}
function useNewBadges(earned: string[], enabled: boolean): Set<string> {
  const seenText = useSyncExternalStore(noSubscribe, readSeen, () => "*");
  const key = earned.join(" ");
  useEffect(() => {
    if (!enabled || !key || seenText === "*") return;
    try {
      const seen = new Set(seenText.split(" ").filter(Boolean));
      localStorage.setItem(SEEN_KEY, [...new Set([...seen, ...key.split(" ")])].join(" "));
    } catch {
      // Storage blocked: nothing to remember.
    }
  }, [key, enabled, seenText]);
  if (!enabled || seenText === "*") return new Set();
  const seen = new Set(seenText.split(" "));
  return new Set(earned.filter((id) => !seen.has(id)));
}

function Disclosure({ id, title, open, children }: { id?: string; title: string; open?: boolean; children: ReactNode }) {
  return (
    <details id={id} className="group scroll-mt-20 border-t border-border" open={open || undefined}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 transition-transform duration-200 ease-out group-open:rotate-180" />
      </summary>
      <div className="pb-6">{children}</div>
    </details>
  );
}

export function ProgressView({ lessons, catalog, practice, initialEvents, children }: ProgressViewProps) {
  const live = useProgressEvents(initialEvents);
  // Switching profiles replaces most of this page; deferring lets the tap's
  // own feedback (header, sample ribbon) paint first.
  const events = useDeferredValue(live.events);
  const isSample = useDeferredValue(live.activeProfile) === "sample";
  const canSave = useCanSaveProgress();
  const plan = useLearningPlan();
  const start = isSample ? "beginning" : plan?.start ?? "beginning";
  const panel = useSyncExternalStore(subscribePanel, currentPanel, () => "overview" as Panel);

  const planned = useMemo(() => planPath(lessons, start), [lessons, start]);
  const engineReady = useEngineReady();
  const route = useMemo(() => {
    // Your own path is the adaptive engine's; the sample student keeps the plain course order.
    const engine = isSample || !engineReady ? null : engineTimeline(events);
    return engine ? adaptiveRoute(lessons, practice, events, engine.final, engine.catalog.labels) : learningRoute(planned, practice, events);
  }, [planned, practice, events, isSample, lessons, engineReady]);
  const here = route.current;
  const summary = useMemo(() => {
    const counts = completion(events, lessons);
    const availableChecks = new Set([...WARMUP_CARDS.map((card) => card.id), ...lessons.flatMap((lesson) => lesson.checkIds)]);
    return {
      counts,
      lessonsDone: SECTIONS.reduce((sum, section) => sum + counts[section].done, 0),
      checks: availableChecks.size,
      answered: new Set(events.flatMap((event) =>
        (event.type === "check.answered" || event.type === "ethics.ruling") && availableChecks.has(event.checkId) ? [event.checkId] : [],
      )).size,
      xp: xpBreakdown(events),
      streak: correctStreak(events),
      badges: computeBadges(events, { lessonIds: lessons.map((lesson) => lesson.id) }),
      profile: ethicsProfile(events),
    };
  }, [events, lessons]);
  const { lessonsDone, xp, streak, badges, profile } = summary;
  const earned = badges.filter((badge) => badge.earned);
  const fresh = useNewBadges(earned.map((badge) => badge.id), !isSample);
  const attempts = useMemo(() => puzzleAttempts(events), [events]);
  const stats = useMemo(() => summarizePuzzles(attempts), [attempts]);
  const isEmpty = events.length === 0 && !isSample;
  const level = levelFor(xp.total);

  return (
    <div className="flex min-w-0 flex-col gap-10 sm:gap-12" data-ui>
      <ProfileHeader store={live.store} sample={isSample} firstAt={firstActivity(events)} />
      {!isSample && !canSave && (
        <p className={meta}>This browser can't save progress. <a className={link} href="#backup">Make a backup code</a> before you leave.</p>
      )}

      <nav className="-mt-4 flex flex-wrap items-center gap-1 border-b border-border pb-2" aria-label="Progress views">
        {PANELS.map(({ id, name }) => (
          <a key={id} id={id} href={`#${id}`} aria-current={panel === id ? "page" : undefined}
            className={cn(buttonVariants({ variant: "ghost" }), "px-3 text-muted-foreground aria-[current=page]:bg-primary-wash aria-[current=page]:text-primary")}>{name}</a>
        ))}
        {!isSample && (
          <Button variant="ghost" className="ml-auto px-3" onClick={() => live.store.setActive("sample")}>View sample</Button>
        )}
      </nav>

      {panel === "overview" && <>
        <section aria-label="Totals" className="flex flex-col gap-3">
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label={isSample ? "Sample XP" : "Total XP"} icon={<Zap aria-hidden="true" className="size-4" />} earned={xp.total > 0}
              value={<>{xp.total.toLocaleString("en-US")}<span className="ml-1 text-base font-semibold">XP</span></>} note={`Level ${level.level.n} · ${level.level.name}`} />
            <Stat label="Right in a row" icon={<Flame aria-hidden="true" className="size-4" />} earned={streak.current > 0}
              value={streak.current} note={`Best ${streak.best}`} />
            <Stat label="Lessons done" icon={<Check aria-hidden="true" className="size-4" />} earned={lessonsDone > 0}
              value={<>{lessonsDone}<span className="ml-1 text-base font-semibold text-muted-foreground">/ {lessons.length}</span></>}
              note={`${summary.answered} of ${summary.checks} checks answered`} />
            <Stat label="Badges" icon={<Award aria-hidden="true" className="size-4" />} earned={earned.length > 0}
              value={<>{earned.length}<span className="ml-1 text-base font-semibold text-muted-foreground">/ {badges.length}</span></>} />
          </dl>
          <div className="flex flex-col gap-2 rounded-xl bg-card p-4 shadow-card sm:flex-row sm:items-center sm:gap-5 sm:px-5">
            <p className="flex shrink-0 items-baseline gap-2">
              <span className="font-display text-2xl font-bold tracking-[-0.02em] tabular-nums">Level {level.level.n}</span>
              <span className="font-semibold text-reward-ink">{level.level.name}</span>
            </p>
            {level.next ? <>
              <Progress className="flex-1" label={`XP toward level ${level.next.n}`} value={level.into} max={level.span} tone="reward" />
              <span className={cn(meta, "shrink-0 tabular-nums")}>{(level.span - level.into).toLocaleString("en-US")} XP to {level.next.name}</span>
            </> : <span className={meta}>Top level. Nice work.</span>}
          </div>
          <details className="group text-sm">
            <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1 font-semibold text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
              How XP counts <ChevronDown aria-hidden="true" className="size-4 transition-transform duration-200 ease-out group-open:rotate-180" />
            </summary>
            <div className="flex max-w-[42rem] flex-col gap-1 text-muted-foreground">
              <p className="tabular-nums">{plural(xp.factualRight, "right first answer")} × {FACTUAL_CORRECT_XP} + {plural(xp.rulings, "ruling")} × {ETHICS_STEP_XP} = {xp.total} XP.</p>
              <p>Only your first answer to a check can earn XP. Every Ethics ruling earns XP, whatever you decide.</p>
              <p>{level.next ? `Level ${level.next.n}, ${level.next.name}, starts at ${level.next.from.toLocaleString("en-US")} XP.` : "You've reached the top level."}</p>
            </div>
          </details>
        </section>

        <section className="grid gap-4" aria-labelledby="pv-parts-title">
          <h2 id="pv-parts-title" className={blockTitle}>Lessons by section</h2>
          <ul className="grid gap-3 md:grid-cols-3">
            {SECTIONS.map((section) => {
              const { done, total } = summary.counts[section];
              return (
                <li key={section} data-section={section} className="grid gap-2 rounded-xl bg-card p-4 shadow-card">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <a className="font-semibold text-section-ink underline-offset-4 hover:underline" href={`/${section}/`}>{SECTION_INFO[section].name}</a>
                    <span className={cn(meta, "tabular-nums")}>{done} / {total}</span>
                  </div>
                  {total > 0 && <Progress label={`${SECTION_INFO[section].name} lessons done`} value={done} max={total} tone="section" />}
                </li>
              );
            })}
          </ul>
        </section>

        {children}

        <section className={cn(cardClass.root, "flex-row flex-wrap items-center justify-between gap-4")} aria-labelledby="pv-next-title">
          <div className="flex min-w-0 flex-col gap-1">
            <p className={meta}>{here ? (here.kind === "lesson" ? "Up next" : here.kind === "practice" ? "Practice" : "Added for you") : "All done"}</p>
            <h2 id="pv-next-title" className="text-lg font-semibold text-balance">
              {here ? (here.kind === "practice" ? `Practice: ${here.lesson.title}` : here.kind === "lesson" ? here.lesson.title : `${here.kind === "repair" ? "Repair" : "Review"}: ${here.topic}`) : "You finished the course"}
            </h2>
            {here?.kind === "practice" && <p className={meta}>{here.solved} of {plural(here.total, "puzzle")} solved</p>}
            {here?.reason && <p className={cn(meta, "max-w-[40rem]")}>{here.reason} <a className={link} href="/path/">See your path</a></p>}
            {isEmpty && <p className={meta}>Finish a lesson to mark your first stop.</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a className={buttonVariants()} href={here?.href ?? "/puzzles/"}>
              {here?.kind === "lesson" ? (here.started ? "Continue lesson" : "Start lesson") : here ? "Start practice" : "Play a puzzle"} <ArrowRight aria-hidden="true" />
            </a>
          </div>
        </section>

        <div className="grid gap-10 md:grid-cols-2 md:gap-12">
          <section className="flex flex-col gap-4" aria-labelledby="pv-badges-title">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="pv-badges-title" className={blockTitle}>Badges</h2>
              <a className={cn(link, "text-sm")} href="#badges">See all {badges.length}</a>
            </div>
            {earned.length ? (
              <ul className="flex flex-wrap gap-2">
                {earned.map(({ id, name }) => (
                  <li key={id} className={cn("inline-flex min-h-11 items-center gap-2 rounded-full bg-card py-1 pr-3.5 pl-1 text-sm font-semibold shadow-card", fresh.has(id) && "animate-pop")}>
                    <BadgeMedal badge={badges.find((b) => b.id === id)!} earned size="sm" />{name}
                    {fresh.has(id) && <span className="text-xs">New</span>}
                  </li>
                ))}
              </ul>
            ) : <p className={meta}>Get a lesson's checks right on your first try to earn a badge.</p>}
            <NextBadge badges={badges} />
          </section>

          <section className="flex flex-col gap-4" aria-labelledby="pv-ethics-title">
            <h2 id="pv-ethics-title" className={blockTitle}>Ethics profile</h2>
            {profile.rulings === 0 ? (
              <p className={meta}>Make a ruling in an <a className={link} href="/ethics/">Ethics case</a> to see which factors you considered.</p>
            ) : <>
              <p className={meta}>You changed your ruling after new evidence in {profile.shifted} of {plural(profile.rulings, "ruling")}.</p>
              <ul className="flex flex-col gap-3">
                {profile.lenses.map(({ lens, count }) => (
                  <li key={lens} className="grid grid-cols-[minmax(0,9rem)_1fr_2rem] items-center gap-3 text-sm">
                    <span className="truncate">{LENS_LABELS[lens]}</span>
                    <span className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                      <span className="block h-full rounded-full bg-input" style={{ width: `${(count / profile.rulings) * 100}%` }} />
                    </span>
                    <span className="text-right font-semibold tabular-nums">{count}<span className="sr-only"> of {profile.rulings} rulings</span></span>
                  </li>
                ))}
              </ul>
            </>}
          </section>
        </div>

        <div className="flex flex-col">
          <Backup open={!isSample && !canSave} />
        </div>
      </>}

      {panel === "badges" && <section className="flex flex-col gap-4" aria-labelledby="pv-all-badges-title">
        <div className="flex flex-col gap-1">
          <h2 id="pv-all-badges-title" className={blockTitle}>Badges</h2>
          <p className={meta}>{earned.length} of {badges.length} earned. Each one rewards understanding, not time spent.</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {badges.map((badge) => (
            <li key={badge.id} className={cn(cardClass.root, "flex-row items-start gap-4 p-4 sm:p-5", fresh.has(badge.id) && "animate-pop")}>
              <BadgeMedal badge={badge} earned={badge.earned} />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold">{badge.name}</h3>
                  <span className={badgeVariants({ variant: badge.earned ? "reward" : "outline" })}>{badge.earned ? "Earned" : "Locked"}</span>
                </div>
                <p className={meta}>{badge.criteria}</p>
                {!badge.earned && <div className="flex items-center gap-3">
                  <Progress className="flex-1" label={`${badge.name}: ${badge.progress} of ${badge.target}`} value={badge.progress} max={badge.target} />
                  <span className={cn(meta, "tabular-nums")}>{badge.progress} / {badge.target}</span>
                </div>}
              </div>
            </li>
          ))}
        </ul>
      </section>}

      {panel === "puzzles" && <section className="flex flex-col gap-4" aria-labelledby="pv-puzzle-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="pv-puzzle-title" className={blockTitle}>Puzzle record</h2>
          <a className={buttonVariants({ variant: "outline" })} href="/puzzles/stats/">See full stats</a>
        </div>
        {attempts.length ? <>
          <RatingChip rating={stats.rating} />
          <RatingHistoryChart attempts={attempts} />
          <PuzzleStats stats={stats} />
          <MatchArchive compact attempts={attempts} catalog={catalog} />
        </> : <p className={meta}>Nothing yet. <a className={link} href="/puzzles/">Play a puzzle</a> to start your rating.</p>}
      </section>}
    </div>
  );
}

function Stat({ label, value, icon, earned, note }: { label: string; value: ReactNode; icon: ReactNode; earned: boolean; note?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-xl bg-muted p-4">
      <dt className={cn("flex items-center gap-2 text-sm font-semibold", earned ? "text-reward-ink" : "text-muted-foreground")}>{icon}{label}</dt>
      <dd className="text-3xl font-bold tabular-nums tracking-[-0.02em]">{value}</dd>
      {note && <dd className="text-xs text-muted-foreground tabular-nums">{note}</dd>}
    </div>
  );
}

/** The closest badge not yet earned, so there's always one thing to aim for. */
function NextBadge({ badges }: { badges: BadgeStatus[] }) {
  const next = badges.filter((b) => !b.earned).sort((a, b) => b.progress / b.target - a.progress / a.target)[0];
  if (!next) return null;
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-muted p-4">
      <p className="text-sm"><span className="font-semibold">Closest: {next.name}.</span> <span className="text-muted-foreground">{next.criteria}</span></p>
      <Progress label={`${next.name}: ${next.progress} of ${next.target}`} value={next.progress} max={next.target} />
    </div>
  );
}


/* ---------- Backup and restore ---------- */

function Backup({ open }: { open: boolean }) {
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
      setMessage(error instanceof Error ? error.message : "That code didn't work.");
    }
    setConfirm(false);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setMessage("Code copied.");
    } catch {
      const area = document.getElementById("backup-code") as HTMLTextAreaElement | null;
      area?.focus();
      area?.select();
    }
  };

  return (
    <Disclosure id="backup" title="Back up or move progress" open={open}>
      <p className={cn(meta, "max-w-[42rem]")}>Make a code here, then paste it in another browser. It holds your own answers, never the sample.</p>
      <div className="mt-4 grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col items-start gap-2">
          <h3 className="text-sm font-semibold">Make a code</h3>
          {code && <>
            <label htmlFor="backup-code" className="sr-only">Your backup code</label>
            <textarea id="backup-code" className={cn(field, "font-mono")} readOnly rows={3} value={code} onFocus={(e) => e.target.select()} />
          </>}
          <Button variant="outline" onClick={() => (code ? void copy() : setCode(store.exportCode()))}>{code ? "Copy code" : "Make backup code"}</Button>
        </div>
        <div className="flex flex-col items-start gap-2">
          <label htmlFor="import-code" className="text-sm font-semibold">Restore from a code</label>
          <input id="import-code" className={field} value={input} autoComplete="off" spellCheck={false}
            onChange={(event) => { setInput(event.target.value); setConfirm(false); }} />
          {confirm ? (
            <div className="flex flex-col gap-2" role="alert">
              <p className={meta}>This replaces the progress in this browser ({plural(mine.filter((e) => e.type === "lesson.completed").length, "lesson")} done).</p>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={restore}>Replace progress</Button>
                <Button variant="ghost" onClick={() => setConfirm(false)}>Keep mine</Button>
              </div>
            </div>
          ) : (
            <Button variant="outline" disabled={!input.trim()} onClick={() => {
              setMessage("");
              if (mine.length > 0) setConfirm(true);
              else restore();
            }}>Restore progress</Button>
          )}
        </div>
      </div>
      <p className={cn("mt-3", meta)} role="status">{message}</p>
    </Disclosure>
  );
}
