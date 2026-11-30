/**
 * The engine on every page, kept out of the way: when an answer changes your
 * path, a notice says so right away, and "Why this path" (any element with
 * data-open-engine, or the notice) opens its reasoning in plain words: what
 * it thinks you know and what it changed. Opening a lab or game on your path
 * records the visit, which marks that stop done.
 *
 * Everything shown is computed from this browser's saved answers by the pure
 * engine (src/core/engine); nothing is sent anywhere. Loaded lazily (Lazy.tsx).
 */
import { useEffect, useRef, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { useEngine, type EngineView } from "../../core/engine/client";
import { activityAt } from "../../core/engine/catalog";
import { getClientStore } from "../../core/client-store";
import type { Change } from "../../core/engine/timeline";
import { stopTitle } from "../../core/engine/stop-title";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "../ui/sheet";
import { buttonVariants } from "../ui/button";
import { cn } from "@/lib/utils";
import { ChangeFeed, KnowledgeGroups } from "./EngineParts";

export function EngineRail() {
  const engine = useEngine();
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState<Change | null>(null);
  const seen = useRef<number | null>(null);

  // A change made after this page loaded gets a notice; older ones stay in the feed.
  useEffect(() => {
    if (!engine) return;
    const count = engine.changes.length;
    if (seen.current !== null && count > seen.current) {
      const fresh = engine.changes.slice(seen.current).filter((c) => c.kind !== "profile");
      if (fresh.length) setNotice(fresh.at(-1)!);
    }
    seen.current = count;
  }, [engine]);

  // Opening a lab or Arena game on your path marks that stop done.
  useEffect(() => {
    const activity = activityAt(location.pathname);
    if (!activity) return;
    const store = getClientStore();
    if (store.active() !== "mine" || store.mineEvents().some((e) => e.type === "activity.visited" && e.activityId === activity.id)) return;
    store.record({ type: "activity.visited", at: Date.now(), activityId: activity.id });
  }, []);

  // "Why this path" opens from anywhere: a button with data-open-engine.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element | null)?.closest?.("[data-open-engine]")) setOpen(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 9000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  if (!engine) return null;

  return (
    <>
      <div className="engine-dock" data-ui aria-live="polite">
        {notice && (
          <div className="engine-notice" role="status">
            <p className="engine-notice__kicker">Your path changed</p>
            <p className="engine-notice__text">{notice.text}</p>
            <div className="flex items-center gap-1">
              <button type="button" className={cn(buttonVariants({ size: "sm" }))} onClick={() => { setOpen(true); setNotice(null); }}>See why</button>
              <a className={cn(buttonVariants({ variant: "secondary", size: "sm" }))} href="/path/">My path</a>
              <button type="button" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))} onClick={() => setNotice(null)}>
                <X className="size-4" aria-hidden="true" /><span className="sr-only">Dismiss</span>
              </button>
            </div>
          </div>
        )}
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="md:w-[28rem]" aria-describedby="engine-sheet-desc">
          <EnginePanel engine={engine} />
        </SheetContent>
      </Sheet>
    </>
  );
}

function EnginePanel({ engine }: { engine: EngineView }) {
  const next = engine.final.next;
  const profile = engine.tracer.currentProfile();
  return (
    <div className="flex flex-col gap-6 pr-6">
      <header className="flex flex-col gap-1">
        <SheetTitle className="font-display text-xl font-bold tracking-[-0.01em]">Why this path</SheetTitle>
        <SheetDescription id="engine-sheet-desc" className="text-sm text-muted-foreground">
          Every answer you give updates what the engine thinks you know. Then it re-plans your path.
        </SheetDescription>
        {!profile && (
          <p className="mt-2 text-sm">
            It doesn't know you yet. <a className="font-semibold text-primary underline-offset-4 hover:underline" href="/start/">Answer a few quick questions</a> and it builds a path for you.
          </p>
        )}
      </header>

      {next && (
        <section aria-labelledby="engine-next" className="flex flex-col gap-2 rounded-xl bg-card p-4 shadow-card">
          <h3 id="engine-next" className="text-xs font-semibold text-primary">Next for you</h3>
          <p className="font-semibold">{stopTitle(next, engine.catalog)}</p>
          <p className="text-sm text-muted-foreground">{next.reason.text}</p>
          <a className={cn(buttonVariants({ size: "sm" }), "mt-1 self-start")} href={next.href}>Go <ArrowRight aria-hidden="true" /></a>
        </section>
      )}

      <section aria-labelledby="engine-know" className="flex flex-col gap-3">
        <h3 id="engine-know" className="font-semibold">What it thinks you know</h3>
        <KnowledgeGroups engine={engine} />
      </section>

      <section aria-labelledby="engine-changes" className="flex flex-col gap-3">
        <h3 id="engine-changes" className="font-semibold">What it changed</h3>
        <ChangeFeed engine={engine} limit={3} />
      </section>

      <footer className="flex flex-wrap gap-2 border-t border-border pt-4">
        <a className={buttonVariants({ size: "sm" })} href="/path/">Open my path</a>
        <a className={buttonVariants({ variant: "ghost", size: "sm" })} href="/engine/">How the engine works</a>
      </footer>
    </div>
  );
}
