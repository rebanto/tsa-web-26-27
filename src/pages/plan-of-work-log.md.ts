import type { APIRoute } from "astro";
import log from "../../docs/webmaster/plan-of-work-log.md?raw";

const REPO_DOC_BASE = "https://github.com/rebanto/tsa-web-26-27/blob/main/docs/webmaster/";
// Rewrite relative repository links so downloading or viewing /plan-of-work-log.md has no dead links.
const resolved = log.replace(/\]\((?!https?:\/\/|#|\/)([^)]+)\)/g, (_match, target: string) => `](${REPO_DOC_BASE}${target})`);

export const GET: APIRoute = () => new Response(resolved, {
  headers: { "Content-Type": "text/markdown; charset=utf-8" },
});
