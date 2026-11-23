/**
 * What this build of the site includes. Read at build time only (server code).
 *
 * - `astro dev` and Vercel preview deploys (one per PR) also build draft lessons
 *   and the dev component page, so teammates can check them on a real phone.
 * - Production (`main`, and any local `npm run build`) builds shipped lessons only.
 */
const vercelEnv = typeof process !== "undefined" ? process.env.VERCEL_ENV : undefined;

export const IS_PREVIEW_BUILD = vercelEnv === "preview";

/** True when drafts and the component page are built. */
export const SHOW_DRAFTS = import.meta.env.DEV || IS_PREVIEW_BUILD;
