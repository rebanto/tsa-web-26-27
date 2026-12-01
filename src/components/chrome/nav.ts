/**
 * The site's places (design-system.md, "Shell"), one list for the header, the
 * phone tab bar, the sheets and the footer.
 *
 * - Courses: the three parts, always together (one menu in the header, one
 *   sheet on phones), each with its question and lesson count.
 * - Labs and Arena: explore bigger mechanisms; play quick games.
 * - Cheat sheet: every takeaway and term (study aid, in the header).
 * - Philosophy and TSA documentation: why the site works this way, and the
 *   event paperwork with references (right side of the header).
 * - Profile: your progress, XP and badges.
 */
import type { Section } from "../../core/contracts/vocab";

export interface Place {
  href: string;
  label: string;
  /** Other path prefixes that count as being in this place. */
  also?: string[];
  /** The part of the course this place is (course places only). */
  section?: Section;
  /** One short line, for sheets and cards. */
  line?: string;
}

/** The name of the group that holds the three parts (header menu, tab, sheet, footer). */
export const COURSES_LABEL = "Courses";

/** The three parts, always together and in this order. */
export const LEARN_PLACES: Place[] = [
  { href: "/fundamentals/", label: "Fundamentals", section: "fundamentals", line: "How does AI work?" },
  { href: "/tools/", label: "Tools", section: "tools", line: "How can you use AI at school?" },
  { href: "/ethics/", label: "Ethics", section: "ethics", line: "How does AI affect people?" },
];

/** After Courses in the header: explore, then play. */
export const PLAY_PLACES: Place[] = [
  { href: "/labs/", label: "Labs", line: "Try experiments and compare AI models" },
  { href: "/arena/", label: "Arena", also: ["/play/", "/puzzles/", "/practice/"], line: "Play quick games alone or with a friend" },
];

/** Study aid, right after the games in the header. */
export const STUDY_PLACE: Place = { href: "/cheat-sheet/", label: "Cheat sheet", line: "Search lesson takeaways and the glossary" };

/** About the site, at the header's right edge. */
export const SITE_PLACES: Place[] = [
  { href: "/philosophy/", label: "Philosophy", line: "How we teach and who made the site" },
  { href: "/tsa/", label: "TSA documentation", also: ["/references/"], line: "Webmaster forms and references" },
];

/** Your own path, built by the engine: the first place in every nav. */
export const PATH_PLACE: Place = { href: "/path/", label: "My path", line: "The path built for you, and why" };

export const PROFILE_PLACE: Place = { href: "/profile/", label: "Profile", also: ["/progress/"] };

/** The phone More sheet: the study aid and the site pages. */
export const MORE_PLACES: Place[] = [STUDY_PLACE, ...SITE_PLACES];

export function isActivePlace(place: Place, path: string): boolean {
  return [place.href, ...(place.also ?? [])].some((prefix) => path.startsWith(prefix));
}

/** Courses covers the three parts and their lessons. */
export function isLearnPath(path: string): boolean {
  return LEARN_PLACES.some((place) => path.startsWith(place.href));
}

/** The part a path belongs to, if any. */
export function sectionOfPath(path: string): Section | undefined {
  return LEARN_PLACES.find((place) => path.startsWith(place.href))?.section;
}
