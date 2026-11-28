/**
 * Utility class strings shared by the Bench, Play and Puzzles islands
 * (docs/webmaster/design-system.md). Kept here so every page uses the same look.
 */
export const fieldClass = {
  /** Text input or native select. */
  input:
    "h-11 w-full min-w-0 rounded-md border border-input bg-card px-3 text-base text-foreground pointer-fine:h-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  select:
    "h-11 min-w-0 rounded-md border border-input bg-card pl-3 pr-8 text-[0.9375rem] font-semibold text-foreground pointer-fine:h-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  label: "text-sm font-semibold text-foreground",
};

export const textClass = {
  pageTitle: "text-4xl font-bold leading-[1.05] tracking-[-0.03em] text-balance text-foreground sm:text-5xl",
  lead: "max-w-[36rem] text-lg leading-relaxed text-muted-foreground",
  block: "text-xl font-bold tracking-[-0.015em] text-balance text-foreground",
  meta: "text-sm text-muted-foreground",
  link: "font-semibold text-primary no-underline underline-offset-4 hover:underline",
  /** A link on its own line (not inside a sentence): a 44px row on touch screens. */
  lineLink: "inline-flex min-h-11 w-fit items-center font-semibold text-primary no-underline underline-offset-4 hover:underline pointer-fine:min-h-0",
  /** A pill that toggles (aria-pressed) — filters and choices. */
  chip:
    "inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold text-muted-foreground transition-colors duration-[120ms] hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:border-primary aria-pressed:bg-primary-wash aria-pressed:text-primary pointer-fine:h-10",
  /** A big stat number (XP, score, rating). */
  stat: "text-3xl font-bold tracking-[-0.02em] tabular-nums text-foreground",
  statLabel: "text-sm text-muted-foreground",
  /** Sunk tile for stats and the thing you manipulate. */
  tile: "flex flex-col gap-1 rounded-lg bg-muted p-4",
};

/** Outline for recorded AI text when the footer's "Outline AI-written examples" switch is on. */
export const aiOutline =
  "in-data-highlight-ai:outline-2 in-data-highlight-ai:outline-offset-4 in-data-highlight-ai:outline-dashed in-data-highlight-ai:outline-primary";
