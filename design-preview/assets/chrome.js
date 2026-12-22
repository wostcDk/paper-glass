/* Paper & Glass — shared preview chrome: header, dropdown nav, mobile menu, footer, search layer.
   In the final Astro build this becomes Header.astro / Footer.astro / Search.svelte-like islands. */
(function () {
  "use strict";

  const page = location.pathname.split("/").pop() || "index.html";
  const params = new URLSearchParams(location.search);
  const currentType = params.get("type") || "";
  const currentCategory = params.get("category") || "";
  const currentTag = params.get("tag") || "";
  const html = document.documentElement;

  const sectionMap = {
    "index.html": "home",
    "writing.html": "writing",
    "post.html": "writing",
    "categories.html": "writing",
    "archive.html": "writing",
    "tags.html": "writing",
    "projects.html": "projects",
    "activity.html": "activity",
    "about.html": "about"
  };
  const section = document.body.dataset.nav || sectionMap[page] || "";

  const path = (s) => s;
  const icon = {
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v5h5M10 12h5M10 16h5"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 4c-4 1-7 3-9 6l-4 7 7-4c3-2 5-5 6-9Z"/><path d="m4 20 3-7M14 8l2 2"/></svg>',
    note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6c-2-2-5-2-8-1v14c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1Z"/><path d="M12 6v14"/></svg>',
    archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="5" rx="2"/><path d="M5 9v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12 12 20l-8-8V4h8l8 8Z"/><circle cx="8" cy="8" r="1.4"/></svg>',
    activity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>',
    heat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="5" height="5" rx="1.2"/><rect x="10" y="3" width="5" height="5" rx="1.2"/><rect x="17" y="3" width="4" height="5" rx="1.2"/><rect x="3" y="10" width="5" height="5" rx="1.2"/><rect x="10" y="10" width="5" height="5" rx="1.2"/><rect x="17" y="10" width="4" height="5" rx="1.2"/><rect x="3" y="17" width="5" height="4" rx="1.2"/><rect x="10" y="17" width="5" height="4" rx="1.2"/><rect x="17" y="17" width="4" height="4" rx="1.2"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/></svg>',
    moon: '<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.2 14.1A8.5 8.5 0 0 1 9.9 3.8 8.5 8.5 0 1 0 20.2 14.1Z"/></svg>',
    sun: '<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.6"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h16M4 15h16"/></svg>',
    arrowUpRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    chevronDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.12-.5-4.88-.5-7 0-2-1.5-3-1.5-3-1.5-.28 1.15-.28 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>',
    rss: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1.1" fill="currentColor" stroke="none"/></svg>'
  };

  const socials = (cls = "social-link") =>
    `<div class="socials">
      <a class="${cls}" href="https://github.com/" target="_blank" rel="noopener noreferrer" aria-label="GitHub">${icon.github}</a>
      <a class="${cls}" href="mailto:hello@example.com" aria-label="邮箱">${icon.mail}</a>
      <a class="${cls}" href="https://example.com/rss.xml" target="_blank" rel="noopener noreferrer" aria-label="RSS">${icon.rss}</a>
    </div>`;

  /* ---------- active states ---------- */
  const writingBase = page === "writing.html" && !currentType && !currentCategory && !currentTag;
  const activeArticleSub = {
    all: writingBase,
    categories: page === "categories.html",
    diary: page === "writing.html" && currentType === "diary",
    essay: page === "writing.html" && currentType === "essay",
    note: page === "writing.html" && currentType === "note",
    archive: page === "archive.html",
    tags: page === "tags.html"
  };
  const activityCurrent = section === "activity";
  const articlesCurrent = section === "writing";
  const projectsCurrent = page === "projects.html";
  const aboutCurrent = page === "about.html";
  const homeCurrent = page === "index.html";

  const articleLinks = [
    { key: "all", label: "全部文章", href: "writing.html", icon: icon.file },
    { key: "categories", label: "分类", href: "categories.html", icon: icon.grid },
    { key: "diary", label: "日记", href: "writing.html?type=diary", icon: icon.calendar },
    { key: "essay", label: "随笔", href: "writing.html?type=essay", icon: icon.pen },
    { key: "note", label: "笔记", href: "writing.html?type=note", icon: icon.note },
    { key: "archive", label: "归档", href: "archive.html", icon: icon.archive },
    { key: "tags", label: "标签", href: "tags.html", icon: icon.tag }
  ];
  const recordLinks = [
    { key: "all", label: "全部记录", href: "activity.html", icon: icon.activity, active: activityCurrent && !location.hash },
    { key: "calendar", label: "日历", href: "activity.html#calendar", icon: icon.calendar, active: activityCurrent && location.hash === "#calendar" },
    { key: "heatmap", label: "热力图", href: "activity.html#heatmap", icon: icon.heat, active: activityCurrent && location.hash === "#heatmap" }
  ];

  const dropdownItems = (items) =>
    items
      .map(
        (item) =>
          `<a href="${item.href}"${item.active ? ' aria-current="page"' : ""}>${item.icon}<span>${item.label}</span></a>`
      )
      .join("");

  const desktopArticleItems = articleLinks.map((item) => ({ ...item, active: activeArticleSub[item.key] }));

  const header = `
    <header class="site-header" data-header>
      <nav class="nav glass" aria-label="主导航">
        <a class="brand" href="index.html" aria-label="你的名字 · 首页">
          <span class="brand-mark" aria-hidden="true">你</span>
          <span class="brand-name">你的名字</span>
          <span class="brand-dot" aria-hidden="true"></span>
        </a>
        <div class="nav-links">
          <a href="index.html"${homeCurrent ? ' aria-current="page"' : ""}>首页</a>
          <div class="nav-item has-dropdown${articlesCurrent ? " is-current" : ""}" data-dropdown>
            <a class="nav-link" href="writing.html"${articlesCurrent ? ' aria-current="true"' : ""}>文章</a>
            <button class="nav-caret" type="button" aria-label="展开文章菜单" aria-expanded="false" aria-haspopup="true" aria-controls="menu-articles">${icon.chevronDown}</button>
            <div class="nav-dropdown glass-strong" id="menu-articles" data-dropdown-menu>${dropdownItems(desktopArticleItems)}</div>
          </div>
          <a href="projects.html"${projectsCurrent ? ' aria-current="page"' : ""}>项目</a>
          <div class="nav-item has-dropdown${activityCurrent ? " is-current" : ""}" data-dropdown>
            <a class="nav-link" href="activity.html"${activityCurrent ? ' aria-current="true"' : ""}>记录</a>
            <button class="nav-caret" type="button" aria-label="展开记录菜单" aria-expanded="false" aria-haspopup="true" aria-controls="menu-records">${icon.chevronDown}</button>
            <div class="nav-dropdown glass-strong" id="menu-records" data-dropdown-menu>${dropdownItems(recordLinks)}</div>
          </div>
          <a href="about.html"${aboutCurrent ? ' aria-current="page"' : ""}>关于</a>
        </div>
        <div class="nav-actions">
          <button class="icon-btn" type="button" data-search-open aria-label="搜索" title="搜索 (⌘K)">
            ${icon.search}
          </button>
          <button class="icon-btn theme-toggle" type="button" data-theme-toggle aria-label="切换到暗色模式" title="切换到暗色模式">
            ${icon.moon}${icon.sun}
          </button>
          <button class="icon-btn menu-toggle" type="button" data-menu-toggle aria-label="打开菜单" aria-expanded="false" aria-controls="mobile-menu">
            <span class="icon-menu">${icon.menu}</span>
            <span class="icon-close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></span>
          </button>
        </div>
      </nav>
      <div class="mobile-menu glass" id="mobile-menu" data-mobile-menu hidden>
        <a class="mobile-menu-link" href="index.html"${homeCurrent ? ' aria-current="page"' : ""}>首页 ${icon.arrowUpRight}</a>
        <div class="mobile-menu-group${articlesCurrent ? " is-current" : ""}">
          <a class="mobile-menu-link mobile-menu-group-title" href="writing.html"${articlesCurrent ? ' aria-current="true"' : ""}>文章 ${icon.arrowUpRight}</a>
          <div class="mobile-menu-sub">
            ${articleLinks
              .map((item) => `<a href="${item.href}"${activeArticleSub[item.key] ? ' aria-current="page"' : ""}>${item.label}</a>`)
              .join("")}
          </div>
        </div>
        <a class="mobile-menu-link" href="projects.html"${projectsCurrent ? ' aria-current="page"' : ""}>项目 ${icon.arrowUpRight}</a>
        <div class="mobile-menu-group${activityCurrent ? " is-current" : ""}">
          <a class="mobile-menu-link mobile-menu-group-title" href="activity.html"${activityCurrent ? ' aria-current="true"' : ""}>记录 ${icon.arrowUpRight}</a>
          <div class="mobile-menu-sub">
            ${recordLinks
              .map((item) => `<a href="${item.href}"${item.active ? ' aria-current="page"' : ""}>${item.label}</a>`)
              .join("")}
          </div>
        </div>
        <a class="mobile-menu-link" href="about.html"${aboutCurrent ? ' aria-current="page"' : ""}>关于 ${icon.arrowUpRight}</a>
        <div class="mobile-menu-foot">
          <a href="mailto:hello@example.com">hello@example.com</a>
          ${socials()}
        </div>
      </div>
    </header>`;

  const footer = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-top">
          <a class="brand" href="index.html" aria-label="你的名字 · 首页">
            <span class="brand-mark" aria-hidden="true">你</span>
            <span class="brand-name">你的名字</span>
            <span class="brand-dot" aria-hidden="true"></span>
          </a>
          <nav class="footer-nav" aria-label="页脚导航">
            <a href="index.html">首页</a>
            <a href="writing.html">文章</a>
            <a href="projects.html">项目</a>
            <a href="activity.html">记录</a>
            <a href="about.html">关于</a>
          </nav>
          ${socials()}
        </div>
        <div class="footer-bottom">
          <span>© 2026 你的名字</span>
          <span>基于 <a href="https://github.com/CuteLeaf/Firefly" target="_blank" rel="noopener noreferrer">Firefly</a> 改造 · 使用 Astro 构建</span>
        </div>
      </div>
    </footer>`;

  const searchLayer = `
    <div class="search-layer" data-search-layer hidden>
      <div class="search-scrim" data-search-close aria-hidden="true"></div>
      <div class="search-panel glass-strong" role="dialog" aria-modal="true" aria-label="站内搜索">
        <div class="search-bar">
          ${icon.search}
          <input type="search" placeholder="搜索文章、日记、笔记与页面…" aria-label="搜索" autocomplete="off" spellcheck="false" data-search-input />
          <kbd>ESC</kbd>
        </div>
        <div class="search-results" data-search-results role="listbox" aria-label="搜索结果"></div>
        <div class="search-foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> 选择</span>
          <span><kbd>↵</kbd> 打开</span>
          <span><kbd>ESC</kbd> 关闭</span>
        </div>
      </div>
    </div>`;

  const headerMount = document.querySelector("[data-site-header]");
  if (headerMount) headerMount.outerHTML = header;
  const footerMount = document.querySelector("[data-site-footer]");
  if (footerMount) footerMount.outerHTML = footer;
  const searchMount = document.querySelector("[data-site-search]");
  if (searchMount) searchMount.outerHTML = searchLayer;
})();
