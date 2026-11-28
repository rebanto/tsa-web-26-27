import { describe, expect, it } from "vitest";
import { pageCiter } from "../src/core/step-cite";
import type { NoteSource } from "../src/core/source-notes";

const registry: Record<string, NoteSource> = {
  "jurafsky-martin-slp": { id: "jurafsky-martin-slp", title: "Speech and Language Processing", authors: ["Daniel Jurafsky", "James H. Martin"] },
  "nasa-neptune-facts": { id: "nasa-neptune-facts", title: "Neptune: Facts", authors: ["NASA"], year: 2017 },
};
const lookup = (id: string) => registry[id];

describe("pageCiter", () => {
  it("numbers source notes once across several pieces of one page", () => {
    const cite = pageCiter(lookup, "test");
    const first = cite("<p>One.[@jurafsky-martin-slp]</p>");
    const second = cite("A caption.[@jurafsky-martin-slp] Another.[@nasa-neptune-facts]");
    expect(first).toContain('id="sn-jurafsky-martin-slp-1"');
    expect(second).toContain('id="sn-jurafsky-martin-slp-2"');
    expect(second).toContain('id="sn-nasa-neptune-facts-3"');
  });

  it("leaves code alone and rejects unknown ids", () => {
    const cite = pageCiter(lookup, "test");
    expect(cite("<code>[@not-a-source]</code>")).toBe("<code>[@not-a-source]</code>");
    expect(() => cite("Bad.[@not-a-real-source-id]")).toThrow(/not in the source registry/);
  });
});
