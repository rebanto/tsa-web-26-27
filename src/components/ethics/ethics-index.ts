/** Fills the Ethics docket from this browser's progress: statuses, the next case and the bench record. */
import { getClientStore } from "../../core/client-store";
import { LENS_LABELS } from "../../core/contracts/vocab";
import { ethicsProfile } from "../../core/selectors";
import { sectionLearningState } from "../../core/section-learning";

const root = document.querySelector<HTMLElement>("[data-ethics-docket]");
if (root) {
  const cases = JSON.parse(root.dataset.cases ?? "[]") as { id: string; order: number; status: "draft" | "shipped" }[];
  const ids = new Set(cases.map((c) => c.id));
  const store = getClientStore();
  const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector);
  const render = () => {
    const events = store.events();
    const state = sectionLearningState("ethics", cases, events, true);
    const profile = ethicsProfile(events.filter((e) => e.type !== "ethics.ruling" || ids.has(e.lessonId)));
    for (const entry of root.querySelectorAll<HTMLElement>("[data-entry]")) {
      const id = entry.dataset.entry!;
      const done = state.completedIds.has(id);
      const started = state.startedIds.has(id);
      const next = state.next?.id === id;
      entry.dataset.state = done ? "done" : started ? "started" : "todo";
      entry.toggleAttribute("data-next", next);
      const status = entry.querySelector<HTMLElement>("[data-entry-status]");
      if (status) status.textContent = done ? "✓ Closed" : started ? "In progress" : next ? "Next up" : "Not started";
    }
    const set = (selector: string, text: string) => {
      const el = find(selector);
      if (el) el.textContent = text;
    };
    set("[data-docket-done]", String(state.done));
    set("[data-docket-rulings]", String(profile.rulings));
    set("[data-docket-shifted]", String(profile.shifted));
    const lens = find("[data-docket-lens]");
    const top = profile.lenses[0];
    if (lens) {
      lens.hidden = !top;
      lens.textContent = top ? `Lens you weigh most: ${LENS_LABELS[top.lens]}` : "";
    }
    const sample = find("[data-docket-sample]");
    if (sample) sample.hidden = store.active() !== "sample";
    const start = find<HTMLAnchorElement>("[data-docket-start]");
    if (!start) return;
    const link = state.next && root.querySelector<HTMLAnchorElement>(`[data-entry="${CSS.escape(state.next.id)}"] h3 a`);
    start.hidden = !link;
    if (link && state.next) {
      start.href = link.href;
      set("[data-docket-start-title]", link.textContent ?? "");
      set("[data-docket-start-label]", state.startedIds.has(state.next.id) ? "Resume your case" : state.done > 0 ? "Open the next case" : "Open the first case");
    }
  };
  render();
  store.subscribe(render);
}
