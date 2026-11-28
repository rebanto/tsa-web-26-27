/**
 * The interactive bits of the site shell. The shell itself (header, phone tab
 * bar, footer, lesson bar) is static Astro in src/components/chrome/*.astro;
 * only what reads saved progress is React:
 * - AccountArea: XP (links to My profile) and the avatar, ringed by lessons
 *   done, which opens the account menu.
 * - SampleRibbon: shown only while the sample student is on view.
 * - SiteFooterControls: the "Outline AI-written examples" switch (in the account menu).
 */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Zap } from "lucide-react";
import type { Section } from "../../core/contracts/vocab";
import { completion, totalXp } from "../../core/selectors";
import { levelFor } from "../../core/levels";
import { getClientStore, useDemoAccount, useHighlightAi, useProgressEvents } from "../../core/client-store";
import type { ProgressEvent } from "../../core/contracts/events";
import { Button, buttonVariants } from "../ui/button";
import { cn } from "@/lib/utils";

export interface SiteLessonRef {
  id: string;
  section: Section;
}

const subscribeStore = (onChange: () => void) => getClientStore().subscribe(onChange);
const readIdentity = () => getClientStore().identity();
const noIdentity = () => undefined;

/**
 * The account area in the header: running XP (links to My profile) and the
 * avatar. A green ring around the avatar fills as lessons are finished.
 *
 * There is no server account: a first visit opens as the browser-local
 * "Demo Student" (src/core/demo-progress.ts). Reset demo restores that
 * history; Start fresh empties it and continues as a guest. Both ask once
 * before replacing what this browser has saved. When XP goes up (an answer
 * just counted) the number pops once, to confirm, then settles.
 */
export function AccountArea({ siteLessons, initialEvents }: { siteLessons: SiteLessonRef[]; initialEvents: readonly ProgressEvent[] }) {
  const { events, activeProfile } = useProgressEvents(initialEvents);
  const counts = completion(events, siteLessons);
  const done = counts.fundamentals.done + counts.tools.done + counts.ethics.done;
  const total = counts.fundamentals.total + counts.tools.total + counts.ethics.total;
  const xp = totalXp(events);
  const { level } = levelFor(xp);
  const previous = useRef(xp);
  const [bumped, setBumped] = useState(0);
  useEffect(() => {
    if (xp > previous.current) setBumped((n) => n + 1);
    previous.current = xp;
  }, [xp]);

  const demo = useDemoAccount();
  const sample = activeProfile === "sample";
  const identity = useSyncExternalStore(subscribeStore, readIdentity, noIdentity);
  const name = sample ? "Sample student" : identity?.name ?? (demo ? "Demo Student" : "Guest");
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

  const r = 18;
  const c = 2 * Math.PI * r;
  const pct = total > 0 ? done / total : 0;
  const arc = pct > 0 ? Math.max(c * pct, 3) : 0;
  const item = cn(buttonVariants({ variant: "ghost" }), "w-full justify-start px-3 font-normal");
  return (
    <div className="flex items-center gap-1">
      <a
        href="/profile/"
        className="inline-flex h-11 items-center gap-1.5 rounded-full px-2.5 text-sm font-semibold whitespace-nowrap text-foreground no-underline transition-colors duration-[120ms] hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-fine:h-10 sm:px-3"
      >
        <Zap className={cn("size-4 shrink-0", xp > 0 ? "fill-reward text-reward" : "text-muted-foreground")} aria-hidden="true" />
        <span key={bumped} aria-hidden="true" className={cn("tabular-nums", bumped > 0 && "animate-pop")}>
          {xp.toLocaleString("en-US")}
          <span className="hidden min-[360px]:inline"> XP</span>
        </span>
        <span aria-hidden="true" className="hidden border-l border-border pl-2 font-medium text-muted-foreground tabular-nums sm:inline">Level {level.n}</span>
        <span className="sr-only">
          {sample ? "Sample student: " : ""}
          {xp} XP, level {level.n}, {done} of {total} lessons done. Open Profile
        </span>
      </a>
      <details
        className="relative"
        ref={menu}
        data-account-menu
        onToggle={(event) => { if (!event.currentTarget.open) setConfirm(null); }}
      >
        <summary
          ref={trigger}
          className="relative flex size-11 cursor-pointer list-none items-center justify-center rounded-full transition-[background-color,scale] duration-[120ms] hover:bg-accent active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden"
        >
          <svg viewBox="0 0 40 40" width="40" height="40" className="pointer-events-none absolute top-0.5 left-0.5 size-10 -rotate-90" aria-hidden="true" focusable="false">
            <circle cx="20" cy="20" r={r} fill="none" stroke="var(--border-strong)" strokeWidth="2.5" />
            <circle
              cx="20" cy="20" r={r} fill="none" stroke="var(--reward)" strokeWidth="2.5" strokeLinecap="round"
              strokeDasharray={`${arc} ${c}`} opacity={arc > 0 ? 1 : 0}
              className="transition-[stroke-dasharray] duration-200 ease-out"
            />
          </svg>
          <span aria-hidden="true" className="grid size-[1.875rem] place-items-center rounded-full bg-foreground text-[0.6875rem] font-bold tracking-[0.01em] text-background">{initials}</span>
          <span className="sr-only">Account: {name}. {done} of {total} lessons done</span>
        </summary>
        <div className="absolute end-0 top-full z-50 mt-2 flex w-72 animate-fade-up flex-col gap-1 rounded-xl bg-popover p-2 text-sm shadow-float">
          <div className="flex items-center gap-3 px-3 py-2">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-foreground text-sm font-bold text-background">{initials}</span>
            <span className="flex min-w-0 flex-col">
              <span className="font-semibold wrap-anywhere text-foreground">{name}</span>
              <span className="text-muted-foreground">{sample ? "A sample, to look around" : demo ? "Demo account in this browser" : "Saved in this browser"}</span>
            </span>
          </div>
          <dl className="mx-1 grid grid-cols-3 gap-1">
            <div className="flex flex-col rounded-lg bg-muted px-3 py-2">
              <dt className="text-xs text-muted-foreground">Lessons done</dt>
              <dd className="font-display text-lg font-bold tabular-nums text-foreground">{done}<span className="text-sm font-semibold text-muted-foreground">/{total}</span></dd>
            </div>
            <div className="flex flex-col rounded-lg bg-muted px-3 py-2">
              <dt className="text-xs text-muted-foreground">XP</dt>
              <dd className="font-display text-lg font-bold tabular-nums text-reward-ink">{xp.toLocaleString("en-US")}</dd>
            </div>
            <div className="flex flex-col rounded-lg bg-muted px-3 py-2">
              <dt className="text-xs text-muted-foreground">Level</dt>
              <dd className="font-display text-lg font-bold tabular-nums text-foreground" title={level.name}>{level.n}</dd>
            </div>
          </dl>
          <div className="px-3 py-2"><SiteFooterControls /></div>
          <div className="mx-1 my-1 h-px bg-border" />
          {confirm ? <div className="flex flex-col gap-2 p-2">
            <p className="text-muted-foreground">{confirm === "demo" ? "This replaces your progress with the demo’s." : "This clears all progress in this browser."}</p>
            <button type="button" className={buttonVariants({ variant: "outline" })} ref={confirmButton} onClick={reset}>{confirm === "demo" ? "Reset demo" : "Start fresh"}</button>
            <Button variant="ghost" onClick={() => { setConfirm(null); trigger.current?.focus(); }}>Cancel</Button>
          </div> : <>
            <a className={cn(item, "font-semibold")} href="/profile/">Profile</a>
            <button type="button" className={item} onClick={() => setConfirm("demo")}>Reset demo</button>
            <button type="button" className={item} onClick={() => setConfirm("guest")}>Start fresh</button>
          </>}
        </div>
      </details>
      <span role="status" className="sr-only">{message}</span>
    </div>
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
