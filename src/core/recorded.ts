/**
 * Recorded model outputs and model check answers, loaded at build time.
 *
 * Rule (enforced by `npm run rules`): only this file reads content/recorded/,
 * and components that render raw outputs must use ProvenanceCard.
 */
import { RecordedOutput } from "./contracts/registry";
import { ModelAnswerCapture } from "./contracts/model-answers";
import { TemperatureScanFile, type TemperatureScan } from "./contracts/temperature-scan";
import { recordedCatalogErrors } from "./recorded-validation";
import { calibration } from "./selectors";

const outputFiles = import.meta.glob<unknown>("/content/recorded/outputs/*.json", { eager: true, import: "default" });
const scanFiles = import.meta.glob<unknown>("/content/recorded/temperature-scans/*.json", { eager: true, import: "default" });
const answerFiles = import.meta.glob<unknown>("/content/recorded/model-answers/*.json", { eager: true, import: "default" });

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

/** Only bucket statistics and attribution go to the Progress island. */
export function modelCalibration() {
  const [raw] = Object.values(answerFiles);
  if (raw === undefined) return null;
  const capture = ModelAnswerCapture.parse(raw);
  const parsed = capture.answers.filter((answer) => answer.status === "parsed");
  const dates = [...new Set(capture.answers.map((answer) => answer.date))].sort();
  return {
    name: capture.model.split("/")[1]!,
    firstDate: dates[0],
    lastDate: dates.at(-1),
    buckets: calibration(parsed),
    n: parsed.length,
    unparsed: capture.answers.filter((answer) => answer.status === "unparsed").length,
    failed: capture.answers.filter((answer) => answer.status === "failed").length,
    omitted: capture.omitted.length,
  };
}
