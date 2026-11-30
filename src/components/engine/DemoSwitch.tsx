/**
 * See the site two ways (the TSA demo): as a new student, where the engine
 * learns about you and builds a path, or as a returning student whose path
 * the engine has already been adapting for a week. Both are browser-local
 * accounts; switching replaces what this browser has saved, so it asks first
 * when that is the visitor's own progress.
 *
 * The same switch works from a link: `/?demo=new` or `/?demo=returning`
 * (handled in src/core/client-store.ts).
 */
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { getClientStore, useMineProgressEvents } from "../../core/client-store";
import { switchDemo } from "../../core/demo-switch";
import { buttonVariants } from "../ui/button";
import { cn } from "@/lib/utils";

type Mode = "new" | "returning";

const MODES: Record<Mode, { title: string; body: string; action: string; href: string }> = {
  new: {
    title: "New student",
    body: "Start from zero. Answer six quick questions and a short check, and watch the engine build a path for you.",
    action: "Start as a new student",
    href: "/start/",
  },
  returning: {
    title: "Returning student",
    body: "A week of answers is already in: a placement check, lessons, a few mix-ups. See where the engine moved things, and why.",
    action: "Open as a returning student",
    href: "/path/",
  },
};

export function DemoSwitch() {
  // Re-render when progress changes; ask before replacing any answers the learner made.
  useMineProgressEvents();
  const [confirm, setConfirm] = useState<Mode | null>(null);
  const own = getClientStore().hasOwnWork();
  const go = (mode: Mode) => {
    if (own && confirm !== mode) {
      setConfirm(mode);
      return;
    }
    switchDemo(mode);
    window.location.assign(MODES[mode].href);
  };
  return (
    <div className="grid gap-3 sm:grid-cols-2" data-ui>
      {(Object.keys(MODES) as Mode[]).map((mode) => (
        <div key={mode} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-card">
          <h3 className="font-display text-lg font-bold">{MODES[mode].title}</h3>
          <p className="text-sm text-muted-foreground">{MODES[mode].body}</p>
          {confirm === mode && <p className="text-sm font-semibold" role="status">This replaces the progress saved in this browser. Press again to switch.</p>}
          <button type="button" className={cn(buttonVariants({ variant: mode === "new" ? "default" : "secondary" }), "group mt-auto self-start")} onClick={() => go(mode)}>
            {confirm === mode ? "Yes, switch" : MODES[mode].action}
            <ArrowRight className="transition-transform duration-[120ms] ease-out group-hover:translate-x-0.5" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
