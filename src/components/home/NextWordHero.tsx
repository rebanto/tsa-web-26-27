/**
 * Home's live moment: a real next-word model, built in the browser.
 *
 * It counts which word follows which in the first two paragraphs of Alice's
 * Adventures in Wonderland (the same text and the same counting code as F1's
 * Markov demo, src/figures/f1-demos.ts; source `carroll-1865`). The bars are
 * those counts as shares. Tap a word to add it, or let the model draw one in
 * proportion to its count. Nothing is recorded or faked; nothing calls an AI.
 *
 * Server-rendered in its worked state ("… by her" and its three next words),
 * so the bars are there before any script runs. A moment after it loads, and
 * only if the visitor hasn't touched it, hasn't asked for reduced motion and
 * can see it, the model writes a few words on its own (each one a real
 * weighted draw, shown landing on its bar), then hands over: "Your turn".
 */
import { useEffect, useId, useMemo, useRef, useState, type MouseEvent } from "react";
import { Dices, RotateCcw } from "lucide-react";
import { buildMarkovModel, F1_SWAP_PARAGRAPHS, type MarkovTransition } from "../../figures/f1-demos";
import { cn } from "@/lib/utils";

const CORPUS = F1_SWAP_PARAGRAPHS.map((p) => p.text).join(" ");
const START = ["sitting", "by", "her"];
/** Rows shown at once. The list always has this many slots, so the card never jumps. */
const ROWS = 3;
/** Words kept in the sentence line. Older ones slide off its left edge. */
const KEPT_WORDS = 14;
/** How long a drawn word stays lit on its bar before it joins the sentence. */
const LAND_MS = 420;
/** Auto-play: wait this long after load, then draw this many words this far apart. */
const AUTO_DELAY_MS = 1600;
const AUTO_WORDS = 5;
const AUTO_GAP_MS = 850;

type Mode = "idle" | "auto" | "yours";

/** A weighted draw: each option's chance is its count over the row total. */
function weightedDraw(options: readonly MarkovTransition[], rng: () => number = Math.random): string {
  const total = options.reduce((sum, o) => sum + o.count, 0);
  let r = rng() * total;
  for (const option of options) {
    r -= option.count;
    if (r < 0) return option.nextWord;
  }
  return options[0]!.nextWord;
}

const prefersStill = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function NextWordHero({ lessonUrl }: { lessonUrl?: string }) {
  const id = useId();
  const model = useMemo(() => buildMarkovModel(CORPUS), []);
  const [words, setWords] = useState<string[]>(START);
  const [landing, setLanding] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("idle");
  const [announce, setAnnounce] = useState("");
  const root = useRef<HTMLElement>(null);
  const nextChoice = useRef<HTMLButtonElement>(null);
  const resetButton = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const timers = useRef<number[]>([]);
  const touched = useRef(false);
  const wordsRef = useRef(words);
  useEffect(() => {
    wordsRef.current = words;
  }, [words]);

  const current = words.at(-1)!;
  const options: MarkovTransition[] = model.table[current] ?? [];
  const total = options.reduce((sum, o) => sum + o.count, 0);
  const shown = options.slice(0, ROWS);
  const hidden = options.length - shown.length;
  const kept = words.slice(-KEPT_WORDS);
  const offset = words.length - kept.length;

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (nextChoice.current ?? resetButton.current)?.focus({ preventScroll: true });
  }, [words]);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  // Auto-play once, as a hint of what the card does. Any touch hands it over for good.
  useEffect(() => {
    const el = root.current;
    if (!el || prefersStill() || !("IntersectionObserver" in window)) return;
    let visible = false;
    let started = false;
    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.6);
      if (visible && !started && !touched.current) {
        started = true;
        later(() => {
          if (touched.current || !visible || document.hidden) return setMode("yours");
          setMode("auto");
          let left = AUTO_WORDS;
          const step = () => {
            if (touched.current) return;
            if (!visible || document.hidden || prefersStill()) return setMode("yours");
            const opts = model.table[wordsRef.current.at(-1)!] ?? [];
            if (!opts.length || left <= 0) return setMode("yours");
            left -= 1;
            const chosen = weightedDraw(opts);
            setLanding(chosen);
            later(() => {
              if (touched.current) return;
              setLanding(null);
              if (!visible || document.hidden || prefersStill()) return setMode("yours");
              setWords((list) => [...list, chosen]);
              if (left > 0) later(step, AUTO_GAP_MS - LAND_MS);
              else setMode("yours");
            }, LAND_MS);
          };
          step();
        }, AUTO_DELAY_MS);
      }
    }, { threshold: [0, 0.6, 1] });
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimers();
    };
  }, [model]);

  function takeOver() {
    if (touched.current) return;
    touched.current = true;
    clearTimers();
    setLanding(null);
    setMode("yours");
  }

  function add(word: string, restoreFocus = false) {
    clearTimers();
    setLanding(null);
    moveFocus.current = restoreFocus;
    setWords((list) => [...list, word]);
    const next = model.table[word];
    setAnnounce(next?.length ? `Added “${word}”. ${next.length} possible next ${next.length === 1 ? "word" : "words"}.` : `Added “${word}”. The model never saw a word after it.`);
  }

  function draw(event: MouseEvent<HTMLButtonElement>) {
    if (!options.length || landing) return;
    const chosen = weightedDraw(options);
    const keyboard = event.detail === 0;
    if (!model.table[chosen]?.length && document.activeElement instanceof HTMLButtonElement) {
      resetButton.current?.focus({ preventScroll: true });
    }
    // Keyboard and reduced motion: add at once. Otherwise light the bar it landed on first.
    if (keyboard || prefersStill()) return add(chosen);
    setLanding(chosen);
    later(() => add(chosen), LAND_MS);
  }

  function reset() {
    clearTimers();
    setLanding(null);
    setWords(START);
    setAnnounce("Started over.");
  }

  return (
    <section
      ref={root}
      aria-labelledby={`${id}-title`}
      className="relative flex flex-col gap-3 rounded-2xl bg-card p-4 shadow-float sm:gap-4 sm:p-6"
      data-ui
      onPointerDownCapture={takeOver}
      onFocusCapture={takeOver}
      onKeyDownCapture={takeOver}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id={`${id}-title`} className="text-lg font-bold text-foreground">
          Pick the next word
        </h2>
        <span
          className="inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full bg-muted px-2.5 text-xs font-semibold text-muted-foreground"
          aria-hidden="true"
        >
          <span className={cn("size-1.5 rounded-full", mode === "auto" ? "bg-primary" : "bg-muted-foreground/60")} />
          {mode === "auto" ? "Writing…" : mode === "yours" ? "Your turn" : "Live model"}
        </span>
      </div>

      {/* The sentence so far, one line. Older words slide off the left edge; the last word is the one the model looks up. */}
      <p className="nw-line relative h-11 rounded-xl bg-muted font-mono text-[0.95rem] text-foreground sm:text-base">
        <span className="sr-only">Sentence so far: {words.join(" ")}</span>
        <span className="nw-line__track" aria-hidden="true">
          <span className="nw-line__words">
            {kept.map((word, i) => {
              const last = i === kept.length - 1;
              return (
                <span
                  key={`${offset + i}-${word}`}
                  className={cn("nw-word", last && "rounded-md bg-primary px-1.5 text-primary-foreground", offset + i >= START.length && "nw-word--new")}
                >
                  {word}
                </span>
              );
            })}
            <span className="nw-caret" />
          </span>
        </span>
      </p>

      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <p className="truncate text-sm text-muted-foreground" id={`${id}-after`}>
            {options.length ? "What follows" : "Nothing ever followed"} <strong className="font-semibold text-foreground">“{current}”</strong>{options.length ? "?" : " in the book."}
          </p>
          {hidden > 0 && (
            <p className="shrink-0 text-xs tabular-nums text-muted-foreground">
              +{hidden} more in the draw
            </p>
          )}
        </div>
        <ul className="flex flex-col gap-1.5" aria-labelledby={`${id}-after`}>
          {Array.from({ length: ROWS }, (_, index) => {
            const option = shown[index];
            if (!option) {
              // One quiet box fills the free slots, so a short list still looks finished.
              if (index > shown.length) return null;
              const free = ROWS - shown.length;
              return (
                <li
                  key={`${current}-empty`}
                  aria-hidden="true"
                  className="nw-word--new flex items-center justify-center rounded-lg border border-dashed border-border px-3 text-center text-sm text-muted-foreground"
                  style={{ height: `calc(${free} * 2.75rem + ${free - 1} * 0.375rem)` }}
                >
                  {shown.length
                    ? `Only ${shown.length === 1 ? "one word ever" : `${shown.length} words ever`} came after “${current}” in the book.`
                    : "A dead end. Start over to write another sentence."}
                </li>
              );
            }
            const share = option.count / total;
            const pct = Math.round(share * 100);
            const lit = landing === option.nextWord;
            return (
              <li key={`${words.length}-${current}-${option.nextWord}`}>
                <button
                  type="button"
                  ref={index === 0 ? nextChoice : undefined}
                  onClick={(event) => add(option.nextWord, event.detail === 0)}
                  className={cn(
                    "group relative flex h-11 w-full items-center gap-3 overflow-hidden rounded-lg border px-3 text-left",
                    "transition-[border-color,scale] duration-[120ms] ease-out hover:border-primary active:scale-[0.98]",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    lit ? "border-primary" : "border-input",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn("nw-bar absolute inset-y-0 left-0 w-full origin-left transition-colors duration-200", lit ? "bg-primary/25" : "bg-primary-wash")}
                    style={{ transform: `scaleX(${share})`, animationDelay: `${index * 70}ms` }}
                  />
                  <span className="relative font-mono text-[0.95rem] font-semibold text-foreground">{option.nextWord}</span>
                  {lit && <Dices className="nw-land relative size-4 text-primary" aria-hidden="true" />}
                  <span className="relative ml-auto text-sm tabular-nums text-muted-foreground">{pct}%</span>
                  <span className="sr-only">({option.count} of {total} examples)</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={draw}
          disabled={!options.length}
          className="inline-flex h-11 items-center gap-2 rounded-md border border-input bg-card px-4 text-[0.9375rem] font-semibold text-foreground transition-[background-color,scale] duration-[120ms] hover:bg-accent active:scale-[0.97] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-fine:h-10"
        >
          <Dices className="size-4" aria-hidden="true" />
          Let it pick
        </button>
        <button
          type="button"
          ref={resetButton}
          onClick={reset}
          className="inline-flex h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-fine:h-10"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Start over
        </button>
      </div>

      <p className="border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
        It learned from {model.tokens.length} words of <cite>Alice&apos;s Adventures in Wonderland</cite>, nothing else.
{" "}
        {lessonUrl && (
          <a className="whitespace-nowrap font-semibold text-primary underline-offset-4 hover:underline" href={lessonUrl}>
            How it works
          </a>
        )}
      </p>
      <p className="sr-only" aria-live="polite">{announce}</p>
    </section>
  );
}
