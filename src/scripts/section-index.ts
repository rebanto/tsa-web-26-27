/**
 * Fills a section index (src/components/sections/SectionIndex.astro) from this
 * browser's progress: each card's state (done / in progress / up next), the
 * done count and bar, and the one primary action (the next lesson).
 * Ethics also shows its rulings record under the bar.
 */
import { getClientStore } from "../core/client-store";
import type { Section } from "../core/contracts/vocab";
import { nextLesson, readLearningPlan, subscribeLearningPlan } from "../core/onboarding";
import { sectionLearningState } from "../core/section-learning";
import { ethicsProfile } from "../core/selectors";

const root = document.querySelector<HTMLElement>("[data-section-index]");
if (root) {
  const section = root.dataset.sectionIndex as Section;
  const noun = root.dataset.noun ?? "lesson";
  const lessons = JSON.parse(root.dataset.lessons ?? "[]") as { id: string; order: number; status: "draft" | "shipped" }[];
  const path = JSON.parse(root.dataset.coursePath ?? "[]") as { id: string; section: Section }[];
  const ids = new Set(lessons.map((l) => l.id));
  const store = getClientStore();
  const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector);

  const render = () => {
    const events = store.events();
    const state = sectionLearningState(section, lessons, events, true);
    const resume = nextLesson(path, events, readLearningPlan());
    const nextId = resume && ids.has(resume.id) ? resume.id : state.next?.id;
    let nextLink: HTMLAnchorElement | null = null;
    let nextIndex = 0;

    root.querySelectorAll<HTMLElement>("[data-index-card]").forEach((card, i) => {
      const id = card.dataset.indexCard!;
      const done = state.completedIds.has(id);
      const started = state.startedIds.has(id);
      const isNext = !done && id === nextId;
      card.dataset.state = done ? "done" : started ? "started" : "todo";
      card.toggleAttribute("data-next", isNext);
      const status = card.querySelector<HTMLElement>("[data-index-status]");
      if (status) status.textContent = done ? "Done" : isNext ? (started ? "Continue" : "Up next") : started ? "In progress" : "Not started";
      const lessonLink = card.querySelector<HTMLAnchorElement>("h3 a");
      if (isNext) lessonLink?.setAttribute("aria-current", "step");
      else lessonLink?.removeAttribute("aria-current");
      if (isNext) {
        nextLink = lessonLink;
        nextIndex = i + 1;
      }
    });

    const doneEl = find("[data-index-done]");
    if (doneEl) doneEl.textContent = String(state.done);
    const meter = find("[data-index-meter]");
    const fill = find("[data-index-fill]");
    const total = Math.max(1, lessons.length);
    meter?.setAttribute("aria-valuenow", String(state.done));
    if (fill) fill.style.width = `${(state.done / total) * 100}%`;

    const start = find<HTMLAnchorElement>("[data-index-start]");
    const label = find("[data-index-start-label]");
    const title = find("[data-index-start-title]");
    const link = nextLink as HTMLAnchorElement | null;
    if (start && label && title) {
      if (link) {
        start.href = link.href;
        const started = state.startedIds.has(nextId ?? "");
        label.textContent = started ? `Continue ${noun} ${nextIndex}` : state.done > 0 ? `Next: ${noun} ${nextIndex}` : `Start ${noun} ${nextIndex}`;
        title.textContent = link.textContent?.replace(/^\s*\w+ \d+:\s*/, "") ?? "";
      } else if (state.allComplete) {
        start.href = "/practice/";
        label.textContent = "Review with mixed practice";
        title.textContent = `All ${state.total} done`;
      }
    }

    if (section === "ethics") {
      const extra = find("[data-index-extra]");
      const profile = ethicsProfile(events.filter((e) => e.type !== "ethics.ruling" || ids.has(e.lessonId)));
      if (extra) {
        extra.hidden = profile.rulings === 0;
        extra.textContent = `${profile.rulings} ${profile.rulings === 1 ? "ruling" : "rulings"} made · ${profile.shifted} changed after new evidence`;
      }
    }
    const sample = find("[data-index-sample]");
    if (sample) sample.hidden = store.active() !== "sample";
  };
  render();
  store.subscribe(render);
  subscribeLearningPlan(render);
}
