/**
 * Fills in live progress on static pages from the
 * saved events of the active profile, and keeps it current:
 * - `[data-live-done][data-lessons="id id"]`: how many of those lessons are done
 * - `[data-lesson-done="id"]`: shown once that lesson is done (starts `hidden`)
 * - `[data-lesson-pending="id"]`: hidden once that lesson is done (the number a ✓ replaces)
 * - `a[data-continue]` with `data-path` (JSON [{id,url,label}] in path order): points at
 *   the first lesson not done yet ("Continue: …"); after the last, at Progress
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
  for (const el of document.querySelectorAll<HTMLElement>("[data-lesson-pending]")) {
    el.hidden = done.has(el.dataset.lessonPending ?? "");
  }
  for (const el of document.querySelectorAll<HTMLAnchorElement>("a[data-continue]")) {
    const path = JSON.parse(el.dataset.path ?? "[]") as { id: string; url: string; label: string }[];
    if (path.length === 0) continue;
    if (!path.some((l) => done.has(l.id))) {
      el.href = path[0]!.url;
      el.textContent = el.dataset.continue || "Start lesson 1";
      continue;
    }
    const next = path.find((l) => !done.has(l.id));
    el.href = next ? next.url : "/progress/";
    el.textContent = next ? `Continue: ${next.label}` : "See your progress";
  }
}

apply();
getClientStore().subscribe(apply);
