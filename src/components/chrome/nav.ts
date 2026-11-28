/**
 * The site's places (design-system.md, "Shell"), one list for the header, the
 * phone tab bar, the sheets and the footer.
 *
 * - Learn: the three parts, always together and in their own colors.
 * - Labs and Arena: explore bigger mechanisms; play quick games.
 * - Profile: your progress, XP and badges.
 * - More: everything else (footer and the phone More sheet).
 */
import type { Section } from "../../core/contracts/vocab";

export interface Place {
  href: string;
  label: string;
  /** Other path prefixes that count as being in this place. */
  also?: string[];
  /** The part of the course this place is (Learn places only). */
  section?: Section;
  /** One short line, for sheets and cards. */
  line?: string;
}

/** The grouped Learn cluster: exactly the three parts. */
export const LEARN_PLACES: Place[] = [
  { href: "/fundamentals/", label: "Fundamentals", section: "fundamentals", line: "How does AI work?" },
  { href: "/tools/", label: "Tools", section: "tools", line: "How can you use AI at school?" },
  { href: "/ethics/", label: "Ethics", section: "ethics", line: "How does AI affect people?" },
];

/** After Learn in the header: explore, then play. */
export const PLAY_PLACES: Place[] = [
  { href: "/labs/", label: "Labs", line: "Explore bigger mechanisms" },
  { href: "/arena/", label: "Arena", also: ["/bench/", "/play/", "/puzzles/", "/practice/"], line: "Quick games, alone or head to head" },
];

export const PROFILE_PLACE: Place = { href: "/profile/", label: "Profile", also: ["/progress/"] };

/** Reached from the footer, and from More on phones. */
export const MORE_PLACES: Place[] = [
  { href: "/about/", label: "About" },
  { href: "/philosophy/", label: "Philosophy" },
  { href: "/tsa/", label: "TSA forms" },
  { href: "/references/", label: "References" },
  { href: "/cheat-sheet/", label: "Cheat sheet" },
];

export function isActivePlace(place: Place, path: string): boolean {
  return [place.href, ...(place.also ?? [])].some((prefix) => path.startsWith(prefix));
}

/** Learn (phones) covers the three parts and their lessons. */
export function isLearnPath(path: string): boolean {
  return LEARN_PLACES.some((place) => path.startsWith(place.href));
}

/** The part a path belongs to, if any. */
export function sectionOfPath(path: string): Section | undefined {
  return LEARN_PLACES.find((place) => path.startsWith(place.href))?.section;
}
