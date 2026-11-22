import type { ModelCheckAnswer, RecordedOutput } from "./contracts/registry";

export function recordedCatalogErrors(outputs: readonly RecordedOutput[], answers: readonly ModelCheckAnswer[]): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const output of outputs) {
    if (!output.provenance) errors.push(`Recorded output needs capture provenance: ${output.id}`);
    if (ids.has(output.id)) errors.push(`Duplicate recorded output ID: ${output.id}`);
    ids.add(output.id);
  }
  const checks = new Set<string>();
  for (const answer of answers) {
    const key = JSON.stringify([answer.checkId, answer.model, answer.date]);
    if (checks.has(key)) errors.push(`Duplicate model answer: ${answer.checkId} (${answer.model}, ${answer.date})`);
    checks.add(key);
  }
  return errors;
}
