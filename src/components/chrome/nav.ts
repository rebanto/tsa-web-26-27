/** The site's places, one list for the header, the phone tab bar and the footer. */
export interface Place {
  href: string;
  label: string;
  /** Other path prefixes that count as being in this place. */
  also?: string[];
}

/** Header (desktop): the three parts, then the two ways to practice. */
export const NAV_PLACES: Place[] = [
  { href: "/fundamentals/", label: "Fundamentals" },
  { href: "/tools/", label: "Tools" },
  { href: "/ethics/", label: "Ethics" },
  { href: "/bench/", label: "Bench", also: ["/play/"] },
  { href: "/puzzles/", label: "Puzzles", also: ["/practice/"] },
];

/** Reached from the footer, and from More on phones. */
export const MORE_PLACES: Place[] = [
  { href: "/progress/", label: "Progress" },
  { href: "/cheat-sheet/", label: "Cheat sheet" },
  { href: "/references/", label: "References" },
  { href: "/about/", label: "About" },
];

export function isActivePlace(place: Place, path: string): boolean {
  return [place.href, ...(place.also ?? [])].some((prefix) => path.startsWith(prefix));
}

/** Learn (phones) covers Home and the three parts. */
export function isLearnPath(path: string): boolean {
  return path === "/" || ["/fundamentals/", "/tools/", "/ethics/"].some((prefix) => path.startsWith(prefix));
}
