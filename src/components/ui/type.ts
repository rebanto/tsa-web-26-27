/**
 * The type roles (design-system.md, "Type"). One ladder for the whole site,
 * so a heading looks the same wherever it sits. Display sizes are fluid:
 * they grow continuously with the viewport (clamp), not in breakpoint jumps.
 * Use these strings in .astro and .tsx instead of re-typing sizes.
 */
export const typeClass = {
  /** The Home headline only. 48px at 360 → 116px at 1366+. */
  display:
    "font-display text-[clamp(3rem,6.8vw_+_1.4rem,7.25rem)] leading-[0.94] font-bold tracking-[-0.05em] text-foreground",
  /** A page's h1. 44px at 360 → 72px at 1280+. */
  title:
    "font-display text-[clamp(2.75rem,2.9vw_+_2.1rem,4.5rem)] leading-[0.98] font-bold tracking-[-0.045em] text-balance text-foreground",
  /** A major section's h2 on a long page (Home, indexes). 28px → 44px. */
  heading:
    "font-display text-[clamp(1.75rem,1.6vw_+_1.4rem,2.75rem)] leading-[1.05] font-bold tracking-[-0.035em] text-balance text-foreground",
  /** A block's h2 inside a page. 24px. */
  subheading: "font-display text-2xl leading-tight font-bold tracking-[-0.025em] text-balance text-foreground",
  /** One plain sentence under a title or heading. */
  lead: "max-w-[36rem] text-lg leading-relaxed text-muted-foreground",
  /** Under a figure: what it shows and how to use it. Regular text face, never mono. */
  caption: "max-w-[42rem] text-sm leading-relaxed text-muted-foreground",
  /** Small facts next to a thing: "1 player", "41 lessons". */
  meta: "text-sm text-muted-foreground",
};
