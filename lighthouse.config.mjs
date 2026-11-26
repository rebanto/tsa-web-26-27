/** Mobile lab checks. A Vercel preview URL switches off the local static server. */
export function lighthouseConfig(previewUrl = process.env.PREVIEW_URL) {
  // The default set keeps the deploy workflow's audit short. LIGHTHOUSE_SET=lessons audits the routes
  // where the heavy figures live: Home, the Bench teaching page, and one lesson from each section.
  const paths = process.env.LIGHTHOUSE_SET === "lessons"
    ? ["/", "/bench/teach/", "/fundamentals/f3-tokens-next-word/", "/fundamentals/f9-pixels-convolution/",
      "/tools/t2-prompts-studying/", "/ethics/e5-bias-data/"]
    : ["/", "/fundamentals/", "/tools/", "/ethics/", "/progress/"];
  let origin = "http://localhost:4173";
  if (previewUrl) {
    const url = new URL(previewUrl);
    if (url.protocol !== "https:" || !url.hostname.endsWith(".vercel.app") || url.username || url.password ||
      url.port || url.pathname !== "/" || url.search || url.hash) {
      throw new Error("PREVIEW_URL must be an HTTPS vercel.app origin without credentials, port, path or query.");
    }
    origin = url.origin;
  }
  return {
    ci: {
      collect: {
        ...(previewUrl ? {} : { staticDistDir: "./dist" }),
        url: paths.map((path) => origin + path),
        numberOfRuns: 3,
        settings: {
          formFactor: "mobile",
          screenEmulation: { mobile: true, width: 360, height: 800, deviceScaleFactor: 1, disabled: false },
          onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
          chromeFlags: process.env.CI ? "--headless --no-sandbox" : "--headless",
        },
      },
      assert: {
        aggregationMethod: "median",
        assertions: {
          "http-status-code": "error",
          "largest-contentful-paint": ["error", { maxNumericValue: 2500 }],
          "cumulative-layout-shift": ["error", { maxNumericValue: 0.1 }],
          "total-blocking-time": ["warn", { maxNumericValue: 200 }],
          "categories:performance": ["warn", { minScore: 0.9 }],
          "categories:accessibility": ["warn", { minScore: 0.95 }],
        },
      },
      upload: { target: "filesystem", outputDir: "./reports/lighthouse" },
    },
  };
}

export default lighthouseConfig();
