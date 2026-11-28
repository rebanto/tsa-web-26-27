/**
 * Content as the site sees it at build time. Runs the same validation as
 * `npm run validate`, so a bad content file also fails `astro build`.
 *
 * In production only `status: shipped` lessons exist anywhere: navigation,
 * denominators, links. Drafts are visible in `astro dev` only.
 */
import { parse as parseYaml } from "yaml";
import type { MarkdownInstance } from "astro";
import "../checks";
import type { GlossaryTerm, Source } from "./contracts/registry";
import type { Section } from "./contracts/vocab";
import { crossValidate, parseGlossary, parseLesson, parseSources, type LessonEntry } from "./validate";
import { SHOW_DRAFTS } from "../config/build";

type LessonModule = MarkdownInstance<Record<string, unknown>>;

const lessonModules = import.meta.glob<LessonModule>("/content/lessons/**/*.md", { eager: true });
const sourceFiles = import.meta.glob<string>("/content/sources/*.yaml", { eager: true, query: "?raw", import: "default" });
const glossaryFiles = import.meta.glob<string>("/content/glossary.yaml", { eager: true, query: "?raw", import: "default" });

export interface Lesson extends LessonEntry {
  Content: LessonModule["Content"];
  url: string;
}

function load() {
  const errors: string[] = [];
  const lessons: Lesson[] = [];
  for (const [path, module] of Object.entries(lessonModules)) {
    const file = path.replace(/^\//, "");
    const { entry, errors: e } = parseLesson(file, module.frontmatter);
    errors.push(...e);
    if (entry) lessons.push({ ...entry, Content: module.Content, url: `/${entry.data.section}/${entry.data.id}/` });
  }
  const sources: Source[] = Object.entries(sourceFiles).flatMap(([path, raw]) => {
    const r = parseSources(path, parseYaml(raw));
    errors.push(...r.errors);
    return r.sources;
  });
  const glossary: GlossaryTerm[] = Object.entries(glossaryFiles).flatMap(([path, raw]) => {
    const r = parseGlossary(path, parseYaml(raw));
    errors.push(...r.errors);
    return r.glossary;
  });
  errors.push(...crossValidate({ lessons, sources, glossary }));
  if (errors.length > 0) {
    throw new Error(`Content validation failed:\n${errors.map((e) => `  ✗ ${e}`).join("\n")}`);
  }
  lessons.sort((a, b) => a.data.section.localeCompare(b.data.section) || a.data.order - b.data.order);
  return { lessons, sources, glossary };
}

const content = load();

const visible = (l: Lesson) => SHOW_DRAFTS || l.data.status === "shipped";

/** Lessons that exist on this build of the site. */
export function lessons(section?: Section): Lesson[] {
  return content.lessons.filter((l) => visible(l) && (!section || l.data.section === section));
}

/** Shipped lessons only: the denominator for every completion count. */
export function shippedLessons(): Lesson[] {
  return content.lessons.filter((l) => l.data.status === "shipped");
}

export function sources(): Source[] {
  return content.sources;
}

/**
 * A source used only by the site itself (software, fonts, design references),
 * not by any lesson. References lists these apart as credits.
 */
export function isSiteCredit(s: Source): boolean {
  return s.usedIn.includes("site") && s.usedIn.every((id) => id === "site");
}

/** The sources behind the lessons: what References counts and lists first. */
export function lessonSources(): Source[] {
  return content.sources.filter((s) => !isSiteCredit(s));
}

export function source(id: string): Source | undefined {
  return content.sources.find((s) => s.id === id);
}

export function glossary(): GlossaryTerm[] {
  return content.glossary;
}
