/**
 * Fills in live progress on static pages (Home, section indexes) from the
 * saved events of the active profile, and keeps it current:
 * - `[data-live-done][data-lessons="id id"]`: how many of those lessons are done
 * - `[data-lesson-done="id"]`: shown once that lesson is done (starts `hidden`)
 * The server renders `0` and hidden marks, so the page is right before this
 * runs and never shifts layout (the number keeps its width with tabular figures).
 */
import { getClientStore } from "../core/client-store";
import { completedLessons, doneCount } from "../core/selectors";

function apply(): void {
  const events = getClientStore().events();
  const done = completedLessons(events);
  for (const el of document.querySelectorAll<HTMLElement>("[data-live-done]")) {
    const ids = (el.dataset.lessons ?? "").split(/\s+/).filter(Boolean);
    el.textContent = String(doneCount(events, ids));
  }
  for (const el of document.querySelectorAll<HTMLElement>("[data-lesson-done]")) {
    el.hidden = !done.has(el.dataset.lessonDone ?? "");
  }
}

apply();
getClientStore().subscribe(apply);
