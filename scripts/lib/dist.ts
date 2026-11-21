/** Helpers for scripts that inspect the built site in dist/. */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

export const DIST = join(process.cwd(), "dist");

export function htmlFiles(dir = DIST): string[] {
  if (!existsSync(dir)) {
    console.error("dist/ not found. Run `npm run build` first.");
    process.exit(1);
  }
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith(".html") ? [path] : [];
  });
}

export function read(path: string): string {
  return readFileSync(path, "utf8");
}

export function rel(path: string): string {
  return relative(DIST, path).replace(/\\/g, "/");
}

/** All attribute values for the given attributes in an HTML string. */
export function attributeValues(html: string, attributes: string[]): string[] {
  const values: string[] = [];
  const pattern = new RegExp(`\\s(?:${attributes.join("|")})=(?:"([^"]*)"|'([^']*)')`, "gi");
  for (const match of html.matchAll(pattern)) values.push(match[1] ?? match[2] ?? "");
  return values;
}
