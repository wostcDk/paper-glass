// Capture implementation screenshots from the production build.
// Usage: node tools/capture-site.mjs [outDir]
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { existsSync, mkdirSync } from "node:fs";
import { chromium } from "playwright-core";

const outDir = process.argv[2] || "docs/implementation/screenshots";
mkdirSync(outDir, { recursive: true });

function findChrome() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  const candidates =
    process.platform === "win32"
      ? ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"]
      : process.platform === "darwin"
        ? ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"]
        : ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"];
  return candidates.find((candidate) => existsSync(candidate));
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

const port = await getFreePort();
const server = spawn(process.execPath, ["tools/serve-preview.mjs", String(port), "dist"], {
  stdio: ["ignore", "pipe", "pipe"]
});
await new Promise((resolve, reject) => {
  let out = "";
  server.stdout.on("data", (chunk) => {
    out += chunk.toString();
    if (out.includes("Preview:")) resolve();
  });
  server.stderr.on("data", (chunk) => (out += chunk.toString()));
  server.once("exit", (code) => reject(new Error(`Server exited: ${code} ${out}`)));
  setTimeout(() => reject(new Error("Server startup timed out")), 15000);
});

const base = `http://127.0.0.1:${port}/`;
const chrome = findChrome();
const browser = await chromium.launch({ headless: true, ...(chrome ? { executablePath: chrome } : { channel: "chrome" }) });

async function createPage(viewport, theme = "light") {
  const context = await browser.newContext({ viewport, colorScheme: theme });
  await context.addInitScript((value) => {
    try {
      localStorage.setItem("paper-glass-theme", value);
    } catch (_) {}
  }, theme);
  const page = await context.newPage();
  return { context, page };
}

async function open(page, path, waitMs = 900) {
  await page.goto(base + path, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(waitMs);
}

async function scrollTo(page, selector, offset = 110) {
  await page.evaluate(
    ([sel, off]) => {
      const el = document.querySelector(sel);
      if (!el) return;
      const y = el.getBoundingClientRect().top + window.scrollY - off;
      window.scrollTo({ top: y, behavior: "instant" });
    },
    [selector, offset]
  );
  await page.waitForTimeout(800);
}

async function shot(page, name) {
  await page.screenshot({ path: `${outDir}/${name}.png` });
  console.log("captured", name);
}

try {
  /* desktop light */
  {
    const { context, page } = await createPage({ width: 1440, height: 1000 }, "light");
    await open(page, "");
    await shot(page, "home-desktop-light");

    await page.locator(".nav-item.has-dropdown .nav-caret").first().click();
    await page.waitForTimeout(350);
    await shot(page, "nav-dropdown-light");
    await page.keyboard.press("Escape");
    await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());

    await scrollTo(page, "#writing .section-head", 110);
    await shot(page, "home-writing-light");
    await scrollTo(page, "#projects .section-head", 110);
    await shot(page, "home-projects-light");
    await scrollTo(page, "#activity .section-head", 110);
    await shot(page, "home-records-light");
    await scrollTo(page, "#about .section-head", 110);
    await shot(page, "home-about-light");

    await open(page, "writing/");
    await shot(page, "writing-desktop-light");
    await page.locator('[data-type-value="diary"]').click();
    await page.waitForTimeout(450);
    await shot(page, "writing-diary-light");
    await page.goto(base + "writing/?tag=" + encodeURIComponent("CSS"), { waitUntil: "networkidle" });
    await page.waitForTimeout(800);
    await shot(page, "writing-tag-light");
    await scrollTo(page, ".writing-rail .rail-tags", 110);
    await shot(page, "writing-rail-bottom-light");

    await open(page, "writing/simple-for-users/");
    await shot(page, "post-desktop-light");
    await page.evaluate(() => document.querySelector(".article-body h2:nth-of-type(2)")?.scrollIntoView({ block: "start" }));
    await page.waitForTimeout(500);
    await page.evaluate(() => window.scrollBy(0, -110));
    await page.waitForTimeout(400);
    await shot(page, "post-body-light");
    await scrollTo(page, ".article-body .code-block", 150);
    await shot(page, "post-code-light");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);

    await open(page, "projects/");
    await shot(page, "projects-desktop-light");
    await scrollTo(page, ".more-card", 250);
    await shot(page, "projects-more-light");
    await open(page, "projects/lumen/");
    await shot(page, "project-detail-light");

    await open(page, "categories/");
    await shot(page, "categories-desktop-light");
    await open(page, "activity/");
    await shot(page, "activity-desktop-light");
    await scrollTo(page, "#calendar", 100);
    await shot(page, "activity-calendar-light");
    await open(page, "archive/");
    await shot(page, "archive-desktop-light");
    await open(page, "tags/");
    await shot(page, "tags-desktop-light");
    await open(page, "about/");
    await shot(page, "about-desktop-light");
    await scrollTo(page, ".about-facts", 100);
    await shot(page, "about-facts-light");
    await scrollTo(page, ".contact-panel", 160);
    await shot(page, "about-contact-light");
    await open(page, "404.html");
    await shot(page, "404-light");

    await open(page, "");
    await page.locator("[data-search-open]").first().click();
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${outDir}/search-empty-light.png` });
    await page.fill("[data-search-input]", "极简");
    await page.waitForTimeout(900);
    await shot(page, "search-results-light");
    await page.keyboard.press("Escape");
    await context.close();
  }

  /* desktop dark */
  {
    const { context, page } = await createPage({ width: 1440, height: 1000 }, "dark");
    await open(page, "");
    await shot(page, "home-desktop-dark");
    await page.locator(".nav-item.has-dropdown .nav-caret").nth(1).click();
    await page.waitForTimeout(350);
    await shot(page, "nav-dropdown-dark");
    await open(page, "activity/");
    await shot(page, "activity-desktop-dark");
    await scrollTo(page, "#calendar", 100);
    await shot(page, "activity-calendar-dark");
    await open(page, "writing/");
    await shot(page, "writing-desktop-dark");
    await open(page, "writing/simple-for-users/");
    await shot(page, "post-desktop-dark");
    await page.locator("[data-search-open]").first().click();
    await page.waitForTimeout(500);
    await shot(page, "search-empty-dark");
    await page.keyboard.press("Escape");
    await context.close();
  }

  /* mobile */
  {
    const { context, page } = await createPage({ width: 390, height: 844 }, "light");
    await open(page, "");
    await shot(page, "home-mobile-light");
    await page.locator("[data-menu-toggle]").click();
    await page.waitForTimeout(500);
    await shot(page, "mobile-menu-light");
    await page.keyboard.press("Escape");
    await open(page, "writing/");
    await shot(page, "writing-mobile-light");
    await open(page, "writing/simple-for-users/");
    await shot(page, "post-mobile-light");
    await page.locator(".toc-mobile summary").scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await page.locator(".toc-mobile summary").click();
    await page.waitForTimeout(350);
    await shot(page, "post-mobile-toc");
    await open(page, "activity/");
    await shot(page, "activity-mobile-light");
    await scrollTo(page, "#heatmap", 92);
    await shot(page, "activity-mobile-heatmap");
    await scrollTo(page, "#calendar", 92);
    await shot(page, "activity-mobile-calendar");
    await open(page, "categories/");
    await shot(page, "categories-mobile-light");
    await open(page, "about/");
    await shot(page, "about-mobile-light");
    await context.close();
  }
} finally {
  await browser.close().catch(() => {});
  server.kill();
}
