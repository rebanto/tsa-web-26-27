/**
 * The three parts' visual identity (design-system.md, "Section colors"): one
 * icon and one color family each, used everywhere a part appears (nav,
 * headers, cards, progress, lesson frame). Put `data-section="<part>"` on an
 * element and the `*-section*` utilities inside it take that part's color.
 */
import { Network, PencilRuler, Scale, type LucideIcon } from "lucide-react";
import type { Section } from "../../core/contracts/vocab";

export const SECTION_ICON: Record<Section, LucideIcon> = {
  fundamentals: Network,
  tools: PencilRuler,
  ethics: Scale,
};

/** Short names for tight places (nav, tab bar, badges). */
export const SECTION_SHORT: Record<Section, string> = {
  fundamentals: "Fundamentals",
  tools: "Tools",
  ethics: "Ethics",
};

export const sectionClass = {
  /** A rounded icon tile tinted with the part's color. */
  tile: "inline-flex shrink-0 items-center justify-center rounded-lg bg-section-wash text-section-ink",
  /** The small colored dot used in nav and lists. */
  dot: "inline-block size-2 shrink-0 rounded-full bg-section",
  /** A soft chip: "Part 1 · Fundamentals". */
  chip: "inline-flex h-7 w-fit items-center gap-1.5 rounded-full bg-section-wash px-2.5 text-xs font-semibold text-section-ink",
};
