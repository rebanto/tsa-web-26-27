/** `npm run rules`: provenance, XP and quiet-reveal rules over every file in src/. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { checkRules, type SourceFile } from "./lib/rules";

const root = process.cwd();

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : /\.(astro|ts|tsx|css)$/.test(name) ? [path] : [];
  });
}

const files: SourceFile[] = walk(join(root, "src")).map((path) => ({
  path: relative(root, path).replace(/\\/g, "/"),
  text: readFileSync(path, "utf8"),
}));

const errors = checkRules(files);
if (errors.length > 0) {
  console.error(`Code rules failed with ${errors.length} problem(s):\n`);
  for (const error of errors) console.error(`  ✗ ${error}`);
  process.exit(1);
}
console.log(`Code rules OK across ${files.length} file(s).`);
