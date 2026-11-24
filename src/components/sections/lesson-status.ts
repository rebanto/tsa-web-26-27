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
    // The site-wide resume lesson wins when it is in this section; otherwise this section's own next lesson.
    const nextId = tiles.some((item) => item.id === resume?.id) ? resume?.id : state.next?.id;
    for (const { tile, id, label, nextLabel } of tiles) {
      const done = state.completedIds.has(id);
      const started = state.startedIds.has(id);
      const next = id === nextId;
      tile.dataset.state = done ? "done" : started ? "started" : "todo";
      tile.toggleAttribute("data-next", next);
      nextLabel.hidden = !next;
      label.textContent = done ? "✓ Complete" : started ? "In progress" : "Not started";
    }
    const orderedTiles = [...tiles].sort((left, right) => Number(right.id === nextId) - Number(left.id === nextId) || left.order - right.order);
    const grid = orderedTiles[0]?.tile.parentElement;
    if (grid) orderedTiles.forEach(({ tile }, index) => {
      if (grid.children[index] !== tile) grid.insertBefore(tile, grid.children[index] ?? null);
    });
    if (count && count.textContent !== String(state.done)) count.textContent = String(state.done);
    if (sample) sample.hidden = store.active() !== "sample";
    if (meter) meter.value = state.done;
  };

  render();
  store.subscribe(render);
  subscribeLearningPlan(render);
}
