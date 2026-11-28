/**
 * Recorded model outputs and F5's temperature scans, loaded at build time.
 *
 * Rule (enforced by `npm run rules`): only this file reads content/recorded/,
 * and components that render raw outputs must use ProvenanceCard.
 */
import { RecordedOutput } from "./contracts/registry";
import { TemperatureScanFile, type TemperatureScan } from "./contracts/temperature-scan";
import { TransformerTrace } from "./contracts/transformer-trace";
import { recordedCatalogErrors } from "./recorded-validation";

const outputFiles = import.meta.glob<unknown>("/content/recorded/outputs/*.json", { eager: true, import: "default" });
const scanFiles = import.meta.glob<unknown>("/content/recorded/temperature-scans/*.json", { eager: true, import: "default" });
const transformerFiles = import.meta.glob<unknown>("/content/recorded/transformer-traces/*.json", { eager: true, import: "default" });

const outputList = Object.values(outputFiles).flatMap((data) => RecordedOutput.array().parse(data));
const errors = recordedCatalogErrors(outputList);
if (errors.length) throw new Error(errors.join("\n"));
const outputs = new Map(outputList.map((output) => [output.id, output] as const));

const scans = new Map(Object.values(scanFiles).flatMap((data) => TemperatureScanFile.parse(data)).map((scan) => [scan.id, scan] as const));
for (const id of scans.keys()) if (outputs.has(id)) throw new Error(`Duplicate recorded output ID: ${id}`);

/** F5: exact next-token distributions at several temperatures, from one forward pass. */
export function recordedTemperatureScan(id: string): TemperatureScan {
  const scan = scans.get(id);
  if (!scan) throw new Error(`No temperature scan "${id}" in content/recorded/temperature-scans/.`);
  return scan;
}

export function recordedOutput(id: string): RecordedOutput {
  const output = outputs.get(id);
  if (!output) throw new Error(`No recorded output "${id}" in content/recorded/outputs/.`);
  return output;
}

/** A single model pass recorded for the Transformer Explorer. */
export function recordedTransformerTrace(id: string): TransformerTrace {
  const trace = TransformerTrace.parse(transformerFiles[`/content/recorded/transformer-traces/${id}.json`]);
  if (trace.id !== id || outputs.has(id) || scans.has(id)) throw new Error(`Invalid transformer trace ID: ${id}`);
  return trace;
}

