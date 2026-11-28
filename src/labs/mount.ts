/** Keep the static figure in place through first paint, then load its controls. */
export function mountLab(selector: string, load: () => Promise<{ mount: (root: HTMLElement) => void }>) {
  const root = document.querySelector<HTMLElement>(selector);
  if (!root) return;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    void load().then(({ mount }) => mount(root)).catch(() => {
      const status = root.querySelector("[data-status]");
      if (status) status.textContent = "The interactive view could not load. Reload to try again.";
    });
  }));
}
