/**
 * Source-code rules that a schema can't express (philosophy.md, "In code").
 * Kept as plain functions over file text so the tests can feed them broken
 * fixtures.
 */
export interface SourceFile {
  /** Repo-relative path with forward slashes. */
  path: string;
  text: string;
}

const RECORDED_LOADER = "src/core/recorded.ts";
const PROVENANCE_CARD = /ProvenanceCard/;
const XP_HOME = new Set(["src/core/scoring.ts", "src/core/selectors.ts"]);

export function checkRules(files: readonly SourceFile[]): string[] {
  const errors: string[] = [];
  for (const { path, text } of files) {
    if (!path.startsWith("src/")) continue;
    const isCard = /\/ProvenanceCard\.(astro|tsx)$/.test(path);

    // 1. Only the loader reads recorded model output from disk.
    if (path !== RECORDED_LOADER && /content\/recorded/.test(text)) {
      errors.push(`${path}: reads content/recorded/ directly. Use src/core/recorded.ts and render through ProvenanceCard.`);
    }

    // 2. Anything that pulls recorded output in must render it through the provenance card.
    // The Progress loader exports only derived bucket statistics and attribution.
    const importsRecorded = /from\s+["'][^"']*core\/recorded(?:\.ts)?["']/.test(
      text.replace(/import\s*\{\s*modelCalibration\s*,?\s*\}\s*from\s*["'][^"']*core\/recorded(?:\.ts)?["']/g, ""),
    );
    if (importsRecorded && !isCard && !PROVENANCE_CARD.test(text)) {
      errors.push(`${path}: uses recorded model output without ProvenanceCard. Every model output shows its model and date.`);
    }

    // 4. A wrong answer is never punished with motion, vibration or sound (visual.md §7).
    //    Native <audio> is allowed in figures (the fakes specimens), not in answer UI.
    const answerUi = /^src\/components\/(checks|home)\//.test(path);
    if (/navigator\s*\.\s*vibrate|new\s+(?:Audio|AudioContext|webkitAudioContext)\b|@keyframes\s+[\w-]*shake|animation(?:-name)?\s*:\s*[\w-]*shake/i.test(text) || (answerUi && /<audio\b/i.test(text))) {
      errors.push(`${path}: shakes, buzzes or plays sound. Answers reveal quietly: no shake, vibration or sound.`);
    }

    // 3. XP is only ever computed by the scoring function.
    if (!XP_HOME.has(path)) {
      // Reading XP (`const xp = totalXp(events)`) is fine; awarding or adjusting it is not.
      if (/\b(?:award|add|grant|give|set|bonus)Xp\b/i.test(text) || /\bxp\s*(?:\+=|-=|\+\+|--)/i.test(text)) {
        errors.push(`${path}: changes XP directly. XP comes only from src/core/scoring.ts via the selectors.`);
      }
    }
  }
  return errors;
}
