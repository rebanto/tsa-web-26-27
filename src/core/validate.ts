/**
 * Content validation: per-file schema checks plus the rules that span files.
 * Used by `npm run validate` (CI) and by the site build, so invalid content
 * fails both.
 */
import "../checks";
import { LessonFrontmatter } from "./contracts/lesson";
import { GlossaryFile, SourceFile, type GlossaryTerm, type Source } from "./contracts/registry";
import { MECHANISMS, type MechanismId } from "./contracts/vocab";
import type { z } from "zod";

export interface LessonEntry {
  /** Path relative to the repo, for error messages. */
  file: string;
  data: LessonFrontmatter;
}

export interface ContentBundle {
  lessons: LessonEntry[];
  sources: Source[];
  glossary: GlossaryTerm[];
}

function formatIssues(file: string, error: z.ZodError): string[] {
  return error.issues.map((issue) => `${file}: ${issue.path.join(".") || "(root)"}: ${issue.message}`);
}

export function parseLesson(file: string, frontmatter: unknown): { entry?: LessonEntry; errors: string[] } {
  const parsed = LessonFrontmatter.safeParse(frontmatter);
  if (!parsed.success) return { errors: formatIssues(file, parsed.error) };
  const errors: string[] = [];
  const folder = file.replace(/\\/g, "/").match(/lessons\/([^/]+)\//)?.[1];
  if (folder && folder !== parsed.data.section) {
    errors.push(`${file}: section is "${parsed.data.section}" but the file is in lessons/${folder}/`);
  }
  return { entry: { file, data: parsed.data }, errors };
}

export function parseSources(file: string, data: unknown): { sources: Source[]; errors: string[] } {
  const parsed = SourceFile.safeParse(data ?? []);
  return parsed.success ? { sources: parsed.data, errors: [] } : { sources: [], errors: formatIssues(file, parsed.error) };
}

export function parseGlossary(file: string, data: unknown): { glossary: GlossaryTerm[]; errors: string[] } {
  const parsed = GlossaryFile.safeParse(data ?? []);
  return parsed.success ? { glossary: parsed.data, errors: [] } : { glossary: [], errors: formatIssues(file, parsed.error) };
}

/** Which lesson teaches each mechanism. */
export function mechanismTeachers(lessons: readonly LessonEntry[], shippedOnly: boolean): Map<MechanismId, LessonEntry> {
  const map = new Map<MechanismId, LessonEntry>();
  for (const lesson of lessons) {
    if (lesson.data.section !== "fundamentals") continue;
    if (shippedOnly && lesson.data.status !== "shipped") continue;
    for (const m of lesson.data.mechanisms ?? []) map.set(m, lesson);
  }
  return map;
}

export function crossValidate(bundle: ContentBundle): string[] {
  const errors: string[] = [];
  const { lessons, sources, glossary } = bundle;

  // Unique lesson ids, and unique order within a section.
  const byId = new Map<string, LessonEntry>();
  const byOrder = new Map<string, LessonEntry>();
  // Progress events identify checks by ID, so that ID must be unique site-wide.
  const checkOwners = new Map<string, LessonEntry>();
  for (const lesson of lessons) {
    const { id, section, order } = lesson.data;
    const dupe = byId.get(id);
    if (dupe) errors.push(`${lesson.file}: lesson id "${id}" is also used by ${dupe.file}`);
    byId.set(id, lesson);
    const key = `${section}:${order}`;
    const clash = byOrder.get(key);
    if (clash) errors.push(`${lesson.file}: ${section} order ${order} is also used by ${clash.file}`);
    byOrder.set(key, lesson);
    for (const check of lesson.data.checks) {
      const owner = checkOwners.get(check.id);
      if (owner) errors.push(`${lesson.file}: check id "${check.id}" is also used by ${owner.file}`);
      checkOwners.set(check.id, lesson);
    }
  }

  // Each mechanism is taught by at most one lesson, so `Why it happens ←` has one target.
  const teacher = new Map<MechanismId, LessonEntry>();
  for (const lesson of lessons) {
    for (const m of lesson.data.mechanisms ?? []) {
      const other = teacher.get(m);
      if (other) errors.push(`${lesson.file}: mechanism "${m}" is already taught by ${other.file}`);
      teacher.set(m, lesson);
    }
  }

  // A shipped lesson may only trace back to a mechanism taught by a shipped Fundamentals lesson.
  const shippedTeachers = mechanismTeachers(lessons, true);
  for (const lesson of lessons) {
    if (lesson.data.status !== "shipped") continue;
    for (const m of lesson.data.because ?? []) {
      if (!shippedTeachers.has(m)) {
        errors.push(
          `${lesson.file}: shipped lesson traces back to "${m}", but no shipped Fundamentals lesson teaches it yet. Ship the mechanism first, or keep this lesson as a draft.`,
        );
      }
    }
  }

  // Sources: unique ids, and every reference resolves.
  const sourceIds = new Set<string>();
  for (const source of sources) {
    if (sourceIds.has(source.id)) errors.push(`sources: duplicate source id "${source.id}"`);
    sourceIds.add(source.id);
  }
  for (const lesson of lessons) {
    const refs = [
      ...lesson.data.sources,
      ...lesson.data.takeaway.sources,
      ...lesson.data.checks.flatMap((c) => c.sources),
    ];
    for (const ref of new Set(refs)) {
      if (!sourceIds.has(ref)) errors.push(`${lesson.file}: source "${ref}" is not in the source registry (content/sources/)`);
    }
  }

  // Glossary: unique terms, and every marked term exists.
  const terms = new Set<string>();
  for (const entry of glossary) {
    const key = entry.term.toLowerCase();
    if (terms.has(key)) errors.push(`glossary: duplicate term "${entry.term}"`);
    terms.add(key);
  }
  for (const lesson of lessons) {
    for (const term of lesson.data.terms) {
      if (!terms.has(term.toLowerCase())) errors.push(`${lesson.file}: term "${term}" is not in content/glossary.yaml`);
    }
  }

  return errors;
}

export const ALL_MECHANISMS: readonly MechanismId[] = MECHANISMS;
