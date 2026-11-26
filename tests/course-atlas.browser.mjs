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

async function pageAt(width, height, isMobile = false, hash = "") {
  const page = await browser.newPage({ viewport: { width, height }, isMobile, hasTouch: isMobile, reducedMotion: "reduce" });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(url + hash);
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

const focusedText = (page) => page.evaluate(() => globalThis.document.activeElement?.textContent.trim() ?? "");
const openBranches = (page) => page.locator('.atlas__branches button[aria-expanded="true"]');

try {
  const desktop = await pageAt(1440, 900);
  const path = desktop.getByRole("region", { name: "Learning path" });
  const route = path.getByRole("list", { name: "Fundamentals labs and practice" });
  const titles = (await route.locator('.route-map__stop[data-kind="lesson"] .route-map__title').allTextContents())
    .map((title) => title.replace(/\.\s*$/, ""));
  // Lessons are added to the catalog in parallel, so only the start of the path is fixed.
  assert.ok(titles.length >= 5);
  assert.equal(titles[0], "Rules, learned & 3 eras");
  const firstStop = route.locator("#stop-f1-rules-learned-eras");
  assert.equal(await firstStop.getAttribute("aria-current"), "step");
  assert.equal(await firstStop.getByRole("link", { name: /Lab 1 · Next\s*:\s*Rules, learned & 3 eras\s*\..*Start lesson/ }).getAttribute("href"), firstLesson);
  // Practice stops link directly to a puzzle.
  assert.match(await route.locator("#practice-f2-train-and-break a").getAttribute("href"), /^\/puzzles\/[a-z0-9-]+\/$/);
  assert.equal(await route.locator("#practice-f1-rules-learned-eras a").getAttribute("href"), "/puzzles/edit-one-rule/");
  assert.equal(await route.locator("#practice-f5-temperature a").getAttribute("href"), "/puzzles/repeat-a-claim/");
  const centers = await route.locator(".route-map__stop").evaluateAll((stops) =>
    stops.map((stop) => {
      const { x, y } = stop.getBoundingClientRect();
      return { x, y };
    }),
  );
  for (const [i, current] of centers.slice(1).entries()) {
    const previous = centers[i];
    assert.ok(current.y > previous.y || (current.y === previous.y && current.x > previous.x),
      "Desktop stops must read left to right in DOM order.");
  }
  assert.equal(await desktop.locator('[data-variant="primary"]').count(), 1);

  // The course map is open on the page, above the learning path, with one branch opened.
  const map = desktop.getByRole("region", { name: "Course map" });
  assert.equal(await map.isVisible(), true);
  assert.equal(await desktop.getByText("Explore the full map").count(), 0);
  assert.ok((await map.boundingBox()).y < (await path.boundingBox()).y);
  const branches = map.getByRole("list", { name: "Curriculum branches" });
  assert.equal(await branches.locator(":scope > li").count(), 7);
  assert.equal(await openBranches(desktop).count(), 1);
  assert.equal(await desktop.getByRole("searchbox", { name: "Find a course" }).isVisible(), true);
  await noPageOverflow(desktop);
  await audit(desktop);
  await capture(desktop, "desktop-first");
  await capture(desktop, "desktop-full", { fullPage: true });

  // Keyboard: search → branch buttons → open Machine Learning → its courses → details → Escape.
  await desktop.getByRole("searchbox").focus();
  await desktop.keyboard.press("Tab");
  assert.match(await focusedText(desktop), /^AI Foundations/);
  await desktop.keyboard.press("Tab");
  assert.match(await focusedText(desktop), /^Machine Learning/);
  await desktop.keyboard.press("Enter");
  const machineLearning = branches.getByRole("button", { name: /^Machine Learning/ });
  assert.equal(await machineLearning.getAttribute("aria-expanded"), "true");
  assert.equal(await openBranches(desktop).count(), 1);
  const courses = desktop.getByRole("group", { name: "Machine Learning courses" }).filter({ visible: true });
  assert.equal(await courses.count(), 1);
  assert.equal(await courses.getByRole("button", { name: /^Decision Trees/ }).isVisible(), true);
  const supervised = courses.getByRole("button", { name: "Supervised Learning Planned", exact: true });
  await supervised.focus();
  await desktop.keyboard.press("Enter");
  const supervisedDetails = desktop.getByRole("complementary", { name: "Supervised Learning" });
  await supervisedDetails.waitFor();
  assert.equal(await supervisedDetails.getByText("Planned — outline only").isVisible(), true);
  await audit(desktop);
  await capture(desktop, "desktop-branch-details");
  await supervisedDetails.getByRole("button", { name: "Classification" }).click();
  const classification = desktop.getByRole("complementary", { name: "Classification" });
  assert.equal(await classification.getByRole("link", { name: "Open lesson" }).getAttribute("href"), "/fundamentals/f2-train-and-break/");
  await desktop.keyboard.press("Escape");
  await classification.waitFor({ state: "hidden" });
  await desktop.waitForFunction(() => globalThis.document.activeElement?.textContent.includes("Classification"));
  await machineLearning.press("Enter");
  assert.equal(await openBranches(desktop).count(), 0);
  await noPageOverflow(desktop);

  // Search reaches every course, planned ones labeled, and opens its branch.
  const search = desktop.getByRole("searchbox", { name: "Find a course" });
  await search.fill("context window");
  assert.equal(await desktop.getByRole("button", { name: /Context windows.*Lesson available/ }).count(), 1);
  await search.fill("unmatched topic");
  assert.match(await desktop.getByRole("status").filter({ hasText: "No courses found" }).textContent(), /No courses found/);
  await search.press("Escape");
  assert.equal(await search.inputValue(), "");
  await search.fill("supervised trees");
  await desktop.getByRole("button", { name: /Decision Trees.*Planned/ }).click();
  const planned = desktop.getByRole("complementary", { name: "Decision Trees" });
  assert.equal(await planned.getByText("Planned — outline only").isVisible(), true);
  assert.equal(await planned.getByRole("link").count(), 0);
  assert.equal(await machineLearning.getAttribute("aria-expanded"), "true");
  await planned.getByRole("button", { name: "Close" }).click();
  await planned.waitFor({ state: "hidden" });
  assert.equal(await desktop.evaluate(() => globalThis.localStorage.getItem("progress:v1")), null);

  // Saved progress lights up the map; outlines never count.
  await desktop.evaluate(() => globalThis.localStorage.setItem("progress:v1", JSON.stringify({ version: 1, active: "mine", events: [
    { type: "lesson.completed", at: 1, lessonId: "f2-train-and-break", section: "fundamentals" },
  ] })));
  await desktop.reload();
  await path.getByText(/^1 of \d+ labs complete/).waitFor();
  assert.match(await branches.getByRole("button", { name: /^Machine Learning/ }).textContent(), /1 of \d+ done/);
  await desktop.close();

  // Home links open a branch directly.
  const linked = await pageAt(1366, 768, false, "#map-computer-vision");
  await linked.waitForFunction(() => globalThis.document.querySelector("#map-computer-vision button")?.getAttribute("aria-expanded") === "true");
  await linked.close();

  const phone = await pageAt(390, 844, true);
  await noPageOverflow(phone);
  const steps = await phone.locator(".route-map__stop").all();
  assert.ok((await steps[1].boundingBox()).y > (await steps[0].boundingBox()).y);
  const phoneBranch = phone.locator("#map-machine-learning .atlas-tree__branch");
  await phoneBranch.click();
  const inline = phone.getByRole("group", { name: "Machine Learning courses" }).filter({ visible: true });
  assert.ok((await inline.boundingBox()).y > (await phoneBranch.boundingBox()).y, "The branch opens in place, under its node.");
  await noPageOverflow(phone);
  await capture(phone, "phone-branch");
  await inline.getByRole("button", { name: /^Classification/ }).click();
  const phoneSheet = phone.getByRole("complementary", { name: "Classification" });
  await phoneSheet.waitFor();
  const rectangle = await phoneSheet.boundingBox();
  assert.ok(rectangle && rectangle.x === 0 && rectangle.y > 0);
  const tabBar = await phone.getByRole("navigation", { name: "Phone navigation" }).boundingBox();
  assert.equal(Math.round(rectangle.y + rectangle.height), Math.round(tabBar.y));
  await audit(phone);
  await capture(phone, "phone-bottom-sheet");
  await phone.keyboard.press("Escape");
  await phoneSheet.waitFor({ state: "hidden" });
  await phone.close();

  const narrow = await pageAt(360, 640, true);
  await noPageOverflow(narrow);
  await narrow.locator("#map-foundations .atlas-tree__branch").click();
  await noPageOverflow(narrow);
  await narrow.getByRole("group", { name: "AI Foundations courses" }).filter({ visible: true }).getByRole("button", { name: /^AI Foundations/ }).click();
  await noPageOverflow(narrow);
  await narrow.getByRole("link", { name: "Open lesson" }).click();
  await narrow.waitForURL(`**${firstLesson}`);
  await narrow.close();

  const withoutScript = await browser.newPage({ javaScriptEnabled: false });
  await withoutScript.goto(url);
  assert.equal(await withoutScript.locator("#stop-f1-rules-learned-eras a").getAttribute("href"), firstLesson);
  assert.equal(await withoutScript.getByRole("list", { name: "Curriculum branches" }).isVisible(), true);
  assert.equal(await withoutScript.getByRole("searchbox").isVisible(), false);
  assert.deepEqual(errors, []);
  console.log("Fundamentals browser checks passed.");
} finally {
  await browser.close();
}
