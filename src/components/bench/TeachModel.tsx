// cspell:words geirhos
/**
 * Teach the Model (/bench/teach/): label reviews, watch a real Naive Bayes
 * model learn from them, test it on new reviews, find the shortcut it took,
 * then fix it with counterexamples or reviews of your own.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { clues, correctCount, LABEL_NAME, quiz, ready, strongestShortcut, train, type Example, type Label, type Model } from "../../core/bench/teach";
import { FIX_DECK, QUIZ_DECK, SHORTCUT_WORDS, TEACH_DECK } from "../../core/bench/teach-decks";
import { ChevronDown, RotateCcw, Undo2 } from "lucide-react";
import { BENCH_KEYS, ClueChart, JudgedReview, LABEL_MARK, LabelTag, saveScore } from "./parts";
import { Button, buttonVariants } from "../ui/button";
import { Badge } from "../ui/badge";
import { HowToPlay, RulesButton } from "../ui/game-rules";
import { teachBobRules } from "../../core/game-rules";
import { cardClass } from "../ui/card";
import { fieldClass, textClass } from "../puzzles/fields";
import { cn } from "@/lib/utils";

interface Taught extends Example {
  /** "deck" for our made-up cards, "own" for reviews the visitor wrote. */
  from: "deck" | "own";
}

const MAX_OWN = 120;
const RULES = teachBobRules({ taught: TEACH_DECK.length, tests: QUIZ_DECK.length });

function LabelButtons({ onLabel }: { onLabel: (label: Label) => void }) {
  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key !== "p" && key !== "n") return;
    event.preventDefault();
    onLabel(key === "p" ? "pos" : "neg");
  }
  return (
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Label this review">
      {(["pos", "neg"] as const).map((label) => (
        <Button key={label} variant="outline" className="h-12 pointer-fine:h-11" aria-keyshortcuts={label === "pos" ? "P" : "N"} onClick={() => onLabel(label)} onKeyDown={onKeyDown}>
          <span aria-hidden="true" className="text-lg leading-none">{LABEL_MARK[label]}</span>
          {LABEL_NAME[label]}
          <kbd aria-hidden="true" className="hidden pointer-fine:inline-grid">{label === "pos" ? "P" : "N"}</kbd>
        </Button>
      ))}
    </div>
  );
}

/** Bob: the friendly face on the model. Every line is read from the model's real state. */
function BobFace() {
  return (
    <svg viewBox="0 0 48 48" className="size-12 shrink-0" aria-hidden="true">
      <circle cx="24" cy="26" r="19" fill="var(--primary-wash)" stroke="var(--foreground)" strokeWidth="2" />
      <path d="M9 17 L24 9 L39 17 L24 24 Z" fill="var(--foreground)" />
      <path d="M36 17 V24" stroke="var(--foreground)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="18" cy="27" r="2.4" fill="var(--foreground)" />
      <circle cx="30" cy="27" r="2.4" fill="var(--foreground)" />
      <path d="M17 34 Q24 39 31 34" fill="none" stroke="var(--foreground)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function bobLine({ taught, model, canTest, stage, score, total, tests, changed, shortcut }: {
  taught: number; model: Model; canTest: boolean; stage: "teach" | "test" | "fix"; score: number | null; total: number;
  tests: number; changed: boolean; shortcut?: { word: string; pos: number; neg: number };
}): string {
  if (taught === 0) return "Hi, I'm Bob. I don't know any words yet. Label a review and I'll start counting them.";
  if (changed) return "You taught me something new. Test me again?";
  if (score !== null) {
    if (score === total) return tests > 1 ? `${score} of ${total}! The food words don't fool me now.` : `${score} of ${total}. I got every one.`;
    if (shortcut) return `I got ${score} of ${total}. I thought “${shortcut.word}” meant ${shortcut.pos > shortcut.neg ? "Positive" : "Negative"}. Can you show me I'm wrong?`;
    return `I got ${score} of ${total}. Teach me a few more?`;
  }
  if (stage === "test") return `I've read all of them. Test me on reviews I haven't seen.`;
  if (!canTest) return "Got it. Show me the other label too, so I can compare.";
  const top = clues(model)[0];
  return top && Math.abs(top.weight) > 1e-9
    ? `So far, “${top.word}” sounds ${top.weight > 0 ? "Positive" : "Negative"} to me.`
    : "I'm counting words. Nothing stands out yet.";
}

export function TeachModel({ referencesHref = "/references/" }: { referencesHref?: string }) {
  const [taught, setTaught] = useState<Taught[]>([]);
  const [tests, setTests] = useState<number[]>([]);
  const [testedAt, setTestedAt] = useState<number | null>(null);
  const [own, setOwn] = useState("");
  const [announce, setAnnounce] = useState("");
  const scoreRef = useRef<HTMLHeadingElement>(null);
  const testRef = useRef<HTMLButtonElement>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  const focusScore = useRef(false);

  const model = useMemo(() => train(taught), [taught]);
  const canTest = ready(model);
  // Results always describe the model as it was when last tested.
  const testedModel = useMemo(() => (testedAt !== null ? train(taught.slice(0, testedAt)) : null), [taught, testedAt]);
  const results = useMemo(() => (testedModel && ready(testedModel) ? quiz(testedModel, QUIZ_DECK) : null), [testedModel]);
  const changedSinceTest = testedAt !== null && taught.length !== testedAt;

  const deckDone = taught.filter((t) => t.from === "deck" && t.id.startsWith("t")).length;
  const nextTeach = TEACH_DECK[deckDone];
  const fixDone = taught.filter((t) => t.id.startsWith("f")).length;
  const nextFix = tests.length > 0 ? FIX_DECK[fixDone] : undefined;
  const current = nextTeach ?? nextFix;
  const stage: "teach" | "test" | "fix" = nextTeach ? "teach" : tests.length === 0 ? "test" : "fix";
  const focusTest = useRef(false);

  const label = useCallback((example: Example, chosen: Label, from: Taught["from"] = "deck") => {
    setTaught((list) => [...list, { ...example, label: chosen, from }]);
    setAnnounce(`Taught as ${LABEL_NAME[chosen]}.`);
  }, []);

  const runTest = useCallback(() => {
    if (nextTeach || !canTest) return;
    const score = correctCount(quiz(model, QUIZ_DECK));
    setTestedAt(taught.length);
    setTests((list) => [...list, score]);
    saveScore(BENCH_KEYS.teach, score, QUIZ_DECK.length);
    setAnnounce(`Bob got ${score} of ${QUIZ_DECK.length} new reviews right.`);
    focusScore.current = true;
  }, [nextTeach, canTest, model, taught.length]);

  useEffect(() => {
    if (focusScore.current) {
      focusScore.current = false;
      scoreRef.current?.focus({ preventScroll: true });
      scoreRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [tests.length]);

  useEffect(() => {
    if (!focusTest.current || current) return;
    focusTest.current = false;
    if (canTest) testRef.current?.focus();
    else undoRef.current?.focus();
  }, [current, canTest]);

  const addOwn = (chosen: Label) => (event?: { preventDefault(): void }) => {
    event?.preventDefault();
    const text = own.trim().slice(0, MAX_OWN);
    if (!text) return;
    label({ id: `own-${taught.length}`, text, label: chosen }, chosen, "own");
    setOwn("");
  };

  const undo = () => {
    const next = taught.slice(0, -1);
    if (testedAt !== null && next.length < testedAt) setTestedAt(null);
    setTaught(next);
    setAnnounce("Removed the last example.");
  };

  const reset = () => {
    setTaught([]);
    setTests([]);
    setTestedAt(null);
    setOwn("");
    setAnnounce("Started over. Bob forgot everything.");
  };

  const score = results ? correctCount(results) : null;
  const ourLabel = new Map([...TEACH_DECK, ...FIX_DECK].map((e) => [e.id, e.label]));
  const flipped = taught.slice(0, testedAt ?? 0).filter((t) => t.from === "deck" && ourLabel.get(t.id) !== t.label).length;
  const shortcut = testedModel ? strongestShortcut(testedModel, SHORTCUT_WORDS) : undefined;

  const steps = [
    { id: "teach", name: "Teach", done: !nextTeach },
    { id: "test", name: "Test", done: tests.length > 0 },
    { id: "fix", name: "Fix", done: false },
  ] as const;

  const says = bobLine({ taught: taught.length, model, canTest, stage, score, total: QUIZ_DECK.length, tests: tests.length, changed: changedSinceTest, shortcut });

  return (
    <div data-ui className="flex flex-col gap-6">
      <div className="flex items-start gap-3">
        <BobFace />
        <p key={says} className="animate-fade-up relative rounded-xl rounded-tl-sm bg-card px-4 py-3 text-[0.9375rem] text-foreground shadow-card">
          <span className="sr-only">Bob says: </span>{says}
        </p>
      </div>
      {taught.length === 0 && <HowToPlay rules={RULES} />}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
      <ol className="flex items-center gap-2 text-sm font-semibold" aria-label="Steps">
        {steps.map((step, i) => (
          <li key={step.id} aria-current={stage === step.id ? "step" : undefined}
            className={cn("flex items-center gap-2", stage === step.id ? "text-foreground" : "text-muted-foreground")}>
            {i > 0 && <span aria-hidden="true" className="h-px w-6 bg-border-strong" />}
            <span aria-hidden="true" className={cn(
              "inline-flex size-6 items-center justify-center rounded-full text-xs tabular-nums",
              step.done ? "bg-reward-wash text-reward-ink" : stage === step.id ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
            )}>{step.done ? "✓" : i + 1}</span>
            {step.name}
            {step.done && <span className="sr-only"> (done)</span>}
          </li>
        ))}
      </ol>
      <RulesButton rules={RULES} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className={cardClass.root} aria-labelledby="bn-examples-title">
          <h2 id="bn-examples-title" className={cardClass.title}>Teach Bob</h2>
          {current ? (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-3 rounded-lg bg-muted p-4">
                <p className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
                  <span className="tabular-nums">{nextTeach ? `Review ${deckDone + 1} of ${TEACH_DECK.length}` : `Counterexample ${fixDone + 1} of ${FIX_DECK.length}`}</span>
                  <Badge variant="outline">Made up</Badge>
                </p>
                <p key={current.id} className="animate-fade-up text-lg font-semibold text-foreground" aria-live="polite">“{current.text}”</p>
              </div>
              <p className="text-sm text-muted-foreground" id="bn-ask">Positive or Negative?</p>
              <LabelButtons onLabel={(chosen) => {
                focusTest.current = current === TEACH_DECK.at(-1) || current === FIX_DECK.at(-1);
                label(current, chosen);
              }} />
            </div>
          ) : stage === "test" ? (
            <p className="rounded-lg bg-muted p-4 text-foreground">
              Look at the chart. If <span className="font-mono">salad</span> leans Negative, what will the model do with “The salad was fresh”?
            </p>
          ) : null}

          {stage === "fix" && (
            <form className="flex flex-col gap-2" onSubmit={(event) => event.preventDefault()}>
              <label htmlFor="bn-own-input" className={`${fieldClass.label} flex min-h-6 items-center`}>Or write your own review</label>
              <input id="bn-own-input" className={`${fieldClass.input} min-h-11`} type="text" maxLength={MAX_OWN} value={own}
                placeholder="The salad was fresh" onChange={(e) => setOwn(e.target.value)} autoComplete="off" />
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="Add your review as">
                {(["pos", "neg"] as const).map((chosen) => (
                  <Button key={chosen} variant="outline" disabled={!own.trim()} onClick={() => addOwn(chosen)()}>
                    <span aria-hidden="true" className="text-lg leading-none">{LABEL_MARK[chosen]}</span>
                    Add as {LABEL_NAME[chosen]}
                  </Button>
                ))}
              </div>
            </form>
          )}

          {taught.length > 0 && (
            <details className="group border-t border-border pt-3">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                <span className="tabular-nums">Taught so far: {taught.length} {taught.length === 1 ? "review" : "reviews"}</span>
                <ChevronDown className="size-4 text-muted-foreground transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
              </summary>
              <ol className="flex flex-col gap-2 pt-2">
                {taught.map((t) => (
                  <li key={t.id} className="flex items-start gap-2 text-sm">
                    <LabelTag label={t.label} />
                    <span className="min-w-0 flex-1 text-foreground">{t.text}</span>
                    {t.from === "own" && <Badge variant="outline">Yours</Badge>}
                  </li>
                ))}
              </ol>
            </details>
          )}
          {taught.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button type="button" className={buttonVariants({ variant: "ghost" })} ref={undoRef} onClick={undo}><Undo2 aria-hidden="true" />Undo last</button>
              <Button variant="ghost" onClick={reset}><RotateCcw aria-hidden="true" />Start over</Button>
            </div>
          )}
        </section>

        <section className={cardClass.root} aria-labelledby="bn-model-title">
          <h2 id="bn-model-title" className={cardClass.title}>What Bob learned</h2>
          {canTest ? (
            <ClueChart model={model} caption={`Strongest clues from your ${taught.length} examples.`}
              highlight={results && score !== null && score < QUIZ_DECK.length ? [...SHORTCUT_WORDS] : []} />
          ) : (
            <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">
              {taught.length === 0
                ? "No clues yet. Label a review to teach Bob."
                : `Label a ${model.docs.pos === 0 ? "Positive" : "Negative"} review too. It needs one of each.`}
            </p>
          )}

          <div className="mt-auto flex flex-col gap-2 border-t border-border pt-4">
            <button type="button" className={buttonVariants({ variant: stage === "teach" ? "outline" : "default" })} ref={testRef} disabled={Boolean(nextTeach) || !canTest || (testedAt !== null && !changedSinceTest)} onClick={runTest}>
              {tests.length === 0 ? `Test Bob on ${QUIZ_DECK.length} new reviews` : "Test Bob again"}
            </button>
            {nextTeach && <p className="text-sm text-muted-foreground">Label all {TEACH_DECK.length} reviews to unlock the test.</p>}
            {!nextTeach && !canTest && <p className="text-sm text-muted-foreground">It needs one review of each label. Undo your last label to change it.</p>}
            {testedAt !== null && !changedSinceTest && stage === "fix" && <p className="text-sm text-muted-foreground">Add an example, then test again.</p>}
          </div>
        </section>
      </div>

      {results && score !== null && testedModel && (
        <section className={cardClass.root} aria-labelledby="bn-score">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="bn-score" className="flex items-baseline gap-2 outline-none" tabIndex={-1} ref={scoreRef}>
              <span key={tests.length} className={cn("animate-pop text-5xl font-bold tracking-[-0.03em] tabular-nums", score === QUIZ_DECK.length ? "text-reward-ink" : "text-foreground")}>{score}</span>
              <span className="text-lg font-semibold text-muted-foreground">of {QUIZ_DECK.length} right</span>
            </h2>
            {tests.length > 1 && (
              <p className="text-sm tabular-nums text-muted-foreground">Your tests: {tests.map((t, i) => <span key={i}>{i > 0 && <span aria-hidden="true"> → </span>}{i > 0 && <span className="sr-only">, then </span>}{t}</span>)}</p>
            )}
          </div>
          {changedSinceTest && <p className="text-sm text-muted-foreground">These results are from before your last {taught.length - testedAt!} {taught.length - testedAt! === 1 ? "change" : "changes"}. Test again to update.</p>}

          {shortcut && score < QUIZ_DECK.length && (
            <div className="flex flex-col gap-2 rounded-lg bg-muted p-4">
              <h3 className="font-semibold text-foreground">Bob learned a shortcut</h3>
              <p className="text-foreground">
                A strong clue is <strong className="font-mono">{shortcut.word}</strong>. That's a food, not an opinion.
                It was in {shortcut.pos} Positive and {shortcut.neg} Negative {shortcut.pos + shortcut.neg === 1 ? "review" : "reviews"}.{" "}
                {flipped === 0
                  ? "Your labels were fine. The pattern was in the reviews you were given."
                  : `You labeled ${flipped} differently from us, but the food pattern was already there.`}
              </p>
              <p className="text-sm text-muted-foreground">
                Researchers call this a <a className={textClass.link} href={`${referencesHref}#geirhos-2020-shortcut`}>shortcut</a>. It works on familiar examples and breaks on new ones.
                {stage === "fix" && nextFix ? " Label the counterexamples, then test again." : ""}
              </p>
            </div>
          )}
          {score === QUIZ_DECK.length && tests.length > 1 && (
            <div className="flex flex-col gap-1 rounded-lg bg-reward-wash p-4">
              <h3 className="font-semibold text-reward-ink">All {QUIZ_DECK.length} right</h3>
              <p className="text-foreground">Your new examples fixed it. Compare the clues to see what changed.</p>
            </div>
          )}
          <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
            <h3 className="text-sm font-semibold text-foreground">The test</h3>
            <Badge variant="outline">Made up</Badge>
          </div>
          <ol className="-mt-2 flex flex-col">
            {results.map((r) => <JudgedReview key={r.example.id} result={r} />)}
          </ol>
        </section>
      )}
      <p className="sr-only" aria-live="polite">{announce}</p>
    </div>
  );
}
