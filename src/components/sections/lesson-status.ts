import { nextLesson, readLearningPlan, subscribeLearningPlan } from "../../core/onboarding";
import type { Section } from "../../core/contracts/vocab";
import { getClientStore } from "../../core/client-store";
import { sectionLearningState } from "../../core/section-learning";

export function mountLessonStatus(): void {
  const route = document.querySelector<HTMLElement>("[data-lesson-route]");
  const section = route?.dataset.lessonRoute;
  if (!route || (section !== "tools" && section !== "ethics")) return;

  const tiles = Array.from(route.querySelectorAll<HTMLElement>("[data-tile]"), (tile) => ({
    tile,
    id: tile.dataset.tile!,
    order: Number(tile.dataset.order),
    status: tile.dataset.publication === "draft" ? "draft" as const : "shipped" as const,
    label: tile.querySelector<HTMLElement>("[data-tile-status]")!,
    action: tile.querySelector<HTMLAnchorElement>("[data-tile-action]")!,
    actionLabel: tile.querySelector<HTMLElement>("[data-action-label]")!,
    nextLabel: tile.querySelector<HTMLElement>("[data-next-label]")!,
  }));
  const count = route.querySelector<HTMLElement>("[data-route-done]");
  const sample = route.querySelector<HTMLElement>("[data-route-sample]");
  const meter = route.querySelector<HTMLProgressElement>("progress");
  const store = getClientStore();

  const path = JSON.parse(route.dataset.coursePath!) as {id: string; section: Section}[];
  const render = () => {
    const state = sectionLearningState(section, tiles, store.events(), true);
    const resume = nextLesson(path, store.events(), readLearningPlan());
    for (const { tile, id, label, action, actionLabel, nextLabel } of tiles) {
      const done = state.completedIds.has(id);
      const started = state.startedIds.has(id);
      const next = id === resume?.id;
      tile.dataset.state = done ? "done" : started ? "started" : "todo";
      tile.toggleAttribute("data-next", next);
      nextLabel.hidden = !next;
      label.textContent = done ? "✓ Complete" : started ? "In progress" : "Not started";
      if (next) action.dataset.variant = "primary";
      else delete action.dataset.variant;
      actionLabel.textContent = next ? (started ? "Continue" : "Start lesson") : done ? "Review lesson" : started ? "Resume lesson" : "Open lesson";
    }
    if (count && count.textContent !== String(state.done)) count.textContent = String(state.done);
    if (sample) sample.hidden = store.active() !== "sample";
    if (meter) meter.value = state.done;
  };

  render();
  store.subscribe(render);
  subscribeLearningPlan(render);
}
