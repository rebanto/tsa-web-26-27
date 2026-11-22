import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { RecordingPlan, assertFreshPlan, captureOne, openAiTransport } from "./lib/recording-pipeline";

async function main() {
  const { values } = parseArgs({ options: {
    manifest: { type: "string" }, model: { type: "string" },
    execute: { type: "boolean", default: false }, "dry-run": { type: "boolean", default: false },
    help: { type: "boolean", default: false },
  } });
  if (values.help) {
    console.log("record -- [--manifest FILE] [--model MODEL_ID] [--dry-run | --execute]\nDefault: dry run. No API access or files written. Live mode requires an explicit model and configured OPENAI_API_KEY.");
    return;
  }
  if (values.execute && values["dry-run"]) throw new Error("Choose either dry-run or execute.");
  const root = fileURLToPath(new URL("../", import.meta.url));
  const manifest = values.manifest ? resolve(values.manifest) : fileURLToPath(new URL("./recordings/first-batch.json", import.meta.url));
  const jobs = RecordingPlan.parse(JSON.parse(readFileSync(manifest, "utf8")));
  assertFreshPlan(root, jobs);
  if (!values.execute) {
    console.log(JSON.stringify({
      mode: "dry-run", model: values.model ?? "not selected", requests: jobs.length,
      maxOutputTokensTotal: jobs.reduce((sum, job) => sum + job.maxOutputTokens, 0),
      jobs: jobs.map((job) => ({ id: job.id, topLogprobs: job.topLogprobs })),
    }, null, 2));
    return;
  }
  if (!values.model?.trim()) throw new Error("Live mode requires --model with an explicit supported model ID.");
  const transport = openAiTransport(process.env.OPENAI_API_KEY ?? "");
  for (const job of jobs) {
    const result = await captureOne(root, job, values.model, transport);
    console.log(`Recorded ${result.id} from ${result.model} on ${result.date}.`);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Recording failed.");
  process.exitCode = 1;
});
