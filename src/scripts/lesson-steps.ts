/**
 * One step at a time for LessonSteps (src/components/lesson/LessonSteps.astro).
 * Without this script every step shows in order; with it, one shows at a time
 * with "Step N of M", Back/Next and a step list.
 *
 * Events (the stable contract):
 *   syw:step-done   dispatched (bubbling) from inside a gated step: opens Next.
 *   syw:reveal      dispatched on document with detail { id }: shows the step
 *                   holding that element, synchronously, so the caller can
 *                   focus or scroll to it right after.
 * Steps are sequential: a URL hash, hashchange or in-page link opens a step
 * only if the learner has reached it (Next, or a saved earlier visit).
 *   syw:step-change dispatched on the root with detail { index, id } after a
 *                   step is shown.
 * Diagrams: [data-frames] containers step through frames (see StepDiagram.astro).
 */
import { getClientStore } from "../core/client-store";

const STORE = "syw:lesson-steps:";

interface Saved {
  reached: number;
}

function load(key: string): Saved | null {
  try {
    const raw = localStorage.getItem(STORE + key);
    return raw ? (JSON.parse(raw) as Saved) : null;
  } catch {
    return null;
  }
}

function save(key: string, value: Saved) {
  try {
    localStorage.setItem(STORE + key, JSON.stringify(value));
  } catch {
    /* private mode: nothing to remember */
  }
}

type Length = "quick" | "standard" | "deep";
const FULL_KEY = (lesson: string) => `show-your-work:full-lesson:${lesson}`;

/** The learner's lesson length, unless they asked for the full version of this lesson. */
function lessonLength(lesson: string): Length {
  try {
    if (localStorage.getItem(FULL_KEY(lesson)) === "1") return "standard";
  } catch {
    // Storage blocked: use the saved profile only.
  }
  const events = getClientStore().mineEvents();
  for (let i = events.length - 1; i >= 0; i--) {
    const event = events[i]!;
    if (event.type === "profile.set") return event.depth ?? "standard";
  }
  return "standard";
}

/** One quiet line above the steps saying which version this is, with the switch. */
function insertLengthNote(root: HTMLElement, container: HTMLElement, length: Length, leftOut: number, total: number) {
  const lesson = root.dataset.lsteps ?? "lesson";
  let full = false;
  try {
    full = localStorage.getItem(FULL_KEY(lesson)) === "1";
  } catch {
    // Storage blocked.
  }
  if (!leftOut && length !== "deep" && !full) return;
  const note = document.createElement("p");
  note.className = "lsteps__length mx-auto w-full max-w-[42rem] text-sm text-muted-foreground";
  note.dataset.ui = "";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "font-semibold text-foreground underline underline-offset-4";
  if (leftOut) {
    note.append(`Short version: ${total - leftOut} of ${total} steps, as you asked. `);
    button.textContent = "Show the full lesson";
    button.addEventListener("click", () => { try { localStorage.setItem(FULL_KEY(lesson), "1"); } catch { /* blocked */ } location.reload(); });
  } else if (full) {
    note.append("Full lesson. ");
    button.textContent = "Back to the short version";
    button.addEventListener("click", () => { try { localStorage.removeItem(FULL_KEY(lesson)); } catch { /* blocked */ } location.reload(); });
  } else {
    note.append("Deep dive: every extra is open. ");
    button.textContent = "Change lesson length";
    button.addEventListener("click", () => { location.href = "/start/"; });
  }
  note.append(button);
  container.before(note);
}

export function initLessonSteps(root: HTMLElement) {
  if (root.hasAttribute("data-lsteps-ready")) return;
  root.dataset.lstepsReady = "";
  const key = root.dataset.lsteps ?? "lesson";
  const sequential = root.hasAttribute("data-lsteps-sequential");
  const container = root.querySelector<HTMLElement>("[data-lsteps-steps]");
  if (!container) return;
  const allSteps = [...container.querySelectorAll<HTMLElement>("[data-lstep]")].filter((step) => !step.parentElement?.closest("[data-lstep]"));
  if (allSteps.length === 0) return;
  // Lesson length (the intake's "How much do you want to know?"): short leaves out
  // optional steps, deep opens every extra. The learner can switch per lesson.
  const length = lessonLength(key);
  const optional = allSteps.filter((step) => step.hasAttribute("data-lstep-optional"));
  const short = length === "quick" && optional.length > 0;
  optional.forEach((step) => {
    step.toggleAttribute("data-lstep-left-out", short);
    if (short) step.hidden = true;
  });
  const steps = short ? allSteps.filter((step) => !step.hasAttribute("data-lstep-optional")) : allSteps;
  if (length === "deep") {
    container.querySelectorAll<HTMLDetailsElement>("details:not([data-lsteps-menu])").forEach((d) => { d.open = true; });
  }
  insertLengthNote(root, container, length, short ? optional.length : 0, allSteps.length);
  const bar = root.querySelector<HTMLElement>("[data-lsteps-bar]");
  const nav = root.querySelector<HTMLElement>("[data-lsteps-nav]");
  const back = root.querySelector<HTMLButtonElement>("[data-lsteps-back]");
  const next = root.querySelector<HTMLButtonElement>("[data-lsteps-next]");
  const nextLabel = root.querySelector<HTMLElement>("[data-lsteps-next-label]");
  const count = root.querySelector<HTMLElement>("[data-lsteps-count]");
  const current = root.querySelector<HTMLElement>("[data-lsteps-current]");
  const fill = root.querySelector<HTMLElement>("[data-lsteps-fill]");
  const list = root.querySelector<HTMLOListElement>("[data-lsteps-list]");
  const menu = root.querySelector<HTMLDetailsElement>("[data-lsteps-menu]");
  const gateNote = root.querySelector<HTMLElement>("[data-lsteps-gate]");
  const diagramNote = root.querySelector<HTMLElement>("[data-lsteps-diagram-note]");
  const skip = root.querySelector<HTMLButtonElement>("[data-lsteps-skip]");
  const titles = steps.map((step) => step.dataset.lstepTitle ?? "Step");
  const opened = new Set<number>();

  let active = 0;
  let reached = Math.min(load(key)?.reached ?? 0, steps.length - 1);

  // Steps that are already done (a gate passed) stay open.
  steps.forEach((step, i) => {
    if (!step.hasAttribute("data-lstep-gate") || step.querySelector("[data-guided-figure][data-predicted]") || (i < reached && step.hasAttribute("data-lstep-diagram"))) opened.add(i);
    step.addEventListener("syw:step-done", () => {
      opened.add(i);
      if (i === active) render(false);
    });
  });
  // A finished lesson (all checks answered) opens every gate.
  const takeaway = root.querySelector<HTMLElement>(".lesson__takeaway");

  const items = titles.map((title, i) => {
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "lsteps__menu-item";
    button.textContent = title;
    button.addEventListener("click", () => {
      if (menu) menu.open = false;
      go(i);
    });
    li.append(button);
    list?.append(li);
    return button;
  });

  const waitingForCheck = () => sequential && steps[active]?.dataset.lstepKind === "check"
    && takeaway?.hasAttribute("data-upcoming") === true;

  function render(focus: boolean) {
    steps.forEach((step, i) => {
      step.hidden = i !== active;
      step.toggleAttribute("data-lstep-current", i === active);
    });
    const isLast = active === steps.length - 1;
    const gated = !opened.has(active) && !isLast;
    if (count) count.textContent = `Step ${active + 1} of ${steps.length}`;
    if (current) current.textContent = ` · ${titles[active]}`;
    if (fill) fill.style.transform = `scaleX(${(active + 1) / steps.length})`;
    if (back) back.disabled = active === 0;
    if (next) {
      next.hidden = isLast || waitingForCheck();
      next.disabled = gated;
      // On the check step, the check's own button is the filled one.
      const checkStep = steps[active]?.dataset.lstepKind === "check";
      next.toggleAttribute("data-quiet", checkStep && takeaway?.hasAttribute("data-upcoming") === true);
    }
    if (nextLabel) nextLabel.textContent = isLast ? "" : sequential ? "Next" : `Next: ${titles[active + 1]}`;
    const diagramGate = steps[active]?.hasAttribute("data-lstep-diagram") === true;
    if (gateNote) gateNote.hidden = !gated || diagramGate;
    if (diagramNote) diagramNote.hidden = !gated || !diagramGate;
    items.forEach((button, i) => {
      button.disabled = i > reached;
      if (i === active) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
      button.dataset.state = i === active ? "current" : i <= reached ? "seen" : "upcoming";
    });
    if (focus) {
      const step = steps[active];
      const head = step?.querySelector<HTMLElement>(".lstep__head") ?? step;
      const heading = head?.querySelector<HTMLElement>(".lstep__title") ?? head;
      heading?.focus({ preventScroll: true });
      // Let the new step and progress title settle before positioning the heading.
      requestAnimationFrame(() => {
        if (!head || steps[active] !== step) return;
        const top = head.getBoundingClientRect().top;
        const stickyTop = bar ? Number.parseFloat(getComputedStyle(bar).top) || 0 : 0;
        const barHeight = bar?.offsetHeight ?? 0;
        if (top < stickyTop + barHeight || top > window.innerHeight * 0.6) {
          head.style.scrollMarginTop = `${barHeight}px`;
          head.scrollIntoView({ block: "start", behavior: "instant" });
        }
      });
    }
    root.dispatchEvent(new CustomEvent("syw:step-change", { detail: { index: active, id: steps[active]?.id } }));
  }

  function go(i: number, focus = true, advancing = false) {
    if (sequential && i > reached && !(advancing && i === active + 1 && opened.has(active) && !waitingForCheck())) return;
    active = Math.max(0, Math.min(steps.length - 1, i));
    reached = Math.max(reached, active);
    save(key, { reached });
    render(focus);
  }

  const stepOf = (el: Element | null) => (el ? steps.findIndex((step) => step.contains(el)) : -1);

  root.querySelector(".lsteps__hook")?.addEventListener("focusin", (event) => {
    const control = event.target;
    if (!(control instanceof HTMLElement) || !control.matches(".predict__choice input")) return;
    const choice = control.closest("label");
    const topInset = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    if (choice && choice.getBoundingClientRect().top < topInset) {
      choice.scrollIntoView({ block: "center", behavior: "instant" });
    }
  });

  back?.addEventListener("click", () => go(active - 1));
  next?.addEventListener("click", () => go(active + 1, true, true));
  skip?.addEventListener("click", () => {
    opened.add(active);
    go(active + 1);
  });

  // In-page links into another step open it first.
  root.addEventListener("click", (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link || link.hasAttribute("data-details-open")) return;
    const id = decodeURIComponent(link.hash.slice(1));
    const target = id ? document.getElementById(id) : null;
    const index = stepOf(target);
    // Never past a step the learner hasn't reached: a link can't skip the teaching.
    if (index >= 0 && index !== active && index <= reached) {
      go(index, false);
    } else if (index > reached) {
      event.preventDefault();
    }
  });
  document.addEventListener("syw:reveal", (event) => {
    const id = (event as CustomEvent<{ id: string }>).detail?.id;
    const index = stepOf(id ? document.getElementById(id) : null);
    if (index >= 0 && index !== active) go(index, false, id === takeaway?.id);
  });
  window.addEventListener("hashchange", () => {
    const index = stepOf(document.getElementById(decodeURIComponent(location.hash.slice(1))));
    if (index >= 0 && index !== active && index <= reached) go(index);
  });

  // When every check is answered, the takeaway un-mutes: Next becomes the filled button again.
  if (takeaway) {
    new MutationObserver(() => render(false)).observe(takeaway, { attributes: true, attributeFilter: ["data-upcoming"] });
  }

  if (bar) bar.hidden = false;
  if (nav) nav.hidden = false;
  root.setAttribute("data-lsteps-enhanced", "");
  const hashIndex = location.hash ? stepOf(document.getElementById(decodeURIComponent(location.hash.slice(1)))) : -1;
  // A hash opens its step only if the learner has reached it before (sequential).
  active = hashIndex >= 0 && hashIndex <= reached ? hashIndex : 0;
  reached = Math.max(reached, active);
  render(false);

  root.querySelectorAll<HTMLElement>("[data-frames]").forEach(initFrames);
}

/**
 * A diagram that steps through frames: elements with data-frame-from="n" show
 * from frame n on (0-based); [data-frame-caption] blocks show only on their
 * frame. Without JavaScript the last frame shows with every caption.
 */
export function initFrames(root: HTMLElement) {
  if (root.hasAttribute("data-frames-ready")) return;
  root.dataset.framesReady = "";
  const captions = [...root.querySelectorAll<HTMLElement>("[data-frame-caption]")];
  const parts = [...root.querySelectorAll<SVGElement | HTMLElement>("[data-frame-from]")];
  const total = captions.length;
  if (total === 0) return;
  const prev = root.querySelector<HTMLButtonElement>("[data-frames-prev]");
  const nextButton = root.querySelector<HTMLButtonElement>("[data-frames-next]");
  const counter = root.querySelector<HTMLElement>("[data-frames-count]");
  const controls = root.querySelector<HTMLElement>("[data-frames-controls]");
  let frame = 0;
  const show = () => {
    parts.forEach((part) => {
      const from = Number(part.dataset.frameFrom ?? 0);
      part.toggleAttribute("data-frame-off", from > frame);
      part.toggleAttribute("data-frame-new", from === frame && frame > 0);
    });
    captions.forEach((caption, i) => (caption.hidden = i !== frame));
    if (prev) prev.disabled = frame === 0;
    if (nextButton) {
      nextButton.disabled = frame === total - 1;
    }
    if (counter) counter.textContent = `${frame + 1} of ${total}`;
    if (frame === total - 1) root.dispatchEvent(new CustomEvent("syw:step-done", { bubbles: true }));
  };
  prev?.addEventListener("click", () => {
    frame = Math.max(0, frame - 1);
    show();
  });
  nextButton?.addEventListener("click", () => {
    frame = Math.min(total - 1, frame + 1);
    show();
  });
  if (controls) controls.hidden = false;
  root.setAttribute("data-frames-enhanced", "");
  show();
}
