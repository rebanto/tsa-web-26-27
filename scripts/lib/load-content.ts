/**
 * Reads every content file from disk and validates it. Shared by
 * scripts/validate-content.ts and the tests.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import matter from "gray-matter";
import { parse as parseYaml } from "yaml";
import { RecordedOutput } from "../../src/core/contracts/registry";
import { ModelAnswerCapture } from "../../src/core/contracts/model-answers";
import { recordedCatalogErrors } from "../../src/core/recorded-validation";
import { CALIBRATION_DRY_RUN_DIR, CALIBRATION_FILE, calibrationCaptureErrors, calibrationPlan } from "./calibration-checks";
import { recordingIntegrityErrors } from "./recording-integrity";
import { TemperatureScanFile } from "../../src/core/contracts/temperature-scan";
import { SCAN_FOLDER, scanIntegrityErrors } from "./temperature-scan";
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

export function loadContent(root: string, { validateCalibration = true } = {}): LoadResult {
  const errors: string[] = [];
  const rel = (p: string) => relative(root, p).replace(/\\/g, "/");
  function readYaml(file: string): { ok: true; data: unknown } | { ok: false } {
    let text: string;
    try {
      text = readFileSync(file, "utf8");
    } catch {
      errors.push(`${rel(file)}: could not read YAML file.`);
      return { ok: false };
    }
    try {
      return { ok: true, data: parseYaml(text) };
    } catch {
      errors.push(`${rel(file)}: invalid YAML.`);
      return { ok: false };
    }
  }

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
    const data = readYaml(file);
    if (!data.ok) return [];
    const result = parseSources(rel(file), data.data);
    errors.push(...result.errors);
    return result.sources;
  });

  const glossaryFile = join(root, "content/glossary.yaml");
  const glossaryData = readYaml(glossaryFile);
  const { glossary, errors: glossaryErrors } = glossaryData.ok
    ? parseGlossary(rel(glossaryFile), glossaryData.data)
    : { glossary: [], errors: [] };
  errors.push(...glossaryErrors);

  let recorded = 0;
  const outputs: RecordedOutput[] = [];
  for (const file of walk(join(root, "content/recorded/outputs"), ".json")) {
    try {
      const parsed = RecordedOutput.array().safeParse(JSON.parse(readFileSync(file, "utf8")));
      if (parsed.success) {
        recorded += parsed.data.length;
        outputs.push(...parsed.data);
        parsed.data.forEach((record) => errors.push(...recordingIntegrityErrors(record)));
      } else errors.push(...parsed.error.issues.map((i) => `${rel(file)}: ${i.path.join(".")}: ${i.message}`));
    } catch {
      errors.push(`${rel(file)}: recording file is not readable JSON.`);
    }
  }

  // F5 temperature scans: same provenance rules, their own contract.
  const scanIds = new Set<string>();
  for (const file of walk(join(root, SCAN_FOLDER), ".json")) {
    try {
      const parsed = TemperatureScanFile.safeParse(JSON.parse(readFileSync(file, "utf8")));
      if (!parsed.success) {
        errors.push(...parsed.error.issues.map((i) => `${rel(file)}: ${i.path.join(".")}: ${i.message}`));
        continue;
      }
      for (const record of parsed.data) {
        recorded += 1;
        errors.push(...scanIntegrityErrors(record));
        if (scanIds.has(record.id) || outputs.some((output) => output.id === record.id)) errors.push(`Duplicate recorded output ID: ${record.id}`);
        scanIds.add(record.id);
      }
    } catch {
      errors.push(`${rel(file)}: temperature scan is not readable JSON.`);
    }
  }

  for (const file of walk(join(root, "content/recorded/model-answers"), ".json")) {
    if (rel(file) !== CALIBRATION_FILE) {
      errors.push(`${rel(file)}: unexpected model calibration file.`);
      continue;
    }
    let raw: unknown;
    try {
      raw = JSON.parse(readFileSync(file, "utf8"));
    } catch {
      errors.push(`${rel(file)}: calibration capture is not readable JSON.`);
      continue;
    }
    const parsed = ModelAnswerCapture.safeParse(raw);
    if (!parsed.success) {
      errors.push(...parsed.error.issues.map((i) => `${rel(file)}: ${i.path.join(".")}: ${i.message}`));
      continue;
    }
    recorded += parsed.data.answers.length;
    if (validateCalibration) {
      try {
        errors.push(...calibrationCaptureErrors(parsed.data, calibrationPlan(lessons)));
      } catch (error) {
        errors.push(error instanceof Error ? error.message : "Invalid calibration plan.");
      }
    }
  }

  // Dry runs stay on record unchanged. Their prompts are older wording, so they are
  // checked against the contract only, never against the current plan.
  for (const file of walk(join(root, CALIBRATION_DRY_RUN_DIR), ".json")) {
    try {
      const parsed = ModelAnswerCapture.safeParse(JSON.parse(readFileSync(file, "utf8")));
      if (!parsed.success) errors.push(...parsed.error.issues.map((i) => `${rel(file)}: ${i.path.join(".")}: ${i.message}`));
    } catch {
      errors.push(`${rel(file)}: dry-run capture is not readable JSON.`);
    }
  }

  const bundle = { lessons, sources, glossary };
  errors.push(...recordedCatalogErrors(outputs));
  errors.push(...crossValidate(bundle));
  return { bundle, errors, counts: { lessons: lessons.length, sources: sources.length, terms: glossary.length, recorded } };
}
