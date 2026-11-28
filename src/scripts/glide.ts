/**
 * Fluid hover (design-system.md, "Motion"): one highlight that glides from
 * item to item under the pointer instead of blinking between them. It fades
 * in fresh where the pointer enters, follows keyboard focus, and fades out
 * when the pointer or focus leaves.
 *
 * Markup: a positioned `[data-glide-root]` whose first child is the
 * `[data-glide]` highlight, and `[data-glide-item]` elements inside it.
 * Items inside a nested glide root belong to that root only.
 */
export function wireGlide(root: HTMLElement): void {
  const glide = root.querySelector<HTMLElement>(":scope > [data-glide]");
  if (!glide || root.dataset.glideReady) return;
  root.dataset.glideReady = "true";
  let shown = false;

  const itemFor = (target: EventTarget | null): HTMLElement | null => {
    if (!(target instanceof Element)) return null;
    const item = target.closest<HTMLElement>("[data-glide-item]");
    return item && item.closest("[data-glide-root]") === root ? item : null;
  };

  const moveTo = (item: HTMLElement) => {
    const box = root.getBoundingClientRect();
    const rect = item.getBoundingClientRect();
    // On a fresh entry, jump into place without sliding, then fade in.
    if (!shown) glide.style.transition = "none";
    glide.style.width = `${rect.width}px`;
    glide.style.height = `${rect.height}px`;
    glide.style.transform = `translate(${rect.left - box.left}px, ${rect.top - box.top}px)`;
    if (!shown) {
      void glide.offsetWidth;
      glide.style.transition = "";
    }
    glide.dataset.on = "";
    shown = true;
  };

  const hide = () => {
    delete glide.dataset.on;
    shown = false;
  };

  root.addEventListener("pointerover", (event) => {
    if (event.pointerType !== "mouse") return;
    const item = itemFor(event.target);
    if (item) moveTo(item);
  });
  root.addEventListener("pointerleave", hide);
  root.addEventListener("focusin", (event) => {
    const item = itemFor(event.target);
    if (item && item.matches(":focus-visible")) moveTo(item);
  });
  root.addEventListener("focusout", (event) => {
    if (!(event.relatedTarget instanceof Node) || !root.contains(event.relatedTarget)) hide();
  });
}
