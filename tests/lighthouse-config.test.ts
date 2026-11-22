import { describe, expect, it } from "vitest";
import { lighthouseConfig } from "../lighthouse.config.mjs";

describe("mobile performance targets", () => {
  it("audits the production build locally and uses the preview origin when supplied", () => {
    const local = lighthouseConfig("");
    expect(local.ci.collect.staticDistDir).toBe("./dist");
    const preview = lighthouseConfig("https://project-build.vercel.app");
    expect(preview.ci.collect).not.toHaveProperty("staticDistDir");
    expect(preview.ci.collect.url).toContain("https://project-build.vercel.app/progress/");
    expect(preview.ci.collect.settings.screenEmulation.width).toBe(360);
  });

  it.each([
    "http://project.vercel.app", "https://vercel.app.attacker.example", "https://example.com",
    "https://user:secret@project.vercel.app", "https://project.vercel.app:444",
    "https://project.vercel.app/login", "https://project.vercel.app/?token=value", "https://project.vercel.app/#hash",
  ])("rejects an unexpected preview target: %s", (url) => {
    expect(() => lighthouseConfig(url)).toThrow(/PREVIEW_URL/);
  });
});
