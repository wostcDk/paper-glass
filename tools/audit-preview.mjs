// Layout + interaction audit for the design preview at selected viewports.
import { chromium } from "file:///E:/项目/个人网站-2/.research/Firefly-master/node_modules/.pnpm/playwright-core@1.65.1/node_modules/playwright-core/index.mjs";

const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const base = "http://127.0.0.1:4173/";
const browser = await chromium.launch({ executablePath: chrome, headless: true });

async function audit(pagePath, width, height, theme = "light") {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme });
  await context.addInitScript((t) => localStorage.setItem("paper-glass-theme", t), theme);
  const page = await context.newPage();
  await page.goto(base + pagePath, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1100);
  const result = await page.evaluate(() => {
    const overflow = [];
    const vw = window.innerWidth;
    for (const el of document.querySelectorAll("body *")) {
      const style = getComputedStyle(el);
      if (style.position === "fixed" || style.position === "absolute") continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      if (rect.right > vw + 1 || rect.left < -1) {
        overflow.push({
          tag: el.tagName.toLowerCase(),
          cls: el.className && typeof el.className === "string" ? el.className.slice(0, 80) : "",
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          width: Math.round(rect.width)
        });
      }
    }
    return {
      title: document.title,
      theme: document.documentElement.dataset.theme,
      viewport: vw,
      scrollWidth: document.documentElement.scrollWidth,
      scrollHeight: document.documentElement.scrollHeight,
      overflow: overflow.slice(0, 20),
      hiddenReveals: [...document.querySelectorAll(".reveal:not(.is-visible)")].length,
      heroH1: (() => {
        const h = document.querySelector(".hero h1, .page-title, .article-head h1, .about-big");
        if (!h) return null;
        const s = getComputedStyle(h);
        return { font: s.fontFamily.split(",")[0], size: s.fontSize, weight: s.fontWeight, lineHeight: s.lineHeight };
      })(),
      fonts: {
        inter: document.fonts.check('16px "Inter"'),
        noto: document.fonts.check('16px "Noto Sans SC"')
      }
    };
  });
  console.log(`\n=== ${pagePath} @ ${width}x${height} [${theme}] ===`);
  console.log(JSON.stringify(result, null, 2));
  await context.close();
}

const which = process.argv[2] || "home";
if (which === "home") {
  await audit("index.html", 390, 844);
  await audit("index.html", 1440, 1000);
  await audit("index.html", 820, 1000);
} else if (which === "all") {
  for (const p of ["index.html", "writing.html", "post.html", "projects.html", "about.html"]) {
    await audit(p, 390, 844);
  }
  await audit("writing.html", 1440, 1000);
  await audit("post.html", 1440, 1000);
} else {
  await audit(which, 390, 844);
  await audit(which, 1440, 1000);
}

await browser.close();
