// End-to-end QA for the production build.
// Usage: pnpm test:qa   (build first: pnpm build)
// Requires Chrome/Chromium. Set CHROME_PATH to override the executable.
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { existsSync } from "node:fs";
import { chromium } from "playwright-core";

const root = process.cwd();
const failures = [];
const consoleIssues = [];
let passes = 0;
const rawBasePath = process.env.BASE_PATH || "/";
const basePath = rawBasePath === "/" ? "/" : `/${String(rawBasePath).replace(/^\/+|\/+$/g, "")}/`;

function check(condition, message) {
  if (condition) {
    passes += 1;
    console.log("PASS " + message);
  } else {
    failures.push(message);
    console.log("FAIL " + message);
  }
}

const wait = (page, ms = 300) => page.waitForTimeout(ms);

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

async function startServer() {
  const port = await getFreePort();
  const child = spawn(process.execPath, ["tools/serve-preview.mjs", String(port), "dist", basePath], {
    cwd: root,
    stdio: ["ignore", "pipe", "pipe"]
  });
  let output = "";
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Static server did not start in time")), 15000);
    child.stdout.on("data", (chunk) => {
      output += chunk.toString();
      if (output.includes("Preview:")) {
        clearTimeout(timer);
        resolve();
      }
    });
    child.stderr.on("data", (chunk) => {
      output += chunk.toString();
    });
    child.once("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`Static server exited early (${code}): ${output}`));
    });
  });
  return { port, child };
}

const chrome = findChrome();
const browser = await chromium.launch({
  headless: true,
  ...(chrome ? { executablePath: chrome } : { channel: "chrome" })
});
const server = await startServer();
const base = `http://127.0.0.1:${server.port}${basePath}`;

async function makePage(path, viewport = { width: 1440, height: 1000 }, options = {}) {
  const context = await browser.newContext({ viewport, colorScheme: options.theme || "light" });
  if (options.theme) {
    await context.addInitScript((theme) => {
      try {
        localStorage.setItem("paper-glass-theme", theme);
      } catch (_) {}
    }, options.theme);
  }
  const page = await context.newPage();
  page.on("console", (message) => {
    if (message.type() === "error") consoleIssues.push(`${path}: console: ${message.text()}`);
  });
  page.on("pageerror", (error) => consoleIssues.push(`${path}: pageerror: ${error.message}`));
  page.on("requestfailed", (request) => {
    if (!request.url().includes("favicon")) consoleIssues.push(`${path}: requestfailed: ${request.url()}`);
  });
  await page.goto(base + path, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await wait(page, 850);
  return { context, page };
}

async function clickSearchAndWait(page, query) {
  await page.fill("[data-search-input]", query);
  await wait(page, 850);
}

try {
  /* ---------------- endpoints ---------------- */
  {
    const context = await browser.newContext();
    const request = context.request;
    const entries = await request.get(base + "search-manifest.json");
    const manifest = entries.ok() ? await entries.json() : { entries: [], pages: [], latest: [] };
    check(entries.status() === 200 && manifest.entries.length === 24, "manifest: 24 entries exposed");
    check(manifest.pages.length >= 10 && manifest.latest.length === 5, "manifest: page links and latest suggestions exposed");
    const rss = await request.get(base + "rss.xml");
    const rssText = await rss.text();
    check(rss.status() === 200 && rssText.includes("<rss") && rssText.includes("把复杂留给自己"), "rss: feed generated with entries");
    const robots = await request.get(base + "robots.txt");
    const robotsText = await robots.text();
    check(robots.status() === 200 && robotsText.includes("Sitemap:") && robotsText.includes("sitemap-index.xml"), "robots: sitemap reference present");
    const sitemap = await request.get(base + "sitemap-index.xml");
    check(sitemap.status() === 200, "sitemap: index generated");
    const pf = await request.get(base + "pagefind/pagefind.js");
    check(pf.status() === 200, "pagefind: runtime is included in the build");
    await context.close();
  }

  /* ---------------- home: layout, theme, dropdowns, search ---------------- */
  {
    const { context, page } = await makePage("");
    check((await page.locator("h1").count()) === 1, "home: exactly one h1");
    check((await page.locator(".post-row").count()) === 3, "home: three mixed-type recent entries");
    check((await page.locator(".post-type").allInnerTexts()).some((text) => text.includes("·")), "home: recent entries show type + category");
    check((await page.locator(".quick-stat").count()) === 4, "home: four quick stats");
    const homeActivity = await page.evaluate(() => JSON.parse(document.getElementById("page-data").textContent).activity);
    const quickText = (await page.locator(".quick-stat").allInnerTexts()).join(" ");
    check(
      homeActivity.stats.published === 24 &&
        homeActivity.stats.categories === 4 &&
        quickText.includes(String(homeActivity.stats.published)) &&
        quickText.includes(String(homeActivity.stats.activeDays)),
      "home: quick stats match the computed content + contribution data"
    );
    check((await page.locator("[data-heatmap-card] .heat-cell[data-date]").count()) === 365, "home: heatmap renders 365 day cells");
    check((await page.locator("[data-heatmap-card] .heat-months span").count()) >= 11, "home: heatmap has month labels");
    check((await page.locator("[data-project-card], .project-card").count()) === 3, "home: three project cards");

    await page.locator("[data-theme-toggle]").first().click();
    check((await page.getAttribute("html", "data-theme")) === "dark", "theme: toggles to dark");
    check((await page.evaluate(() => localStorage.getItem("paper-glass-theme"))) === "dark", "theme: choice is persisted");
    check((await page.getAttribute('meta[name="theme-color"]', "content")) === "#08080a", "theme: meta theme-color follows dark");
    await page.reload({ waitUntil: "networkidle" });
    await wait(page, 400);
    check((await page.getAttribute("html", "data-theme")) === "dark", "theme: persisted choice survives reload");
    await page.locator("[data-theme-toggle]").first().click();
    check((await page.getAttribute("html", "data-theme")) === "light", "theme: toggles back to light");

    const articleItem = page.locator(".nav-item.has-dropdown").first();
    const articleCaret = articleItem.locator(".nav-caret");
    await articleCaret.click();
    await wait(page, 350);
    check(await articleItem.evaluate((el) => el.classList.contains("is-open")), "nav: clicking caret opens 文章 menu");
    check((await articleCaret.getAttribute("aria-expanded")) === "true", "nav: 文章 aria-expanded is true");
    check((await articleItem.locator(".nav-dropdown a").count()) === 7, "nav: 文章 menu has seven entries");
    await page.keyboard.press("Escape");
    await wait(page, 250);
    check(!(await articleItem.evaluate((el) => el.classList.contains("is-open"))), "nav: Escape closes menu");
    check((await articleCaret.getAttribute("aria-expanded")) === "false", "nav: Escape resets aria-expanded");
    await page.mouse.move(360, 520);
    await wait(page, 250);
    await articleItem.hover();
    await wait(page, 300);
    check(await articleItem.evaluate((el) => el.classList.contains("is-open")), "nav: hover opens menu");
    await page.mouse.move(360, 420);
    await wait(page, 400);
    check(!(await articleItem.evaluate((el) => el.classList.contains("is-open"))), "nav: leaving closes the hover menu");

    const recordItem = page.locator(".nav-item.has-dropdown").nth(1);
    await recordItem.locator(".nav-caret").click();
    await wait(page, 300);
    check((await recordItem.locator(".nav-dropdown a").count()) === 3, "nav: 记录 menu has three entries");
    await page.keyboard.press("Escape");
    await wait(page, 200);

    // search: Pagefind + manifest
    await page.keyboard.press("/");
    await wait(page, 600);
    check(await page.locator("[data-search-layer]").isVisible(), "search: '/' opens overlay");
    check(await page.evaluate(() => document.activeElement?.matches("[data-search-input]")), "search: input focused");
    check((await page.locator(".search-result").count()) === 5, "search: empty query shows five suggestions");
    await clickSearchAndWait(page, "极简");
    await page
      .waitForFunction(() => document.querySelectorAll(".search-result-meta mark").length > 0, null, { timeout: 8000 })
      .catch(() => {});
    check((await page.locator(".search-result").count()) >= 1, "search: Chinese keyword 极简 returns results");
    check((await page.locator(".search-result-meta mark").count()) >= 1, "search: Pagefind highlights Chinese matches");
    await clickSearchAndWait(page, "日记");
    check((await page.locator(".search-result").count()) >= 7, "search: keyword 日记 returns entries and the diary page");
    await clickSearchAndWait(page, "backdrop-filter");
    check((await page.locator(".search-result").count()) >= 2, "search: technical keyword backdrop-filter returns results");
    await clickSearchAndWait(page, "不存在的关键词xyz");
    check((await page.locator(".search-empty").count()) === 1, "search: empty state for unmatched query");
    await page.keyboard.press("Escape");
    await wait(page, 250);
    check(!(await page.locator("[data-search-layer]").isVisible()), "search: Escape closes overlay");
    check((await page.evaluate(() => document.body.style.overflow)) === "", "search: body scroll restored");
    await page.keyboard.press("Control+K");
    await wait(page, 500);
    check(await page.locator("[data-search-layer]").isVisible(), "search: Ctrl+K opens overlay");
    await page.locator(".search-scrim").click({ position: { x: 30, y: 30 } });
    await wait(page, 250);
    check(!(await page.locator("[data-search-layer]").isVisible()), "search: scrim closes overlay");
    await context.close();
  }

  /* ---------------- navigation via dropdowns ---------------- */
  {
    const { context, page } = await makePage("");
    const articleItem = page.locator(".nav-item.has-dropdown").first();
    await articleItem.locator(".nav-caret").click();
    await wait(page, 300);
    await articleItem.locator('[data-dropdown-menu] a[href*="?type=diary"]').click();
    await page.waitForLoadState("networkidle");
    await wait(page, 700);
    check(page.url().includes("/writing/?type=diary"), "nav: 日记 link navigates to filtered writing");
    check((await page.locator(".type-tab.is-active").innerText()).startsWith("日记"), "writing: query type=diary activates 日记 tab");
    check((await page.locator(".article-row:visible").count()) === 7, "writing: diary filter shows seven entries");
    check((await page.locator('#menu-articles a[href*="?type=diary"]').getAttribute("aria-current")) === "page", "nav: active query item is marked in dropdown");
    check((await page.locator(".search-trigger").count()) === 1, "writing: toolbar search is available");

    const recordItem = page.locator(".nav-item.has-dropdown").nth(1);
    await recordItem.locator(".nav-caret").click();
    await wait(page, 300);
    await recordItem.locator('[data-dropdown-menu] a[href*="#calendar"]').click();
    await page.waitForLoadState("networkidle");
    await wait(page, 700);
    check(page.url().endsWith("/activity/#calendar"), "nav: 日历 link navigates to activity#calendar");
    check((await page.locator(".page-title").innerText()).includes("记录"), "activity: page renders after dropdown navigation");
    check((await page.locator("#calendar .cal-day").count()) >= 28, "activity: calendar exists at #calendar");
    await context.close();
  }

  /* ---------------- writing hub: filters, pagination, rail, calendar ---------------- */
  {
    const { context, page } = await makePage("writing/");
    check((await page.locator(".article-row:visible").count()) === 8, "writing: first page shows eight entries");
    check((await page.locator("[data-result-count]").innerText()) === "共 24 条记录", "writing: total count is 24");
    check((await page.locator(".type-tab").count()) === 5, "writing: five type tabs render");
    check((await page.locator(".category-chip").count()) === 5, "writing: five category chips render");
    check((await page.locator(".pagination .page-num").count()) === 3, "writing: three pages of entries");
    check((await page.locator(".article-row .type-tile").count()) > 0, "writing: entries without covers use type tiles");
    check((await page.locator(".writing-rail .record-card").count()) === 1, "writing: rail calendar renders");
    check((await page.locator(".rail-cats a").count()) === 4, "writing: four rail category links");
    check((await page.locator(".rail-tags a").count()) === 12, "writing: top twelve tags in rail");
    check((await page.locator(".cal-day").count()) >= 28, "writing: rail calendar days render");
    check((await page.locator(".cal-selected").innerText()).includes("十二月的一个普通下午"), "writing: calendar selects latest entry in month");

    await page.locator('[data-type-value="diary"]').click();
    await wait(page, 350);
    check((await page.locator(".article-row:visible").count()) === 7, "writing: 日记 tab shows seven entries");
    check((await page.locator("[data-result-count]").innerText()) === "共 7 条记录", "writing: count updates after type filter");
    check(page.url().includes("type=diary"), "writing: type filter updates URL");
    await page.locator('[data-category-value="tech"]').click();
    await wait(page, 350);
    check((await page.locator(".article-row:visible").count()) === 0, "writing: combined filters can yield zero results");
    check(await page.locator("[data-writing-empty]").isVisible(), "writing: empty state appears");
    await page.locator('[data-type-value=""]').click();
    await wait(page, 350);
    check((await page.locator(".article-row:visible").count()) === 7, "writing: 技术 category shows seven entries");
    await page.locator('[data-category-value=""]').click();
    await wait(page, 350);
    check((await page.locator(".article-row:visible").count()) === 8, "writing: clearing filters restores first page");
    await page.locator('.page-num[data-page="2"]').click();
    await wait(page, 650);
    check(page.url().includes("page=2"), "writing: pagination updates URL");
    check((await page.locator(".page-num.is-active").innerText()) === "2", "writing: page 2 is active");
    check((await page.locator(".article-row:visible").count()) === 8, "writing: page 2 shows eight entries");
    await page.locator('.page-num[data-page="1"]').click();
    await wait(page, 500);

    await page.locator('.cal-day[data-cal-date="2026-12-18"]').click();
    await wait(page, 300);
    check((await page.locator(".cal-selected").innerText()).includes("把复杂留给自己"), "writing: calendar date shows its entry");
    await page.locator("[data-cal-next]").click();
    await wait(page, 300);
    check((await page.locator(".cal-month").innerText()).includes("2027 年 1 月"), "writing: calendar next-month works");
    await page.locator("[data-cal-prev]").click();
    await wait(page, 300);
    await page.locator(".search-trigger").click();
    await wait(page, 350);
    check(await page.locator("[data-search-layer]").isVisible(), "writing: toolbar search opens overlay");
    await page.keyboard.press("Escape");
    await wait(page, 200);

    await page.goto(base + "writing/?tag=" + encodeURIComponent("CSS"), { waitUntil: "networkidle" });
    await wait(page, 700);
    check((await page.locator("[data-active-tag]").isVisible()) && (await page.locator("[data-active-tag]").innerText()).includes("CSS"), "writing: tag query shows active tag filter");
    check((await page.locator(".article-row:visible").count()) === 3, "writing: CSS tag filter shows three entries");
    await page.locator("[data-active-tag]").click();
    await wait(page, 350);
    check((await page.locator(".article-row:visible").count()) === 8, "writing: clearing tag filter restores list");
    check(!(await page.locator("[data-active-tag]").isVisible()), "writing: active tag clears");
    await context.close();
  }

  /* ---------------- article ---------------- */
  {
    const { context, page } = await makePage("writing/simple-for-users/");
    check((await page.locator("h1").count()) === 1, "post: exactly one h1");
    check((await page.locator(".article-body h2").count()) === 4, "post: four content sections exist");
    check((await page.locator(".toc a").count()) === 4, "post: desktop TOC exposes four links");
    check((await page.locator(".article-tags a.tag").count()) === 3, "post: tags link to filtered writing");
    check((await page.locator(".article-body .code-block").count()) === 1, "post: code block is decorated");
    check((await page.locator(".article-body .copy-btn").count()) === 1, "post: code copy button exists");
    const codeColors = await page.locator(".article-body .astro-code span[style]").evaluateAll((nodes) =>
      nodes.map((node) => getComputedStyle(node).color)
    );
    const colored = codeColors.some((color) => {
      const parts = color.match(/\d+/g)?.map(Number) || [];
      return parts.length >= 3 && Math.max(parts[0], parts[1], parts[2]) - Math.min(parts[0], parts[1], parts[2]) > 22;
    });
    check(codeColors.length > 5 && !colored, "post: syntax colours stay in the grey palette");
    const lineHeight = await page.locator(".article-body .code-block .line").first().evaluate((el) => el.getBoundingClientRect().height);
    check(lineHeight > 18 && lineHeight < 30, "post: code lines use the intended rhythm");

    await page.locator(".article-body h2").nth(1).scrollIntoViewIfNeeded();
    await wait(page, 600);
    const progress = await page.locator("[data-reading-progress]").evaluate((el) => getComputedStyle(el).transform);
    check(progress !== "matrix(1, 0, 0, 1, 0, 0)" && progress !== "none", "post: reading progress advances");
    check((await page.locator(".toc a.is-active").count()) === 1, "post: TOC scrollspy marks one section");
    await page.evaluate(() => window.scrollTo(0, 2200));
    await wait(page, 500);
    const asideTop = await page.locator(".article-aside").evaluate((el) => el.getBoundingClientRect().top);
    check(asideTop > 80 && asideTop < 140, "post: TOC stays sticky while reading");

    const copyButton = page.locator("[data-copy]");
    await copyButton.scrollIntoViewIfNeeded();
    await wait(page, 350);
    await copyButton.click();
    await wait(page, 300);
    check((await page.locator("[data-copy-label]").innerText()) === "已复制", "post: copy button gives feedback");
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await wait(page, 800);
    check((await page.locator(".post-nav-card").count()) === 2, "post: previous/next cards render");
    await context.close();
  }

  /* ---------------- activity ---------------- */
  {
    const { context, page } = await makePage("activity/");
    const pageActivity = await page.evaluate(() => JSON.parse(document.getElementById("page-data").textContent).activity);
    check((await page.locator(".stat-card").count()) === 4, "activity: four stat cards");
    const shownStats = (await page.locator(".stat-value").allInnerTexts()).map(Number);
    check(
      shownStats.join(",") ===
        [pageActivity.stats.published, pageActivity.stats.activeDays, pageActivity.stats.longest, pageActivity.stats.categories].join(",") &&
        pageActivity.stats.published === 24 &&
        pageActivity.stats.activeDays >= 22 &&
        pageActivity.stats.longest >= 3 &&
        pageActivity.stats.categories === 4,
      "activity: stats match embedded content + contribution data"
    );
    check((await page.locator(".heat-cell[data-date]").count()) === 365, "activity: full-year heatmap renders");
    check((await page.locator(".heat-months span").count()) >= 11, "activity: heatmap has month labels");
    const summary2026 = await page.locator(".heat-summary").innerText();
    check((await page.locator(".recent-list .archive-row").count()) === 5, "activity: recent list shows five entries");
    check((await page.locator("#calendar .cal-day").count()) >= 28, "activity: calendar renders in #calendar");
    check((await page.locator("#heatmap .heat-cell[data-date]").count()) === 365, "activity: heatmap renders in #heatmap");
    const cell = page.locator('.heat-cell[data-date="2026-09-16"]');
    await cell.scrollIntoViewIfNeeded();
    await cell.hover();
    await wait(page, 300);
    check((await page.locator(".heat-tooltip").isVisible()) && (await page.locator(".heat-tooltip").innerText()).includes("09.16"), "activity: heatmap tooltip appears on hover");
    await page.locator('[data-heat-year="2025"]').click();
    await wait(page, 500);
    check((await page.locator(".heat-year.is-active").innerText()) === "2025", "activity: year switch activates 2025");
    check((await page.locator(".heat-cell[data-date]").count()) === 365, "activity: 2025 heatmap renders 365 days");
    const summary2025 = await page.locator(".heat-summary").innerText();
    check(
      summary2026.includes(`共 ${pageActivity.yearStats["2026"].total} 次活跃`) &&
        summary2025.includes(`共 ${pageActivity.yearStats["2025"].total} 次活跃`),
      "activity: heatmap summaries match embedded year data"
    );
    await page.locator('[data-heat-year="2026"]').click();
    await wait(page, 400);
    await page.locator('.cal-day[data-cal-date="2026-12-18"]').click();
    await wait(page, 300);
    check((await page.locator("#calendar .cal-selected").innerText()).includes("把复杂留给自己"), "activity: selecting calendar date shows entry");
    await page.locator("#calendar [data-cal-prev]").click();
    await wait(page, 300);
    check((await page.locator("#calendar .cal-month").innerText()).includes("2026 年 11 月"), "activity: calendar month navigation works");
    await context.close();
  }

  /* ---------------- categories, archive, tags ---------------- */
  {
    const { context, page } = await makePage("categories/");
    check((await page.locator(".category-card").count()) === 4, "categories: four category cards");
    check((await page.locator(".category-name").allInnerTexts()).join(",") === "技术,设计,生活,阅读", "categories: names render");
    check((await page.locator(".category-latest-title").count()) === 8, "categories: latest entries render");
    const design = page.locator(".category-card").filter({ has: page.locator(".category-name", { hasText: "设计" }) });
    await design.click();
    await page.waitForLoadState("networkidle");
    await wait(page, 600);
    check(page.url().includes("/writing/?category=design"), "categories: card links to filtered writing");
    check((await page.locator(".article-row:visible").count()) === 5, "categories: design filter shows five entries");
    await context.close();
  }
  {
    const { context, page } = await makePage("archive/");
    check((await page.locator(".archive-year").count()) === 2, "archive: groups entries into two years");
    check((await page.locator(".archive-row").count()) === 24, "archive: all 24 entries render");
    check((await page.locator(".archive-year-head h2").allInnerTexts()).join(",") === "2026,2025", "archive: years sort newest first");
    await context.close();
  }
  {
    const { context, page } = await makePage("tags/");
    check((await page.locator(".tag-index-item").count()) === 43, "tags: all 43 tags render");
    const cssTag = page.locator(".tag-index-item").filter({ has: page.locator("span:first-child", { hasText: /^CSS$/ }) });
    check((await cssTag.count()) === 1, "tags: exact CSS tag exists");
    await cssTag.click();
    await page.waitForLoadState("networkidle");
    await wait(page, 600);
    check(page.url().includes("writing/?tag=CSS"), "tags: tag link goes to filtered writing");
    check((await page.locator(".article-row:visible").count()) === 3, "tags: CSS tag shows three entries");
    await context.close();
  }

  /* ---------------- projects, about, 404 ---------------- */
  {
    const { context, page } = await makePage("projects/");
    check((await page.locator(".projects-grid .project-card").count()) === 3, "projects: three project cards");
    check((await page.locator(".more-card").count()) === 1, "projects: GitHub more tile renders");
    await context.close();
  }
  {
    const { context, page } = await makePage("projects/lumen/");
    check((await page.locator("h1").innerText()) === "Lumen", "project detail: Lumen h1 renders");
    check((await page.locator(".project-detail .article-body h2").count()) >= 1, "project detail: markdown body renders");
    check((await page.locator(".project-detail .article-tags .tag").count()) === 2, "project detail: tags render");
    check((await page.locator(".back-link").getAttribute("href")).endsWith("/projects/"), "project detail: back link returns to projects");
    check((await page.locator(".post-nav-card").count()) === 1, "project detail: next-project card renders");
    await context.close();
  }
  {
    const { context, page } = await makePage("about/");
    check((await page.locator(".fact-card").count()) === 3, "about: three fact cards");
    check((await page.locator(".about-photo img").getAttribute("alt")) !== "", "about: portrait has alt text");
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await wait(page, 1000);
    check((await page.locator(".contact-panel").evaluate((el) => getComputedStyle(el).opacity)) === "1", "about: contact panel reveals on scroll");
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    const res = await page.goto(base + "404.html", { waitUntil: "networkidle" });
    check((await page.locator("h1").count()) === 1, "404: one h1");
    check(res.status() === 200, "404: static page is served");
    check((await page.locator(".not-found .btn").getAttribute("href")) === basePath, "404: home button returns to the homepage");
    await context.close();
  }

  /* ---------------- mobile ---------------- */
  {
    const { context, page } = await makePage("", { width: 390, height: 844 });
    check((await page.evaluate(() => document.documentElement.scrollWidth)) === 390, "mobile: no horizontal overflow on home");
    await page.locator("[data-menu-toggle]").click();
    await wait(page, 500);
    check(await page.locator("[data-mobile-menu]").isVisible(), "mobile: menu sheet opens");
    check((await page.locator(".mobile-menu-group").count()) === 2, "mobile: menu includes 文章 and 记录 groups");
    check((await page.locator(".mobile-menu-sub a").count()) === 10, "mobile: menu exposes ten sub-links");
    check((await page.locator("[data-menu-toggle]").getAttribute("aria-expanded")) === "true", "mobile: aria-expanded updates");
    check((await page.evaluate(() => document.body.style.overflow)) === "hidden", "mobile: background scroll locks");
    await page.locator('.mobile-menu-sub a[href*="?type=essay"]').click();
    await page.waitForLoadState("networkidle");
    await wait(page, 700);
    check(page.url().includes("?type=essay"), "mobile: menu sub-link navigates to essays");
    check((await page.locator(".article-row:visible").count()) === 5, "mobile: essays filter shows five entries");
    check((await page.evaluate(() => document.documentElement.scrollWidth)) === 390, "mobile: no horizontal overflow on writing");
    check(!(await page.locator(".writing-rail").isVisible()), "mobile: writing rail is hidden");
    await page.locator("[data-search-open]").first().click();
    await wait(page, 500);
    check(await page.locator(".search-panel").isVisible(), "mobile: search overlay fits viewport");
    await page.keyboard.press("Escape");
    await context.close();
  }
  {
    const { context, page } = await makePage("activity/", { width: 390, height: 844 });
    check((await page.evaluate(() => document.documentElement.scrollWidth)) === 390, "mobile: no horizontal overflow on activity");
    check(await page.locator(".stat-grid").isVisible(), "mobile: stat cards render");
    const scrollable = await page.locator(".heatmap").first().evaluate((el) => {
      const box = el.querySelector(".heat-scroll");
      return box.scrollWidth > box.clientWidth;
    });
    check(scrollable, "mobile: heatmap scrolls horizontally inside its card");
    check(await page.locator("#calendar").isVisible(), "mobile: calendar section is reachable");
    await context.close();
  }
  {
    const { context, page } = await makePage("writing/simple-for-users/", { width: 390, height: 844 });
    check((await page.evaluate(() => document.documentElement.scrollWidth)) === 390, "mobile: no horizontal overflow on article");
    check(await page.locator(".toc-mobile").isVisible(), "mobile: TOC is available in the article");
    await context.close();
  }
  {
    const { context, page } = await makePage("about/", { width: 390, height: 844 });
    check((await page.evaluate(() => document.documentElement.scrollWidth)) === 390, "mobile: no horizontal overflow on about");
    await context.close();
  }

  /* ---------------- links + document basics ---------------- */
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    const pages = [
      "",
      "writing/",
      "writing/simple-for-users/",
      "categories/",
      "projects/",
      "projects/lumen/",
      "activity/",
      "archive/",
      "tags/",
      "about/"
    ];
    const hrefs = new Set();
    const srcs = new Set();
    for (const p of pages) {
      await page.goto(base + p, { waitUntil: "networkidle" });
      await wait(page, 350);
      const found = await page.evaluate(() => ({
        links: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")),
        media: [...document.querySelectorAll("img[src], link[href], script[src]")].map((el) => el.getAttribute("src") || el.getAttribute("href"))
      }));
      found.links
        .filter((href) => href && !/^(https?:|mailto:|tel:|#)/.test(href))
        .forEach((href) => hrefs.add(href.split("#")[0]));
      found.media
        .filter((href) => href && !/^(https?:|data:)/.test(href))
        .forEach((href) => srcs.add(href.split("#")[0]));
      const basics = await page.evaluate(() => ({
        lang: document.documentElement.lang,
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.getAttribute("content") || "",
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") || "",
        h1: document.querySelectorAll("h1").length,
        noAlt: [...document.querySelectorAll("img")].filter((img) => !img.hasAttribute("alt")).length,
        unnamedButtons: [...document.querySelectorAll("button")].filter(
          (b) => b.offsetParent !== null && !b.innerText.trim() && !b.getAttribute("aria-label")
        ).length,
        ids: [...document.querySelectorAll("[id]")].map((el) => el.id),
        badLinks: [...document.querySelectorAll('a[href$=".html"], a[href*=".html?"]')].map((a) => a.getAttribute("href"))
      }));
      const label = p || "home";
      check(basics.lang === "zh-CN" && basics.title.length > 0, `${label}: lang + title set`);
      check(basics.description.length > 0, `${label}: meta description set`);
      check(basics.canonical.startsWith("http") && basics.canonical.endsWith(p === "" ? basePath : `${basePath}${p}`), `${label}: canonical URL matches page`);
      check(basics.h1 === 1, `${label}: one h1`);
      check(basics.noAlt === 0, `${label}: all images have alt`);
      check(basics.unnamedButtons === 0, `${label}: all visible icon buttons are named`);
      check(new Set(basics.ids).size === basics.ids.length, `${label}: no duplicate ids`);
      check(basics.badLinks.length === 0, `${label}: no legacy .html links remain`);
    }
    let bad = 0;
    for (const href of [...hrefs, ...srcs]) {
      const target = new URL(href, base).href;
      if (!target.startsWith(base)) continue;
      const response = await page.request.get(target);
      if (response.status() !== 200) {
        bad += 1;
        check(false, `links: ${href} returned ${response.status()}`);
      }
    }
    check(bad === 0 && hrefs.size > 20 && srcs.size > 5, `links: checked ${hrefs.size} pages + ${srcs.size} assets`);
    await context.close();
  }

  /* ---------------- dark mode visual sanity ---------------- */
  {
    const { context, page } = await makePage("activity/", { width: 1440, height: 1000 }, { theme: "dark" });
    check((await page.getAttribute("html", "data-theme")) === "dark", "dark: activity page boots in dark theme");
    check((await page.locator(".heat-cell.l1").first().evaluate((el) => getComputedStyle(el).backgroundColor)) === "rgb(46, 46, 53)", "dark: heatmap uses dark-palette cells");
    await context.close();
  }
} catch (error) {
  failures.push("Unhandled test error: " + (error?.stack || error));
  console.error(error);
} finally {
  await browser.close().catch(() => {});
  server.child.kill();
}

console.log(`\n${passes} checks passed, ${failures.length} failed.`);
if (consoleIssues.length) {
  console.log("Console/network issues:");
  [...new Set(consoleIssues)].forEach((issue) => console.log("  " + issue));
} else {
  console.log("No console errors, page errors or failed requests.");
}
if (failures.length) {
  console.log("FAILURES:");
  failures.forEach((failure) => console.log("  - " + failure));
  process.exitCode = 1;
}
