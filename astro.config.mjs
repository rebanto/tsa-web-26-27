// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

// Static, multi-page output: every page is real HTML that works before any
// script loads. Interactive figures are React islands that hydrate on their own.
export default defineConfig({
  output: "static",
  // Production address, for absolute link-preview URLs (og:image needs one).
  site: "https://tsa-web-26-27.vercel.app",
  integrations: [react()],
  build: {
    format: "directory",
  },
  trailingSlash: "ignore",
  vite: {
    // Tailwind CSS v4 (design system: docs/webmaster/design-system.md).
    plugins: [tailwindcss()],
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
