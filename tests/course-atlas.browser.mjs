// Run against a built preview with puppeteer-core available in ATLAS_PUPPETEER_DIR.
import assert from "node:assert/strict";
import console from "node:console";
import { mkdtemp, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import { URL } from "node:url";

const {
  ATLAS_PUPPETEER_DIR: puppeteerDir,
  ATLAS_CHROME: executablePath = "C:/Program Files/Google/Chrome/Application/chrome.exe",
  ATLAS_PREVIEW_URL: base = "http://localhost:4321",
  ATLAS_AXE_PATH: axe,
} = process.env;
const require = createRequire(import.meta.url);
const puppeteer = require(require.resolve("puppeteer-core", { paths: puppeteerDir ? [puppeteerDir] : undefined }));
const userDataDir = await mkdtemp(join(tmpdir(), "tsa-atlas-chrome-"));
const url = new URL("/fundamentals/", base).href;
const firstLesson = "/fundamentals/f1-rules-learned-eras/";
const failures = [];

async function verifyIndex(page, width) {
  const info = await page.evaluate(() => {
    const { document } = globalThis;
    const cards = Array.from(document.querySelectorAll("[data-index-card]"));
    return {
      width: document.documentElement.scrollWidth,
      next: document.querySelector("[data-index-start]")?.pathname,
      active: Array.from(document.querySelectorAll("[data-index-card] [aria-current=step]")).map((link) => link.getAttribute("href")),
      practice: cards.slice(0, 5).map((card) => card.querySelector('a[href^="/puzzles/"]')?.getAttribute("href")),
      positions: cards.map((card) => {
        const { x, y } = card.getBoundingClientRect();
        return { x, y };
      }),
    };
  });
  assert.equal(info.width, width);
  assert.equal(info.next, firstLesson);
  assert.deepEqual(info.active, [firstLesson]);
  assert.equal(info.practice[0], "/puzzles/edit-one-rule/");
  assert.match(info.practice[1], /^\/puzzles\/[a-z0-9-]+\/$/);
  assert.equal(info.practice[4], "/puzzles/repeat-a-claim/");
  assert.ok(info.positions.length >= 5);
  for (let i = 1; i < info.positions.length; i++) {
    const before = info.positions[i - 1];
    const after = info.positions[i];
    assert.ok(after.y > before.y || (width >= 768 && after.y === before.y && after.x > before.x));
  }
}

let browser;
try {
  browser = await puppeteer.launch({ executablePath, userDataDir, headless: true });
  const page = await browser.newPage();
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") failures.push(message.text());
  });
  for (const [width, height] of [[1366, 768], [360, 800]]) {
    const phone = width < 768;
    await page.setViewport({ width, height, isMobile: phone, hasTouch: phone });
    await page.goto(url, { waitUntil: "networkidle0" });
    await verifyIndex(page, width);
    await page.$eval("#course-map", (map) => map.scrollIntoView({ block: "start" }));
    await page.waitForSelector('astro-island[component-export="CourseMap"]:not([ssr])');
    assert.equal((await page.$$('#course-map [role="tab"]')).length, 7);
    const selected = '#course-map [role="tab"][aria-selected="true"]';
    await page.focus(selected);
    const before = await page.$eval(selected, (tab) => tab.id);
    await page.keyboard.press("ArrowRight");
    await page.waitForFunction((old) => globalThis.document.querySelector('[role="tab"][aria-selected="true"]')?.id !== old, {}, before);
    assert.equal(await page.evaluate(() => globalThis.document.activeElement?.getAttribute("aria-selected")), "true");

    const machineLearning = await page.$eval("#course-map", (map) => {
      const tabs = Array.from(map.querySelectorAll('[role="tab"]'));
      return tabs.find((tab) => tab.textContent.startsWith("Machine Learning"))?.id;
    });
    assert.ok(machineLearning);
    const tab = await page.$(`[id="${machineLearning}"]`);
    if (phone) await tab.tap();
    else await tab.click();
    await page.waitForSelector('#course-map [role="tabpanel"]:not([hidden]) [data-course="classification"]');
    assert.equal(
      await page.$eval('#course-map [data-course="classification"] a', (link) => link.getAttribute("href")),
      "/fundamentals/f2-train-and-break/",
    );
    assert.ok(await page.$$eval('#course-map [data-state="planned"]', (rows) =>
      rows.every((row) => row.textContent.includes("Planned") && !row.querySelector("a"))));
    if (axe) {
      await page.addScriptTag({ path: axe });
      assert.deepEqual(await page.evaluate(async () => {
        const result = await globalThis.axe.run("#course-map", { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] });
        return result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }));
      }), []);
    }
  }

  await page.evaluate(() => globalThis.localStorage.setItem("progress:v1", JSON.stringify({
    version: 1,
    active: "mine",
    events: [{ type: "lesson.completed", at: Date.now(), lessonId: "f1-rules-learned-eras", section: "fundamentals" }],
  })));
  await page.reload({ waitUntil: "networkidle0" });
  await page.waitForSelector('[data-index-card="f1-rules-learned-eras"][data-state="done"]');
  assert.equal(await page.$eval("[data-index-done]", (count) => count.textContent.trim()), "1");
  assert.equal(await page.$eval("[data-index-start]", (link) => link.pathname), "/fundamentals/f2-train-and-break/");

  await page.setJavaScriptEnabled(false);
  await page.goto(url, { waitUntil: "networkidle0" });
  await verifyIndex(page, 360);
  await page.waitForSelector('#course-map-static [aria-label="Curriculum branches"]', { visible: true });
  assert.equal((await page.$$("#course-map-static details")).length, 7);
  const branch = await page.$("#course-map-static summary::-p-text(Machine Learning)");
  assert.ok(branch);
  await branch.evaluate((summary) => summary.scrollIntoView({ block: "center" }));
  if (await branch.evaluate((summary) => summary.parentElement.open)) await branch.tap();
  await branch.tap();
  assert.equal(await branch.evaluate((summary) => summary.parentElement.open), true);
  assert.equal(await page.$eval('#course-map-static [data-course="classification"] a', (link) => link.getAttribute("href")),
    "/fundamentals/f2-train-and-break/");
  assert.deepEqual(failures, []);
  console.log("Course map and lesson index passed in Chrome at 360px and 1366px, including no JavaScript.");
} finally {
  await browser?.close();
  await rm(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
}
