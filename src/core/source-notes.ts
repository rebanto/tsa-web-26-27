/**
 * Source notes (mobile.md, "Layout rules"; philosophy.md, craft rule 3).
 *
 * One markup for every inline citation, used by `<Source>` in Astro pages and
 * by `[@source-id]` in lesson Markdown (citeSourcesInHtml, run by LessonView):
 * - phones: a numbered marker; tapping it expands the note in place
 * - from 900px: the note sits in the margin beside the line it supports
 * It is plain HTML and CSS (a labelled checkbox), so it works before any
 * script loads, from the keyboard, and with screen readers.
 * Styles live in src/styles/components.css (`.source-note`).
 */
export interface NoteSource {
  id: string;
  title: string;
  authors: readonly string[];
  organizationAuthors?: readonly string[];
  year?: number;
  container?: string;
}

const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => ESCAPES[c]!);

// cspell:ignore Organisation
// Legacy fallback for entries without explicit group-author metadata.
const ORGANIZATION =
  /\b(Inc|LLC|Ltd|Company|Corporation|Tribunal|Court|Commission|Institute|Association|Agency|Department|Foundation|Organisation|Organization|University|contributors|developers|authors|maintainers|affiliates|Team|Cloud|Face|Research|Schools|Centre|Center|Work|Analysis|Academy|Platforms|Paris|Workspace|Education|Engineering|AI)\b|\d/;

/** Words that belong to the surname when they come right before it: "Al Ali", "van Gogh". */
const SURNAME_PARTICLES = new Set(["al", "el", "van", "von", "bin", "ibn"]);

/** An author's surname; organizations ("Federal Communications Commission") keep their whole name. */
function surname(author: string, organizationAuthors?: readonly string[]): string {
  if ((organizationAuthors?.includes(author) ?? ORGANIZATION.test(author)) || !author.includes(" ")) return author;
  const words = author.split(" ");
  let start = words.length - 1;
  while (start > 1 && SURNAME_PARTICLES.has(words[start - 1]!.toLowerCase())) start -= 1;
  return words.slice(start).join(" ");
}

/** `Weizenbaum, 1976`, `Jurafsky & Martin` or `Liang et al., 2023` (APA-style short form). */
export function shortCitation(source: NoteSource): string {
  const [first, second] = source.authors;
  const name = (author: string) => surname(author, source.organizationAuthors);
  const who = !first
    ? source.title
    : source.authors.length === 2
      ? `${name(first)} & ${name(second!)}`
      : `${name(first)}${source.authors.length > 2 ? " et al." : ""}`;
  return `${who}${source.year ? `, ${source.year}` : ""}`;
}

export interface SourceNoteOptions {
  source: NoteSource;
  /** The note's number on this page. */
  n: number;
  /** Prefix for the element id when one page has several numbered sequences. */
  scope?: string;
}

export function sourceNoteHtml({ source, n, scope = "sn" }: SourceNoteOptions): string {
  const id = `${scope}-${source.id}-${n}`;
  const cite = escapeHtml(shortCitation(source));
  const period = (text: string) => /[.!?]$/.test(text) ? "" : ".";
  const where = source.container ? ` ${escapeHtml(source.container)}${period(source.container)}` : "";
  return (
    `<span class="source-note">` +
    `<input type="checkbox" class="source-note__toggle" id="${id}">` +
    `<label class="source-note__marker" for="${id}"><span class="visually-hidden">Source </span>${n}</label>` +
    `<span class="source-note__body" role="note">` +
    `<span class="source-note__n" aria-hidden="true">${n}</span> ` +
    `<a href="/references/#${escapeHtml(source.id)}">${cite}</a>${period(cite)} ` +
    `<cite>${escapeHtml(source.title)}</cite>${period(source.title)}${where}` +
    `</span></span>`
  );
}

/** `[@source-id]` in lesson Markdown. Ids are kebab-case, like every registry id. */
export const CITATION_PATTERN = /\[@([a-z0-9]+(?:-[a-z0-9]+)*)\]/g;

/**
 * Turns `[@id]` in rendered lesson HTML into numbered source notes (1, 2, …
 * in reading order). Text inside <code> and <pre> is left alone, since `[@id]`
 * there is an example, not a citation. Works on the HTML whatever Markdown
 * processor produced it. Throws on an id that isn't in the registry, so a
 * typo fails the build.
 */
export function citeSourcesInHtml(html: string, lookup: (id: string) => NoteSource | undefined, file = "a lesson"): string {
  let n = 0;
  // Split out code blocks and spans; odd indexes are code and pass through untouched.
  return html
    .split(/(<pre\b[\s\S]*?<\/pre>|<code\b[\s\S]*?<\/code>)/i)
    .map((part, i) =>
      i % 2 === 1
        ? part
        : part.replace(CITATION_PATTERN, (_, id: string) => {
            const source = lookup(id);
            if (!source) throw new Error(`${file}: [@${id}] is not in the source registry (content/sources/).`);
            n += 1;
            return sourceNoteHtml({ source, n });
          }),
    )
    .join("");
}
