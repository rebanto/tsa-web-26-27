import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { captureCalibration } from "./lib/capture-calibration";
import {
  RecordingManifest, assertFreshPlan, captureOne, localTransport, openAiTransport, requestFor, targetFor, type RecordingTarget,
} from "./lib/recording-pipeline";
import { runTemperatureScans } from "./lib/temperature-scan";

async function main() {
  const { values } = parseArgs({ options: {
    manifest: { type: "string" }, model: { type: "string" },
    provider: { type: "string" }, revision: { type: "string" },
    execute: { type: "boolean", default: false }, "dry-run": { type: "boolean", default: false },
    calibration: { type: "boolean" },
    "retry-interrupted": { type: "string" }, reason: { type: "string" },
    help: { type: "boolean", default: false },
  } });
  if (values.help) {
    console.log([
      "record -- [--manifest FILE] [--provider openai|local] [--model MODEL_ID] [--revision COMMIT] [--dry-run | --execute]",
      "record -- --calibration [--dry-run | --execute]",
      "record -- --calibration --execute --retry-interrupted CHECK_ID --reason TEXT",
      "  Only for an attempt that produced no output because the computer crashed or restarted. One retry per check; the record says so.",
      "Default: dry run. No API access or files written.",
      "openai: paid; needs OPENAI_API_KEY. local: free; runs an open-weights model in .recordings/venv and needs --revision.",
      "A manifest written as { target, jobs } pins its own provider, model, revision and dtype; flags may repeat them but not change them.",
      "A manifest with \"kind\": \"temperature-scan\" (F5) records exact next-token distributions at several temperatures from one forward pass.",
    ].join("\n"));
    return;
  }
  if (values.execute && values["dry-run"]) throw new Error("Choose either dry-run or execute.");
  const root = fileURLToPath(new URL("../", import.meta.url));
  if (values.calibration) {
    if (values.manifest || values.provider || values.model || values.revision) {
      throw new Error("--calibration pins its own checks, model, revision and local provider.");
    }
    const checkId = values["retry-interrupted"];
    if (checkId !== undefined && (!values.execute || !values.reason?.trim())) {
      throw new Error("--retry-interrupted needs --execute and a --reason describing the crash or restart.");
    }
    if (checkId === undefined && values.reason !== undefined) throw new Error("--reason only applies to --retry-interrupted.");
    await captureCalibration(root, values.execute, checkId === undefined ? undefined : { checkId, reason: values.reason!.trim() });
    return;
  }
  const manifest = values.manifest ? resolve(values.manifest) : fileURLToPath(new URL("./recordings/first-batch.json", import.meta.url));
  const data: unknown = JSON.parse(readFileSync(manifest, "utf8"));
  // F5's temperature scans are a separate capture kind with their own runner (additive).
  if (typeof data === "object" && data !== null && "kind" in data && data.kind === "temperature-scan") {
    if (values.provider || values.model || values.revision) throw new Error("A temperature-scan manifest pins its own provider, model and revision.");
    await runTemperatureScans(root, data, values.execute);
    return;
  }
  const { jobs, target: pinned } = RecordingManifest.parse(data);
  let target: RecordingTarget;
  if (pinned) {
    // The manifest decides. A flag that disagrees is a mistake, not an override.
    const flagged = { provider: values.provider, model: values.model, revision: values.revision };
    const conflict = Object.entries(flagged).find(([key, value]) =>
      value !== undefined && value !== (pinned as Record<string, unknown>)[key]);
    if (conflict) throw new Error(`--${conflict[0]} disagrees with the manifest's target. Edit the manifest instead.`);
    values.model = pinned.model;
    target = targetFor(pinned);
  } else {
    const provider = values.provider ?? "openai";
    if (provider !== "openai" && provider !== "local") throw new Error("--provider must be openai or local.");
    target = provider === "local" ? { provider: "local", revision: values.revision ?? "" } : { provider: "openai" };
  }
  if (!values.execute) {
    console.log(JSON.stringify({
      mode: "dry-run", provider: target.provider, model: values.model ?? "not selected",
      ...(target.provider === "local" ? { revision: target.revision || "not selected", dtype: target.dtype ?? "float32" } : {}),
      requests: jobs.length,
      maxOutputTokensTotal: jobs.reduce((sum, job) => sum + job.maxOutputTokens, 0),
      jobs: jobs.map((job) => ({ id: job.id, topLogprobs: job.topLogprobs })),
    }, null, 2));
    return;
  }
  if (!values.model?.trim()) throw new Error("Live mode requires --model with an explicit supported model ID.");
  // Check every job's settings before the first capture, so a bad job can't stop a batch halfway.
  for (const job of jobs) requestFor(job, values.model, target);
  assertFreshPlan(root, jobs);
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
