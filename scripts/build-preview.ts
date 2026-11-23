/**
 * `npm run build:preview`: the same build, but drafts are listed under a
 * "Draft preview" ribbon so the team can review them on a hosted URL.
 * The submission build is `npm run build`, which never shows drafts.
 */
import { spawnSync } from "node:child_process";

const result = spawnSync("npx", ["astro", "build"], {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, PUBLIC_SHOW_DRAFTS: "true" },
});
process.exit(result.status ?? 1);
