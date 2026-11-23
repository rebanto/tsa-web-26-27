import type { ReactNode } from "react";
import type { BadgeId } from "../../core/badges";

/**
 * Flat line-drawn badge marks: one ring, one pictogram, ink and the accent.
 * No robots, brains, sparkles or circuits (visual.md). Decorative: the badge
 * name and its state are always given in text next to the mark.
 */
const MARKS: Record<BadgeId, ReactNode> = {
  // An hourglass: three eras of chatbots.
  "time-traveler": (
    <>
      <path d="M17 13h14M17 35h14" />
      <path d="M19 13c0 7 10 7 10 11s-10 4-10 11M29 13c0 7-10 7-10 11s10 4 10 11" />
      <path className="badge-art__fill" d="M21 32.5c1-2 5-2 6 0z" />
    </>
  ),
  // A fence between two kinds of dots, snapped.
  "model-breaker": (
    <>
      <path d="M13 34l9-9M26 21l9-9" />
      <circle className="badge-art__fill" cx="16" cy="17" r="2.6" />
      <circle className="badge-art__fill" cx="21" cy="13" r="2.6" />
      <circle cx="31" cy="31" r="2.6" />
      <circle cx="27" cy="35" r="2.6" />
    </>
  ),
  // Three token tiles.
  "token-counter": (
    <>
      <rect x="10" y="18" width="8" height="12" rx="1.5" />
      <rect className="badge-art__fill" x="20" y="18" width="8" height="12" rx="1.5" />
      <rect x="30" y="18" width="8" height="12" rx="1.5" />
    </>
  ),
  // A task card linked to the right tool.
  matchmaker: (
    <>
      <rect x="10" y="14" width="11" height="9" rx="1.5" />
      <rect className="badge-art__fill" x="27" y="25" width="11" height="9" rx="1.5" />
      <path d="M21 18.5h4a3 3 0 0 1 3 3V25" />
    </>
  ),
  // A magnifier over a quotation mark.
  "citation-sleuth": (
    <>
      <circle cx="21" cy="21" r="8" />
      <path d="M27 27l8 8" />
      <path className="badge-art__fill" d="M18 18.5h3v3l-2 3M21.5 18.5h3v3l-2 3" />
    </>
  ),
  // A probe card with a question mark.
  "model-detective": (
    <>
      <path d="M12 14h24v15H24l-6 5v-5h-6z" />
      <path d="M21.5 19a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1 1-1 1.7" />
      <circle className="badge-art__fill" cx="24" cy="26.2" r="1.2" />
    </>
  ),
  // The confidence dial, needle at an honest middle.
  "calibrated-thinker": (
    <>
      <path d="M11 30a13 13 0 0 1 26 0" />
      <path d="M14.5 21.5l2 1.5M24 17v2.5M33.5 21.5l-2 1.5" />
      <path className="badge-art__accent" d="M24 30l5.5-7" />
      <circle className="badge-art__fill" cx="24" cy="30" r="2" />
    </>
  ),
  // Two arrows turning a call around.
  "open-mind": (
    <>
      <path d="M14 22a10 10 0 0 1 18-4" />
      <path d="M32 12v6h-6" />
      <path className="badge-art__accent" d="M34 26a10 10 0 0 1-18 4" />
      <path className="badge-art__accent" d="M16 36v-6h6" />
    </>
  ),
  // A policy page with ticked lines.
  "policy-architect": (
    <>
      <path d="M15 11h14l5 5v21H15z" />
      <path d="M19 20l1.5 1.5L23 19M26 20.5h4M19 27l1.5 1.5L23 26M26 27.5h4" />
      <path className="badge-art__accent" d="M19 33h11" />
    </>
  ),
  // Three parts on one path, ending in a check.
  "course-complete": (
    <>
      <path d="M13 31h22" />
      <circle className="badge-art__fill" cx="13" cy="31" r="2.6" />
      <circle className="badge-art__fill" cx="24" cy="31" r="2.6" />
      <circle className="badge-art__fill" cx="35" cy="31" r="2.6" />
      <path className="badge-art__accent" d="M18 18l4 4 8-8" />
    </>
  ),
};

export function BadgeArt({ id }: { id: BadgeId }) {
  return (
    <svg className="badge-art" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <circle className="badge-art__ring" cx="24" cy="24" r="22" />
      <g className="badge-art__mark">{MARKS[id]}</g>
    </svg>
  );
}
