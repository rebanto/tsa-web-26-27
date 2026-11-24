// cspell:ignore COMPAS compas propublica Publica Dieterich erater Broward recidivated reoffend Kleinberg Mullainathan Raghavan Crossref fulltext NLLB outof petrov Chouldechova Northpointe Ramineni
/**
 * E5 figure 4.15 data: published aggregate numbers only. No person here is
 * simulated. Every value is copied from the source named beside it, with the
 * precision that source printed. tests/e5-bias-data.test.ts recomputes the
 * published percentages from ProPublica's published counts, so a typo fails.
 *
 * Token counts are not stored here: they come from src/fixtures/token-tax.json,
 * which scripts/tokenizer-example.ts computes with the pinned tokenizer (F3).
 */

export type Group = "black" | "white";
export const GROUP_NAME: Record<Group, string> = { black: "Black defendants", white: "White defendants" };

/**
 * ProPublica's two-year contingency tables for the COMPAS general recidivism
 * score, "Low" vs. "Not Low" (Medium and High), from "How We Analyzed the
 * COMPAS Recidivism Algorithm" (2016). "Survived" = not rearrested within two
 * years; "Recidivated" = rearrested. Source id: propublica-compas-method-2016.
 */
export const COMPAS_COUNTS: Record<Group, { survived: { low: number; high: number }; recidivated: { low: number; high: number } }> = {
  black: { survived: { low: 990, high: 805 }, recidivated: { low: 532, high: 1369 } },
  white: { survived: { low: 1139, high: 349 }, recidivated: { low: 461, high: 505 } },
};

/** Share of each group rearrested within two years. Chouldechova (2017), section 2.1; also Northpointe's report, section 3.1 (0.51 vs. 0.39). */
export const REARREST_RATE: Record<Group, number> = { black: 0.51, white: 0.39 };

export type Side = "propublica" | "northpointe";

export interface CompasQuestion {
  /** The same words both sides used for the two error types. */
  label: string;
  /** Who is in the denominator, in plain words. */
  outOf: string;
  /** Percentages exactly as the source printed them. */
  pct: Record<Group, number>;
  decimals: number;
}

export interface CompasView {
  name: string;
  sourceId: string;
  /** Which way the side divides the table: across rows (what happened) or down columns (the label). */
  divides: "rows" | "columns";
  questions: [CompasQuestion, CompasQuestion];
}

export const COMPAS_VIEWS: Record<Side, CompasView> = {
  // "Prediction Fails Differently for Black Defendants" table, Machine Bias (2016).
  propublica: {
    name: "ProPublica",
    sourceId: "propublica-machine-bias-2016",
    divides: "rows",
    questions: [
      { label: "Labeled higher risk, but didn’t re-offend", outOf: "out of everyone who didn’t re-offend", pct: { black: 44.9, white: 23.5 }, decimals: 1 },
      { label: "Labeled lower risk, yet did re-offend", outOf: "out of everyone who did re-offend", pct: { black: 28.0, white: 47.7 }, decimals: 1 },
    ],
  },
  // Dieterich, Mendoza & Brennan (2016), section 2.1, Northpointe's Main Findings.
  northpointe: {
    name: "Northpointe",
    sourceId: "northpointe-response-2016",
    divides: "columns",
    questions: [
      { label: "Labeled higher risk, but didn’t re-offend", outOf: "out of everyone labeled higher risk", pct: { black: 37, white: 41 }, decimals: 0 },
      { label: "Labeled lower risk, yet did re-offend", outOf: "out of everyone labeled lower risk", pct: { black: 35, white: 29 }, decimals: 0 },
    ],
  },
};

/**
 * Ramineni & Williamson (2018), ETS RR-18-12, Table 6, argument prompts of the
 * GRE General Test before 2012 (models built on 2009–2010 data). Mean of
 * e-rater's operational score minus the operational human score, on the
 * 6-point scale.
 */
export const ERATER_ARGUMENT_GAPS: { group: string; n: number; erater: number; human: number; gap: number }[] = [
  { group: "All test takers", n: 115_071, erater: 3.6, human: 3.61, gap: -0.002 },
  { group: "Test center in China", n: 4_923, erater: 3.47, human: 3.09, gap: 0.37 },
  { group: "Test center in Taiwan", n: 761, erater: 2.7, human: 2.87, gap: -0.17 },
  { group: "African American test takers", n: 6_879, erater: 3.06, human: 3.19, gap: -0.13 },
];

/** Percentage of `part` in `whole`, unrounded. */
export const pct = (part: number, whole: number): number => (100 * part) / whole;

/**
 * Chouldechova (2017), equation 2.4: with prevalence p, positive predictive
 * value PPV and false negative rate FNR, the false positive rate is fixed.
 */
export function impliedFalsePositiveRate(p: number, ppv: number, fnr: number): number {
  return (p / (1 - p)) * ((1 - ppv) / ppv) * (1 - fnr);
}

/** Inputs to equation 2.4 as ProPublica's methodology printed them (PPV, FN rate) and Chouldechova (p). */
export const EQUATION_INPUTS: Record<Group, { p: number; ppv: number; fnr: number; publishedFpr: number }> = {
  black: { p: 0.51, ppv: 0.63, fnr: 0.2799, publishedFpr: 0.4485 },
  white: { p: 0.39, ppv: 0.59, fnr: 0.4772, publishedFpr: 0.2345 },
};

export const formatPct = (value: number, decimals: number): string => `${value.toFixed(decimals)}%`;
export const formatGap = (gap: number): string => `${gap > 0 ? "+" : gap < 0 ? "−" : ""}${Math.abs(gap).toFixed(gap !== 0 && Math.abs(gap) < 0.01 ? 3 : 2)}`;
