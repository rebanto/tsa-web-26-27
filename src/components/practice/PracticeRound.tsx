/**
 * cspell:ignore noninteractive
 * Mixed Practice (WP9): short rounds of factual checks you've already answered
 * in lessons, mixed across sections.
 * Rules (learning-rules.md, "Mixed Practice"):
 * - only checks with a first answer in their lesson, so a round never shows a
 *   lesson's answer before your scored try and never completes a lesson
 * - Practice answers count toward the round. Each item records the first try,
 *   and "Try again" stays available for learning.
 *
 * The checks render through the lesson check engine (CheckBody) inside a
 * PracticeMode provider, so they look and work exactly like lesson checks,
 * keys included. Focus moves to each new item and then to the summary.
 */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import type { Check } from "../../core/contracts/checks";
import type { Section } from "../../core/contracts/vocab";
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
import { ChevronDown } from "lucide-react";
import { Button, buttonVariants } from "../ui/button";
import { Badge } from "../ui/badge";
import { cardClass } from "../ui/card";
import { ResultMark } from "../bench/parts";
import { textClass } from "../puzzles/fields";
import { cn } from "@/lib/utils";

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
  const { activeProfile, store } = useProgressEvents();
  // Saved answers only exist in the browser: render a neutral state until then.
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const [round, setRound] = useState<Round | null>(null);
  const recorded = useRef(new Set<string>());
  const cardRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);

  const roundAt = round?.at;
  const recorder = useMemo<PracticeRecorder>(
    () => ({
      record: (check, lessonId, correct) => {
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
    return <p data-ui className="text-muted-foreground">Loading your saved answers…</p>;
  }

  if (activeProfile === "sample") return <div data-ui className="flex flex-col items-start gap-3 rounded-xl bg-muted p-5">
    <p className="text-foreground">You're viewing the sample student. Review uses your own answers.</p>
    <Button variant="outline" onClick={() => store.setActive("mine")}>Switch to my progress</Button>
  </div>;
  if (round && !round.done) {
    const item = round.items[round.index]!;
    const results = new Map(practiceAnswers(events).filter((a) => a.round === round.at).map((a) => [a.checkId, a.correct]));
    const last = round.index + 1 === round.items.length;
    return (
      <PracticeMode.Provider value={recorder}>
        <div className="flex flex-col gap-4">
          <ol data-ui className="flex gap-1.5" aria-hidden="true">
            {round.items.map((it, i) => {
              const result = results.get(it.checkId);
              return (
                <li key={it.checkId} className={cn(
                  "h-2 flex-1 rounded-full transition-colors duration-200",
                  result === true ? "bg-ok" : result === false ? "bg-bad" : i === round.index ? "bg-primary" : "bg-muted",
                )} />
              );
            })}
          </ol>
          <div
            key={item.checkId}
            ref={cardRef}
            className="check-card"
            role="group"
            aria-labelledby={`practice-kicker-${item.checkId}`}
            tabIndex={-1}
          >
            <p className="check-card__kicker" id={`practice-kicker-${item.checkId}`}>
              {round.index + 1} of {round.items.length} · {item.lessonTitle}
            </p>
            <CheckBody
              check={item.check}
              lessonId={item.lessonId}
              sources={item.sources}
              onDone={() => {}}
              onNext={next}
              nextLabel={last ? "See your round" : "Next check"}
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

  const pool = practicePool(items, events);
  const missed = pool.filter((i) => practiceStatus(i.checkId, events).reason === "missed").length;
  const overall = practiceRecord(events);
  const done = completedLessons(events);
  const startHere = path.find((l) => !done.has(l.id)) ?? path[0];

  return (
    <div data-ui className="flex max-w-[42rem] flex-col gap-6">
      {pool.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-xl bg-muted p-5">
          <h2 className="text-lg font-semibold text-foreground">Nothing to review yet</h2>
          <p className="text-muted-foreground">Answer checks in a lesson. They show up here to practice.</p>
          {startHere && (
            <a className={buttonVariants()} href={startHere.url}>
              {done.size === 0 ? "Start" : "Continue"}: {startHere.title}
            </a>
          )}
        </div>
      ) : (
        <div className={cardClass.root}>
          <p className="flex items-baseline gap-2">
            <span className="text-4xl font-bold tracking-[-0.02em] tabular-nums text-foreground">{pool.length}</span>
            <span className="text-lg font-semibold text-muted-foreground">{pool.length === 1 ? "check" : "checks"} ready</span>
          </p>
          <p className="text-muted-foreground">
            A round mixes up to {ROUND_SIZE} checks from across the course{missed > 0 ? `, starting with the ${missed} you missed` : ""}.
          </p>
          <Button className="w-full sm:w-fit" onClick={start}>Start a round of {Math.min(ROUND_SIZE, pool.length)}</Button>
          {overall.answered > 0 && (
            <p className="border-t border-border pt-3 text-sm text-muted-foreground">
              So far: {plural(overall.rounds, "round")}, {plural(overall.answered, "answer")}, {overall.correct} right.
            </p>
          )}
        </div>
      )}
      <HowPracticeCounts />
    </div>
  );
}

function HowPracticeCounts() {
  return (
    <details className="group border-y border-border">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 font-semibold text-foreground [&::-webkit-details-marker]:hidden">
        How review counts
        <ChevronDown className="size-4 text-muted-foreground transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
      </summary>
      <dl className="flex flex-col gap-3 pb-4 text-[0.9375rem]">
        <div><dt className="font-semibold text-foreground">XP</dt><dd className="text-muted-foreground">You earn XP only for the first answer you get right in the lesson.</dd></div>
        <div><dt className="font-semibold text-foreground">Which checks</dt><dd className="text-muted-foreground">Only factual checks you've already answered. So review never gives away an answer or finishes a lesson for you.</dd></div>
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
  const fixed = fixedInRound(events, round.at).length;
  const tries = new Map(practiceAnswers(events).filter((a) => a.round === round.at).map((a) => [a.checkId, a]));
  const anyAgain = practicePool(items, events).length > 0;

  return (
    <section data-ui className="flex max-w-[42rem] flex-col gap-6" aria-labelledby="practice-summary-title">
      <div className={cn(cardClass.root, "items-center text-center")}>
        <h2 id="practice-summary-title" className="text-sm font-semibold text-muted-foreground outline-none" tabIndex={-1} ref={headingRef}>
          Round done
        </h2>
        <p className="flex items-baseline gap-1">
          <strong className="animate-pop text-6xl font-bold tracking-[-0.03em] tabular-nums text-foreground">{thisRound.correct}</strong>
          <span className="text-2xl font-semibold text-muted-foreground">/{thisRound.answered}</span>
        </p>
        <p className="text-muted-foreground">right this round</p>
        {fixed > 0 && <Badge variant="reward" className="animate-pop text-sm">{fixed} missed in a lesson, right now</Badge>}
        <div className="flex flex-col gap-2 sm:flex-row">
          {anyAgain && <Button onClick={onAgain}>Another round</Button>}
          <a className={buttonVariants({ variant: anyAgain ? "outline" : "default" })} href="/profile/">Back to My profile</a>
        </div>
      </div>

      <ol className="flex flex-col border-t border-border">
        {round.items.map((item) => {
          const t = tries.get(item.checkId);
          return (
            <li key={item.checkId} className="flex items-start gap-3 border-b border-border py-3">
              {t ? <ResultMark ok={t.correct} /> : (
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-sm text-muted-foreground"><span aria-hidden="true">?</span><span className="sr-only">Not answered</span></span>
              )}
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-foreground">{item.check.prompt}</span>
                <a className={cn(textClass.link, "text-sm")} href={item.lessonUrl}>{item.lessonTitle}</a>
              </span>
            </li>
          );
        })}
      </ol>
      <p className="text-sm text-muted-foreground">Review earns no XP. XP comes from your first answer in each lesson.</p>
    </section>
  );
}
