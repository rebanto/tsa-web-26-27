import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { buildLessonGraph, graphNeighbors, type GraphLesson } from "../src/core/lesson-graph";
import { filterTools, type ToolSpec } from "../src/core/tool-catalog";
import { ToolBrowser } from "../src/components/tools/ToolBrowser";
import { CalibrationChart } from "../src/components/progress/CalibrationChart";
import { calibration, completion, ethicsProfile } from "../src/core/selectors";
import { sampleStudentEvents } from "../src/fixtures/sample-progress";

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

  it("counts completed course lessons in the sample and leaves the unfinished lesson pending", () => {
    const counts = completion(sampleStudentEvents, [
      { id: "f1-rules-learned-eras", section: "fundamentals" },
      { id: "f2-train-and-break", section: "fundamentals" },
      { id: "f3-tokens-next-word", section: "fundamentals" },
    ]);
    expect(counts.fundamentals).toEqual({ done: 2, total: 3 });
  });

  it("shows how evidence and lenses affect the sample Ethics Profile", () => {
    const profile = ethicsProfile(sampleStudentEvents);
    expect(profile).toMatchObject({ shifted: 1, rulings: 2 });
    expect(profile.lenses).toContainEqual({ lens: "verification", count: 2 });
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
  const tools: ToolSpec[] = [
    { ...common, name: "Example Tutor", taskGroup: "general-chat" },
    {
      ...common, name: "Example Solver", taskGroup: "math-verification", sources: { Terms: "example-terms" },
      bestForSchool: "Check algebra. Ask your teacher about access.",
    },
  ];
  it("shows only the selected task or the whole list in catalog order", () => {
    expect(filterTools(tools, "math-verification")).toEqual([tools[1]]);
    expect(filterTools(tools, "all")).toEqual(tools);
    expect(filterTools(tools, "study-from-notes")).toEqual([]);
  });

  it("keeps dates and per-fact sources in each tool's collapsed details", () => {
    const html = renderToStaticMarkup(createElement(ToolBrowser, { specs: tools }));
    expect(html).toContain("<h3>Example Solver</h3>");
    expect(html).toContain("<p>Check algebra.</p>");
    expect(html).toMatch(/<details[^>]*>.*Ask your teacher about access\..*<\/details>/);
    expect(html).toMatch(/<details[^>]*>.*2026-11-22.*<\/details>/);
    expect(html).toContain('href="/references/#example-terms"');
  });
});
