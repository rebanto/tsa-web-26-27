/**
 * Section index rows: fill in each lesson's status from saved progress.
 *
 * The page renders every row as "Not started" (the honest state before any
 * script runs), then this reads the same store the header reads, so the
 * sample profile and the learner's own profile show the same way everywhere.
 *
 * Markup it looks for:
 *   <span data-lesson-status="<lesson id>" data-checks="<check count>">Not started</span>
 *   <span data-section-done>0</span>   (lessons done in this section)
 */
import { getClientStore } from "../../core/client-store";
import type { ProgressEvent } from "../../core/contracts/events";

type State = "todo" | "started" | "done";

function summarize(events: readonly ProgressEvent[]) {
  const completed = new Set<string>();
  const answered = new Map<string, Set<string>>();
  for (const event of events) {
    if (event.type === "lesson.completed") completed.add(event.lessonId);
    if (event.type === "check.answered" || event.type === "ethics.ruling") {
      const set = answered.get(event.lessonId) ?? new Set<string>();
      set.add(event.checkId);
      answered.set(event.lessonId, set);
    }
  }
  return { completed, answered };
}

export function mountLessonStatus(): void {
  const store = getClientStore();
  const rows = [...document.querySelectorAll<HTMLElement>("[data-lesson-status]")];
  const doneCounts = [...document.querySelectorAll<HTMLElement>("[data-section-done]")];
  if (rows.length === 0) return;

  const render = () => {
    const { completed, answered } = summarize(store.events());
    let done = 0;
    for (const el of rows) {
      const id = el.dataset.lessonStatus ?? "";
      const total = Number(el.dataset.checks) || 0;
      const count = Math.min(answered.get(id)?.size ?? 0, total);
      const state: State = completed.has(id) ? "done" : count > 0 ? "started" : "todo";
      if (state === "done") done += 1;
      el.dataset.state = state;
      el.textContent =
        state === "done" ? "✓ Done" : state === "started" ? `${count} of ${total} checks` : "Not started";
      el.closest<HTMLElement>("[data-row]")?.setAttribute("data-state", state);
    }
    for (const el of doneCounts) el.textContent = String(done);
  };

  render();
  store.subscribe(render);
}
