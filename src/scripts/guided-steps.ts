/**
 * Guided lesson steps: show one step at a time with a Continue button, like a
 * course app, without locking anything. The step list at the top jumps to any
 * step, and "Show all steps" opens the whole lesson at once (kept for next
 * time). Without JavaScript every step is visible and the buttons stay hidden.
 */
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private mode: steps still work for this visit.
  }
}

function init(article: HTMLElement) {
  const lessonId = article.dataset.lesson ?? "";
  const steps = [...article.querySelectorAll<HTMLElement>("[data-gstep]")];
  const links = [...article.querySelectorAll<HTMLAnchorElement>("[data-gstep-link]")];
  const showAll = article.querySelector<HTMLButtonElement>("[data-gstep-all]");
  if (steps.length < 2) return;
  const reachedKey = `syw:steps:${lessonId}`;
  const ALL_KEY = "syw:steps:all";

  let reached = Math.min(steps.length - 1, Math.max(0, Number(read(reachedKey) ?? 0) || 0));
  if (read(ALL_KEY) === "1") reached = steps.length - 1;
  function render() {
    steps.forEach((step, i) => {
      step.hidden = i > reached;
      const cont = step.querySelector<HTMLButtonElement>("[data-gstep-continue]");
      if (cont) cont.hidden = i !== reached || i === steps.length - 1;
    });
    links.forEach((link, i) => {
      link.dataset.state = i < reached ? "done" : i === reached ? "current" : "upcoming";
      if (i === reached) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    });
    if (showAll) showAll.hidden = reached === steps.length - 1;
  }

  function reveal(to: number, focus: boolean) {
    reached = Math.max(reached, Math.min(to, steps.length - 1));
    write(reachedKey, String(reached));
    render();
    if (focus) {
      const step = steps[to]!;
      step.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
      step.querySelector<HTMLElement>(".gstep__title")?.focus({ preventScroll: true });
    }
  }

  // A link into a hidden step works both on arrival and during the lesson.
  function revealHashTarget() {
    let id: string;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    const index = steps.findIndex((step) => step.contains(target));
    if (index < 0) return;
    if (index > reached) reveal(index, false);
    target.scrollIntoView();
  }

  steps.forEach((step, i) => {
    step.querySelector("[data-gstep-continue]")?.addEventListener("click", () => reveal(i + 1, true));
  });
  links.forEach((link, i) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      reveal(i, true);
      history.replaceState(null, "", `#${steps[i]!.id}`);
    });
  });
  showAll?.addEventListener("click", () => {
    write(ALL_KEY, "1");
    reveal(steps.length - 1, false);
  });

  // Finishing the checks opens the recap.
  document.addEventListener("syw:checks-done", (event) => {
    const detail = (event as CustomEvent<{ lessonId: string }>).detail;
    if (detail?.lessonId === lessonId) reveal(steps.length - 1, false);
  });

  // Remind the learner of their prediction in the recap.
  const recap = article.querySelector<HTMLElement>("[data-prediction-recap]");
  const showPrediction = () => {
    if (!recap) return;
    const labels = JSON.parse(recap.dataset.choices ?? "[]") as string[];
    const picked = Number(read(`syw:predict:${lessonId}`));
    if (read(`syw:predict:${lessonId}`) === null || !labels[picked]) return;
    recap.textContent = `You predicted: “${labels[picked]}”. Did the figure agree?`;
    recap.hidden = false;
  };
  showPrediction();
  document.addEventListener("syw:predicted", showPrediction);

  render();
  revealHashTarget();
  window.addEventListener("hashchange", revealHashTarget);
}

document.querySelectorAll<HTMLElement>("article.lesson[data-lesson]").forEach(init);
