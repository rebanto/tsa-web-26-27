/**
 * Home's scroll reveal: each `[data-reveal]` section's `[data-reveal-item]`
 * children rise in once when the section scrolls into view (home.css).
 *
 * Off without IntersectionObserver or with prefers-reduced-motion: the page
 * then shows everything at once, as it does without JavaScript. A section that
 * is already above the viewport (a restored scroll position) shows at once.
 */
const root = document.documentElement;
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sections = document.querySelectorAll<HTMLElement>("[data-reveal]");

if (!still && "IntersectionObserver" in window && sections.length) {
  const revealInset = 24;
  const show = (el: Element) => el.setAttribute("data-revealed", "");
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
        show(entry.target);
        io.unobserve(entry.target);
      }
    }
  }, { rootMargin: `0px 0px -${revealInset}px 0px` });
  // Anything already on screen shows without waiting for a frame.
  const fold = window.innerHeight - revealInset;
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top < fold) show(section);
    else io.observe(section);
  });
  root.classList.add("home-reveal");
}
