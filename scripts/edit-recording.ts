import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { editRecording } from "./lib/recording-pipeline";

try {
  const { values } = parseArgs({ options: {
    id: { type: "string" }, text: { type: "string" }, reason: { type: "string" },
  } });
  if (!values.id || !values.text || !values.reason) throw new Error("Use --id RECORDING_ID --text REPLACEMENT_TEXT_FILE --reason EXPLANATION.");
  const root = fileURLToPath(new URL("../", import.meta.url));
  const updated = editRecording(root, values.id, readFileSync(values.text, "utf8"), values.reason);
  console.log(`Updated ${updated.id}; edit noted in provenance. Run npm run validate before publishing.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : "Edit failed.");
  process.exitCode = 1;
}
