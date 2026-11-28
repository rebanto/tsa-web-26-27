/**
 * "How to play" for a game: `HowToPlay` is the numbered rules shown before the game starts,
 * `RulesButton` reopens the same rules in a sheet mid-game (Radix Dialog, so Esc closes it,
 * focus is trapped inside and returns to the button). Text lives in src/core/game-rules.ts.
 * Astro pages that ship no React use `RulesSheet.astro` instead.
 */
import { BookOpen } from "lucide-react";
import type { GameRules } from "../../core/game-rules";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "./sheet";

export function gameShortcutBlocked() {
  return Boolean(document.querySelector("dialog[open], [data-slot='sheet-content'][data-state='open']"));
}

export function RulesList({ rules, className }: { rules: GameRules; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <ol className="flex list-decimal flex-col gap-2 pl-5 text-[0.9375rem] leading-relaxed text-foreground marker:font-semibold marker:text-muted-foreground">
        {rules.steps.map((step) => <li key={step} className="pl-1">{step}</li>)}
      </ol>
      {rules.note && <p className="text-sm text-muted-foreground">{rules.note}</p>}
    </div>
  );
}

/** The rules in the page, before the game starts. */
export function HowToPlay({ rules, className, headingClass }: { rules: GameRules; className?: string; headingClass?: string }) {
  return (
    <section className={cn("flex flex-col gap-3 rounded-xl bg-card p-5 shadow-card", className)} aria-label={`How to play ${rules.game}`}>
      <h2 className={cn("font-display text-xl font-bold tracking-[-0.02em] text-foreground", headingClass)}>How to play</h2>
      <RulesList rules={rules} />
    </section>
  );
}

/** A small "Rules" button that opens the same rules in a sheet. */
export function RulesButton({ rules, className }: { rules: GameRules; className?: string }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" className={cn("-mr-3 text-muted-foreground hover:text-foreground", className)}>
          <BookOpen aria-hidden="true" />Rules<span className="sr-only">: how to play {rules.game}</span>
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle className="font-display text-xl font-bold tracking-[-0.02em]">How to play</SheetTitle>
          <SheetDescription>{rules.game}</SheetDescription>
        </SheetHeader>
        <RulesList rules={rules} />
      </SheetContent>
    </Sheet>
  );
}
