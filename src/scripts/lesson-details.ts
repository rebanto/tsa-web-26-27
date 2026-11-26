/**
 * Wires the lesson Details sheet (src/components/lesson/LessonDetails.astro).
 *
 * - `[data-details-open]` controls open it, at a section when the attribute names one.
 * - Each recording's `Recorded from …` label stays in the lesson; its prompt, edits and
 *   capture metadata move into the sheet, and the label opens the sheet at them.
 *   Excerpts whose origin is part of a game (`data-authorship-origin`) are left alone,
 *   so the sheet never gives an answer away.
 * - Glossary links to a term listed in the sheet open it there instead of leaving the page.
 * - Close button, `Esc` and a tap on the backdrop close it; focus goes back to the opener.
 */

const READY = "data-lesson-details";

export function initLessonDetails(doc: Document = document): void {
  const dialog = doc.getElementById("lesson-details");
  if (!(dialog instanceof HTMLDialogElement) || dialog.dataset.ready) return;
  dialog.dataset.ready = "true";
  let opener: HTMLElement | null = null;

  moveRecordings(doc, dialog);

  const open = (target?: string | null, from?: HTMLElement) => {
    // Safari doesn't focus a button or link on click, so prefer the control that was clicked.
    const active = doc.activeElement;
    opener = from ?? (active instanceof HTMLElement && active !== doc.body ? active : null);
    if (!dialog.open) dialog.showModal();
    const part = target ? doc.getElementById(target) : null;
    if (part && dialog.contains(part)) {
      part.scrollIntoView({ block: "start" });
      part.setAttribute("data-details-target", "");
      window.setTimeout(() => part.removeAttribute("data-details-target"), 1600);
      if (!part.hasAttribute("tabindex")) part.setAttribute("tabindex", "-1");
      part.focus({ preventScroll: true });
    } else {
      dialog.querySelector<HTMLElement>(".details-sheet__body")?.scrollTo({ top: 0 });
    }
  };

  doc.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const el = event.target instanceof Element ? event.target : null;
    if (!el) return;

    const trigger = el.closest<HTMLElement>("[data-details-open]");
    if (trigger && !dialog.contains(trigger)) {
      event.preventDefault();
      open(trigger.dataset.detailsOpen || null, trigger);
      return;
    }

    if (dialog.contains(el)) {
      // Table-of-contents links scroll inside the sheet without changing the URL.
      const toc = el.closest<HTMLAnchorElement>(".details-sheet__toc a");
      if (toc) {
        event.preventDefault();
        doc.getElementById(toc.hash.slice(1))?.scrollIntoView({ block: "start", behavior: prefersMotion() ? "smooth" : "auto" });
        return;
      }
      if (el.closest("[data-details-close]")) dialog.close();
      return;
    }

    const term = el.closest<HTMLAnchorElement>('a[href*="/cheat-sheet/#term-"]');
    if (term) {
      const slug = term.hash.replace(/^#term-/, "");
      const entry = doc.getElementById(`details-term-${slug}`);
      if (entry && dialog.contains(entry)) {
        event.preventDefault();
        open(entry.id, term);
      }
    }
  });

  // A click whose target is the <dialog> itself landed on its backdrop.
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (opener?.isConnected) opener.focus();
    opener = null;
  });

  doc.documentElement.setAttribute(READY, "ready");
}

/** Copy each recording's metadata into the sheet and turn its label into an opener. */
function moveRecordings(doc: Document, dialog: HTMLDialogElement): void {
  const list = dialog.querySelector<HTMLElement>("[data-details-recordings]");
  const section = doc.getElementById("details-recordings");
  if (!list || !section) return;
  const seen = new Map<string, string>();
  let n = 0;
  for (const details of doc.querySelectorAll<HTMLDetailsElement>(".prov__details")) {
    if (dialog.contains(details) || details.closest("[data-authorship-origin]")) continue;
    const summary = details.querySelector("summary");
    if (!summary) continue;
    const body = Array.from(details.children).filter((child) => child !== summary);
    const key = (summary.textContent ?? "") + body.map((b) => b.textContent ?? "").join("");
    let id = seen.get(key);
    if (!id) {
      n += 1;
      id = `details-rec-${n}`;
      seen.set(key, id);
      const entry = doc.createElement("article");
      entry.className = "details-rec";
      entry.id = id;
      entry.tabIndex = -1;
      const heading = doc.createElement("h4");
      heading.innerHTML = summary.innerHTML;
      entry.append(heading, ...body.map((b) => b.cloneNode(true)));
      list.append(entry);
    }
    const button = doc.createElement("button");
    button.type = "button";
    button.className = "details-prov-open";
    button.dataset.detailsOpen = id;
    button.setAttribute("aria-haspopup", "dialog");
    button.innerHTML = `${summary.innerHTML}<span class="details-prov-open__more">Prompt and edits</span>`;
    details.before(button);
    details.hidden = true;
  }
  if (n > 0) {
    section.hidden = false;
    dialog.querySelector<HTMLElement>('[data-details-toc="details-recordings"]')?.removeAttribute("hidden");
  }
}

function prefersMotion(): boolean {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
