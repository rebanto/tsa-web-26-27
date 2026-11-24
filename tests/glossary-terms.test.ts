import { expect, it } from "vitest";
import { loadContent } from "../scripts/lib/load-content";

const { glossary, lessons } = loadContent(process.cwd()).bundle;
const terms = new Set(glossary.map((t) => t.term));

it("has every core Cheat Sheet term the spec names", () => {
  // spec.md, Cheat Sheet / Glossary: Tokens, Hallucinations, Temperature,
  // Context Window, Five Ethical Lenses, MLA/APA AI disclosure rules.
  for (const term of ["Token", "Hallucination", "Temperature", "Context window", "Five Ethical Lenses", "AI disclosure (MLA and APA)"]) {
    expect(terms, term).toContain(term);
  }
});

it("lists every lesson that teaches a term among the lessons that mark it", () => {
  // A term's "Taught in" lessons should also mark it, so lesson pages and the
  // Cheat Sheet agree. Lessons that only use a term show as "Also used in".
  const marked = new Map(lessons.map((l) => [l.data.id, new Set(l.data.terms)]));
  for (const entry of glossary) {
    for (const id of entry.lessons) {
      const lesson = marked.get(id);
      if (lesson) expect(lesson, `${id} should mark "${entry.term}"`).toContain(entry.term);
    }
  }
});

it("keeps seeAlso pointing at real terms", () => {
  for (const entry of glossary) for (const other of entry.seeAlso) expect(terms, `${entry.term} → ${other}`).toContain(other);
});
