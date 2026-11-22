/**
 * `npm run validate`: fails if any content file breaks a contract or a
 * philosophy rule. Runs in CI before the build.
 */
import { loadContent } from "./lib/load-content";

const { errors, counts } = loadContent(process.cwd());

if (errors.length > 0) {
  console.error(`Content validation failed with ${errors.length} problem(s):\n`);
  for (const error of errors) console.error(`  ✗ ${error}`);
  process.exit(1);
}

console.log(
  `Content OK: ${counts.lessons} lesson(s), ${counts.sources} source(s), ${counts.terms} glossary term(s), ${counts.recorded} recorded item(s).`,
);
