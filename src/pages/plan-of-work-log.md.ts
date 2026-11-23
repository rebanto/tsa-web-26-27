import type { APIRoute } from "astro";
import log from "../../docs/webmaster/plan-of-work-log.md?raw";

export const GET: APIRoute = () => new Response(log, {
  headers: { "Content-Type": "text/markdown; charset=utf-8" },
});
