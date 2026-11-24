import assert from "node:assert/strict";
import console from "node:console";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import process from "node:process";
import { URL } from "node:url";

const {
  ATLAS_PLAYWRIGHT_DIR: playwrightDir,
  ATLAS_CHROME: chrome,
  ATLAS_PREVIEW_URL: base = "http://localhost:4321",
  ATLAS_SCREENSHOT_DIR: screenshots,
  ATLAS_AXE_PATH: axe,
} = process.env;
const require = createRequire(import.meta.url);
const { chromium } = require(require.resolve("playwright-core", { paths: playwrightDir ? [playwrightDir] : undefined }));
const browser = await chromium.launch({ executablePath: chrome });
const url = new URL("/fundamentals/", base).href;
const firstLesson = "/fundamentals/f1-rules-learned-eras/";
const errors = [];

async function capture(page, name, options = {}) {
  if (!screenshots) return;
  await mkdir(screenshots, { recursive: true });
  await page.screenshot({ path: join(screenshots, `${name}.png`), scale: "css", ...options });
}

async function audit(page) {
  if (!axe) return;
  if (!await page.evaluate(() => Boolean(globalThis.axe))) await page.addScriptTag({ path: axe });
  const violations = await page.evaluate(async () => {
    const report = await globalThis.axe.run(".atlas", {
      runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
    });
    return report.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }));
  });
  assert.deepEqual(violations, []);
}

async function pageAt(width, height, isMobile = false) {
  const page = await browser.newPage({ viewport: { width, height }, isMobile, hasTouch: isMobile, reducedMotion: "reduce" });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(url);
  await page.locator('astro-island[component-export="CourseAtlas"]:not([ssr])').waitFor({ state: "attached" });
  await page.evaluate(() => globalThis.document.fonts.ready);
  return page;
}

async function noPageOverflow(page) {
  const [width, content] = await page.evaluate(() => {
    const root = globalThis.document.documentElement;
    return [root.clientWidth, root.scrollWidth];
  });
  assert.equal(content, width);
}

try {
  const desktop = await pageAt(1440, 900);
  const path = desktop.getByRole("region", { name: "Learning path" });
  assert.deepEqual(await path.locator("h3").allTextContents(), [
    "AI Foundations", "Classification", "Tokens & prediction", "Context windows",
  ]);
  assert.equal(await path.getByRole("link", { name: "Start lesson 1: AI Foundations" }).getAttribute("href"), firstLesson);
  assert.equal(await path.getByRole("link", { name: "Context windows" }).getAttribute("href"), "/fundamentals/f4-context-window/");
  assert.equal(await path.locator('[data-variant="primary"]').count(), 1);
  assert.equal(await desktop.getByRole("searchbox").isVisible(), false);
  await noPageOverflow(desktop);
  await audit(desktop);
  await capture(desktop, "desktop-first");
  await capture(desktop, "desktop-full", { fullPage: true });

  await desktop.getByText("Explore the full map").click();
  assert.match(await desktop.locator(".atlas__explore > summary").textContent(), /4 lessons available · 50 planned topics/);
  const available = desktop.getByRole("group", { name: "Published courses" });
  const foundations = available.getByRole("button", { name: "AI Foundations Lesson available" });
  assert.equal(await available.locator(".atlas__node-label").count(), 4);
  assert.equal(await foundations.getAttribute("aria-expanded"), "false");
  assert.equal(await desktop.locator(".atlas__details").count(), 0);
  await available.scrollIntoViewIfNeeded();
  await audit(desktop);
  await capture(desktop, "desktop-explore");
  await foundations.focus();
  await desktop.keyboard.press("Enter");
  const sheet = desktop.getByRole("complementary", { name: "AI Foundations" });
  await sheet.waitFor();
  assert.equal(await sheet.getByRole("link", { name: "Open lesson" }).getAttribute("href"), firstLesson);
  await audit(desktop);
  await capture(desktop, "desktop-explore-selected");
  await available.getByRole("button", { name: "Classification Lesson available" }).click();
  const otherDetails = desktop.getByRole("complementary", { name: "Classification" });
  await otherDetails.waitFor();
  await desktop.keyboard.press("Escape");
  await otherDetails.waitFor({ state: "hidden" });
  await desktop.waitForFunction(() => globalThis.document.activeElement?.textContent.includes("Classification"));

  const search = desktop.getByRole("searchbox", { name: "Find a course" });
  await search.fill("context window");
  assert.equal(await desktop.getByRole("button", { name: /Context windows.*Lesson available/ }).count(), 1);
  await search.fill("decision trees");
  assert.equal(await desktop.getByRole("button", { name: /Decision Trees/ }).count(), 0);
  await search.clear();

  await desktop.getByRole("checkbox", { name: "Show planned topics" }).check();
  const overview = desktop.getByRole("group", { name: "All branches", exact: true });
  assert.equal(await overview.locator(".atlas__node-label").count(), 7);
  await noPageOverflow(desktop);
  await capture(desktop, "desktop-all-branches");
  await overview.getByRole("button", { name: "Machine Learning Planned", exact: true }).click();
  await desktop.getByRole("complementary", { name: "Machine Learning" }).waitFor();
  assert.equal(await desktop.locator("dialog:modal").count(), 0);
  await desktop.locator(".atlas__explore").evaluate((element) => element.scrollIntoView({ block: "start" }));
  await capture(desktop, "desktop-all-branches-selected");
  const drill = overview.getByRole("button", { name: "Show subtopics of Machine Learning" });
  await drill.press("Enter");
  const branch = desktop.getByRole("group", { name: "Machine Learning", exact: true });
  await branch.getByRole("button", { name: "Supervised Learning Planned", exact: true }).click();
  const supervised = desktop.getByRole("complementary", { name: "Supervised Learning" });
  await supervised.getByRole("button", { name: "Classification" }).click();
  const classification = desktop.getByRole("complementary", { name: "Classification" });
  assert.equal(await classification.getByRole("link", { name: "Open lesson" }).getAttribute("href"), "/fundamentals/f2-train-and-break/");
  await classification.getByRole("button", { name: "Close" }).click();
  await classification.waitFor({ state: "hidden" });
  await desktop.waitForFunction(() => globalThis.document.activeElement?.textContent.includes("Classification"));

  await search.fill("unmatched topic");
  assert.match(await desktop.getByRole("status").filter({ hasText: "No courses found" }).textContent(), /No courses found/);
  await search.press("Escape");
  assert.equal(await search.inputValue(), "");
  await search.fill("supervised trees");
  await desktop.getByRole("button", { name: /Decision Trees.*Planned/ }).click();
  const planned = desktop.getByRole("complementary", { name: "Decision Trees" });
  assert.equal(await planned.getByText("Planned — outline only").isVisible(), true);
  assert.equal(await planned.getByRole("link").count(), 0);
  await planned.getByRole("button", { name: "Close" }).click();
  await planned.waitFor({ state: "hidden" });
  assert.equal(await desktop.evaluate(() => globalThis.localStorage.getItem("progress:v1")), null);

  await desktop.evaluate(() => globalThis.localStorage.setItem("progress:v1", JSON.stringify({ version: 1, active: "sample", events: [] })));
  await desktop.reload();
  await path.getByText("Sample · 2 of 4 complete").waitFor();
  assert.equal(await path.getByRole("link", { name: "Start lesson 3: Tokens & prediction" }).count(), 1);
  await desktop.close();

  const phone = await pageAt(390, 844, true);
  await noPageOverflow(phone);
  const steps = await phone.locator(".atlas__step").all();
  assert.ok((await steps[1].boundingBox()).y > (await steps[0].boundingBox()).y);
  await capture(phone, "phone-path");
  await phone.getByText("Explore the full map").click();
  const phoneMap = phone.getByRole("group", { name: "Published courses" });
  assert.equal((await phoneMap.boundingBox()).width, (await phone.getByRole("searchbox").boundingBox()).width);
  await phone.getByRole("button", { name: "AI Foundations Lesson available" }).click();
  const phoneSheet = phone.getByRole("complementary", { name: "AI Foundations" });
  await phoneSheet.waitFor();
  const rectangle = await phoneSheet.boundingBox();
  assert.ok(rectangle && rectangle.x === 0 && rectangle.y > 0);
  const tabBar = await phone.getByRole("navigation", { name: "Phone navigation" }).boundingBox();
  assert.equal(Math.round(rectangle.y + rectangle.height), Math.round(tabBar.y));
  const contextNode = phoneMap.getByRole("button", { name: "Context windows Lesson available" });
  const contextBox = await contextNode.boundingBox();
  assert.ok(contextBox.y + contextBox.height < rectangle.y, "The sheet leaves other published courses tappable.");
  await audit(phone);
  await capture(phone, "phone-bottom-sheet");
  await contextNode.click();
  await phone.getByRole("complementary", { name: "Context windows" }).getByRole("button", { name: "Close" }).click();
  await phone.getByRole("checkbox", { name: "Show planned topics" }).check();
  await phone.getByRole("button", { name: "Machine Learning Planned", exact: true }).click();
  await phone.getByRole("complementary", { name: "Machine Learning" }).waitFor();
  await audit(phone);
  await capture(phone, "phone-all-branches-selected");
  const evaluation = phone.getByRole("button", { name: "AI Evaluation Planned", exact: true });
  await evaluation.evaluate((element) => element.scrollIntoView({ block: "center" }));
  await evaluation.click();
  await phone.getByRole("complementary", { name: "AI Evaluation" }).waitFor();
  await phone.keyboard.press("Escape");
  await phone.getByRole("complementary", { name: "AI Evaluation" }).waitFor({ state: "hidden" });
  await phone.close();

  const narrow = await pageAt(360, 640, true);
  await noPageOverflow(narrow);
  await narrow.getByText("Explore the full map").click();
  await noPageOverflow(narrow);
  await narrow.getByRole("checkbox", { name: "Show planned topics" }).check();
  await noPageOverflow(narrow);
  await narrow.getByRole("button", { name: "AI Foundations Lesson available" }).click();
  await noPageOverflow(narrow);
  await narrow.getByRole("link", { name: "Open lesson" }).click();
  await narrow.waitForURL(`**${firstLesson}`);
  await narrow.close();

  const withoutScript = await browser.newPage({ javaScriptEnabled: false });
  await withoutScript.goto(url);
  assert.equal(await withoutScript.getByRole("link", { name: "Start lesson 1: AI Foundations" }).getAttribute("href"), firstLesson);
  assert.equal(await withoutScript.getByText("Explore the full map").isVisible(), false);
  assert.deepEqual(errors, []);
  console.log("Fundamentals browser checks passed.");
} finally {
  await browser.close();
}
