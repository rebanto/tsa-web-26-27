import { getClientStore } from "../core/client-store";
import { xpBreakdown } from "../core/selectors";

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
    // Guided navigation still works for this visit.
  }
}

function init(article: HTMLElement) {
  const lessonId = article.dataset.lesson!;
  const steps = [...article.querySelectorAll<HTMLElement>("[data-gstep]")];
  const links = [...article.querySelectorAll<HTMLAnchorElement>("[data-gstep-link]")];
  const statuses = links.map((link) => link.querySelector<HTMLElement>("[data-step-status]")!);
  const showAll = article.querySelector<HTMLButtonElement>("[data-gstep-all]")!;
  const buttons = steps.map((step) => step.querySelector<HTMLButtonElement>("[data-gstep-continue]"));
  const activeKey = `syw:steps:${lessonId}`;
  const doneKey = `syw:steps:visited:${lessonId}`;
  const saved = Number(read(activeKey));
  let active = Number.isInteger(saved) && saved >= 0 && saved < steps.length ? saved : 0;
  const done = new Set((read(doneKey) ?? "").split(" ").filter(Boolean));
  let all = false;

  const store = getClientStore();
  const checkIds = new Set((article.dataset.checkIds ?? "").split(" ").filter(Boolean));
  const summary = article.querySelector<HTMLElement>("[data-lesson-summary]")!;
  const title = article.querySelector<HTMLElement>("[data-recap-title]")!;
  const facts = summary.querySelector<HTMLElement>("[data-summary-facts]")!;
  const cases = summary.querySelector<HTMLElement>("[data-summary-cases]")!;
  const right = summary.querySelector<HTMLElement>("[data-summary-right]")!;
  const rulings = summary.querySelector<HTMLElement>("[data-summary-rulings]")!;
  const xp = summary.querySelector<HTMLElement>("[data-summary-xp]")!;
  let complete = false;

  function render() {
    article.dataset.guided = all ? "all" : "single";
    steps.forEach((step, i) => {
      step.hidden = !all && i !== active;
      const button = buttons[i];
      if (button) button.hidden = all || i !== active;
    });
    links.forEach((link, i) => {
      const finished = done.has(steps[i]!.id) || (complete && steps[i]!.id === "step-check");
      const current = i === active;
      link.dataset.state = current ? "current" : finished ? "done" : "upcoming";
      statuses[i]!.textContent = current ? "" : finished ? " (Done)" : " (Upcoming)";
      if (current) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    });
  }

  function updateSummary() {
    const events = store.mineEvents();
    complete = events.some((event) => event.type === "lesson.completed" && event.lessonId === lessonId);
    summary.hidden = !complete;
    title.textContent = complete ? "Lesson complete" : "Recap";
    if (complete) {
      const stats = xpBreakdown(events.filter((event) =>
        (event.type === "check.answered" || event.type === "ethics.ruling") &&
        event.lessonId === lessonId && checkIds.has(event.checkId),
      ));
      facts.hidden = stats.factualAnswered === 0;
      cases.hidden = stats.rulings === 0;
      right.textContent = `${stats.factualRight} of ${stats.factualAnswered}`;
      rulings.textContent = String(stats.rulings);
      xp.textContent = String(stats.total);
    }
    render();
  }

  function goTo(index: number, focus: boolean) {
    active = index;
    const step = steps[active]!;
    write(activeKey, String(active));
    render();
    if (focus) {
      step.querySelector<HTMLElement>(".gstep__title")?.focus({ preventScroll: true });
      (all ? step : article).scrollIntoView({ block: "start" });
      history.replaceState(null, "", `#${step.id}`);
    }
  }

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
    goTo(index, false);
    document.dispatchEvent(new CustomEvent("syw:show-check", { detail: { lesson: lessonId, target: id } }));
    const anchor = target.getClientRects().length ? target : steps[index]!;
    anchor.scrollIntoView({ block: "start" });
  }

  buttons.forEach((button, i) => {
    button?.addEventListener("click", () => {
      done.add(steps[i]!.id);
      write(doneKey, [...done].join(" "));
      goTo(i + 1, true);
    });
  });
  links.forEach((link, i) => {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      goTo(i, true);
    });
  });
  showAll.addEventListener("click", () => {
    all = !all;
    showAll.textContent = all ? "Show one step at a time" : "Show all steps";
    render();
  });
  showAll.hidden = false;
  article.addEventListener("syw:show-recap", () => goTo(steps.length - 1, true));

  const recap = article.querySelector<HTMLElement>("[data-prediction-recap]");
  if (recap) {
    const labels = JSON.parse(recap.dataset.choices ?? "[]") as string[];
    const showPrediction = (choice: number) => {
      const label = labels[choice];
      if (!label) return;
      recap.textContent = `You predicted: “${label}”. Did the figure agree?`;
      recap.hidden = false;
    };
    const prediction = read(`syw:predict:${lessonId}`);
    if (prediction !== null) showPrediction(Number(prediction));
    document.addEventListener("syw:predicted", (event) => {
      const detail = (event as CustomEvent<{ lessonId: string; choice: number }>).detail;
      if (detail.lessonId === lessonId) showPrediction(detail.choice);
    });
  }

  updateSummary();
  revealHashTarget();
  store.subscribe(updateSummary);
  window.addEventListener("hashchange", revealHashTarget);
}

document.querySelectorAll<HTMLElement>("article.lesson[data-lesson]").forEach(init);
