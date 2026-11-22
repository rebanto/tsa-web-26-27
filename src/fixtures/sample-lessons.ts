/**
 * SAMPLE FIXTURES. Not lesson content, never shown on the judged site.
 *
 * Two lessons that together use every field of the lesson contract: a
 * Fundamentals lesson that teaches a mechanism, and a Tools lesson that
 * traces back to it. Used by the dev component page (/dev/components/ in
 * `astro dev`) and by the contract tests. Real lessons live in content/lessons/.
 */
import type { LessonFrontmatter } from "../core/contracts/lesson";

export const sampleFundamentals = {
  id: "sample-fundamentals",
  section: "fundamentals",
  order: 1,
  title: "Sample: a mechanism lesson",
  status: "shipped",
  predict: "Sample prediction: which of these was written by rules?",
  takeaway: {
    howItWorks: "Sample takeaway: the mechanism in one sentence.",
    so: "Sample takeaway: what it means for you, in one sentence.",
    sources: ["weizenbaum-1976"],
  },
  mechanisms: ["rules-vs-learned"],
  figure: {
    number: "4.1",
    title: "Sample figure: sort it",
    interaction: "experiment",
    composition: "tap-to-mark",
    demo: true,
    howItWorks: {
      summary: "Sample panel: the real code a demo runs goes here.",
      blocks: [
        { text: "A demo shows the exact rule it applies." },
        { code: "if (/\\bI feel (.*)/i.test(input)) reply = `Why do you feel ${match[1]}?`;", lang: "js", caption: "Sample rule" },
      ],
    },
    config: { items: ["Sample item A", "Sample item B"] },
  },
  checks: [
    {
      id: "sample-mc",
      type: "multiple-choice",
      prompt: "Sample check: which one follows a written rule?",
      payload: { options: ["Sample option 1", "Sample option 2", "Sample option 3"], answer: 0 },
      explanation: "Sample explanation, one sentence of why.",
      sources: ["weizenbaum-1976"],
      confidence: true,
    },
    {
      id: "sample-spot",
      type: "spot-the-misconception",
      prompt: "Sample check: tap the wrong assumption.",
      payload: {
        segments: ["Sample sentence that is right.", "Sample sentence with the wrong assumption."],
        wrong: 1,
        fix: "Sample corrected sentence.",
      },
      explanation: "Sample explanation.",
      sources: [],
      confidence: true,
    },
  ],
  sources: ["weizenbaum-1976"],
  terms: [],
} satisfies LessonFrontmatter;

export const sampleTools = {
  id: "sample-tools",
  section: "tools",
  order: 1,
  title: "Sample: an application lesson",
  status: "shipped",
  predict: "Sample prediction: which tool fits this task?",
  takeaway: {
    howItWorks: "Sample takeaway: tools differ in how they produce an answer.",
    so: "Sample takeaway: pick the one whose method fits the task.",
    sources: [],
  },
  because: ["rules-vs-learned"],
  figure: {
    number: "4.6",
    title: "Sample figure: spec sheet",
    interaction: "compare",
    composition: "annotated-specimen",
    demo: false,
    config: {},
  },
  checks: [
    {
      id: "sample-sort",
      type: "sort",
      prompt: "Sample check: sort these.",
      payload: { bins: ["Sample bin A", "Sample bin B"], items: [{ label: "Sample 1", bin: 0 }, { label: "Sample 2", bin: 1 }] },
      explanation: "Sample explanation.",
      sources: [],
      confidence: true,
    },
    {
      id: "sample-ruling",
      type: "ruling",
      prompt: "Sample ruling: what should happen?",
      payload: { options: ["Sample call 1", "Sample call 2"], newEvidence: "Sample new evidence." },
      explanation: "Sample: what to weigh.",
      sources: [],
      outcome: "Sample real outcome.",
      lenses: ["disclosure", "verification"],
      counterArgument: "Sample strongest counter-argument.",
    },
  ],
  sources: [],
  terms: [],
} satisfies LessonFrontmatter;

export const sampleLessons = [sampleFundamentals, sampleTools];
