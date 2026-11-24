// cspell:ignore COMPAS compas propublica Publica Dieterich erater Broward recidivated reoffend Kleinberg Mullainathan Raghavan Crossref fulltext NLLB outof petrov Chouldechova Northpointe Ramineni
import { describe, expect, it } from "vitest";
import { encode } from "gpt-tokenizer/encoding/cl100k_base";
import {
  COMPAS_COUNTS,
  COMPAS_VIEWS,
  ERATER_ARGUMENT_GAPS,
  REARREST_RATE,
  formatGap,
  impliedFalsePositiveRate,
  pct,
  type Group,
} from "../src/figures/e5-bias-data";
import { TOKEN_TAX_PASSAGE } from "../src/figures/tokenizer-passage";
import tax from "../src/fixtures/token-tax.json";

const GROUPS: Group[] = ["black", "white"];
/** Rounded to the precision the source printed. */
const round = (value: number, decimals: number) => Number(value.toFixed(decimals));

describe("E5 COMPAS numbers", () => {
  it("ProPublica's published rates follow from its published counts (row division)", () => {
    const [flagged, missed] = COMPAS_VIEWS.propublica.questions;
    for (const g of GROUPS) {
      const c = COMPAS_COUNTS[g];
      // 805 / 1,795 = 44.847%: ProPublica printed 44.85, then 44.9 (rounded twice).
      expect(Math.abs(pct(c.survived.high, c.survived.low + c.survived.high) - flagged.pct[g])).toBeLessThanOrEqual(0.06);
      expect(Math.abs(pct(c.recidivated.low, c.recidivated.low + c.recidivated.high) - missed.pct[g])).toBeLessThanOrEqual(0.06);
    }
  });

  it("Northpointe's published rates follow from the same counts (column division)", () => {
    const [flagged, missed] = COMPAS_VIEWS.northpointe.questions;
    for (const g of GROUPS) {
      const c = COMPAS_COUNTS[g];
      expect(round(pct(c.survived.high, c.survived.high + c.recidivated.high), 0)).toBe(flagged.pct[g]);
      expect(round(pct(c.recidivated.low, c.survived.low + c.recidivated.low), 0)).toBe(missed.pct[g]);
    }
  });

  it("the re-arrest rates match the counts", () => {
    for (const g of GROUPS) {
      const c = COMPAS_COUNTS[g];
      const total = c.survived.low + c.survived.high + c.recidivated.low + c.recidivated.high;
      expect(round((c.recidivated.low + c.recidivated.high) / total, 2)).toBe(REARREST_RATE[g]);
    }
  });

  it("Chouldechova's equation 2.4 matches row division with exact fractions from the published counts", () => {
    for (const g of GROUPS) {
      const { survived, recidivated } = COMPAS_COUNTS[g];
      const arrests = recidivated.low + recidivated.high;
      const noArrests = survived.low + survived.high;
      const prevalence = arrests / (arrests + noArrests);
      const highLabelReliability = recidivated.high / (recidivated.high + survived.high);
      const missedArrestRate = recidivated.low / arrests;
      expect(impliedFalsePositiveRate(prevalence, highLabelReliability, missedArrestRate))
        .toBeCloseTo(survived.high / noArrests, 12);
    }
  });
});

describe("E5 essay and token numbers", () => {
  it("each e-rater gap is the published e-rater mean minus the human mean, to rounding", () => {
    for (const row of ERATER_ARGUMENT_GAPS) {
      expect(Math.abs(row.erater - row.human - row.gap)).toBeLessThanOrEqual(0.015);
    }
    expect(ERATER_ARGUMENT_GAPS.map((r) => formatGap(r.gap))).toEqual(["−0.002", "+0.37", "−0.17", "−0.13"]);
  });

  it("token counts come from the real encoder, not typed in", () => {
    const snapshots = tax.snapshots as Record<string, { text: string; ids: number[] }>;
    for (const version of TOKEN_TAX_PASSAGE.versions) {
      expect(snapshots[version.code]!.ids.length).toBe(encode(version.text).length);
    }
  });
});
