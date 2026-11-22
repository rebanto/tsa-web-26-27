import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { F3TokensDemo } from "../src/figures/F3TokensDemo";

it("renders a real worked example before the vocabulary loads", () => {
  const html = renderToStaticMarkup(createElement(F3TokensDemo));
  expect(html).toContain("9 tokens");
  expect(html).toContain("cl100k_base");
  expect(html).toContain("AI can sound right and still be wrong.");
  expect(html).toContain("Follow the byte-pair merges");
  expect(html).toContain("tokenization");
  expect(html).not.toContain("Recorded model probability");
});
