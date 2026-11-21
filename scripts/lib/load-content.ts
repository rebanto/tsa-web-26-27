/**
 * Reads every content file from disk and validates it. Shared by
 * scripts/validate-content.ts and the tests.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import matter from "gray-matter";
import { parse as parseYaml } from "yaml";
import { ModelCheckAnswer, RecordedOutput } from "../../src/core/contracts/registry";
import {
  crossValidate,
  parseGlossary,
  parseLesson,
  parseSources,
  type ContentBundle,
  type LessonEntry,
} from "../../src/core/validate";

function walk(dir: string, ext: string): string[] {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return [];
  }
  return entries.flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path, ext);
    return path.endsWith(ext) ? [path] : [];
  });
}

export interface LoadResult {
  bundle: ContentBundle;
  errors: string[];
  counts: { lessons: number; sources: number; terms: number; recorded: number };
}

export function loadContent(root: string): LoadResult {
  const errors: string[] = [];
  const rel = (p: string) => relative(root, p).replace(/\\/g, "/");

  const lessons: LessonEntry[] = [];
  for (const file of walk(join(root, "content/lessons"), ".md")) {
    let data: unknown;
    try {
      data = matter(readFileSync(file, "utf8")).data;
    } catch (e) {
      errors.push(`${rel(file)}: frontmatter is not valid YAML (${(e as Error).message})`);
      continue;
    }
    const { entry, errors: lessonErrors } = parseLesson(rel(file), data);
    errors.push(...lessonErrors);
    if (entry) lessons.push(entry);
  }

  const sources = walk(join(root, "content/sources"), ".yaml").flatMap((file) => {
    const result = parseSources(rel(file), parseYaml(readFileSync(file, "utf8")));
    errors.push(...result.errors);
    return result.sources;
  });

  const glossaryFile = join(root, "content/glossary.yaml");
  const { glossary, errors: glossaryErrors } = parseGlossary(rel(glossaryFile), parseYaml(readFileSync(glossaryFile, "utf8")));
  errors.push(...glossaryErrors);

  let recorded = 0;
  for (const [folder, schema] of [
    ["content/recorded/outputs", RecordedOutput],
    ["content/recorded/model-answers", ModelCheckAnswer],
  ] as const) {
    for (const file of walk(join(root, folder), ".json")) {
      const parsed = schema.array().safeParse(JSON.parse(readFileSync(file, "utf8")));
      if (parsed.success) recorded += parsed.data.length;
      else errors.push(...parsed.error.issues.map((i) => `${rel(file)}: ${i.path.join(".")}: ${i.message}`));
    }
  }

  const bundle = { lessons, sources, glossary };
  errors.push(...crossValidate(bundle));
  return { bundle, errors, counts: { lessons: lessons.length, sources: sources.length, terms: glossary.length, recorded } };
}
