// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { loadEnv } from "vite";
import { satteri } from "@astrojs/markdown-satteri";
import katex from "katex";

const root = fileURLToPath(new URL(".", import.meta.url));

/** Check the public credentials without creating a session or writing data. */
async function checkOnlineAccess(/** @type {string} */ mode) {
  const env = loadEnv(mode, root, "PUBLIC_SUPABASE_");
  const url = env.PUBLIC_SUPABASE_URL?.trim();
  const key = env.PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key) return false;
  try {
    const endpoint = new URL("/auth/v1/settings", url);
    if (endpoint.protocol !== "https:" && !["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname)) return false;
    const response = await fetch(endpoint, { headers: { apikey: key }, signal: AbortSignal.timeout(4000), redirect: "error" });
    if (!response.ok) return false;
    const settings = await response.json();
    return typeof settings?.external === "object" && settings?.disable_signup !== true;
  } catch {
    return false;
  }
}

/** @type {Promise<boolean> | undefined} */
let onlineAccess;

// Static, multi-page output: every page is real HTML that works before any
// script loads. Interactive figures are React islands that hydrate on their own.
export default defineConfig({
  output: "static",
  // Production address, for absolute link-preview URLs (og:image needs one).
  site: "https://show-your-work-tsa.vercel.app",
  integrations: [react()],
  // Lesson math: $$…$$ in Markdown becomes KaTeX HTML at build time, so no
  // math script ships to the browser. Single dollars stay plain text ("$20").
  markdown: {
    processor: satteri({
      features: { math: { singleDollarTextMath: false } },
      mdastPlugins: [{
        name: "katex",
        math: (node) => ({ raw: katex.renderToString(node.value, { displayMode: true, throwOnError: true, strict: "error" }), mdxExpressions: false }),
        inlineMath: (node) => ({ raw: katex.renderToString(node.value, { throwOnError: true, strict: "error" }), mdxExpressions: false }),
      }],
    }),
  },
  build: {
    format: "directory",
  },
  // Pages that moved or merged (2026-11-28): old links keep working.
  redirects: {
    "/bench": "/arena/",
    "/bench/teach": "/arena/teach/",
    "/bench/teach-off": "/arena/teach-off/",
    "/quest": "/",
    "/about": "/philosophy/",
  },
  trailingSlash: "ignore",
  vite: {
    // Tailwind CSS v4 (design system: docs/webmaster/design-system.md).
    plugins: [
      tailwindcss(),
      {
        name: "check-public-backend",
        async config(_config, { mode }) {
          onlineAccess ??= checkOnlineAccess(mode);
          return { define: { "import.meta.env.PUBLIC_SUPABASE_AVAILABLE": JSON.stringify(await onlineAccess) } };
        },
      },
    ],
    // Pin this repo's tsconfig. Without it, Vite looks upward for a tsconfig
    // for files ours doesn't include (node_modules) and can pick up one from a
    // parent folder outside the repo.
    tsconfig: "./tsconfig.json",
    resolve: {
      // One alias, `@/` for `src/`, so shadcn/ui components keep their usual
      // imports (`@/lib/utils`, `@/components/ui/button`). Declared here and in
      // tsconfig `paths`; Vite doesn't read tsconfig paths.
      tsconfigPaths: false,
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
  },
});
