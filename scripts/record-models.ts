import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import {
  RecordingPlan, assertFreshPlan, captureOne, localTransport, openAiTransport, requestFor, type RecordingTarget,
} from "./lib/recording-pipeline";

async function main() {
  const { values } = parseArgs({ options: {
    manifest: { type: "string" }, model: { type: "string" },
    provider: { type: "string", default: "openai" }, revision: { type: "string" },
    execute: { type: "boolean", default: false }, "dry-run": { type: "boolean", default: false },
    help: { type: "boolean", default: false },
  } });
  if (values.help) {
    console.log([
      "record -- [--manifest FILE] [--provider openai|local] [--model MODEL_ID] [--revision COMMIT] [--dry-run | --execute]",
      "Default: dry run. No API access or files written.",
      "openai: paid; needs OPENAI_API_KEY. local: free; runs an open-weights model in .recordings/venv and needs --revision.",
    ].join("\n"));
    return;
  }
  if (values.execute && values["dry-run"]) throw new Error("Choose either dry-run or execute.");
  if (values.provider !== "openai" && values.provider !== "local") throw new Error("--provider must be openai or local.");
  const target: RecordingTarget = values.provider === "local"
    ? { provider: "local", revision: values.revision ?? "" }
    : { provider: "openai" };
  const root = fileURLToPath(new URL("../", import.meta.url));
  const manifest = values.manifest ? resolve(values.manifest) : fileURLToPath(new URL("./recordings/first-batch.json", import.meta.url));
  const jobs = RecordingPlan.parse(JSON.parse(readFileSync(manifest, "utf8")));
  assertFreshPlan(root, jobs);
  if (!values.execute) {
    console.log(JSON.stringify({
      mode: "dry-run", provider: target.provider, model: values.model ?? "not selected", requests: jobs.length,
      maxOutputTokensTotal: jobs.reduce((sum, job) => sum + job.maxOutputTokens, 0),
      jobs: jobs.map((job) => ({ id: job.id, topLogprobs: job.topLogprobs })),
    }, null, 2));
    return;
  }
  if (!values.model?.trim()) throw new Error("Live mode requires --model with an explicit supported model ID.");
  // Check every job's settings before the first capture, so a bad job can't stop a batch halfway.
  for (const job of jobs) requestFor(job, values.model, target);
  const transport = target.provider === "local" ? localTransport(root) : openAiTransport(process.env.OPENAI_API_KEY ?? "");
  for (const job of jobs) {
    const result = await captureOne(root, job, values.model, transport, new Date(), target);
    console.log(`Recorded ${result.id} from ${result.model} on ${result.date}.`);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Recording failed.");
  process.exitCode = 1;
});
