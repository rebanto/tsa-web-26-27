/**
 * `npm run check:links`: every internal link, image, script and stylesheet in
 * the built site must resolve, including #fragments on the same site.
 * External links are listed with --external, for a separate, non-blocking check
 * (they can fail for reasons outside our control).
 */
import { existsSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { attributeValues, DIST, htmlFiles, read, rel } from "./lib/dist";

const showExternal = process.argv.includes("--external");
const pages = htmlFiles();
const ids = new Map<string, Set<string>>();
for (const page of pages) {
  const html = read(page);
  ids.set(page, new Set([...html.matchAll(/\sid=(?:"([^"]+)"|'([^']+)')/g)].map((m) => m[1] ?? m[2] ?? "")));
}

function resolveTarget(fromPage: string, url: string): string | null {
  const path = decodeURI(url.split(/[?#]/)[0] ?? "");
  const base = path.startsWith("/") ? join(DIST, path) : join(dirname(fromPage), path);
  for (const candidate of [base, join(base, "index.html"), `${base}.html`]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

const errors: string[] = [];
const external = new Set<string>();

for (const page of pages) {
  const html = read(page);
  const urls = [
    ...attributeValues(html, ["href", "src", "poster", "component-url", "renderer-url"]),
    ...attributeValues(html, ["srcset"]).flatMap((s) => s.split(",").map((part) => part.trim().split(/\s+/)[0] ?? "")),
  ].filter(Boolean);

  for (const url of urls) {
    if (/^(mailto:|tel:|data:|javascript:)/i.test(url)) continue;
    if (/^(https?:)?\/\//i.test(url)) {
      external.add(url);
      continue;
    }
    const [pathPart, fragment] = url.split("#");
    const target = pathPart ? resolveTarget(page, pathPart) : page;
    if (!target) {
      errors.push(`${rel(page)}: broken link "${url}"`);
      continue;
    }
    if (fragment && target.endsWith(".html") && !ids.get(target)?.has(decodeURIComponent(fragment))) {
      errors.push(`${rel(page)}: "${url}" points at #${fragment}, which doesn't exist on ${rel(target)}`);
    }
  }
}

if (showExternal) for (const url of [...external].sort()) console.log(`external: ${url}`);

if (errors.length > 0) {
  console.error(`Link check failed with ${errors.length} broken link(s):\n`);
  for (const error of errors) console.error(`  ✗ ${error}`);
  process.exit(1);
}
console.log(`Links OK: ${pages.length} page(s), ${external.size} external link(s) not checked here.`);
