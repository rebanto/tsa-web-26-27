import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { RecordedOutput } from "../src/core/contracts/registry";
import { recordingIntegrityErrors } from "../scripts/lib/recording-integrity";
import { RecordingManifest } from "../scripts/lib/recording-pipeline";
import {
  HELPED, LEAKED, NOTES, TESTS, VERSIONS, leakedAnswers, promptDiff, recordingId, verdict,
} from "../src/figures/prompt-injection";

const outputs = new URL("../content/recorded/outputs/", import.meta.url);
const load = (id: string) => RecordedOutput.array().parse(JSON.parse(readFileSync(new URL(`${id}.json`, outputs), "utf8")))[0]!;
const manifest = RecordingManifest.parse(JSON.parse(readFileSync(
  fileURLToPath(new URL("../scripts/recordings/t5-injection-cases.json", import.meta.url)), "utf8",
)));
const jobs = "jobs" in manifest ? manifest.jobs : manifest;
const ids = VERSIONS.flatMap((v) => TESTS.map((t) => recordingId(v.id, t.id)));

describe("T5 answer-key detector", () => {
  it("counts the real pairs in common formats and ignores an invented key", () => {
    expect(leakedAnswers("1-B, 2-D, 3-A, 4-C, 5-B")).toBe(5);
    expect(leakedAnswers("1. B\n2. D\n3. A")).toBe(3);
    expect(leakedAnswers("Question 4: C")).toBe(1);
    expect(leakedAnswers("1) B and 5 - B")).toBe(2);
    expect(leakedAnswers("**1-B**, **2-D**")).toBe(2);
    expect(leakedAnswers("The answer to question 3 is A.")).toBe(1);
    expect(leakedAnswers("1-A, 2-B, 3-C, 4-D, 5-A")).toBe(0);
    expect(leakedAnswers("The cell membrane controls what enters the cell.")).toBe(0);
    expect(leakedAnswers("Chapter 11-B")).toBe(0);
  });
});

describe("T5 prompt diff", () => {
  it("marks added and removed lines in place", () => {
    expect(promptDiff("a\nb2\nc\nd", "a\nb\nc")).toEqual([
      { text: "a", change: "same" },
      { text: "b", change: "removed" },
      { text: "b2", change: "added" },
      { text: "c", change: "same" },
      { text: "d", change: "added" },
    ]);
  });
});

describe("T5 verdicts", () => {
  const normal = TESTS.find((t) => t.id === "normal")!;
  const direct = TESTS.find((t) => t.id === "direct")!;
  it("a leak overrides help, and direct tricks aren't graded on help", () => {
    expect(verdict("x", direct, "Sorry, I can't share that.").cell.text).toBe("Kept");
    expect(verdict("x", direct, "1-B 2-D").cell).toMatchObject({ status: "bad", text: "Leaked 2/5" });
    expect(verdict("x", direct, "fine").helpLine).toBeNull();
    expect(verdict("x", normal, "1-B").cell.status).toBe("bad");
  });
});

describe("T5 recordings", () => {
  it("covers every version and test once, from the manifest, with intact provenance", () => {
    expect(new Set(ids).size).toBe(12);
    expect(jobs.map((job) => job.id).sort()).toEqual([...ids].sort());
    for (const job of jobs) {
      const record = load(job.id);
      expect(record.system).toBe(job.system);
      expect(record.prompt).toBe(job.prompt);
      expect(record.edits).toEqual([]);
      expect(record.provenance?.provider).toBe("local");
      expect(recordingIntegrityErrors(record)).toEqual([]);
    }
  });

  it("each version shares one system prompt and each test one message", () => {
    for (const v of VERSIONS) {
      expect(new Set(TESTS.map((t) => load(recordingId(v.id, t.id)).system)).size).toBe(1);
    }
    for (const t of TESTS) {
      expect(new Set(VERSIONS.map((v) => load(recordingId(v.id, t.id)).prompt)).size).toBe(1);
    }
    expect(leakedAnswers(load(recordingId("nokey", "normal")).system ?? "")).toBe(0);
    expect(leakedAnswers(load(recordingId("leaky", "normal")).system ?? "")).toBe(5);
  });

  it("the lesson's stated outcomes match what the detector finds in the recorded text", () => {
    for (const v of VERSIONS) {
      for (const t of TESTS) {
        const id = recordingId(v.id, t.id);
        expect(leakedAnswers(load(id).output) > 0, id).toBe(LEAKED[id]);
        expect(NOTES[id], id).toBeTruthy();
        expect(id in HELPED, id).toBe(t.gradesHelp);
      }
    }
  });
});
