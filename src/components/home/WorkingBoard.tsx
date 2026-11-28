/**
 * Home's signature visual: the working board. A real next-word model, built
 * in the browser, with its working shown.
 *
 * It counts which word follows which in the first two paragraphs of Alice's
 * Adventures in Wonderland (the same text and the same counting code as F1's
 * Markov demo, src/figures/f1-demos.ts; source `carroll-1865`). The last word
 * of the sentence fans out to every word that ever followed it in the book;
 * each line's weight is that word's share of the count, and the working line
 * prints the sum: P(next | last) = count / total. Tap a word to add it, or let
 * the model draw one in proportion to its count. Nothing is recorded or faked;
 * nothing calls an AI.
 *
 * Server-rendered in its worked state ("… by her" and its next words), at its
 * final size, so nothing moves when it hydrates. A moment after it loads, and
 * only if the visitor hasn't touched it, hasn't asked for reduced motion and
 * can see it, the model writes a few words on its own (each one a real
 * weighted draw, shown traveling down its line), then hands over. The flow
 * along the lines runs only while something is happening, then stops.
 */
import { useEffect, useId, useMemo, useRef, useState, type MouseEvent } from "react";
import { Dices, RotateCcw } from "lucide-react";
import { buildMarkovModel, F1_SWAP_PARAGRAPHS, type MarkovTransition } from "../../figures/f1-demos";
import { cn } from "@/lib/utils";

const CORPUS = F1_SWAP_PARAGRAPHS.map((p) => p.text).join(" ");
const START = ["sitting", "by", "her"];
/** Rows shown at once. The list always has this many slots, so the board never jumps. */
const ROWS = 4;
const ROW_H = 44;
const ROW_GAP = 8;
const LIST_H = ROWS * ROW_H + (ROWS - 1) * ROW_GAP;
/** Words kept in the sentence line. Older ones slide off its left edge. */
const KEPT_WORDS = 14;
/** How long a drawn word travels its line before it joins the sentence. */
const LAND_MS = 560;
/** Auto-play: wait this long after load, then draw this many words this far apart. */
const AUTO_DELAY_MS = 1000;
const AUTO_WORDS = 5;
const AUTO_GAP_MS = 800;
/** After any change, the lines keep flowing this long, then rest. */
const FLOW_MS = 2200;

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
const fmt = (n: number) => n.toFixed(2);

export function WorkingBoard({ lessonUrl }: { lessonUrl?: string }) {
  const id = useId();
  const model = useMemo(() => buildMarkovModel(CORPUS), []);
  const [words, setWords] = useState<string[]>(START);
  const [landing, setLanding] = useState<string | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("idle");
  const [flowing, setFlowing] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [width, setWidth] = useState(160);
  const root = useRef<HTMLElement>(null);
  const fan = useRef<HTMLDivElement>(null);
  const nextChoice = useRef<HTMLButtonElement>(null);
  const resetButton = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const timers = useRef<number[]>([]);
  const flowTimer = useRef(0);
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
  const working = options.find((o) => o.nextWord === (landing ?? focus)) ?? options[0];

  // The fan's width is measured so its curves are drawn in real pixels.
  useEffect(() => {
    const el = fan.current;
    if (!el || !("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry?.contentRect.width ?? 0);
      if (w > 0) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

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
  /** Let the lines flow for a moment, then rest. */
  const pulse = (ms = FLOW_MS) => {
    if (prefersStill()) return;
    setFlowing(true);
    window.clearTimeout(flowTimer.current);
    flowTimer.current = window.setTimeout(() => setFlowing(false), ms);
  };

  // Auto-play once, as a hint of what the board does. Any touch hands it over for good.
  useEffect(() => {
    const el = root.current;
    if (!el || prefersStill() || !("IntersectionObserver" in window)) return;
    let visible = false;
    let started = false;
    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.5);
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
            pulse(AUTO_GAP_MS);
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
    }, { threshold: [0, 0.5, 1] });
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimers();
      window.clearTimeout(flowTimer.current);
    };
  }, [model]);

  function takeOver() {
    if (touched.current) return;
    touched.current = true;
    clearTimers();
    setLanding(null);
    window.clearTimeout(flowTimer.current);
    setFlowing(false);
    setMode("yours");
  }

  function add(word: string, restoreFocus = false) {
    clearTimers();
    setLanding(null);
    setFocus(null);
    moveFocus.current = restoreFocus;
    setWords((list) => [...list, word]);
    pulse();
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
    // Keyboard and reduced motion: add at once. Otherwise send it down its line first.
    if (keyboard || prefersStill()) return add(chosen);
    setLanding(chosen);
    pulse();
    later(() => add(chosen), LAND_MS);
  }

  function reset() {
    clearTimers();
    setLanding(null);
    setFocus(null);
    setWords(START);
    pulse();
    setAnnounce("Started over.");
  }

  // The fan: one curve from the last word to each next word, weighted by its share.
  const midY = LIST_H / 2;
  const curves = shown.map((option, i) => {
    const y = i * (ROW_H + ROW_GAP) + ROW_H / 2;
    const w = width;
    const share = option.count / total;
    return {
      option,
      share,
      d: `M0 ${midY} C ${w * 0.5} ${midY}, ${w * 0.45} ${y}, ${w} ${y}`,
    };
  });
  const status = mode === "auto" ? "Writing…" : mode === "yours" ? "Your turn" : "Live";

  return (
    <section
      ref={root}
      aria-labelledby={`${id}-title`}
      className="board relative isolate overflow-hidden rounded-[1.25rem] text-board-foreground sm:rounded-3xl"
      data-flowing={flowing || undefined}
      data-ui
      onPointerDownCapture={takeOver}
      onFocusCapture={takeOver}
      onKeyDownCapture={takeOver}
    >
      <div className="board__light" aria-hidden="true" />
      <h2 id={`${id}-title`} className="sr-only">A next-word model, running in your browser</h2>

      <div className="grid gap-x-0 gap-y-5 px-4 pt-5 pb-4 sm:px-6 sm:pt-7 md:grid-cols-[minmax(0,1fr)_minmax(4rem,9rem)_minmax(15rem,19rem)] md:gap-y-3 lg:grid-cols-[minmax(0,1fr)_minmax(6rem,12rem)_20rem]">
        <p className="board__label order-1 md:order-none md:col-start-1 md:row-start-1"><span>1</span>The sentence so far</p>
        <p className="board__label order-3 md:order-none md:col-start-3 md:row-start-1"><span>2</span>What came next in the book</p>

        {/* The sentence: tokens, oldest dimmest, the last one lit. */}
        <p className="board__line relative order-2 -mt-2 h-12 self-center rounded-xl md:order-none md:mt-0 md:col-start-1 md:row-start-2">
          <span className="sr-only">Sentence so far: {words.join(" ")}</span>
          <span className="nw-line__track" aria-hidden="true">
            <span className="nw-line__words">
              {kept.map((word, i) => {
                const last = i === kept.length - 1;
                const age = kept.length - 1 - i;
                return (
                  <span
                    key={`${offset + i}-${word}`}
                    className={cn("board__token", last && "board__token--last", offset + i >= START.length && "nw-word--new")}
                    style={last ? undefined : { opacity: Math.max(0.62, 1 - age * 0.12) }}
                  >
                    {word}
                  </span>
                );
              })}
            </span>
          </span>
        </p>

        {/* The fan (from 768px): drawn in pixels, weighted by share. */}
        <div ref={fan} className="relative hidden self-center md:col-start-2 md:row-start-2 md:block" style={{ height: LIST_H }} aria-hidden="true">
          <svg className="absolute inset-0 size-full overflow-visible" width={width} height={LIST_H} viewBox={`0 0 ${width} ${LIST_H}`} fill="none">
            <defs>
              <linearGradient id={`${id}-ink`} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#22bdf0" />
                <stop offset="1" stopColor="#9be6fb" />
              </linearGradient>
            </defs>
            {curves.map(({ option, share, d }) => {
              const lit = landing === option.nextWord;
              return (
                <g key={`${current}-${option.nextWord}`} className={cn("board__curve", lit && "board__curve--lit")}>
                  <path d={d} stroke={`url(#${id}-ink)`} strokeWidth={1 + share * 7} strokeLinecap="round" className="board__curve-base" />
                  <path d={d} stroke="#e8f8ff" strokeWidth={1.5 + share * 2.5} strokeLinecap="round" strokeDasharray="0.1 14" className="board__curve-flow" />
                </g>
              );
            })}
            <circle cx="0" cy={midY} r="4.5" fill="#22bdf0" className="board__origin" />
          </svg>
        </div>

        <div className="order-4 -mt-2 md:order-none md:mt-0 md:col-start-3 md:row-start-2">
          <ul className="board__list flex flex-col" style={{ gap: ROW_GAP, height: LIST_H }} aria-labelledby={`${id}-after`}>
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
                    className="nw-word--new flex items-center justify-center rounded-lg border border-dashed border-white/15 px-3 text-center text-sm text-board-muted"
                    style={{ height: free * ROW_H + (free - 1) * ROW_GAP }}
                  >
                    {shown.length
                      ? `Only ${shown.length === 1 ? "one word ever" : `${shown.length} words ever`} came after “${current}”.`
                      : "A dead end. Start over to write another sentence."}
                  </li>
                );
              }
              const share = option.count / total;
              const lit = landing === option.nextWord;
              return (
                <li key={`${words.length}-${current}-${option.nextWord}`} className="board__row-slot">
                  <button
                    type="button"
                    ref={index === 0 ? nextChoice : undefined}
                    onClick={(event) => add(option.nextWord, event.detail === 0)}
                    onPointerEnter={() => setFocus(option.nextWord)}
                    onPointerLeave={() => setFocus(null)}
                    onFocus={() => setFocus(option.nextWord)}
                    className={cn("board__row group", lit && "board__row--lit")}
                    style={{ height: ROW_H }}
                  >
                    <span aria-hidden="true" className="nw-bar board__bar" style={{ transform: `scaleX(${share})`, animationDelay: `${index * 70}ms` }} />
                    <span className="relative font-mono text-[0.95rem] font-semibold text-board-foreground">{option.nextWord}</span>
                    {lit && <Dices className="nw-land relative size-4 text-[#22bdf0]" aria-hidden="true" />}
                    <span className="relative ml-auto font-mono text-sm tabular-nums text-board-muted">{Math.round(share * 100)}%</span>
                    <span className="sr-only">({option.count} of {total} times)</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 h-4 text-xs tabular-nums text-board-muted" id={`${id}-after`}>
            {options.length ? <>Every word that followed “{current}”{hidden > 0 ? `, ${hidden} more not shown` : ""}</> : <>Nothing ever followed “{current}”</>}
          </p>
        </div>
      </div>

      {/* The working: the sum behind the highlighted line. */}
      <div className="flex flex-col gap-4 border-t border-[var(--board-line)] px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <p className="board__label"><span>3</span>The working</p>
          <p className="board__math h-7 truncate font-mono text-[0.9375rem] sm:text-base" aria-live="off">
            {working ? (
              <>
                P(<b className="text-[#5fd3f7]">{working.nextWord}</b> | <b className="text-board-foreground">{current}</b>) ={" "}
                <span className="text-board-foreground">{working.count}/{total}</span> ={" "}
                <b className="text-board-foreground">{fmt(working.count / total)}</b>
              </>
            ) : (
              <span className="text-board-muted">count(“{current}” → anything) = 0</span>
            )}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <span className="mr-1 font-mono text-xs text-board-muted" aria-hidden="true">{status}</span>
          <button type="button" onClick={draw} disabled={!options.length} className="board__btn">
            <Dices className="size-4" aria-hidden="true" />
            Let it pick
          </button>
          <button type="button" ref={resetButton} onClick={reset} className="board__btn board__btn--quiet">
            <RotateCcw className="size-4" aria-hidden="true" />
            Start over
          </button>
        </div>
      </div>

      <p className="border-t border-[var(--board-line)] px-4 py-3 text-xs leading-relaxed text-board-muted sm:px-6">
        It learned from {model.tokens.length} words of <cite>Alice&apos;s Adventures in Wonderland</cite>, nothing else.{" "}
        {lessonUrl && (
          <a className="whitespace-nowrap font-semibold text-board-primary underline-offset-4 hover:underline" href={lessonUrl}>
            See how it works
          </a>
        )}
      </p>
      <p className="sr-only" aria-live="polite">{announce}</p>
    </section>
  );
}
