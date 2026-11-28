import { descentStep, isOutside, landscapes, startingPoint, type Landscape, type LandscapeId, type Pair } from "./gradient-math";
import { defaultAngle, landscapeScene } from "./gradient-scene";
import { attachWebGL } from "./lazy-view";
import type { gradientWebGL } from "./gradient-webgl";

export function mount(root: HTMLElement) {
  const find = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const controls = find<HTMLFieldSetElement>("[data-controls]");
  const picker = find<HTMLSelectElement>("[data-surface]");
  const rate = find<HTMLInputElement>("[data-rate]");
  const momentum = find<HTMLInputElement>("[data-momentum]");
  const starts = [find<HTMLInputElement>("[data-start='0']"), find<HTMLInputElement>("[data-start='1']")] as const;
  const run = find<HTMLButtonElement>("[data-run]");
  const step = find<HTMLButtonElement>("[data-one-step]");
  const status = find("[data-status]");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  let surface: Landscape = landscapes.line;
  let angle = defaultAngle;
  let scene = landscapeScene(surface, angle);
  let points = [startingPoint(surface, surface.start)];
  let stopped = false;
  let timer: number | undefined;
  let webgl: ReturnType<typeof gradientWebGL> | undefined;

  function draw() {
    const last = points.at(-1)!;
    find("[data-step]").textContent = String(points.length - 1);
    find("[data-loss]").textContent = last.loss.toFixed(3);
    find("[data-position]").textContent = last.position.map((value) => value.toFixed(2)).join(", ");
    find("[data-trail]").innerHTML = scene.trail(points);
    webgl?.update(surface, points);
  }

  function stop() {
    clearInterval(timer);
    timer = undefined;
    run.textContent = "Run descent";
  }

  function reset() {
    stop();
    stopped = false;
    run.disabled = step.disabled = false;
    const position: Pair = [starts[0].valueAsNumber, starts[1].valueAsNumber];
    points = [startingPoint(surface, position)];
    starts.forEach((input, i) => { find(`[data-start-value="${i}"]`).textContent = input.value; });
    draw();
    status.textContent = "Try a step, then compare the loss.";
  }

  function finish(message: string) {
    stop();
    stopped = run.disabled = step.disabled = true;
    status.textContent = message;
  }

  function advance() {
    const last = points.at(-1)!;
    const next = descentStep(surface, last, rate.valueAsNumber, momentum.valueAsNumber);
    if (isOutside(surface, next)) {
      const [a, b] = next.position;
      finish(`Step ${points.length} left the surface at (${a.toFixed(2)}, ${b.toFixed(2)}). Try a lower learning rate.`);
      return;
    }
    points.push(next);
    if (timer === undefined) status.textContent = `Step ${points.length - 1}. Loss ${next.loss.toFixed(3)}.`;
    const gradient = surface.gradient(...next.position);
    if (Math.hypot(...gradient) < 0.003 && Math.hypot(...next.velocity) < 0.001) {
      finish(`Settled at loss ${next.loss.toFixed(3)}. Try another starting point.`);
    } else if (points.length > 160) {
      finish(`160 steps. Loss ${next.loss.toFixed(3)}. Reset to try another run.`);
    }
  }

  function redrawSurface() {
    scene = landscapeScene(surface, angle);
    find("[data-mesh]").innerHTML = scene.mesh;
    draw();
  }

  picker.addEventListener("change", () => {
    surface = landscapes[picker.value as LandscapeId];
    for (const i of [0, 1] as const) {
      const input = starts[i];
      const [min, max] = surface.bounds[i];
      input.min = String(min);
      input.max = String(max);
      input.value = String(surface.start[i]);
      find(`[data-axis="${i}"]`).textContent = surface.axes[i];
    }
    rate.value = find("[data-rate-value]").textContent = String(surface.rate);
    find("[data-surface-title]").textContent = surface.label;
    find("[data-surface-description]").textContent = surface.description;
    reset();
    redrawSurface();
  });

  for (const [input, label] of [[rate, "[data-rate-value]"], [momentum, "[data-momentum-value]"]] as const) {
    input.addEventListener("input", () => {
      find(label).textContent = input.value;
      if (stopped) reset();
    });
  }
  starts.forEach((input) => input.addEventListener("input", reset));
  find("[data-reset]").addEventListener("click", reset);
  step.addEventListener("click", () => {
    stop();
    advance();
    draw();
  });
  run.addEventListener("click", () => {
    if (timer !== undefined) {
      stop();
      status.textContent = `Paused at step ${points.length - 1}.`;
    } else if (reduced.matches) {
      while (!stopped) advance();
      draw();
    } else {
      run.textContent = "Pause";
      status.textContent = "Running descent.";
      timer = window.setInterval(() => {
        advance();
        draw();
      }, 90);
    }
  });
  reduced.addEventListener("change", () => {
    if (reduced.matches && timer !== undefined) {
      stop();
      status.textContent = `Paused at step ${points.length - 1}.`;
    }
  });
  root.querySelectorAll<HTMLButtonElement>("[data-rotate]").forEach((button) => button.addEventListener("click", () => {
    angle += Number(button.dataset.rotate) * Math.PI / 6;
    redrawSurface();
  }));
  controls.disabled = false;

  attachWebGL(root, async (host, lost) => {
    const { gradientWebGL } = await import("./gradient-webgl");
    const view = gradientWebGL(host, lost);
    try {
      view.update(surface, points);
      view.render();
    } catch (error) {
      view.dispose();
      throw error;
    }
    webgl = view;
    return { dispose() {
      if (webgl === view) webgl = undefined;
      view.dispose();
    } };
  });
}
