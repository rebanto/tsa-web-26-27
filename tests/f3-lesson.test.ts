import { readFileSync } from "node:fs";
import matter from "gray-matter";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import "../src/checks";
import { LessonFrontmatter } from "../src/core/contracts/lesson";
import { RecordedOutput } from "../src/core/contracts/registry";
import { NextTokenFan, type FanPosition } from "../src/figures/NextTokenFan";
import { NextTokenFanCheck, RECORDER_STEP } from "../src/figures/NextTokenFanCheck";

const file = readFileSync("content/lessons/fundamentals/f3-tokens-next-word.md", "utf8");
const parsed = matter(file);
const lesson = LessonFrontmatter.parse(parsed.data);
const recording = RecordedOutput.array().parse(JSON.parse(readFileSync("content/recorded/outputs/f3-next-token-paris.json", "utf8")))[0]!;
const comparison = RecordedOutput.array().parse(JSON.parse(readFileSync("content/recorded/outputs/f3-next-token-mars.json", "utf8")))[0]!;
const positions: FanPosition[] = recording.logprobs!.map((p) => ({ token: p.token, top: p.top.map(({ token, p }) => ({ token, p })) }));
const fanProps = { prompt: recording.prompt, positions, modelName: "Qwen2.5-1.5B-Instruct" };

const lines = (code: string) => code.split("\n").map((line) => line.trim()).filter(Boolean);

describe("F3 lesson contract", () => {
  it("is a shipped experiment that teaches both F3 mechanisms", () => {
    expect(lesson.status).toBe("shipped");
    expect(lesson.figure.interaction).toBe("experiment");
    expect(lesson.predict).toBeTruthy();
    expect(lesson.mechanisms).toEqual(["tokens", "next-token-probability"]);
    expect(lesson.figure.config).toMatchObject({ recording: recording.id, comparisonRecording: comparison.id });
  });

  it("compares two unedited recordings made with the same local model and settings", () => {
    expect(comparison.model).toBe(recording.model);
    expect(comparison.provenance).toMatchObject({
      provider: "local",
      modelRevision: recording.provenance?.modelRevision,
      temperature: recording.provenance?.temperature,
      maxOutputTokens: recording.provenance?.maxOutputTokens,
      topLogprobs: recording.provenance?.topLogprobs,
    });
    expect(comparison.edits).toEqual([]);
    expect(recording.edits).toEqual([]);
  });

  it("has exactly two confidence checks, and a model check names the recording's model and date", () => {
    expect(lesson.checks).toHaveLength(2);
    expect(lesson.checks.filter((check) => check.confidence === true)).toHaveLength(2);
    const modelChecks = lesson.checks.filter((check) => check.model);
    expect(modelChecks.length).toBeGreaterThan(0);
    for (const check of modelChecks) {
      expect(check.model).toBe(recording.model);
      expect(check.date).toBe(recording.date);
    }
  });

  it("shows only real code in How this works: every code line exists in the file its caption names", () => {
    const blocks = lesson.figure.howItWorks!.blocks.filter((block) => "code" in block);
    expect(blocks.length).toBeGreaterThanOrEqual(3);
    for (const block of blocks) {
      const path = block.caption?.match(/^([\w/.-]+\.(?:ts|tsx|py))\b/)?.[1];
      expect(path, block.code).toBeTruthy();
      const source = new Set(lines(readFileSync(path!, "utf8")));
      for (const line of lines(block.code)) expect(source.has(line), `${path}: ${line}`).toBe(true);
    }
  });

  it("quotes the recorder's real decision lines in the check step", () => {
    const source = lines(readFileSync("scripts/recordings/local_model.py", "utf8")).join("\n");
    expect(source).toContain(lines(RECORDER_STEP).join("\n"));
  });
});

describe("next-word fan for F3", () => {
  it("asks for the dial before the fan opens when F3 turns it on", () => {
    const html = renderToStaticMarkup(createElement(NextTokenFan, {
      ...fanProps,
      confidence: true,
      checkStep: true,
      children: createElement("blockquote", null, recording.output),
    }));
    expect(html).toContain("How sure are you?");
    expect(html).toMatch(/<button[^>]*aria-disabled="true"[^>]*>Reveal the probabilities/);
    expect(html).not.toContain("Did anything check the fact?");
    expect(html).not.toContain("<blockquote>");
  });

  it("keeps the shared fan unchanged for other lessons (F1)", () => {
    const html = renderToStaticMarkup(createElement(NextTokenFan, fanProps));
    expect(html).not.toContain("How sure are you?");
    expect(html).not.toContain("not saved or scored");
  });

  it("asks which step checked the fact before showing the loop", () => {
    const html = renderToStaticMarkup(createElement(NextTokenFanCheck, { positions }));
    expect(html).toContain("Did anything check the fact?");
    expect(html).toContain("The loop never checked the fact");
    expect(html).toContain("Paris is the capital of France?");
    expect(html).not.toContain("torch.argmax");
  });
});
