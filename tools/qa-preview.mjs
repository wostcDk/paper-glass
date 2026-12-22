// Interaction + accessibility + link checks for the v2 design preview.
import { chromium } from "file:///E:/项目/个人网站-2/.research/Firefly-master/node_modules/.pnpm/playwright-core@1.65.1/node_modules/playwright-core/index.mjs";

const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const base = "http://127.0.0.1:4173/";
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const failures = [];
const consoleIssues = [];
let passes = 0;

function check(condition, message) {
  if (condition) {
    passes += 1;
    console.log("PASS " + message);
  } else {
    failures.push(message);
    console.log("FAIL " + message);
  }
}

async function makePage(path, viewport = { width: 1440, height: 1000 }, options = {}) {
  const context = await browser.newContext({ viewport, colorScheme: options.theme || "light" });
  const page = await context.newPage();
  page.on("console", (message) => {
    if (message.type() === "error") consoleIssues.push(`${path}: console: ${message.text()}`);
  });
  page.on("pageerror", (error) => consoleIssues.push(`${path}: pageerror: ${error.message}`));
  page.on("requestfailed", (request) => consoleIssues.push(`${path}: requestfailed: ${request.url()}`));
  await page.goto(base + path, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1100);
  return { context, page };
}

const wait = (page, ms = 300) => page.waitForTimeout(ms);

/* ---------------- home: theme, search, dropdown, records ---------------- */
{
  const { context, page } = await makePage("index.html");
  check((await page.getAttribute("html", "data-theme")) === "light", "home: initial theme is light");
  check((await page.locator("[data-home-recent] .post-row").count()) === 3, "home: three recent entries render");
  check((await page.locator("[data-home-recent] .post-type").count()) === 3, "home: recent entries show type + category");
  check((await page.locator(".record-quick .quick-stat").count()) === 4, "home: four quick stats render");
  check((await page.locator("[data-heatmap-card] .heat-cell[data-date]").count()) > 300, "home: heatmap renders a full year of cells");
  check((await page.locator("[data-heatmap-card] .heat-months span").count()) >= 11, "home: heatmap has month labels");

  await page.locator("[data-theme-toggle]").first().click();
  check((await page.getAttribute("html", "data-theme")) === "dark", "home: theme toggle switches to dark");
  check((await page.evaluate(() => localStorage.getItem("paper-glass-theme"))) === "dark", "home: theme choice is persisted");
  await page.locator("[data-theme-toggle]").first().click();
  check((await page.getAttribute("html", "data-theme")) === "light", "home: theme toggle switches back to light");

  // dropdown: keyboard/hover/aria
  const articleItem = page.locator(".nav-item.has-dropdown").first();
  const articleCaret = articleItem.locator(".nav-caret");
  await articleCaret.click();
  await wait(page);
  check(await articleItem.evaluate((el) => el.classList.contains("is-open")), "nav: clicking caret opens 文章 dropdown");
  check((await articleCaret.getAttribute("aria-expanded")) === "true", "nav: dropdown exposes aria-expanded");
  check((await articleItem.locator(".nav-dropdown a").count()) === 7, "nav: 文章 dropdown exposes seven entries");
  await page.keyboard.press("Escape");
  await wait(page, 200);
  check(!(await articleItem.evaluate((el) => el.classList.contains("is-open"))), "nav: Escape closes dropdown");
  check((await articleCaret.getAttribute("aria-expanded")) === "false", "nav: Escape resets aria-expanded");
  await page.mouse.move(400, 500);
  await wait(page, 250);
  await articleItem.hover();
  await wait(page);
  check(await articleItem.evaluate((el) => el.classList.contains("is-open")), "nav: hover opens dropdown");
  await page.mouse.move(400, 400);
  await wait(page, 350);
  check(!(await articleItem.evaluate((el) => el.classList.contains("is-open"))), "nav: mouse leave closes dropdown");

  // search
  await page.keyboard.press("/");
  await wait(page);
  check(await page.locator("[data-search-layer]").isVisible(), "search: '/' opens overlay");
  check(await page.evaluate(() => document.activeElement?.matches("[data-search-input]")), "search: input receives focus");
  check((await page.locator(".search-result").count()) === 5, "search: empty query shows five suggestions");
  await page.fill("[data-search-input]", "极简");
  await wait(page, 250);
  check((await page.locator(".search-result").count()) >= 1, "search: Chinese keyword finds entries");
  await page.fill("[data-search-input]", "不存在的关键词xyz");
  await wait(page, 250);
  check((await page.locator(".search-empty").count()) === 1, "search: no-results state is shown");
  await page.keyboard.press("Escape");
  await wait(page, 200);
  check(!(await page.locator("[data-search-layer]").isVisible()), "search: Escape closes overlay");
  check((await page.evaluate(() => document.body.style.overflow)) === "", "search: body scroll is restored after close");
  await page.keyboard.press("Control+K");
  await wait(page);
  check(await page.locator("[data-search-layer]").isVisible(), "search: Ctrl+K opens overlay");
  await page.fill("[data-search-input]", "日记");
  await wait(page, 250);
  check((await page.locator(".search-result").count()) >= 1, "search: keyword '日记' returns results");
  await page.keyboard.press("ArrowDown");
  check((await page.locator(".search-result.is-active").count()) === 1, "search: arrow keys move active result");
  await page.locator(".search-scrim").click({ position: { x: 40, y: 40 } });
  await wait(page, 200);
  check(!(await page.locator("[data-search-layer]").isVisible()), "search: clicking scrim closes overlay");
  await context.close();
}

/* ---------------- dropdown navigation ---------------- */
{
  const { context, page } = await makePage("index.html");
  const articleItem = page.locator(".nav-item.has-dropdown").first();
  await articleItem.hover();
  await wait(page, 350);
  await articleItem.locator('[data-dropdown-menu] a[href="writing.html?type=diary"]').click();
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(800);
  check(page.url().includes("writing.html?type=diary"), "nav: dropdown link navigates to diary filter");
  check((await page.locator(".type-tab.is-active").innerText()).startsWith("日记"), "writing: URL type=diary activates 日记 tab");
  check((await page.locator(".article-row").count()) === 7, "writing: diary filter shows seven entries");

  const recordItem = page.locator(".nav-item.has-dropdown").nth(1);
  await recordItem.hover();
  await wait(page, 350);
  check((await recordItem.locator(".nav-dropdown a").count()) === 3, "nav: 记录 dropdown exposes three entries");
  await recordItem.locator('[data-dropdown-menu] a[href="activity.html#calendar"]').click();
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(900);
  check(page.url().endsWith("activity.html#calendar"), "nav: dropdown link navigates to record calendar");
  check((await page.locator(".page-title").innerText()).includes("记录"), "activity: page renders after dropdown navigation");
  check((await page.locator("h2, h3").filter({ hasText: "日历" }).count()) >= 1, "activity: calendar card exists at #calendar");
  await context.close();
}

/* ---------------- writing filters & pagination ---------------- */
{
  const { context, page } = await makePage("writing.html");
  check((await page.locator(".article-row").count()) === 8, "writing: first page shows eight entries");
  check((await page.locator("[data-result-count]").innerText()) === "共 24 条记录", "writing: total count is 24");
  check((await page.locator(".type-tab").count()) === 5, "writing: five type tabs render");
  check((await page.locator(".category-chip").count()) === 5, "writing: five category chips render");
  check((await page.locator(".pagination .page-num").count()) === 3, "writing: pagination exposes three pages");
  check((await page.locator("[data-writing-list] .type-tile").count()) > 0, "writing: entries without covers use type tiles");
  check((await page.locator(".writing-rail .record-card").count()) === 1, "writing: rail calendar renders");
  check((await page.locator(".rail-cats a").count()) === 4, "writing: rail categories render");
  check((await page.locator(".rail-tags a").count()) === 12, "writing: top tags render in rail");
  check((await page.locator(".cal-day").count()) >= 28, "writing: calendar days render");

  await page.locator('[data-type-value="diary"]').click();
  await wait(page);
  check((await page.locator(".article-row").count()) === 7, "writing: 日记 tab shows seven entries");
  check((await page.locator("[data-result-count]").innerText()) === "共 7 条记录", "writing: result count updates after type filter");
  check(page.url().includes("type=diary"), "writing: type filter updates URL");
  await page.locator('[data-category-value="tech"]').click();
  await wait(page);
  check((await page.locator(".article-row:visible").count()) === 0, "writing: combined filters can produce zero results");
  check(await page.locator("[data-writing-empty]").isVisible(), "writing: empty state appears for zero results");
  await page.locator('[data-type-value=""]').click();
  await wait(page);
  check((await page.locator(".article-row").count()) === 7, "writing: 技术 category shows seven entries");
  await page.locator('[data-category-value=""]').click();
  await wait(page);
  check((await page.locator(".article-row").count()) === 8, "writing: clearing filters restores first page");
  await page.locator('.page-num[data-page="2"]').click();
  await wait(page, 500);
  check(page.url().includes("page=2"), "writing: pagination updates URL");
  check((await page.locator(".page-num.is-active").innerText()) === "2", "writing: page 2 is active");
  check((await page.locator(".article-row").count()) === 8, "writing: page 2 shows eight entries");
  await page.locator('.page-num[data-page="1"]').click();
  await wait(page, 400);

  // calendar inside rail
  check((await page.locator(".cal-selected").innerText()).includes("十二月的一个普通下午"), "calendar: latest entry in month is selected by default");
  await page.locator('.cal-day[data-cal-date="2026-12-18"]').click();
  await wait(page);
  check((await page.locator(".cal-selected").innerText()).includes("把复杂留给自己"), "calendar: clicking a date shows its entry");
  await page.locator("[data-cal-next]").click();
  await wait(page);
  check((await page.locator(".cal-month").innerText()).includes("2027 年 1 月"), "calendar: next month navigation works");
  await page.locator("[data-cal-prev]").click();
  await wait(page);

  await page.locator(".search-trigger").click();
  await wait(page);
  check(await page.locator("[data-search-layer]").isVisible(), "writing: toolbar search opens overlay");
  await page.keyboard.press("Escape");

  await page.goto(base + "writing.html?tag=" + encodeURIComponent("CSS"), { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  check((await page.locator("[data-active-tag]").isVisible()) && (await page.locator("[data-active-tag]").innerText()).includes("CSS"), "writing: tag query shows active tag filter");
  check((await page.locator(".article-row").count()) === 3, "writing: CSS tag filter shows three entries");
  await page.locator("[data-active-tag]").click();
  await wait(page);
  check((await page.locator(".article-row").count()) === 8, "writing: clearing tag filter restores list");
  check(!(await page.locator("[data-active-tag]").isVisible()), "writing: active tag clears");
  await context.close();
}

/* ---------------- article ---------------- */
{
  const { context, page } = await makePage("post.html");
  check((await page.locator("h1").count()) === 1, "post: exactly one h1");
  check((await page.locator(".article-body h2").count()) === 4, "post: four TOC sections exist");
  check((await page.locator(".toc a").count()) === 4, "post: desktop TOC has four links");
  check((await page.locator(".article-tags a.tag").count()) === 3, "post: tags link to filtered writing");
  await page.evaluate(() => document.querySelector("#defaults").scrollIntoView({ block: "start" }));
  await page.waitForTimeout(700);
  check((await page.locator(".toc a.is-active").getAttribute("href")) === "#defaults", "post: TOC scrollspy follows scroll");
  const progress = await page.locator("[data-reading-progress]").evaluate((el) => getComputedStyle(el).transform);
  check(progress !== "matrix(1, 0, 0, 1, 0, 0)" && progress !== "none", "post: reading progress advances");
  const copyButton = page.locator("[data-copy]");
  await copyButton.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await copyButton.click();
  await page.waitForTimeout(300);
  check((await page.locator("[data-copy-label]").innerText()) === "已复制", "post: code copy gives feedback");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(900);
  check((await page.locator(".post-nav-card").count()) === 2, "post: previous/next cards render");
  await context.close();
}

/* ---------------- projects / about / categories / archive / tags ---------------- */
{
  const { context, page } = await makePage("projects.html");
  check((await page.locator(".projects-grid .project-card").count()) === 3, "projects: three case samples render");
  check((await page.locator(".more-card").count()) === 1, "projects: GitHub more tile renders");
  await context.close();
}
{
  const { context, page } = await makePage("about.html");
  check((await page.locator(".fact-card").count()) === 3, "about: three fact cards render");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(1200);
  check((await page.locator(".contact-panel").evaluate((el) => getComputedStyle(el).opacity)) === "1", "about: contact panel reveals on scroll");
  check((await page.locator(".about-photo img").getAttribute("alt")) !== "", "about: portrait image has alt text");
  await context.close();
}
{
  const { context, page } = await makePage("categories.html");
  check((await page.locator(".category-card").count()) === 4, "categories: four category cards render");
  check((await page.locator(".category-name").allInnerTexts()).join(",") === "技术,设计,生活,阅读", "categories: category names render");
  check((await page.locator(".category-latest-title").count()) === 8, "categories: latest entries render with safe truncation");
  check((await page.locator(".category-card").first().getAttribute("href")) === "writing.html?category=tech", "categories: cards link to filtered writing");
  await context.close();
}
{
  const { context, page } = await makePage("archive.html");
  check((await page.locator(".archive-year").count()) === 2, "archive: groups entries into two years");
  check((await page.locator(".archive-row").count()) === 24, "archive: all 24 entries render");
  check((await page.locator(".archive-year-head h2").allInnerTexts()).join(",") === "2026,2025", "archive: years sort newest first");
  await context.close();
}
{
  const { context, page } = await makePage("tags.html");
  check((await page.locator(".tag-index-item").count()) === 43, "tags: all 43 tags render");
  const designTag = page.locator(".tag-index-item").filter({ has: page.locator("span:first-child", { hasText: /^设计$/ }) });
  check((await designTag.count()) === 1, "tags: exact tag match available");
  await designTag.click();
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(800);
  check(page.url().includes("writing.html?tag="), "tags: tag links to filtered writing");
  check((await page.locator(".article-row").count()) === 3, "tags: 设计 tag shows three entries in writing");
  await context.close();
}

/* ---------------- activity ---------------- */
{
  const { context, page } = await makePage("activity.html");
  check((await page.locator(".stat-card").count()) === 4, "activity: four stat cards render");
  check((await page.locator(".stat-value").first().innerText()) === "24", "activity: total records stat matches data");
  check((await page.locator(".heat-cell[data-date]").count()) >= 350, "activity: heatmap renders full year");
  check((await page.locator(".heat-months span").count()) >= 11, "activity: heatmap shows all months");
  check((await page.locator(".recent-list .archive-row").count()) === 5, "activity: recent list shows five entries");
  check((await page.locator("#calendar .cal-day").count()) >= 28, "activity: calendar renders in #calendar");
  check((await page.locator("#heatmap .heat-cell").count()) > 300, "activity: heatmap renders in #heatmap");
  const cell = page.locator('.heat-cell[data-date="2026-12-18"]');
  await cell.hover();
  await page.waitForTimeout(250);
  check((await page.locator(".heat-tooltip").isVisible()) && (await page.locator(".heat-tooltip").innerText()).includes("12.18"), "activity: heatmap tooltip appears on hover");
  await page.locator('[data-heat-year="2025"]').click();
  await page.waitForTimeout(350);
  check((await page.locator(".heat-year.is-active").innerText()) === "2025", "activity: heatmap year switch activates 2025");
  check((await page.locator(".heat-cell[data-date]").count()) === 365, "activity: 2025 heatmap renders 365 days");
  await page.locator(".cal-day[data-cal-date='2026-12-18']").click();
  await page.waitForTimeout(250);
  check((await page.locator("#calendar .cal-selected").innerText()).includes("把复杂留给自己"), "activity: selecting calendar date shows entry");
  await page.locator("#calendar [data-cal-prev]").click();
  await page.waitForTimeout(250);
  check((await page.locator("#calendar .cal-month").innerText()).includes("2026 年 11 月"), "activity: calendar month navigation works");
  await context.close();
}

/* ---------------- mobile ---------------- */
{
  const { context, page } = await makePage("index.html", { width: 390, height: 844 });
  check((await page.evaluate(() => document.documentElement.scrollWidth)) === 390, "mobile: no horizontal overflow on home");
  await page.locator("[data-menu-toggle]").click();
  await page.waitForTimeout(500);
  check(await page.locator("[data-mobile-menu]").isVisible(), "mobile: menu sheet opens");
  check((await page.locator(".mobile-menu-group").count()) === 2, "mobile: menu includes 文章 and 记录 groups");
  check((await page.locator(".mobile-menu-sub a").count()) === 10, "mobile: menu exposes ten sub-links");
  check((await page.locator("[data-menu-toggle]").getAttribute("aria-expanded")) === "true", "mobile: menu aria-expanded updates");
  check((await page.evaluate(() => document.body.style.overflow)) === "hidden", "mobile: background scroll locks while menu open");
  await page.locator('.mobile-menu-sub a[href="writing.html?type=essay"]').click();
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(700);
  check(page.url().includes("writing.html?type=essay"), "mobile: menu sub-link navigates to essays");
  check((await page.locator(".article-row").count()) === 5, "mobile: essays filter shows five entries");
  check((await page.evaluate(() => document.documentElement.scrollWidth)) === 390, "mobile: no horizontal overflow on writing");
  check(!(await page.locator(".writing-rail").isVisible()), "mobile: writing rail is hidden for focus");
  await page.locator("[data-search-open]").first().click();
  await page.waitForTimeout(350);
  check(await page.locator(".search-panel").isVisible(), "mobile: search overlay fits viewport");
  await page.keyboard.press("Escape");
  await context.close();
}
{
  const { context, page } = await makePage("activity.html", { width: 390, height: 844 });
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
  const { context, page } = await makePage("categories.html", { width: 390, height: 844 });
  check((await page.evaluate(() => document.documentElement.scrollWidth)) === 390, "mobile: no horizontal overflow on categories");
  await context.close();
}
{
  const { context, page } = await makePage("archive.html", { width: 390, height: 844 });
  check((await page.evaluate(() => document.documentElement.scrollWidth)) === 390, "mobile: no horizontal overflow on archive");
  await context.close();
}
{
  const { context, page } = await makePage("tags.html", { width: 390, height: 844 });
  check((await page.evaluate(() => document.documentElement.scrollWidth)) === 390, "mobile: no horizontal overflow on tags");
  await context.close();
}

/* ---------------- internal link check ---------------- */
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const hrefs = new Set();
  const srcs = new Set();
  const pages = ["index.html", "writing.html", "post.html", "projects.html", "about.html", "activity.html", "categories.html", "archive.html", "tags.html"];
  for (const p of pages) {
    await page.goto(base + p, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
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
  }
  let bad = 0;
  for (const href of [...hrefs, ...srcs]) {
    const response = await page.request.get(base + href);
    if (response.status() !== 200) {
      bad += 1;
      check(false, `links: ${href} returned ${response.status()}`);
    }
  }
  check(bad === 0 && hrefs.size > 0 && srcs.size > 0, `links: checked ${hrefs.size} pages + ${srcs.size} assets`);
  await context.close();
}

/* ---------------- document basics ---------------- */
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const pages = ["index.html", "writing.html", "post.html", "projects.html", "about.html", "activity.html", "categories.html", "archive.html", "tags.html"];
  for (const p of pages) {
    await page.goto(base + p, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    const basics = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      title: document.title,
      h1: document.querySelectorAll("h1").length,
      noAlt: [...document.querySelectorAll("img")].filter((img) => !img.hasAttribute("alt")).length,
      unnamedButtons: [...document.querySelectorAll("button")].filter(
        (b) => b.offsetParent !== null && !b.innerText.trim() && !b.getAttribute("aria-label")
      ).length,
      ids: [...document.querySelectorAll("[id]")].map((el) => el.id)
    }));
    check(basics.lang === "zh-CN" && basics.title.length > 0, `${p}: lang + title set`);
    check(basics.h1 === 1, `${p}: one h1`);
    check(basics.noAlt === 0, `${p}: all images have alt`);
    check(basics.unnamedButtons === 0, `${p}: all visible icon buttons named`);
    check(new Set(basics.ids).size === basics.ids.length, `${p}: no duplicate ids`);
  }
  await context.close();
}

await browser.close();

console.log(`\n${passes} checks passed, ${failures.length} failed.`);
if (consoleIssues.length) {
  console.log("Console/network issues:");
  consoleIssues.forEach((issue) => console.log("  " + issue));
} else {
  console.log("No console errors, page errors, or failed requests.");
}
if (failures.length) {
  console.log("FAILURES:");
  failures.forEach((failure) => console.log("  - " + failure));
  process.exitCode = 1;
}
