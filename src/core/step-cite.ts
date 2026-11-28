/**
 * One numbered sequence of source notes for a whole lesson page. LessonSteps
 * pages mix Markdown prose with captions written in the experience file; run
 * every piece through the same citer so `[@id]` notes number 1, 2, 3 … once
 * across the page and never repeat an element id.
 *
 *   import { source } from "../../core/content";
 *   const cite = pageCiter(source, `tools/${lesson.id}.md`);
 *   const prose = cite(await Astro.slots.render("default"));
 *   const caption = cite("A model picks one token at a time.[@jurafsky-martin-slp]");
 */
import { CITATION_PATTERN, sourceNoteHtml, type NoteSource } from "./source-notes";

/** `lookup` is the registry lookup (`source` from src/core/content). */
export function pageCiter(lookup: (id: string) => NoteSource | undefined, file = "a lesson") {
  let n = 0;
  return (html: string): string =>
    html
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
