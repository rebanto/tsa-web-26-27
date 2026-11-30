/**
 * The engine, always one tap away. A small button in the corner of every page
 * opens a panel that shows what the engine thinks you know, how its estimates
 * moved with each answer, and every change it made to your path, with the
 * evidence. When an answer changes your path, a notice says so right away.
 *
 * Everything shown is computed from this browser's saved answers by the pure
 * engine (src/core/engine); nothing is sent anywhere.
 */
import { useEffect, useRef, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { useEngine, type EngineView } from "../../core/engine/client";
import type { Change } from "../../core/engine/timeline";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "../ui/sheet";
import { buttonVariants } from "../ui/button";
import { cn } from "@/lib/utils";
import { EstimateBars, EstimateChart, ChangeFeed, stopTitle } from "./EngineParts";
import "../../styles/engine.css";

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

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 9000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  if (!engine) return null;
  const answered = [...engine.tracer.knowledge.values()].filter((s) => s.answers > 0).length;

  return (
    <>
      <div className="engine-dock" data-ui>
        <div aria-live="polite" className="contents">
          {notice && (
            <div className="engine-notice" role="status">
              <p className="engine-notice__kicker">Your path changed</p>
              <p className="engine-notice__text">{notice.text}</p>
              <div className="flex items-center gap-1">
                <button type="button" className={cn(buttonVariants({ size: "sm" }))} onClick={() => { setOpen(true); setNotice(null); }}>
                  See why
                </button>
                <button type="button" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))} onClick={() => setNotice(null)}>
                  <X className="size-4" aria-hidden="true" /><span className="sr-only">Dismiss</span>
                </button>
              </div>
            </div>
          )}
        </div>
        <button type="button" className="engine-button" onClick={() => setOpen(true)} data-pulse={notice ? "" : undefined}>
          <EngineMark />
          <span>Your engine</span>
          <span className="sr-only">: what it thinks you know and why your path changed</span>
          {answered > 0 && <span className="engine-button__count" aria-hidden="true">{answered}</span>}
        </button>
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="engine-sheet md:w-[30rem]" aria-describedby="engine-sheet-desc">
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
        <SheetTitle className="font-display text-xl font-bold tracking-[-0.01em]">Your engine</SheetTitle>
        <SheetDescription id="engine-sheet-desc" className="text-sm text-muted-foreground">
          It guesses what you know from your answers, then plans your path. Here is its work.
        </SheetDescription>
        {!profile && (
          <p className="mt-2 text-sm">
            It doesn't know you yet. <a className="font-semibold text-primary underline-offset-4 hover:underline" href="/start/">Answer six quick questions</a> and it builds a path for you.
          </p>
        )}
      </header>

      {next && (
        <section aria-labelledby="engine-next" className="flex flex-col gap-2 rounded-xl bg-card p-4 shadow-card">
          <h3 id="engine-next" className="text-xs font-semibold text-muted-foreground">Next for you</h3>
          <p className="font-semibold">{stopTitle(next, engine.catalog)}</p>
          <p className="text-sm text-muted-foreground">{next.reason.text}</p>
          <a className={cn(buttonVariants({ size: "sm" }), "self-start")} href={next.href}>Go <ArrowRight aria-hidden="true" /></a>
        </section>
      )}

      <section aria-labelledby="engine-know" className="flex flex-col gap-3">
        <h3 id="engine-know" className="font-semibold">What it thinks you know</h3>
        <EstimateBars engine={engine} limit={8} />
      </section>

      <section aria-labelledby="engine-moved" className="flex flex-col gap-3">
        <h3 id="engine-moved" className="font-semibold">How its estimates moved</h3>
        <EstimateChart engine={engine} />
      </section>

      <section aria-labelledby="engine-changes" className="flex flex-col gap-3">
        <h3 id="engine-changes" className="font-semibold">Why your path changed</h3>
        <ChangeFeed engine={engine} limit={8} />
      </section>

      <footer className="flex flex-wrap gap-2 border-t border-border pt-4">
        <a className={buttonVariants({ variant: "secondary", size: "sm" })} href="/path/">Your whole path</a>
        <a className={buttonVariants({ variant: "ghost", size: "sm" })} href="/engine/">How the engine works</a>
      </footer>
    </div>
  );
}

/** Three stacked bars that grow: the engine's mark. */
export function EngineMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-4 shrink-0", className)} aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M5 18V13M12 18V8M19 18V4" />
      <path d="M3.5 20.5h17" strokeWidth="1.5" />
    </svg>
  );
}
