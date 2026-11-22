/**
 * Recorded model outputs and model check answers, loaded at build time.
 *
 * Rule (enforced by `npm run rules`): only this file reads content/recorded/,
 * and any component that imports from here must also import ProvenanceCard,
 * so every model output on the site carries its model and date.
 */
import { ModelCheckAnswer, RecordedOutput } from "./contracts/registry";
import { recordedCatalogErrors } from "./recorded-validation";

const outputFiles = import.meta.glob<unknown>("/content/recorded/outputs/*.json", { eager: true, import: "default" });
const answerFiles = import.meta.glob<unknown>("/content/recorded/model-answers/*.json", { eager: true, import: "default" });

const outputList = Object.values(outputFiles).flatMap((data) => RecordedOutput.array().parse(data));
const answers = Object.values(answerFiles).flatMap((data) => ModelCheckAnswer.array().parse(data));
const errors = recordedCatalogErrors(outputList, answers);
if (errors.length) throw new Error(errors.join("\n"));
const outputs = new Map(outputList.map((output) => [output.id, output] as const));

export function recordedOutput(id: string): RecordedOutput {
  const output = outputs.get(id);
  if (!output) throw new Error(`No recorded output "${id}" in content/recorded/outputs/.`);
  return output;
}

export function modelCheckAnswers(): ModelCheckAnswer[] {
  return answers;
}
