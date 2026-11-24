import type { RecordedOutput } from "./contracts/registry";

export function recordedCatalogErrors(outputs: readonly RecordedOutput[]): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const output of outputs) {
    if (!output.provenance) errors.push(`Recorded output needs capture provenance: ${output.id}`);
    if (ids.has(output.id)) errors.push(`Duplicate recorded output ID: ${output.id}`);
    ids.add(output.id);
  }
  return errors;
}
