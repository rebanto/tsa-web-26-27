/**
 * Guided lessons: a lesson's prose is split into short steps, one idea and one
 * action each, instead of one long page. Authors mark steps in the Markdown:
 *
 *   <!-- step: Break it -->   starts a new step with that heading
 *   <!-- figure -->           puts the lesson's figure at this point
 *
 * Without markers the whole prose is one "Try it" step, followed by the figure.
 * Without a figure marker the figure ends the first step.
 */

export interface ProseStep {
  /** Heading from the marker, or null for the default. */
  title: string | null;
  /** Prose before the figure (or all of it, when the figure isn't in this step). */
  before: string;
  /** Prose after the figure, in the step that holds it. */
  after: string;
  figure: boolean;
}

const MARKER = /<!--\s*(figure|step:\s*([^>]*?))\s*-->/g;

export function splitProse(html: string): ProseStep[] {
  const steps: ProseStep[] = [];
  let current: ProseStep = { title: null, before: "", after: "", figure: false };
  let sawFigure = false;
  let last = 0;
  const push = (text: string) => {
    if (current.figure) current.after += text;
    else current.before += text;
  };
  for (const match of html.matchAll(MARKER)) {
    push(html.slice(last, match.index));
    last = match.index + match[0].length;
    if (match[1] === "figure") {
      if (!sawFigure) {
        current.figure = true;
        sawFigure = true;
      }
    } else {
      if (current.title !== null || current.before.trim() || current.figure) steps.push(current);
      current = { title: (match[2] ?? "").trim() || null, before: "", after: "", figure: false };
    }
  }
  push(html.slice(last));
  if (current.title !== null || current.before.trim() || current.after.trim() || current.figure || steps.length === 0) steps.push(current);
  if (!sawFigure) steps[0]!.figure = true;
  for (const step of steps) {
    step.before = step.before.trim();
    step.after = step.after.trim();
  }
  return steps;
}

export interface GuidedStep {
  id: string;
  title: string;
}

/** Default step headings, so every step reads as an action. */
export function stepTitle(step: ProseStep, index: number): string {
  return step.title ?? (index === 0 ? "Try it" : "Keep going");
}
