/**
 * `npm run check:budget`: the JavaScript a page loads up front, compressed,
 * must stay under the budget (mobile.md, "Performance on a phone").
 *
 * Counts every script the page references (including island component and
 * renderer files) plus everything they statically import. Dynamic `import()`
 * chunks are lazy, so they're excluded: that's where heavy figure code
 * (e.g. the tokenizer vocabulary) belongs.
 */
import { existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";
import { attributeValues, DIST, htmlFiles, read, rel } from "./lib/dist";

/**
 * Starting proposal from mobile.md was 150 KB. Raised to 155 KB on 2026-11-29
 * for the adaptive engine: main already sat at 148.4 KB, and the engine itself
 * loads lazily; only its small loaders (about 3 KB compressed) are up front.
 */
const BUDGET_BYTES = 155 * 1024;

function staticImports(file: string, seen: Set<string>): void {
  if (seen.has(file) || !existsSync(file)) return;
  seen.add(file);
  const code = read(file);
  // Static `import ... from "x"` and bare `import "x"`; not dynamic import("x").
  for (const m of code.matchAll(/(?:^|[;\s}])import\s*(?:[\w*{}\s,$]+from\s*)?["']([^"']+\.js)["']/g)) {
    const spec = m[1]!;
    const target = spec.startsWith("/") ? join(DIST, spec) : join(file, "..", spec);
    staticImports(target, seen);
  }
}

let failed = false;
const rows: string[] = [];
for (const page of htmlFiles()) {
  const html = read(page);
  const entries = attributeValues(html, ["src", "component-url", "renderer-url"])
    .filter((u) => u.endsWith(".js") && u.startsWith("/"))
    .map((u) => join(DIST, u));
  const files = new Set<string>();
  for (const entry of entries) staticImports(entry, files);
  const inline = [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1] ?? "").join("\n");
  const bytes = [...files].reduce((sum, f) => sum + gzipSync(read(f)).length, 0) + gzipSync(inline).length;
  const over = bytes > BUDGET_BYTES;
  failed ||= over;
  rows.push(`${over ? "✗" : "✓"} ${(bytes / 1024).toFixed(1).padStart(6)} KB  ${rel(page)}`);
}

console.log(`JS budget: ${BUDGET_BYTES / 1024} KB compressed per page (initial load)\n${rows.join("\n")}`);
if (failed) {
  console.error("\nOne or more pages are over the JS budget. Move heavy code behind a dynamic import().");
  process.exit(1);
}
