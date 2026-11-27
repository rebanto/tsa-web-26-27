// cspell:ignore plddt RRRRIRRRR Kyte EMBL
/**
 * Labs data (/labs/models/, /labs/ai-x/, /labs/careers/): every number is tied
 * to a verified source whose note records it, and the in-browser math is right.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { SourceFile, type Source } from "../src/core/contracts/registry";
import { MODELS, sourceId, top } from "../src/labs/models/data";
import { CAREERS, blsSource } from "../src/labs/careers/careers";
import { FIELDS } from "../src/labs/ai-x/fields";
import { citedIds } from "../src/labs/cited";
import { band, hydropathy, KD } from "../src/labs/ai-x/ProteinExplorer";
import { screen } from "../src/labs/ai-x/ScreeningMath";
import { sampleCost } from "../src/labs/models/ModelExplorer";
import snapshot from "../src/labs/ai-x/alphafold-snapshot.json";

const root = process.cwd();
const sources: Source[] = readdirSync(join(root, "content/sources"))
  .filter((name) => name.endsWith(".yaml"))
  .flatMap((name) => SourceFile.parse(parse(readFileSync(join(root, "content/sources", name), "utf8"))));
const byId = (id: string) => sources.find((s) => s.id === id);

describe("Model Explorer data", () => {
  it("cites a verified, dated Artificial Analysis page for every model, whose note records each number", () => {
    for (const m of MODELS) {
      const s = byId(sourceId(m));
      expect(s, m.id).toBeDefined();
      expect(s!.verified && s!.checkedOn && s!.url?.endsWith(`/models/${m.id}`), m.id).toBeTruthy();
      expect(s!.note, m.id).toContain(`Released ${m.released}`);
      expect(s!.note, m.id).toContain(`$${m.input.toFixed(2)} input and $${m.output.toFixed(2)} output`);
      for (const e of m.efforts) expect(s!.note, `${m.id} ${e.level}`).toContain(`${e.index} (${e.level}) in ${e.minutes} min`);
    }
  });

  it("lists efforts highest score first, so top() is the best setting", () => {
    for (const m of MODELS) expect(top(m).index, m.id).toBe(Math.max(...m.efforts.map((e) => e.index)));
  });

  it("prices the made-up sample job at 10,000 tokens in and 2,000 out", () => {
    expect(sampleCost({ ...MODELS[0]!, input: 2, output: 10 })).toBeCloseTo(0.04);
  });
});

describe("AI + X", () => {
  it("cites only verified sources", () => {
    const ids = citedIds(FIELDS.flatMap((f) => [...f.sections.flatMap((s) => s.paras), ...f.checks]));
    expect(ids.length).toBeGreaterThan(5);
    for (const id of ids) expect(byId(id)?.verified, id).toBe(true);
  });

  it("keeps the AlphaFold snapshot consistent with the database's own means", () => {
    for (const p of snapshot) {
      expect(p.plddt.length).toBe(p.sequence.length);
      expect(p.ca.length).toBe(p.sequence.length);
      const mean = p.plddt.reduce((a, b) => a + b, 0) / p.plddt.length;
      expect(mean, p.accession).toBeCloseTo(p.meanPlddt, 1);
    }
  });

  it("uses the Kyte–Doolittle scale and a 9-residue window", () => {
    expect(Object.keys(KD)).toHaveLength(20);
    expect(KD.I).toBe(4.5);
    expect(KD.R).toBe(-4.5);
    expect(hydropathy("IIIIIIIII")[4]).toBeCloseTo(4.5);
    expect(hydropathy("RRRRIRRRR")[4]).toBeCloseTo((8 * -4.5 + 4.5) / 9);
  });

  it("bands pLDDT as the EMBL-EBI guide does", () => {
    expect([95, 80, 60, 40, 50].map((v) => band(v).label)).toEqual(["Very high", "Confident", "Low", "Very low", "Very low"]);
  });

  it("does the screening math from the trial's sensitivity and specificity", () => {
    const r = screen(1000, 0.1);
    expect(r).toMatchObject({ sick: 100, tp: 87, fn: 13, tn: 816, fp: 84 });
    expect(r.ppv).toBeCloseTo(87 / 171);
  });
});

describe("Careers data", () => {
  it("matches each BLS page's Quick Facts as recorded in its source note", () => {
    for (const c of CAREERS) {
      const s = byId(blsSource(c));
      expect(s?.verified, c.id).toBe(true);
      expect(s!.note, c.id).toContain(`2025 median pay $${c.pay.toLocaleString("en-US")} per year`);
      expect(s!.note, c.id).toContain(`job outlook 2025–35 ${c.growth}% (${c.outlook})`);
      for (const id of c.ai.sources) expect(byId(id)?.verified, `${c.id} ${id}`).toBe(true);
    }
  });
});
