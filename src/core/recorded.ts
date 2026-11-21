/**
 * Recorded model outputs and model check answers, loaded at build time.
 *
 * Rule (enforced by `npm run rules`): only this file reads content/recorded/,
 * and any component that imports from here must also import ProvenanceCard,
 * so every model output on the site carries its model and date.
 */
import { ModelCheckAnswer, RecordedOutput } from "./contracts/registry";

const outputFiles = import.meta.glob<unknown>("/content/recorded/outputs/*.json", { eager: true, import: "default" });
const answerFiles = import.meta.glob<unknown>("/content/recorded/model-answers/*.json", { eager: true, import: "default" });

const outputs = new Map(
  Object.values(outputFiles)
    .flatMap((data) => RecordedOutput.array().parse(data))
    .map((o) => [o.id, o] as const),
);
const answers = Object.values(answerFiles).flatMap((data) => ModelCheckAnswer.array().parse(data));

export function recordedOutput(id: string): RecordedOutput {
  const output = outputs.get(id);
  if (!output) throw new Error(`No recorded output "${id}" in content/recorded/outputs/.`);
  return output;
}

export function modelCheckAnswers(): ModelCheckAnswer[] {
  return answers;
}
