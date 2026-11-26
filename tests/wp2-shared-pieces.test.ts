/** WP2 shared pieces: one-key answers, numbering, source notes, threshold math, mechanism links. */
import { describe, expect, it } from "vitest";
import { answerKey } from "../src/components/checks/answer-keys";
import { passing, thresholdAt, thresholdKey } from "../src/components/compositions/threshold";
import { figureLabel, sectionPosition } from "../src/core/lesson-numbers";
import { Source } from "../src/core/contracts/registry";
import { whereThisShowsUp, whyItHappens } from "../src/core/mechanisms";
import { citeSourcesInHtml, shortCitation, sourceNoteHtml, type NoteSource } from "../src/core/source-notes";

describe("one-key answers", () => {
  const radio = { tagName: "INPUT", type: "radio" };
  it("maps number keys to options in range", () => {
    expect(answerKey("1", { options: 3, revealed: false, target: radio })).toEqual({ kind: "pick", index: 0 });
    expect(answerKey("3", { options: 3, revealed: false })).toEqual({ kind: "pick", index: 2 });
    expect(answerKey("4", { options: 3, revealed: false })).toBeNull();
  });

  it("checks with Enter, but lets a focused button handle its own Enter", () => {
    expect(answerKey("Enter", { options: 3, revealed: false, target: radio })).toEqual({ kind: "submit" });
    expect(answerKey("Enter", { options: 3, revealed: false, target: { tagName: "BUTTON" } })).toBeNull();
  });

  it("moves on with Enter or Space after the reveal", () => {
    expect(answerKey("Enter", { options: 3, revealed: true, target: { tagName: "DIV" } })).toEqual({ kind: "next" });
    expect(answerKey(" ", { options: 3, revealed: true, target: { tagName: "DIV" } })).toEqual({ kind: "next" });
    expect(answerKey("2", { options: 3, revealed: true })).toBeNull();
  });

  it("never fires while typing or with a modifier held", () => {
    expect(answerKey("1", { options: 3, revealed: false, target: { tagName: "INPUT", type: "text" } })).toBeNull();
    expect(answerKey("1", { options: 3, revealed: false, target: { tagName: "TEXTAREA" } })).toBeNull();
    expect(answerKey("1", { options: 3, revealed: false, modified: true })).toBeNull();
  });
});

describe("lesson numbering", () => {
  const all = [
    { id: "f3", section: "fundamentals" as const, order: 3 },
    { id: "f1", section: "fundamentals" as const, order: 1 },
    { id: "e3", section: "ethics" as const, order: 3 },
  ];
  it("numbers by position among the lessons on this build, never by a gap", () => {
    expect(sectionPosition({ id: "f3", section: "fundamentals" }, all)).toBe(2);
    expect(sectionPosition({ id: "e3", section: "ethics" }, all)).toBe(1);
  });

  it("keeps the figure number declared by the lesson", () => {
    expect(figureLabel({ number: "4.2" })).toBe("Fig. 4.2");
  });
});

describe("source notes", () => {
  const weizenbaum: NoteSource = { id: "weizenbaum-1976", title: "Computer Power & Human Reason", authors: ["Joseph Weizenbaum"], year: 1976 };
  it("writes short APA-style citations", () => {
    expect(shortCitation(weizenbaum)).toBe("Weizenbaum, 1976");
    expect(shortCitation({ ...weizenbaum, authors: ["Daniel Jurafsky", "James H. Martin"], year: undefined })).toBe("Jurafsky & Martin");
    expect(shortCitation({ ...weizenbaum, authors: ["A B", "C D", "E F"], year: 2023 })).toBe("B et al., 2023");
    // Surname particles stay with the surname (registry al-ali-2026).
    expect(shortCitation({ ...weizenbaum, authors: ["Adnan Al Ali", "Jindřich Helcl", "Jindřich Libovický"], year: 2026 })).toBe("Al Ali et al., 2026");
    expect(shortCitation({ ...weizenbaum, authors: ["Ludwig van Beethoven"], year: 1800 })).toBe("van Beethoven, 1800");
    expect(shortCitation({ ...weizenbaum, authors: ["Federal Communications Commission"], year: 2024 })).toBe(
      "Federal Communications Commission, 2024",
    );
    // Group and course names keep their whole name, not a last word.
    for (const group of ["UC Berkeley CS 188", "Stanford CS231n", "scikit-learn developers", "ES Tooling authors", "Perplexity AI", "Hugging Face", "NLLB Team", "Wolfram Research", "Show Your Work", "Ville de Paris"]) {
      expect(shortCitation({ ...weizenbaum, authors: [group], year: undefined })).toBe(group);
    }
    expect(shortCitation({ ...weizenbaum, authors: [] })).toBe("Computer Power & Human Reason, 1976");
  });

  it("renders a numbered, labelled, escaped note that links to References", () => {
    const html = sourceNoteHtml({ source: weizenbaum, n: 2 });
    expect(html).toContain('id="sn-weizenbaum-1976-2"');
    expect(html).toContain('for="sn-weizenbaum-1976-2"');
    expect(html).toContain('<span class="visually-hidden">Source </span>2');
    expect(html).toContain('href="/references/#weizenbaum-1976"');
    expect(html).toContain("Computer Power &amp; Human Reason");
    expect(html).not.toContain("<script");
  });

  it("uses explicit group credits for mixed bylines ahead of the fallback", () => {
    const authors = ["Jordan Paris", "Example Press"];
    const group = Source.parse({
      id: "example-credit",
      kind: "book",
      title: "Example title",
      authors,
      organizationAuthors: ["Example Press"],
      verified: false,
    });
    expect(shortCitation(group)).toBe("Paris & Example Press");
    expect(Source.safeParse({ ...group, organizationAuthors: ["Typo Press"] }).success).toBe(false);
  });

  it("uses the punctuation already at the end of a citation, title or container", () => {
    const source = { ...weizenbaum, authors: ["A B", "C D", "E F"], year: undefined, title: "A question?", container: "Example Inc." };
    expect(sourceNoteHtml({ source, n: 1 })).toContain("B et al.</a> <cite>A question?</cite> Example Inc.");
  });

  it("turns [@id] in lesson HTML into numbered notes and leaves code alone", () => {
    const lookup = (id: string) => (id === weizenbaum.id ? weizenbaum : undefined);
    const html = citeSourcesInHtml(
      "<p>ELIZA used rules.[@weizenbaum-1976] Then more.[@weizenbaum-1976]</p><p><code>[@weizenbaum-1976]</code></p><pre>[@x]</pre>",
      lookup,
    );
    expect(html.match(/class="source-note"/g)).toHaveLength(2);
    expect(html).toContain(">1</label>");
    expect(html).toContain(">2</label>");
    expect(html).toContain("<code>[@weizenbaum-1976]</code>");
    expect(html).toContain("<pre>[@x]</pre>");
  });

  it("fails the build on an id that isn't in the registry", () => {
    expect(() => citeSourcesInHtml("<p>A claim.[@no-such-source]</p>", () => undefined, "lesson.md")).toThrow(
      /no-such-source.*not in the source registry/,
    );
  });
});

describe("drag a threshold", () => {
  it("places the line where a tap or drag lands, clamped to the strip", () => {
    expect(thresholdAt(150, 100, 200)).toBe(25);
    expect(thresholdAt(50, 100, 200)).toBe(0);
    expect(thresholdAt(400, 100, 200)).toBe(100);
    expect(thresholdAt(10, 0, 0)).toBe(0);
  });

  it("moves with the slider keys and ignores others", () => {
    expect(thresholdKey("ArrowRight", 50)).toBe(51);
    expect(thresholdKey("PageDown", 5)).toBe(0);
    expect(thresholdKey("End", 3)).toBe(100);
    expect(thresholdKey("a", 3)).toBeNull();
  });

  it("counts points at or above the line", () => {
    expect(passing([10, 50, 90], 50)).toBe(2);
  });
});

describe("mechanism links on draft builds", () => {
  const lessons = [
    { id: "f1", section: "fundamentals" as const, title: "F1", status: "draft" as const, mechanisms: ["rules-vs-learned" as const] },
    { id: "t1", section: "tools" as const, title: "T1", status: "draft" as const, because: ["rules-vs-learned" as const] },
  ];
  it("links only shipped lessons by default (production)", () => {
    expect(whyItHappens(lessons[1]!, lessons)).toEqual([]);
    expect(whereThisShowsUp(lessons[0]!, lessons)).toEqual([]);
  });

  it("links drafts when the build has them, so previews can follow the chain", () => {
    expect(whyItHappens(lessons[1]!, lessons, { drafts: true }).map((o) => o.lesson.id)).toEqual(["f1"]);
    expect(whereThisShowsUp(lessons[0]!, lessons, { drafts: true }).map((l) => l.id)).toEqual(["t1"]);
  });

  it("still prefers a shipped teacher over a draft one", () => {
    const withShipped = [{ ...lessons[0]!, id: "f1-draft" }, { ...lessons[0]!, status: "shipped" as const }, lessons[1]!];
    expect(whyItHappens(lessons[1]!, withShipped, { drafts: true })[0]!.lesson.id).toBe("f1");
  });
});
