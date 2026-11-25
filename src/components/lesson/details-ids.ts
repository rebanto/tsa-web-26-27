/** Shared ids for the lesson Details sheet (LessonDetails.astro and its script). */

/** The same slug the Cheat Sheet uses for `#term-…` anchors. */
export const termSlug = (term: string) =>
  term
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** A Details section a `<DetailsLink>` or `DetailsPortal` can point at. */
export type DetailsPart = "details-how" | "details-recordings" | "details-terms" | "details-sources";
