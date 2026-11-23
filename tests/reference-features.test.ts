import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { buildLessonGraph, graphNeighbors, type GraphLesson } from "../src/core/lesson-graph";
import { filterTools, type ToolSpec } from "../src/core/tool-catalog";
import { MasteryGrid } from "../src/components/progress/MasteryGrid";
import { CalibrationChart } from "../src/components/progress/CalibrationChart";
import { calibration } from "../src/core/selectors";
import type { ProgressEvent } from "../src/core/contracts/events";

describe("reference-based features use actual content and progress", () => {
  const foundation: GraphLesson = { id: "lesson-foundation", title: "Foundation", section: "fundamentals", status: "draft", url: "/fundamentals/lesson-foundation/", mechanisms: ["tokens"] };
  const application: GraphLesson = { id: "lesson-application", title: "Application", section: "tools", status: "draft", url: "/tools/lesson-application/", because: ["tokens", "next-token-probability"] };

  it("draws declared links without inventing a teacher for an unmet prerequisite", () => {
    const graph = buildLessonGraph([foundation, application]);
    const nodeIds = new Set(graph.nodes.map((node) => node.id));
    expect(graph.edges).toHaveLength(3);
    expect(graph.edges.every((edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target))).toBe(true);
    expect(graph.edges.filter((edge) => edge.target === "mechanism:next-token-probability")).toEqual([]);
    expect(graphNeighbors("lesson:lesson-application", graph.edges)).toEqual(new Set(["lesson:lesson-application", "mechanism:tokens", "mechanism:next-token-probability"]));
    expect(buildLessonGraph([])).toEqual({ nodes: [], edges: [] });
  });

  it("keeps a first wrong answer visible after a correct retry, and ethics ungraded", () => {
    const events: ProgressEvent[] = [
      { type: "check.answered", at: 1, lessonId: foundation.id, checkId: "check-factual", correct: false },
      { type: "check.answered", at: 2, lessonId: foundation.id, checkId: "check-factual", correct: true },
      { type: "ethics.ruling", at: 3, lessonId: "lesson-ethics", checkId: "check-ruling", lenses: ["consent"], initialCall: "Review", finalCall: "Revise" },
    ];
    const html = renderToStaticMarkup(createElement(MasteryGrid, { lessons: [
      { ...foundation, checkIds: ["check-factual", "check-new"] },
      { id: "lesson-ethics", title: "Case", section: "ethics", status: "draft", url: "/ethics/lesson-ethics/", checkIds: ["check-ruling"] },
    ], events }));
    expect(html).toContain('class="sq sq--missed" title="Check 1: Missed"');
    expect(html).toContain('class="sq sq--ruled" title="Check 1: Ruling made"');
    expect(html).toContain("~ Draft");
    expect(html).not.toContain('class="sq sq--right" title=');
    expect(html).toContain("Up next for you");
  });

  it("leaves unobserved confidence buckets empty, including ordinary answers", () => {
    const buckets = calibration([{ correct: true }]);
    const html = renderToStaticMarkup(createElement(CalibrationChart, { buckets, label: "You" }));
    expect(html).toContain("No answers with a confidence choice yet");
    expect(html).not.toContain('class="calibration__dot"');
    const observed = renderToStaticMarkup(createElement(CalibrationChart, { buckets: calibration([{ confidence: 0.75, correct: false }]), label: "You" }));
    expect(observed.match(/class="calibration__dot"/g)).toHaveLength(1);
    expect(observed).toContain("right 0 of 1");
  });
});

describe("tool catalog filters", () => {
  const common = { answerMethod: "generates", bestForSchool: "Practice algebra", freeTier: "See source", citations: "Verify", privacyNote: "Review account settings", checkedOn: "2026-11-22" };
  const tools: ToolSpec[] = [{ ...common, name: "Example Tutor", taskGroup: "general-chat" }, { ...common, name: "Example Solver", taskGroup: "math-verification" }];
  it("combines the selected task with a case-insensitive search and preserves dated rows", () => {
    expect(filterTools(tools, "math-verification", "  ALGEBRA  ")).toEqual([tools[1]]);
    expect(filterTools(tools, "general-chat", "Solver")).toEqual([]);
    expect(filterTools(tools, "all", "")).toEqual(tools);
    expect(filterTools(tools, "all", ".*")).toEqual([]);
  });
});
