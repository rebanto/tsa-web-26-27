/**
 * The interactive bits of the site shell. The shell itself (header, phone tab
 * bar, footer, lesson bar) is static Astro in src/components/chrome/*.astro;
 * only what reads saved progress is React:
 * - ProgressChip: lessons done and XP, in the header, linking to Progress.
 * - SampleRibbon: shown only while the sample student is on view.
 * - SiteFooterControls: the "Outline AI-written examples" switch.
 */
import { useEffect, useRef, useState } from "react";
import { SITE } from "../../config/site";
import type { Section } from "../../core/contracts/vocab";
import { completion, totalXp } from "../../core/selectors";
import { useHighlightAi, useProgressEvents } from "../../core/client-store";
import { cn } from "@/lib/utils";

export interface SiteLessonRef {
  id: string;
  section: Section;
}

/**
 * The name in type, with a small "therefore" mark (∴): the sign you write
 * before the answer when you show your work.
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("wordmark inline-flex items-center gap-2 font-bold tracking-[-0.02em] text-foreground", className)} aria-hidden="true">
      <svg className="size-4 shrink-0 fill-primary" viewBox="0 0 16 16" width="16" height="16" focusable="false">
        <circle cx="8" cy="3.5" r="2" />
        <circle cx="3" cy="12" r="2" />
        <circle cx="13" cy="12" r="2" />
      </svg>
      <span className="wordmark__name">{SITE.name}</span>
    </span>
  );
}

/** A small ring: share of lessons done. Green, because it's earned. */
function Ring({ value, max }: { value: number; max: number }) {
  const r = 7;
  const c = 2 * Math.PI * r;
  const pct = max > 0 ? value / max : 0;
  return (
    <svg viewBox="0 0 18 18" width="18" height="18" className="size-[18px] shrink-0 -rotate-90" aria-hidden="true" focusable="false">
      <circle cx="9" cy="9" r={r} fill="none" stroke="var(--border-strong)" strokeWidth="2.5" />
      <circle
        cx="9" cy="9" r={r} fill="none" stroke="var(--reward)" strokeWidth="2.5" strokeLinecap="round"
        strokeDasharray={`${c * pct} ${c}`}
        className="transition-[stroke-dasharray] duration-200 ease-out"
      />
    </svg>
  );
}

/**
 * Header progress: a ring for lessons done and the running XP. When XP goes
 * up (an answer just counted) the number pops once, to confirm, then settles.
 */
export function ProgressChip({ siteLessons }: { siteLessons: SiteLessonRef[] }) {
  const { events, activeProfile } = useProgressEvents();
  const counts = completion(events, siteLessons);
  const done = counts.fundamentals.done + counts.tools.done + counts.ethics.done;
  const total = counts.fundamentals.total + counts.tools.total + counts.ethics.total;
  const xp = totalXp(events);
  const previous = useRef(xp);
  const [bumped, setBumped] = useState(0);
  useEffect(() => {
    if (xp > previous.current) setBumped((n) => n + 1);
    previous.current = xp;
  }, [xp]);
  return (
    <a
      href="/progress/"
      className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-3 text-sm font-semibold text-foreground no-underline transition-colors duration-[120ms] hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-fine:h-10"
    >
      <Ring value={done} max={total} />
      <span className="tabular-nums">{done}/{total}</span>
      <span className="h-4 w-px bg-border" aria-hidden="true" />
      <span key={bumped} className={cn("tabular-nums text-reward-ink", bumped > 0 && "animate-pop")}>
        {xp.toLocaleString("en-US")} XP
      </span>
      <span className="sr-only">
        {activeProfile === "sample" ? "Sample student: " : ""}
        {done} of {total} lessons done, {xp} XP. Open Progress
      </span>
    </a>
  );
}

/** Shown while the sample student's progress is on view, with the way back. */
export function SampleRibbon() {
  const { activeProfile, store } = useProgressEvents();
  if (activeProfile !== "sample") return null;
  return (
    <div className="sample-ribbon border-b border-border bg-primary-wash" role="status" data-ui>
      <div className="page flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2 text-sm">
        <span>
          <strong>Viewing a sample student.</strong> Your own answers are kept separately.
        </span>
        <button
          type="button"
          className="inline-flex h-9 items-center rounded-md border border-border-strong bg-card px-3 text-sm font-semibold hover:bg-accent"
          onClick={() => {
            store.setActive("mine");
            document.getElementById("main")?.focus();
          }}
        >
          Back to my progress
        </button>
      </div>
    </div>
  );
}

export function SiteFooterControls() {
  const [highlightAi, setHighlight] = useHighlightAi();
  return (
    <label className="ai-switch inline-flex cursor-pointer items-center gap-3 text-sm">
      <input
        type="checkbox"
        role="switch"
        className="peer sr-only"
        checked={highlightAi}
        onChange={(e) => setHighlight(e.target.checked)}
      />
      <span
        aria-hidden="true"
        className="relative h-6 w-10 shrink-0 rounded-full bg-input transition-colors duration-[120ms] peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform after:duration-200 after:ease-out after:content-[''] peer-checked:after:translate-x-4"
      />
      <span>Outline AI-written examples</span>
    </label>
  );
}
