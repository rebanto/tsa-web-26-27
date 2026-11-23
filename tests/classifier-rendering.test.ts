import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { F2ClassifierDemo } from "../src/figures/F2ClassifierDemo";
import { experimentReducer, initialExperiment } from "../src/figures/f2-experiment";
import { SAMPLE_HEADLINES } from "../src/figures/f2-sample-headlines";

it("renders a worked sample with scores and chart controls before asking for a prediction", () => {
  const html = renderToStaticMarkup(createElement(F2ClassifierDemo, { headlines: [...SAMPLE_HEADLINES], sample: true }));
  expect(html).toContain("Sample data.");
  expect(html).toContain("22 of 24 training headlines right");
  expect(html).toContain("33 of 56 new headlines right");
  expect(html).toContain("7 of 12 clickbait marked normal");
  expect(html).toContain('aria-label="Inspect ');
  expect(html).not.toContain("Run it");
});

it("requires a fresh prediction for each batch or when the training labels change", () => {
  const chosen = experimentReducer(initialExperiment, { type: "choose", option: "add-noise" });
  expect(experimentReducer(chosen, { type: "run" })).toBe(chosen);

  const predicted = experimentReducer(chosen, { type: "predict", prediction: "down" });
  const ran = experimentReducer(predicted, { type: "run" });
  expect(ran.ran).toBe(true);
  expect(experimentReducer(ran, { type: "predict", prediction: "up" })).toBe(ran);

  const next = experimentReducer(ran, { type: "next" });
  expect(next).toEqual({ ...chosen, firstDraw: 21 });
  expect(experimentReducer(next, { type: "run" })).toBe(next);
  expect(experimentReducer(ran, { type: "edit-data" })).toEqual(chosen);
});
