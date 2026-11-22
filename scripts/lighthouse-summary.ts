import { appendFileSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Read raw reports, not generated HTML or remote text. Missing audits stay n/a.
const folder = ".lighthouseci";
const rows = readdirSync(folder).filter((name) => /^lhr-.*\.json$/.test(name)).map((name) => {
  const report = JSON.parse(readFileSync(join(folder, name), "utf8"));
  const metric = (id: string) => {
    const value = report.audits?.[id]?.numericValue;
    return typeof value === "number" && Number.isFinite(value) ? value.toFixed(id === "cumulative-layout-shift" ? 3 : 0) : "n/a";
  };
  const score = report.categories?.performance?.score;
  const path = new URL(report.finalDisplayedUrl ?? report.finalUrl ?? report.requestedUrl).pathname.replace(/[|\r\n]/g, "");
  return `| ${path} | ${typeof score === "number" ? Math.round(score * 100) : "n/a"} | ${metric("largest-contentful-paint")} | ${metric("cumulative-layout-shift")} | ${metric("total-blocking-time")} |`;
});
if (rows.length === 0) throw new Error("No Lighthouse reports found; do not report a passing audit.");
const summary = [
  "## Mobile Lighthouse lab results", "", "360px emulation; individual runs shown. Assertions use medians. These are not field Core Web Vitals or real-phone verification.", "",
  "| Path | Performance /100 | LCP ms | CLS | TBT ms |", "| --- | ---: | ---: | ---: | ---: |", ...rows, "",
  "INP is not measured by this navigation audit. TBT is a lab diagnostic, not a replacement INP result. Download the workflow artifact for full reports.", "",
].join("\n");
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
