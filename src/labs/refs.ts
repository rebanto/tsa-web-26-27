/**
 * Numbered sources for a Labs page. List the page's source ids once, in
 * reading order; `n(id)` gives a claim its number and `list` feeds the
 * page's source list. An id missing from content/sources/ fails the build.
 */
import { source } from "../core/content";
import type { Source } from "../core/contracts/registry";

export interface PageRefs {
  n: (id: string) => number;
  list: Source[];
}

export function pageRefs(ids: string[]): PageRefs {
  const list = [...new Set(ids)].map((id) => {
    const s = source(id);
    if (!s) throw new Error(`Labs page cites "${id}", which is not in the source registry (content/sources/).`);
    return s;
  });
  const n = (id: string) => {
    const i = list.findIndex((s) => s.id === id);
    if (i < 0) throw new Error(`Labs page cites "${id}" without listing it in pageRefs().`);
    return i + 1;
  };
  return { n, list };
}
