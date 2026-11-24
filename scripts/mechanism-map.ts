/**
 * `npm run mechanism-map` (WP6.4): the mechanism map generated from the lesson
 * files, never drawn by hand, plus the audit the exit test asks for.
 *
 *   ✗ (fails)  a mechanism no shipped lesson teaches; a shipped Tools or Ethics
 *              lesson that traces back to nothing
 *   ! (warns)  a taught mechanism no other lesson points back to
 *
 * Paste the printed map into philosophy.md ("The mechanism map") whenever a
 * lesson's `mechanisms` or `because` changes.
 */
import { MECHANISMS, type MechanismId } from "../src/core/contracts/vocab";
import type { LessonEntry } from "../src/core/validate";
import { loadContent } from "./lib/load-content";

export interface MechanismAudit {
  rows: { mechanism: MechanismId; teacher?: string; downstream: string[] }[];
  errors: string[];
  warnings: string[];
}

const short = (id: string) => id.split("-")[0]!.toUpperCase();

export function auditMechanisms(lessons: readonly LessonEntry[]): MechanismAudit {
  const shipped = lessons.filter((l) => l.data.status === "shipped").sort((a, b) => a.data.id.localeCompare(b.data.id));
  const errors: string[] = [];
  const warnings: string[] = [];
  const rows = MECHANISMS.map((mechanism) => {
    const teacher = shipped.find((l) => l.data.mechanisms?.includes(mechanism));
    const downstream = shipped.filter((l) => l.data.because?.includes(mechanism)).map((l) => short(l.data.id));
    if (!teacher) errors.push(`"${mechanism}" isn't taught by any shipped lesson.`);
    else if (downstream.length === 0) {
      warnings.push(`"${mechanism}" (${short(teacher.data.id)}) has no downstream lesson: nothing links back to it with "Why it happens".`);
    }
    return { mechanism, teacher: teacher && short(teacher.data.id), downstream };
  });
  for (const lesson of shipped) {
    if (lesson.data.section !== "fundamentals" && !(lesson.data.because?.length)) {
      errors.push(`${lesson.file}: shipped ${lesson.data.section} lesson traces back to no mechanism.`);
    }
  }
  return { rows, errors, warnings };
}

export function formatMap(audit: MechanismAudit): string {
  const width = Math.max(...audit.rows.map((r) => r.mechanism.length + (r.teacher?.length ?? 1) + 3));
  return audit.rows
    .map((r) => `${`${r.mechanism} (${r.teacher ?? "?"})`.padEnd(width)}  ──>  ${r.downstream.join(", ") || "(none)"}`)
    .join("\n");
}

function main() {
  const { bundle, errors: loadErrors } = loadContent(process.cwd());
  if (loadErrors.length) {
    console.error("Fix content validation first (npm run validate).");
    process.exit(1);
  }
  const audit = auditMechanisms(bundle.lessons);
  console.log("Mechanism map (shipped lessons):\n");
  console.log(formatMap(audit));
  console.log("");
  for (const w of audit.warnings) console.warn(`  ! ${w}`);
  for (const e of audit.errors) console.error(`  ✗ ${e}`);
  if (audit.errors.length) process.exit(1);
  console.log(audit.warnings.length ? "Audit passed with warnings." : "Audit passed.");
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("scripts/mechanism-map.ts")) main();
