/**
 * One-stage-at-a-time pacing for case pages that move through a flow (E2) or
 * enter exhibits into the record (E3). Without JavaScript every stage shows.
 *
 *   [data-stages]            the container
 *   [data-stage]             each stage, in order
 *   [data-stage-go="2"]      jumps to stage 2 (0-based); gets aria-current
 *   [data-stage-next]        opens the next stage
 *   [data-stages-mode="accumulate"] keeps earlier stages open (a growing record)
 */
function init(root: HTMLElement) {
  const stages = [...root.querySelectorAll<HTMLElement>("[data-stage]")];
  const gos = [...root.querySelectorAll<HTMLElement>("[data-stage-go]")];
  const accumulate = root.dataset.stagesMode === "accumulate";
  let active = 0;
  let reached = 0;

  function render(focus: boolean) {
    stages.forEach((stage, i) => {
      const shown = accumulate ? i <= reached : i === active;
      stage.toggleAttribute("data-stage-hidden", !shown);
      stage.dataset.stageState = i === active ? "current" : i < reached || (accumulate && i <= reached) ? "done" : "upcoming";
    });
    gos.forEach((go) => {
      const i = Number(go.dataset.stageGo);
      go.dataset.state = i === active ? "current" : i <= reached ? "done" : "upcoming";
      if (i === active) go.setAttribute("aria-current", "step");
      else go.removeAttribute("aria-current");
    });
    root.querySelectorAll<HTMLElement>("[data-stage-next]").forEach((button) => {
      const owner = button.closest<HTMLElement>("[data-stage]");
      button.hidden = accumulate && owner !== null && stages.indexOf(owner) < reached;
    });
    root.dataset.stageActive = String(active);
    if (focus) {
      const target = stages[active]?.querySelector<HTMLElement>("[data-stage-focus]") ?? stages[active];
      if (target) {
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }
    }
  }

  function go(i: number, focus = true) {
    active = Math.max(0, Math.min(stages.length - 1, i));
    reached = Math.max(reached, active);
    render(focus);
  }

  gos.forEach((el) => el.addEventListener("click", (event) => {
    event.preventDefault();
    go(Number(el.dataset.stageGo));
  }));
  root.querySelectorAll<HTMLElement>("[data-stage-next]").forEach((button) => {
    button.hidden = false;
    button.addEventListener("click", () => go(active + 1));
  });
  // A link to a ruling (#e2-ruling-...) opens the stage that holds it.
  const stageForHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    return id ? stages.findIndex((stage) => stage.id === id || stage.querySelector(`#${CSS.escape(id)}`) !== null) : -1;
  };
  root.dataset.stagesReady = "";
  const fromHash = stageForHash();
  if (fromHash > 0) go(fromHash, false);
  else render(false);
  window.addEventListener("hashchange", () => {
    const i = stageForHash();
    if (i >= 0 && i !== active) go(i, false);
  });
}

document.querySelectorAll<HTMLElement>("[data-stages]").forEach(init);
