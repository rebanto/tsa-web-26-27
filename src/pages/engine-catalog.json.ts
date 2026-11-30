/** The adaptive engine's catalog for the browser (src/core/engine/client.ts fetches it lazily). */
import type { APIRoute } from "astro";
import { engineCatalog } from "../core/engine/site-catalog";

export const GET: APIRoute = () => new Response(JSON.stringify({ ...engineCatalog(), placement: [] }), {
  headers: { "Content-Type": "application/json; charset=utf-8" },
});
