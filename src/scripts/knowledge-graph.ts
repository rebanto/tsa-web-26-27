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
  const edges = [...map.querySelectorAll<SVGLineElement>("[data-brain-edge]")].map((line) => ({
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
    for (const dot of dots) {
      const id = dot.dataset.brainDot!;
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
    description.textContent = selected
      ? selected.description || selected.kind
      : "Pick a dot or search for an idea to see its connections.";
    reset.hidden = !selected;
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
}
