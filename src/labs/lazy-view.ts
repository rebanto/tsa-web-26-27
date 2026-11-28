export interface LabView {
  dispose(): void;
}

/** The SVG remains interactive until a frame has successfully rendered. */
export function attachWebGL(root: HTMLElement, create: (host: HTMLElement, lost: () => void) => Promise<LabView>) {
  const host = root.querySelector<HTMLElement>("[data-webgl]")!;
  const svg = root.querySelector<HTMLElement>("[data-svg-view]")!;
  const toolbar = root.querySelector<HTMLElement>("[data-camera]")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let current: LabView | undefined;
  let generation = 0;

  function fallback() {
    generation += 1;
    delete root.dataset.webglReady;
    svg.hidden = false;
    host.hidden = toolbar.hidden = true;
    current?.dispose();
    current = undefined;
  }

  async function load() {
    if (reduced.matches || !window.WebGL2RenderingContext) return;
    const attempt = ++generation;
    try {
      const view = await create(host, fallback);
      if (attempt !== generation) {
        view.dispose();
        return;
      }
      current = view;
      host.hidden = toolbar.hidden = false;
      svg.hidden = true;
      root.dataset.webglReady = "";
    } catch {
      if (attempt === generation) fallback();
    }
  }

  reduced.addEventListener("change", () => {
    if (reduced.matches) fallback();
    else void load();
  });
  // Keep first-paint work and load failures independent of the form controls.
  requestAnimationFrame(() => void load());
}
