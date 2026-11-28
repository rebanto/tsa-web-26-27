interface Result {
  index: string;
  kind: string;
  title: string;
  description: string;
  href?: string;
}

export function mountKnowledgeGraph(root: HTMLElement) {
  const controls = root.querySelector<HTMLElement>("[data-brain-controls]")!;
  const search = controls.querySelector<HTMLInputElement>("#brain-search")!;
  const results = controls.querySelector<HTMLUListElement>("[data-brain-results]")!;
  const status = controls.querySelector<HTMLElement>("[data-brain-results-status]")!;
  const heading = controls.querySelector<HTMLElement>("[data-brain-focus]")!;
  const description = controls.querySelector<HTMLElement>("[data-brain-description]")!;
  const open = controls.querySelector<HTMLAnchorElement>("[data-brain-open]")!;
  const reset = controls.querySelector<HTMLButtonElement>("[data-brain-reset]")!;
  const related = controls.querySelector<HTMLUListElement>("[data-brain-neighbors]")!;
  const relatedLabel = controls.querySelector<HTMLElement>("[data-brain-neighbor-label]")!;
  const map = root.querySelector<SVGSVGElement>("[data-brain-map]")!;
  const dots = [...map.querySelectorAll<SVGCircleElement>("[data-brain-dot]")];
  const edges = [...map.querySelectorAll<SVGPathElement>("[data-brain-edge]")].map((line) => ({
    line, a: line.dataset.a!, b: line.dataset.b!, fromA: line.dataset.fromA!, fromB: line.dataset.fromB!,
  }));
  const items = [...root.querySelectorAll<HTMLElement>("[data-brain-item]")].map((element): Result => {
    const title = element.querySelector<HTMLElement>("[data-title]")!;
    return {
      index: element.dataset.brainItem!,
      kind: element.dataset.kindLabel!,
      title: title.textContent!.trim(),
      description: element.querySelector("[data-description]")?.textContent?.trim() ?? "",
      href: title.getAttribute("href") ?? undefined,
    };
  });
  const byIndex = new Map(items.map((item) => [item.index, item]));
  const connections = new Map<string, Map<string, Set<string>>>(items.map((item) => [item.index, new Map()]));
  for (const { a, b, fromA, fromB } of edges) {
    for (const [from, to, label] of [[a, b, fromA], [b, a, fromB]] as const) {
      const neighbors = connections.get(from)!;
      const labels = neighbors.get(to) ?? new Set<string>();
      labels.add(label);
      neighbors.set(to, labels);
    }
  }
  const zoom = root.querySelector<HTMLElement>("[data-brain-zoom]")!;
  const label = map.querySelector<SVGGElement>("[data-brain-label]")!;
  const labelText = label.querySelector("text")!;
  const labelBox = label.querySelector("rect")!;
  const base = map.viewBox.baseVal;
  const full = { x: base.x, y: base.y, w: base.width, h: base.height };
  let view = { ...full };
  let frame = 0;
  let selectedDot: SVGCircleElement | undefined;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

  function clampView(next: typeof view) {
    const w = Math.min(full.w, Math.max(full.w / 6, next.w));
    const h = w * full.h / full.w;
    return { w, h, x: Math.min(full.x + full.w - w, Math.max(full.x, next.x)), y: Math.min(full.y + full.h - h, Math.max(full.y, next.y)) };
  }

  function placeLabel() {
    label.setAttribute("display", selectedDot ? "inline" : "none");
    if (!selectedDot) return;
    // Map units per screen pixel, so the label reads at the same size on any screen and zoom.
    const scale = view.w / (map.clientWidth || full.w);
    const size = 12 * scale;
    labelText.style.fontSize = `${size}px`;
    const cx = selectedDot.cx.baseVal.value;
    const cy = selectedDot.cy.baseVal.value;
    labelText.setAttribute("x", String(cx));
    labelText.setAttribute("y", String(cy - 12 * scale));
    labelText.setAttribute("text-anchor", cx > full.x + full.w * 0.7 ? "end" : cx < full.x + full.w * 0.3 ? "start" : "middle");
    const box = labelText.getBBox();
    const pad = 5 * scale;
    labelBox.setAttribute("x", String(box.x - pad));
    labelBox.setAttribute("y", String(box.y - pad / 2));
    labelBox.setAttribute("width", String(box.width + pad * 2));
    labelBox.setAttribute("height", String(box.height + pad));
  }

  function setView(target: typeof view, animate = true) {
    const to = clampView(target);
    cancelAnimationFrame(frame);
    const from = { ...view };
    const start = performance.now();
    const step = (now: number) => {
      const t = animate && !reduceMotion.matches ? Math.min(1, (now - start) / 380) : 1;
      const ease = 1 - (1 - t) ** 3;
      view = {
        x: from.x + (to.x - from.x) * ease, y: from.y + (to.y - from.y) * ease,
        w: from.w + (to.w - from.w) * ease, h: from.h + (to.h - from.h) * ease,
      };
      map.setAttribute("viewBox", `${view.x} ${view.y} ${view.w} ${view.h}`);
      map.toggleAttribute("data-zoomed", to.w < full.w - 1);
      placeLabel();
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  function zoomBy(factor: number) {
    const w = view.w * factor;
    const h = w * full.h / full.w;
    setView({ w, h, x: view.x + (view.w - w) / 2, y: view.y + (view.h - h) / 2 });
  }

  /** Frame the selected dot and its neighbors. */
  function frameDots(selected: SVGCircleElement[]) {
    if (selected.length < 2) return setView(full);
    const xs = selected.map((dot) => dot.cx.baseVal.value);
    const ys = selected.map((dot) => dot.cy.baseVal.value);
    const pad = 48;
    let w = Math.max(...xs) - Math.min(...xs) + pad * 2;
    let h = Math.max(...ys) - Math.min(...ys) + pad * 2;
    if (w / h > full.w / full.h) h = w * full.h / full.w;
    else w = h * full.w / full.h;
    setView({ w, h, x: (Math.min(...xs) + Math.max(...xs)) / 2 - w / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 - h / 2 });
  }

  zoom.addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>("[data-zoom]") : null;
    if (button?.dataset.zoom === "in") zoomBy(1 / 1.6);
    if (button?.dataset.zoom === "out") zoomBy(1.6);
    if (button?.dataset.zoom === "fit") setView(full);
  });

  // Drag to pan once zoomed in. A drag never counts as picking a dot.
  let drag: { x: number; y: number; view: typeof view; moved: boolean } | undefined;
  let suppressClick = false;
  map.addEventListener("pointerdown", (event) => {
    if (!map.hasAttribute("data-zoomed")) return;
    drag = { x: event.clientX, y: event.clientY, view: { ...view }, moved: false };
  });
  map.addEventListener("pointermove", (event) => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    if (!drag.moved) map.setPointerCapture(event.pointerId);
    drag.moved = true;
    const perPixel = drag.view.w / map.clientWidth;
    cancelAnimationFrame(frame);
    view = clampView({ ...drag.view, x: drag.view.x - dx * perPixel, y: drag.view.y - dy * perPixel });
    map.setAttribute("viewBox", `${view.x} ${view.y} ${view.w} ${view.h}`);
  });
  const endDrag = () => {
    suppressClick = !!drag?.moved;
    drag = undefined;
  };
  map.addEventListener("pointerup", endDrag);
  map.addEventListener("pointercancel", endDrag);

  const suggestions = [...items].sort((a, b) => connections.get(b.index)!.size - connections.get(a.index)!.size).slice(0, 4);

  function row(item: Result, detail: string) {
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.focusNode = item.index;
    button.className = "grid min-h-11 w-full gap-1 rounded-md px-3 py-2 text-left text-sm hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring";
    const name = document.createElement("span");
    name.className = "font-semibold";
    name.textContent = item.title;
    const label = document.createElement("span");
    label.className = "text-xs text-muted-foreground";
    label.textContent = detail;
    button.append(name, label);
    li.append(button);
    return li;
  }

  function searchMap() {
    const query = search.value.trim().toLowerCase();
    const words = query.split(/\s+/);
    const rank = (title: string) => {
      const name = title.toLowerCase();
      return name === query ? 0 : name.startsWith(query) ? 1 : name.includes(query) ? 2 : 3;
    };
    const matches = query
      ? items.filter(({ title, kind, description }) => {
        const text = `${title} ${kind} ${description}`.toLowerCase();
        return words.every((word) => text.includes(word));
      }).sort((a, b) => rank(a.title) - rank(b.title))
      : suggestions;
    results.replaceChildren(...matches.map((item) => row(item, item.kind)));
    status.textContent = query ? `${matches.length} ${matches.length === 1 ? "match" : "matches"}` : "Places to start";
  }

  function focusNode(index?: string) {
    const selected = index === undefined ? undefined : byIndex.get(index);
    const neighbors = selected ? connections.get(selected.index)! : new Map<string, Set<string>>();
    selectedDot = undefined;
    for (const dot of dots) {
      const id = dot.dataset.brainDot!;
      if (id === index) selectedDot = dot;
      dot.toggleAttribute("data-selected", id === index);
      dot.toggleAttribute("data-near", neighbors.has(id));
      dot.toggleAttribute("data-dim", !!selected && id !== index && !neighbors.has(id));
    }
    for (const { line, a, b } of edges) {
      const near = a === index || b === index;
      line.toggleAttribute("data-near", near);
      line.toggleAttribute("data-dim", !!selected && !near);
    }
    heading.textContent = selected?.title ?? "Explore a node";
    labelText.textContent = !selected ? "" : selected.title.length > 42 ? `${selected.title.slice(0, 40)}…` : selected.title;
    description.textContent = selected
      ? selected.description || selected.kind
      : "Pick a dot or search for an idea to see its connections.";
    reset.hidden = !selected;
    if (selected) frameDots(dots.filter((dot) => dot === selectedDot || neighbors.has(dot.dataset.brainDot!)));
    else setView(full);
    // Keep the chosen dot on top of its neighbors.
    if (selectedDot) selectedDot.parentNode?.insertBefore(selectedDot, label);
    open.hidden = !selected?.href;
    if (selected?.href) {
      open.href = selected.href;
      open.textContent = selected.kind === "Source" ? "Open reference"
        : selected.kind === "Glossary term" ? "Open definition" : "Open lesson";
    }
    relatedLabel.hidden = !selected;
    relatedLabel.textContent = neighbors.size ? `${neighbors.size} connected ${neighbors.size === 1 ? "node" : "nodes"}` : "No linked nodes";
    related.hidden = !neighbors.size;
    related.replaceChildren(...[...neighbors.entries()].map(([id, labels]) => row(byIndex.get(id)!, [...labels].join(" · "))));
  }

  controls.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>("[data-focus-node]");
    if (!button) return;
    focusNode(button.dataset.focusNode);
    heading.focus();
  });
  map.addEventListener("click", (event) => {
    if (suppressClick) {
      suppressClick = false;
      return;
    }
    if (!(event.target instanceof SVGCircleElement)) return;
    focusNode(event.target.dataset.brainDot);
    heading.focus({ preventScroll: true });
  });
  reset.addEventListener("click", () => {
    focusNode();
    search.focus();
  });
  search.addEventListener("input", searchMap);
  search.addEventListener("keydown", (event) => {
    if (event.key === "Enter") results.querySelector("button")?.click();
    if (event.key === "ArrowDown") {
      event.preventDefault();
      results.querySelector("button")?.focus();
    }
  });
  searchMap();
  root.dataset.brainReady = "";
  controls.hidden = false;
  zoom.hidden = false;
}
