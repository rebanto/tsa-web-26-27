// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";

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
    // Pin this repo's tsconfig. Without it, Vite looks upward for a tsconfig
    // for files ours doesn't include (node_modules) and can pick up one from a
    // parent folder outside the repo.
    tsconfig: "./tsconfig.json",
    resolve: {
      // We don't use tsconfig `paths`.
      tsconfigPaths: false,
    },
  },
});
