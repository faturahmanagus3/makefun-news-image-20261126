// Render poster.html to poster.png at exactly 1024x1024 using Playwright.
// Run with NODE_PATH pointing at a directory that contains playwright, e.g.:
//   NODE_PATH=/path/to/work/node_modules node render.mjs
// (ESM ignores NODE_PATH, so this script resolves playwright via createRequire.)
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(process.env.PLAYWRIGHT_BASE || here, "package.json"));
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  ({ chromium } = require(join(process.env.PLAYWRIGHT_BASE || "", "node_modules/playwright")));
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
await page.goto("file://" + join(here, "poster.html"));
await page.screenshot({ path: join(here, "poster.png") });
await browser.close();
console.log("Rendered poster.png");
