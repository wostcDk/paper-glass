// Visual QA capture for the design preview.
// Usage: node tools/capture-preview.mjs [outDir] [onlyPage]
import { chromium } from "file:///E:/项目/个人网站-2/.research/Firefly-master/node_modules/.pnpm/playwright-core@1.65.1/node_modules/playwright-core/index.mjs";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const outDir = resolve(process.argv[2] || ".research/preview-shots");
const onlyPage = process.argv[3] || "";
const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const base = "http://127.0.0.1:4173/";

const pages = [
  { name: "home", path: "index.html" },
  { name: "writing", path: "writing.html" },
  { name: "post", path: "post.html" },
  { name: "projects", path: "projects.html" },
  { name: "activity", path: "activity.html" },
  { name: "categories", path: "categories.html" },
  { name: "archive", path: "archive.html" },
  { name: "tags", path: "tags.html" },
  { name: "about", path: "about.html" }
];

const viewports = {
  desktop: { width: 1440, height: 1000 },
  laptop: { width: 1180, height: 900 },
  tablet: { width: 820, height: 1000 },
  mobile: { width: 390, height: 844 }
};

const browser = await chromium.launch({ executablePath: chrome, headless: true });
await mkdir(outDir, { recursive: true });

async function settle(page) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await page
    .waitForFunction(
      () =>
        [...document.querySelectorAll(".reveal")].every((el) => {
          const rect = el.getBoundingClientRect();
          const inView = rect.top < window.innerHeight && rect.bottom > 0;
          return !inView || el.classList.contains("is-visible");
        }),
      null,
      { timeout: 5000 }
    )
    .catch(() => {});
  await page.waitForTimeout(1300);
}

async function scrollThrough(page) {
  await page.evaluate(async () => {
    const step = Math.max(320, Math.round(window.innerHeight * 0.7));
    const max = document.documentElement.scrollHeight - window.innerHeight;
    for (let y = 0; y <= max; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 180));
    }
    window.scrollTo(0, max);
  });
  await page.waitForTimeout(1000);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(450);
}

for (const item of pages) {
  if (onlyPage && item.name !== onlyPage) continue;
  for (const [vpName, viewport] of Object.entries(viewports)) {
    if (vpName === "laptop") continue;
    if (vpName === "tablet" && item.name !== "home") continue;
    for (const theme of ["light", "dark"]) {
      if (vpName === "mobile" && theme === "dark" && item.name !== "home") continue;
      if (vpName === "tablet" && theme === "dark") continue;
      const context = await browser.newContext({
        viewport,
        deviceScaleFactor: 1,
        colorScheme: theme,
        reducedMotion: "no-preference"
      });
      await context.addInitScript((t) => {
        try {
          localStorage.setItem("paper-glass-theme", t);
        } catch (_) {}
      }, theme);
      const page = await context.newPage();
      await page.goto(base + item.path, { waitUntil: "domcontentloaded" });
      await settle(page);
      const name = `${item.name}-${vpName}-${theme}`;
      await page.screenshot({ path: `${outDir}/${name}.png` });
      if (theme === "light" && (vpName === "desktop" || item.name === "home")) {
        await scrollThrough(page);
        await page.screenshot({ path: `${outDir}/${name}-full.png`, fullPage: true });
      }
      console.log("captured", name);
      await context.close();
    }
  }
}

await browser.close();
