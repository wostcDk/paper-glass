// Capture v2 below-the-fold sections and interactive states for visual QA.
import { chromium } from "file:///E:/项目/个人网站-2/.research/Firefly-master/node_modules/.pnpm/playwright-core@1.65.1/node_modules/playwright-core/index.mjs";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const outDir = resolve(process.argv[2] || ".research/preview-v2");
await mkdir(outDir, { recursive: true });
const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const base = "http://127.0.0.1:4173/";
const browser = await chromium.launch({ executablePath: chrome, headless: true });

async function newPage(width, height, theme = "light") {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme });
  await context.addInitScript((t) => localStorage.setItem("paper-glass-theme", t), theme);
  const page = await context.newPage();
  return { context, page };
}

async function load(page, path) {
  await page.goto(base + path, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1300);
}

async function scrollToSelector(page, selector, offset = 24) {
  await page.evaluate(
    ({ selector, offset }) => {
      const el = document.querySelector(selector);
      if (!el) return;
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - offset);
    },
    { selector, offset }
  );
  await page.waitForTimeout(1100);
}

/* nav dropdown */
{
  const { context, page } = await newPage(1440, 1000, "light");
  await load(page, "index.html");
  await page.locator(".nav-caret").first().click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${outDir}/nav-dropdown-light.png` });
  await context.close();
}
{
  const { context, page } = await newPage(1440, 1000, "dark");
  await load(page, "index.html");
  await page.locator(".nav-caret").nth(1).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${outDir}/nav-dropdown-dark.png` });
  await context.close();
}

/* home records */
{
  const { context, page } = await newPage(1440, 1000, "light");
  await load(page, "index.html");
  await scrollToSelector(page, "#activity .section-head", 92);
  await page.screenshot({ path: `${outDir}/home-records-light.png` });
  await page.locator('.heat-cell[data-date="2026-01-15"]').hover();
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${outDir}/home-records-tooltip-light.png` });
  await context.close();
}

/* writing states */
{
  const { context, page } = await newPage(1440, 1000, "light");
  await load(page, "writing.html?type=diary");
  await page.screenshot({ path: `${outDir}/writing-diary-light.png` });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${outDir}/writing-rail-bottom-light.png` });
  await context.close();
}
{
  const { context, page } = await newPage(1440, 1000, "light");
  await load(page, "writing.html?tag=" + encodeURIComponent("CSS"));
  await page.screenshot({ path: `${outDir}/writing-tag-light.png` });
  await context.close();
}
{
  const { context, page } = await newPage(1440, 1000, "dark");
  await load(page, "writing.html");
  await page.screenshot({ path: `${outDir}/writing-dark.png` });
  await context.close();
}

/* activity below fold */
{
  const { context, page } = await newPage(1440, 1000, "light");
  await load(page, "activity.html");
  await scrollToSelector(page, "#calendar", 90);
  await page.screenshot({ path: `${outDir}/activity-calendar-light.png` });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${outDir}/activity-bottom-light.png` });
  await context.close();
}
{
  const { context, page } = await newPage(1440, 1000, "dark");
  await load(page, "activity.html");
  await scrollToSelector(page, "#heatmap", 90);
  await page.screenshot({ path: `${outDir}/activity-heatmap-dark.png` });
  await context.close();
}

/* writing/activity mobile */
{
  const { context, page } = await newPage(390, 844, "light");
  await load(page, "index.html");
  await page.locator("[data-menu-toggle]").click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${outDir}/mobile-menu-light.png` });
  await context.close();
}
{
  const { context, page } = await newPage(390, 844, "light");
  await load(page, "writing.html?type=diary");
  await page.screenshot({ path: `${outDir}/writing-mobile-diary.png` });
  await context.close();
}
{
  const { context, page } = await newPage(390, 844, "light");
  await load(page, "activity.html");
  await scrollToSelector(page, "#heatmap", 84);
  await page.screenshot({ path: `${outDir}/activity-mobile-heatmap.png` });
  await scrollToSelector(page, "#calendar", 84);
  await page.screenshot({ path: `${outDir}/activity-mobile-calendar.png` });
  await context.close();
}

/* tags / categories / archive mobile extra */
{
  const { context, page } = await newPage(390, 844, "light");
  await load(page, "categories.html");
  await page.screenshot({ path: `${outDir}/categories-mobile.png` });
  await context.close();
}

/* post body / code / nav */
{
  const { context, page } = await newPage(1440, 1000, "light");
  await load(page, "post.html");
  await scrollToSelector(page, ".article-layout", 105);
  await page.screenshot({ path: `${outDir}/post-body-light.png` });
  await scrollToSelector(page, ".code-block", 130);
  await page.screenshot({ path: `${outDir}/post-code-light.png` });
  await scrollToSelector(page, ".post-nav", 130);
  await page.screenshot({ path: `${outDir}/post-nav-light.png` });
  await context.close();
}

/* about facts + contact */
{
  const { context, page } = await newPage(1440, 1000, "light");
  await load(page, "about.html");
  await scrollToSelector(page, ".about-facts", 110);
  await page.screenshot({ path: `${outDir}/about-facts-light.png` });
  await scrollToSelector(page, ".contact-panel", 160);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${outDir}/about-contact-light.png` });
  await context.close();
}

/* projects second row */
{
  const { context, page } = await newPage(1440, 1000, "light");
  await load(page, "projects.html");
  await scrollToSelector(page, ".more-card", 260);
  await page.screenshot({ path: `${outDir}/projects-more-light.png` });
  await context.close();
}

/* home about panel */
{
  const { context, page } = await newPage(1440, 1000, "light");
  await load(page, "index.html");
  await scrollToSelector(page, "#about", 70);
  await page.screenshot({ path: `${outDir}/home-about-light.png` });
  await context.close();
}

/* search overlay */
{
  const { context, page } = await newPage(1440, 1000, "light");
  await load(page, "index.html");
  await page.locator("[data-search-open]").first().click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${outDir}/search-empty-light.png` });
  await page.fill("[data-search-input]", "设计");
  await page.waitForTimeout(450);
  await page.screenshot({ path: `${outDir}/search-results-light.png` });
  await context.close();
}
{
  const { context, page } = await newPage(1440, 1000, "dark");
  await load(page, "index.html");
  await page.locator("[data-search-open]").first().click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${outDir}/search-empty-dark.png` });
  await context.close();
}

console.log("v2 section captures complete");
await browser.close();
