/**
 * The interactive bits of the site shell. The shell itself (header, phone tab
 * bar, footer, lesson bar) is static Astro in src/components/chrome/*.astro;
 * only what reads saved progress is React:
 * - ProgressChip: lessons done and XP, in the header, linking to Progress.
 * - SampleRibbon: shown only while the sample student is on view.
 * - SiteFooterControls: the "Outline AI-written examples" switch.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { SITE } from "../../config/site";
import type { Section } from "../../core/contracts/vocab";
import { completion, totalXp } from "../../core/selectors";
import { getClientStore, useDemoAccount, useHighlightAi, useProgressEvents } from "../../core/client-store";
import type { ProgressEvent } from "../../core/contracts/events";
import { Button, buttonVariants } from "../ui/button";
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
    <span className={cn("wordmark inline-flex items-center gap-2 whitespace-nowrap font-bold tracking-[-0.02em] text-foreground", className)} aria-hidden="true">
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
export function ProgressChip({ siteLessons, initialEvents }: { siteLessons: SiteLessonRef[]; initialEvents: readonly ProgressEvent[] }) {
  const { events, activeProfile } = useProgressEvents(initialEvents);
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
      href="/profile/"
      className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-2 text-sm font-semibold whitespace-nowrap text-foreground no-underline transition-colors duration-[120ms] hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-fine:h-10 sm:px-3"
    >
      <Ring value={done} max={total} />
      <span className="hidden tabular-nums sm:inline" aria-hidden="true">{done}/{total}</span>
      <span className="hidden h-4 w-px bg-border sm:block" aria-hidden="true" />
      <span key={bumped} aria-hidden="true" className={cn("tabular-nums", xp > 0 && "text-reward-ink", bumped > 0 && "animate-pop")}>
        {xp.toLocaleString("en-US")} XP
      </span>
      <span className="sr-only">
        {activeProfile === "sample" ? "Sample student: " : ""}
        {done} of {total} lessons done, {xp} XP. Open Progress
      </span>
    </a>
  );
}

/**
 * The account in the header. There is no server account: a first visit opens
 * as the browser-local "Demo Student" (src/core/demo-progress.ts). Reset demo
 * restores that history; Start fresh empties it and continues as a guest.
 * Both ask once before replacing what this browser has saved.
 */
const subscribeStore = (onChange: () => void) => getClientStore().subscribe(onChange);
const readIdentity = () => getClientStore().identity();
const noIdentity = () => undefined;

export function AccountMenu() {
  const demo = useDemoAccount();
  // A name saved on My profile replaces the default account name.
  const identity = useSyncExternalStore(subscribeStore, readIdentity, noIdentity);
  const name = identity?.name ?? (demo ? "Demo Student" : "Guest");
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join("").toLocaleUpperCase();
  const [confirm, setConfirm] = useState<"demo" | "guest" | null>(null);
  const [message, setMessage] = useState("");
  const menu = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const confirmButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (confirm) confirmButton.current?.focus();
  }, [confirm]);

  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (menu.current?.open && event.target instanceof Node && !menu.current.contains(event.target)) menu.current.open = false;
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !menu.current?.open) return;
      menu.current.open = false;
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  const close = () => {
    if (menu.current) menu.current.open = false;
    trigger.current?.focus();
  };

  const reset = () => {
    const seed = confirm === "demo";
    getClientStore().resetAccount(seed);
    setMessage(seed ? "Demo progress restored." : "Started fresh as a guest.");
    close();
  };

  const item = cn(buttonVariants({ variant: "ghost" }), "w-full justify-start px-3 font-normal");
  return (
    <>
      <details
        className="relative"
        ref={menu}
        data-account-menu
        onToggle={(event) => { if (!event.currentTarget.open) setConfirm(null); }}
      >
        <summary
          ref={trigger}
          className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full transition-colors duration-[120ms] hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-fine:size-10 [&::-webkit-details-marker]:hidden"
        >
          <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-primary-wash text-xs font-bold text-primary">{initials}</span>
          <span className="sr-only">Account: {name}</span>
        </summary>
        <div className="absolute end-0 top-full z-50 mt-2 flex w-64 animate-fade-up flex-col gap-1 rounded-xl bg-card p-2 text-sm shadow-float">
          <div className="flex flex-col px-3 py-2">
            <span className="font-semibold text-foreground">{name}</span>
            <span className="text-muted-foreground">{demo ? "Demo account in this browser" : "Not signed in. Saved in this browser"}</span>
          </div>
          <div className="mx-1 h-px bg-border" />
          {confirm ? <div className="flex flex-col gap-2 p-2">
            <p className="text-muted-foreground">{confirm === "demo" ? "This replaces your progress with the demo’s." : "This clears all progress in this browser."}</p>
            <button type="button" className={buttonVariants({ variant: "outline" })} ref={confirmButton} onClick={reset}>{confirm === "demo" ? "Reset demo" : "Start fresh"}</button>
            <Button variant="ghost" onClick={() => { setConfirm(null); trigger.current?.focus(); }}>Cancel</Button>
          </div> : <>
            <a className={item} href="/profile/">My profile</a>
            <button type="button" className={item} onClick={() => setConfirm("demo")}>Reset demo</button>
            <button type="button" className={item} onClick={() => setConfirm("guest")}>Start fresh</button>
          </>}
        </div>
      </details>
      <span role="status" className="sr-only">{message}</span>
    </>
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
          Back to my profile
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
