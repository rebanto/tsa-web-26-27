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
 * so the bars are there before any script runs.
 */
import { useId, useMemo, useRef, useState } from "react";
import { Dices, RotateCcw } from "lucide-react";
import { buildMarkovModel, F1_SWAP_PARAGRAPHS, type MarkovTransition } from "../../figures/f1-demos";
import { cn } from "@/lib/utils";

const CORPUS = F1_SWAP_PARAGRAPHS.map((p) => p.text).join(" ");
const START = ["sitting", "by", "her"];
/** Rows shown at once. The card keeps room for this many, so it never jumps. */
const ROWS = 4;
/** Words shown in the sentence line before older ones fold into "…". */
const SHOWN_WORDS = 7;

/** A weighted draw: each option's chance is its count over the row total. */
function weightedDraw(options: readonly MarkovTransition[], rng: () => number = Math.random): string {
  const total = options.reduce((sum, o) => sum + o.count, 0);
  let r = rng() * total;
  for (const option of options) {
    r -= option.count;
    if (r <= 0) return option.nextWord;
  }
  return options[0]!.nextWord;
}

export function NextWordHero({ lessonUrl }: { lessonUrl?: string }) {
  const id = useId();
  const model = useMemo(() => buildMarkovModel(CORPUS), []);
  const [words, setWords] = useState<string[]>(START);
  const [drawn, setDrawn] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const timer = useRef<number | undefined>(undefined);

  const current = words.at(-1)!;
  const options: MarkovTransition[] = model.table[current] ?? [];
  const total = options.reduce((sum, o) => sum + o.count, 0);
  const shown = options.slice(0, ROWS);
  const hidden = options.length - shown.length;
  const visibleWords = words.slice(-SHOWN_WORDS);
  const folded = words.length > SHOWN_WORDS;

  function add(word: string) {
    window.clearTimeout(timer.current);
    setDrawn(null);
    setWords((list) => [...list, word]);
    const next = model.table[word];
    setAnnounce(next?.length ? `Added “${word}”. ${next.length} possible next ${next.length === 1 ? "word" : "words"}.` : `Added “${word}”. The model never saw a word after it.`);
  }

  function draw() {
    if (!options.length) return;
    const chosen = weightedDraw(options);
    setDrawn(chosen);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = window.setTimeout(() => add(chosen), reduce ? 0 : 450);
  }

  function reset() {
    window.clearTimeout(timer.current);
    setDrawn(null);
    setWords(START);
    setAnnounce("Started over.");
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="relative flex flex-col gap-4 rounded-2xl bg-card p-4 shadow-card sm:p-6"
      data-ui
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 id={`${id}-title`} className="text-base font-semibold text-foreground">
            Pick the next word
          </h2>
          <p className="text-sm text-muted-foreground">A real model, counting words right here.</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-reward-wash px-2.5 py-0.5 text-xs font-semibold leading-5 text-reward-ink">
          <span className="size-1.5 rounded-full bg-reward" aria-hidden="true" />
          Live
        </span>
      </div>

      {/* The sentence so far. The last word is the one the model looks up. */}
      <p className="flex min-h-[4.25rem] flex-wrap content-start items-baseline gap-x-1.5 gap-y-1 rounded-xl bg-muted px-3 py-2.5 font-mono text-[0.95rem] leading-7 text-foreground sm:text-base">
        <span className="sr-only">Sentence so far: </span>
        {folded && <span className="text-muted-foreground" aria-hidden="true">…</span>}
        {visibleWords.map((word, i) => {
          const last = i === visibleWords.length - 1;
          return (
            <span
              key={`${words.length - visibleWords.length + i}-${word}`}
              className={cn(
                last ? "rounded-md bg-primary px-1.5 text-primary-foreground animate-fade-up" : "text-foreground",
              )}
            >
              {word}
            </span>
          );
        })}
      </p>

      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground" id={`${id}-after`}>
          {options.length ? (
            <>
              After <strong className="font-semibold text-foreground">“{current}”</strong> the text had {total} {total === 1 ? "word" : "words"}:
            </>
          ) : (
            <>
              The model never saw a word after <strong className="font-semibold text-foreground">“{current}”</strong>. That's all it knows.
            </>
          )}
        </p>
        <ul className="flex flex-col gap-1.5" style={{ minHeight: `${ROWS * 2.75 + (ROWS - 1) * 0.375}rem` }} aria-labelledby={`${id}-after`}>
          {shown.map((option) => {
            const pct = Math.round((option.count / total) * 100);
            const picked = drawn === option.nextWord;
            return (
              <li key={`${current}-${option.nextWord}`}>
                <button
                  type="button"
                  onClick={() => add(option.nextWord)}
                  disabled={drawn !== null}
                  aria-label={`${option.nextWord}, ${pct} percent (${option.count} of ${total})`}
                  className={cn(
                    "group relative flex h-11 w-full items-center gap-3 overflow-hidden rounded-lg border px-3 text-left",
                    "transition-[border-color,scale] duration-[120ms] ease-out active:scale-[0.98] disabled:cursor-default",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    picked ? "border-primary" : "border-border hover:border-border-strong",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-y-0 left-0 origin-left animate-[grow_400ms_var(--ease-out)_both]",
                      picked ? "bg-primary-wash" : "bg-muted group-hover:bg-accent",
                    )}
                    style={{ width: `${pct}%` }}
                  />
                  <span className="relative font-mono text-[0.95rem] font-semibold text-foreground">{option.nextWord}</span>
                  <span className="relative ml-auto text-sm tabular-nums text-muted-foreground">{pct}%</span>
                </button>
              </li>
            );
          })}
          {hidden > 0 && <li className="px-1 text-xs text-muted-foreground">+{hidden} rarer {hidden === 1 ? "word" : "words"}</li>}
        </ul>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={draw}
          disabled={!options.length || drawn !== null}
          className="inline-flex h-11 items-center gap-2 rounded-md border border-border-strong bg-card px-4 text-[0.9375rem] font-semibold text-foreground transition-[background-color,scale] duration-[120ms] hover:bg-accent active:scale-[0.97] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-fine:h-10"
        >
          <Dices className="size-4" aria-hidden="true" />
          Let it pick
        </button>
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-fine:h-10"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Start over
        </button>
      </div>

      <p className="border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
        Counted from two paragraphs of <cite>Alice&apos;s Adventures in Wonderland</cite>. Chatbots also add one piece of
        a word at a time, using patterns learned from far more text.{" "}
        {lessonUrl && (
          <a className="font-semibold text-primary underline-offset-4 hover:underline" href={lessonUrl}>
            How it works
          </a>
        )}
      </p>
      <p className="sr-only" aria-live="polite">{announce}</p>
    </section>
  );
}
