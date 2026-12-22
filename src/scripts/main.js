/* Paper & Glass — client interactions (theme, nav, search, writing filters, records). */
const root = document.documentElement;
const base = root.dataset.base || "/";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const $ = (selector, scope) => (scope || document).querySelector(selector);
const $$ = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));

const TYPE_META = { article: "文章", essay: "随笔", diary: "日记", note: "笔记" };
const CATEGORY_META = { tech: "技术", design: "设计", life: "生活", reading: "阅读" };
const PAGE_SIZE = 8;
const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);

function readPageData() {
  const script = document.getElementById("page-data");
  if (!script) return {};
  try {
    return JSON.parse(script.textContent || "{}");
  } catch (_) {
    return {};
  }
}

const pageData = readPageData();
const activity = pageData.activity;

function withBase(path) {
  if (/^(https?:|mailto:|tel:|data:|#)/.test(path)) return path;
  return `${base}${String(path).replace(/^\/+/, "")}`;
}

function pad2(value) {
  return String(value).padStart(2, "0");
}

function dateKey(year, monthIndex, day) {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function localISO(date) {
  return dateKey(date.getFullYear(), date.getMonth(), date.getDate());
}

function formatDate(value) {
  return String(value).replaceAll("-", ".");
}

const escapeHTML = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

const arrowUpRight =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
const arrowRight =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const chevLeft =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>';
const chevRight =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
const xIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const docIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v5h5M10 12h5M10 16h5"/></svg>';
const pageIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 10h8M8 14h5"/></svg>';

/* ============================================================
   Theme
   ============================================================ */
const storageKey = "paper-glass-theme";
const metaTheme = $('meta[name="theme-color"]');

function storedTheme() {
  try {
    const value = localStorage.getItem(storageKey);
    return value === "light" || value === "dark" ? value : null;
  } catch (_) {
    return null;
  }
}

function paintTheme(theme) {
  root.dataset.theme = theme;
  if (metaTheme) metaTheme.setAttribute("content", theme === "dark" ? "#08080a" : "#f3f3f5");
  $$("[data-theme-toggle]").forEach((button) => {
    button.setAttribute("aria-label", theme === "dark" ? "切换到浅色模式" : "切换到暗色模式");
    button.setAttribute("title", theme === "dark" ? "切换到浅色模式" : "切换到暗色模式");
  });
}

paintTheme(root.dataset.theme === "dark" ? "dark" : "light");

$$("[data-theme-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    paintTheme(next);
    try {
      localStorage.setItem(storageKey, next);
    } catch (_) {}
  });
});

try {
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (event) => {
    if (!storedTheme()) paintTheme(event.matches ? "dark" : "light");
  });
} catch (_) {}

if (!isMac) {
  $$("[data-shortcut-hint]").forEach((hint) => {
    hint.textContent = "Ctrl K";
  });
  $$("[data-search-open]").forEach((button) => {
    if (button.getAttribute("title")) button.setAttribute("title", "搜索 (Ctrl K)");
  });
}

/* ============================================================
   Header scroll + dropdown navigation
   ============================================================ */
const header = $("[data-header]");
let headerTicking = false;

function updateHeader() {
  if (header) header.classList.toggle("is-scrolled", window.scrollY > 10);
  headerTicking = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (!headerTicking) {
      headerTicking = true;
      window.requestAnimationFrame(updateHeader);
    }
  },
  { passive: true }
);
updateHeader();

const dropdownItems = $$("[data-dropdown]");
let dropdownCloseTimer = null;

function setDropdown(item, open, focusFirst = false, mode = "click") {
  if (!item) return;
  const caret = $(".nav-caret", item);
  dropdownItems.forEach((other) => {
    if (other !== item) {
      other.classList.remove("is-open");
      delete other.dataset.openMode;
      const otherCaret = $(".nav-caret", other);
      if (otherCaret) otherCaret.setAttribute("aria-expanded", "false");
    }
  });
  item.classList.toggle("is-open", open);
  if (open) item.dataset.openMode = mode;
  else delete item.dataset.openMode;
  if (caret) caret.setAttribute("aria-expanded", String(open));
  if (open && focusFirst) {
    const first = $("[data-dropdown-menu] a", item);
    if (first) first.focus();
  }
}

function closeAllDropdowns(focusTrigger = false) {
  dropdownItems.forEach((item) => {
    if (!item.classList.contains("is-open")) return;
    const wasInside = item.contains(document.activeElement);
    setDropdown(item, false);
    if (focusTrigger && wasInside) {
      const trigger = $(".nav-link", item);
      if (trigger) trigger.focus();
    }
  });
}

dropdownItems.forEach((item) => {
  const caret = $(".nav-caret", item);
  if (!caret) return;

  item.addEventListener("mouseenter", () => {
    window.clearTimeout(dropdownCloseTimer);
    if (!item.classList.contains("is-open")) setDropdown(item, true, false, "hover");
  });
  item.addEventListener("mouseleave", () => {
    window.clearTimeout(dropdownCloseTimer);
    dropdownCloseTimer = window.setTimeout(() => setDropdown(item, false), 140);
  });
  item.addEventListener("focusin", () => {
    window.clearTimeout(dropdownCloseTimer);
    if (!item.classList.contains("is-open")) setDropdown(item, true, false, "focus");
  });
  item.addEventListener("focusout", () => {
    window.setTimeout(() => {
      if (!item.contains(document.activeElement)) setDropdown(item, false);
    }, 0);
  });
  caret.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    const isOpen = item.classList.contains("is-open");
    const openMode = item.dataset.openMode;
    if (isOpen && openMode === "click") setDropdown(item, false);
    else setDropdown(item, true, false, "click");
  });
  item.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      const wasOpen = item.classList.contains("is-open");
      setDropdown(item, false);
      if (wasOpen) caret.focus();
    } else if (event.key === "ArrowDown" && (event.target === caret || event.target === $(".nav-link", item))) {
      event.preventDefault();
      setDropdown(item, true, true);
    }
  });
});

document.addEventListener("click", (event) => {
  if (!event.target.closest("[data-dropdown]")) closeAllDropdowns();
});

/* highlight the matching 文章 submenu item when filters are in the URL */
function syncNavForQuery() {
  const menuLinks = $$("[data-dropdown-menu] a, .mobile-menu-sub a");
  if (!menuLinks.length) return;
  const params = new URLSearchParams(location.search);
  const type = params.get("type") || "";
  const hasFilter = Boolean(type || params.get("category") || params.get("tag"));
  menuLinks.forEach((link) => {
    let url;
    try {
      url = new URL(link.href, location.href);
    } catch (_) {
      return;
    }
    const isWritingIndex = url.pathname === withBase("/writing/") || url.pathname === withBase("/writing");
    link.removeAttribute("aria-current");
    if (!isWritingIndex) return;
    const linkType = url.searchParams.get("type") || "";
    if (type) {
      if (linkType === type) link.setAttribute("aria-current", "page");
    } else if (!hasFilter && !linkType) {
      link.setAttribute("aria-current", "page");
    } else if (hasFilter && !linkType) {
      link.removeAttribute("aria-current");
    }
  });
}

syncNavForQuery();

/* ============================================================
   Mobile menu
   ============================================================ */
const menu = $("[data-mobile-menu]");
const menuButtons = $$("[data-menu-toggle]");
let searchOpen = false;

function syncBodyLock() {
  const menuOpen = menu && !menu.hidden;
  document.body.style.overflow = menuOpen || searchOpen ? "hidden" : "";
}

function setMenu(open) {
  if (!menu) return;
  menu.hidden = !open;
  menuButtons.forEach((button) => {
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
  });
  if (open) closeSearch(false);
  syncBodyLock();
}

menuButtons.forEach((button) => {
  button.addEventListener("click", () => setMenu(menu ? menu.hidden : false));
});

if (menu) {
  $$("a", menu).forEach((link) => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("click", (event) => {
    if (menu.hidden) return;
    if (menu.contains(event.target) || event.target.closest("[data-menu-toggle]")) return;
    setMenu(false);
  });
}

/* ============================================================
   Reveal on scroll
   ============================================================ */
const revealItems = $$(".reveal");
let revealObserver = null;

if ("IntersectionObserver" in window && !reduceMotion.matches) {
  revealObserver = new IntersectionObserver(
    (observed) => {
      observed.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }
  );
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

/* ============================================================
   Search overlay (Pagefind + manifest fallback)
   ============================================================ */
const searchLayer = $("[data-search-layer]");
const searchInput = $("[data-search-input]");
const searchResults = $("[data-search-results]");
const searchPanel = $(".search-panel");
let lastFocused = null;
let activeResult = 0;
let currentResults = [];
let manifestCache = null;
let pagefindPromise = null;
let searchSeq = 0;

async function loadManifest() {
  if (manifestCache) return manifestCache;
  const response = await fetch(withBase("/search-manifest.json"));
  if (!response.ok) throw new Error("manifest unavailable");
  manifestCache = await response.json();
  return manifestCache;
}

async function loadPagefind() {
  if (!pagefindPromise) {
    pagefindPromise = (async () => {
      try {
        const module = await import(/* @vite-ignore */ `${base}pagefind/pagefind.js`);
        if (typeof module.init === "function") await module.init();
        return module;
      } catch (_) {
        return null;
      }
    })();
  }
  return pagefindPromise;
}

function prefetchPagefind() {
  loadPagefind();
}

function normalizeSearchUrl(url) {
  if (!url) return "#";
  if (/^https?:/.test(url)) return url;
  if (url.startsWith(base)) return url;
  return withBase(url);
}

function manifestResult(item, icon) {
  return {
    title: item.title,
    meta: item.meta || "",
    html: false,
    href: normalizeSearchUrl(item.href),
    icon: icon || pageIcon
  };
}

function renderSearchResults(results, groupName) {
  if (!searchResults) return;
  currentResults = results;
  activeResult = 0;
  if (!results.length) {
    searchResults.innerHTML = '<div class="search-empty">没有找到相关内容，换个关键词试试。</div>';
    return;
  }
  searchResults.innerHTML =
    `<div class="search-group-label">${groupName}</div>` +
    results
      .map(
        (item, index) =>
          `<a class="search-result${index === 0 ? " is-active" : ""}" href="${escapeHTML(item.href)}" role="option" aria-selected="${index === 0}" data-result-index="${index}">` +
          `<span class="search-result-icon">${item.icon || docIcon}</span>` +
          `<span class="search-result-body"><span class="search-result-title">${escapeHTML(item.title)}</span><span class="search-result-meta">${item.html ? item.meta : escapeHTML(item.meta)}</span></span>` +
          arrowRight +
          `</a>`
      )
      .join("");
  updateActiveResult();
}

function updateActiveResult() {
  if (!searchResults) return;
  const nodes = $$(".search-result", searchResults);
  nodes.forEach((node, index) => {
    node.classList.toggle("is-active", index === activeResult);
    node.setAttribute("aria-selected", String(index === activeResult));
  });
  const active = nodes[activeResult];
  if (active) active.scrollIntoView({ block: "nearest" });
}

function localSearch(manifest, query) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return (manifest.latest || []).slice(0, 5).map((item) => manifestResult(item, docIcon));
  }
  const matches = [];
  (manifest.pages || []).forEach((item) => {
    if (`${item.title} ${item.meta} ${item.keywords || ""}`.toLowerCase().includes(normalized)) matches.push(manifestResult(item, pageIcon));
  });
  (manifest.entries || []).forEach((item) => {
    if (`${item.title} ${item.meta} ${item.keywords || ""}`.toLowerCase().includes(normalized)) matches.push(manifestResult(item, docIcon));
  });
  return matches.slice(0, 10);
}

async function runSearch(query) {
  const seq = ++searchSeq;
  const normalized = query.trim();
  let manifest = null;
  try {
    manifest = await loadManifest();
  } catch (_) {}

  if (!normalized) {
    const results = manifest ? localSearch(manifest, "") : [];
    if (seq === searchSeq) renderSearchResults(results, "最近");
    return;
  }

  // Instant, cheap results from the manifest (titles / descriptions / tags).
  // Pagefind later replaces them with full-text hits and highlighted excerpts.
  // On slow networks (or a cold CDN) this avoids showing the previous "最近"
  // list or an empty state while the index is still loading.
  const local = manifest ? localSearch(manifest, normalized) : [];
  if (seq === searchSeq) {
    if (local.length) renderSearchResults(local, "搜索结果");
    else if (manifest && searchResults) searchResults.innerHTML = '<div class="search-empty">正在搜索…</div>';
  }

  // Pagefind indexes the article bodies in the production build.
  const pagefind = await loadPagefind();
  if (seq !== searchSeq) return;
  if (pagefind && manifest) {
    try {
      const search = await pagefind.search(normalized);
      if (seq !== searchSeq) return;
      const rawResults = await Promise.all(search.results.slice(0, 8).map((result) => result.data()));
      if (seq !== searchSeq) return;
      if (rawResults.length) {
        const items = rawResults.map((data) => ({
          title: String(data.meta?.title || "未命名").replace(/\s+[—–-]\s+.*$/, ""),
          meta: data.excerpt || "",
          html: true,
          href: normalizeSearchUrl(data.url),
          icon: docIcon
        }));
        // Add matching static pages (about, projects, activity…) from the manifest.
        const pageMatches = localSearch(manifest, normalized).filter((item) => item.icon === pageIcon);
        renderSearchResults(items.concat(pageMatches).slice(0, 10), "搜索结果");
        return;
      }
    } catch (_) {
      // fall through to the local manifest search
    }
  }

  if (seq !== searchSeq) return;
  if (!local.length) renderSearchResults([], "搜索结果");
}

function openSearch() {
  if (!searchLayer || !searchInput) return;
  closeAllDropdowns();
  lastFocused = document.activeElement;
  setMenu(false);
  searchLayer.hidden = false;
  searchOpen = true;
  syncBodyLock();
  searchInput.value = "";
  currentResults = [];
  activeResult = 0;
  if (searchResults) searchResults.innerHTML = "";
  window.requestAnimationFrame(() => searchInput.focus({ preventScroll: true }));
  runSearch("");
  loadPagefind();
}

function closeSearch(restoreFocus = true) {
  if (!searchLayer || searchLayer.hidden) return;
  searchLayer.hidden = true;
  searchOpen = false;
  syncBodyLock();
  if (restoreFocus && lastFocused instanceof HTMLElement) lastFocused.focus({ preventScroll: true });
}

$$("[data-search-open]").forEach((button) => {
  button.addEventListener("click", openSearch);
  button.addEventListener("pointerenter", prefetchPagefind, { once: true });
  button.addEventListener("focus", prefetchPagefind, { once: true });
});
$$("[data-search-close]").forEach((button) => button.addEventListener("click", () => closeSearch()));

// Warm the index during idle time so the first search is fast without blocking
// first paint. Failed loads are harmless and fall back to the manifest.
if ("requestIdleCallback" in window) {
  window.requestIdleCallback(prefetchPagefind, { timeout: 3500 });
} else {
  window.setTimeout(prefetchPagefind, 2200);
}

if (searchInput) {
  let inputTimer = null;
  searchInput.addEventListener("input", () => {
    window.clearTimeout(inputTimer);
    inputTimer = window.setTimeout(() => runSearch(searchInput.value), 90);
  });
  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!currentResults.length) return;
      activeResult = (activeResult + (event.key === "ArrowDown" ? 1 : -1) + currentResults.length) % currentResults.length;
      updateActiveResult();
    } else if (event.key === "Enter") {
      const active = $$(".search-result", searchResults || document)[activeResult];
      if (active) {
        event.preventDefault();
        active.click();
      }
    }
  });
}

if (searchResults) {
  searchResults.addEventListener("mousemove", (event) => {
    const node = event.target.closest(".search-result");
    if (!node) return;
    const index = Number(node.dataset.resultIndex);
    if (Number.isFinite(index) && index !== activeResult) {
      activeResult = index;
      updateActiveResult();
    }
  });
}

document.addEventListener("keydown", (event) => {
  const target = event.target;
  const typing =
    target instanceof HTMLElement &&
    (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);

  if (event.key === "Escape") {
    const openDropdown = $(".nav-item.is-open");
    if (searchOpen) {
      event.preventDefault();
      closeSearch();
    } else if (menu && !menu.hidden) {
      setMenu(false);
      if (menuButtons[0]) menuButtons[0].focus();
    } else if (openDropdown) {
      event.preventDefault();
      const trigger = $(".nav-caret", openDropdown);
      setDropdown(openDropdown, false);
      if (trigger) trigger.focus();
    }
    return;
  }

  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchOpen ? closeSearch() : openSearch();
    return;
  }

  if (event.key === "/" && !typing && !searchOpen && (!menu || menu.hidden) && !$(".nav-item.is-open")) {
    event.preventDefault();
    openSearch();
    return;
  }

  if (event.key === "Tab" && searchOpen && searchPanel) {
    const focusable = $$('a[href], button, input, [tabindex]:not([tabindex="-1"])', searchPanel).filter(
      (node) => !node.hasAttribute("disabled") && node.offsetParent !== null
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

if (searchLayer) {
  searchLayer.addEventListener("click", (event) => {
    if (event.target === searchLayer) closeSearch();
  });
}

/* ============================================================
   Writing hub: filters, pagination, active tag
   ============================================================ */
const writingList = $("[data-writing-list]");

if (writingList) {
  const rows = $$(".article-row", writingList);
  const params = new URLSearchParams(location.search);
  const state = { type: "", category: "", tag: "", page: 1 };
  if (TYPE_META[params.get("type")]) state.type = params.get("type");
  if (CATEGORY_META[params.get("category")]) state.category = params.get("category");
  state.tag = params.get("tag") || "";
  state.page = Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1);

  const typeTabsMount = $("[data-type-tabs]");
  const categoryChipsMount = $("[data-category-chips]");
  const activeTagButton = $("[data-active-tag]");
  const resultCount = $("[data-result-count]");
  const emptyState = $("[data-writing-empty]");
  const paginationMount = $("[data-pagination]");

  const rowData = rows.map((row) => ({
    el: row,
    type: row.dataset.entryType || "",
    category: row.dataset.entryCategory || "",
    tags: (row.dataset.entryTags || "").split("|").filter(Boolean)
  }));

  function matches(row, omit) {
    if (omit !== "type" && state.type && row.type !== state.type) return false;
    if (omit !== "category" && state.category && row.category !== state.category) return false;
    if (omit !== "tag" && state.tag && !row.tags.includes(state.tag)) return false;
    return true;
  }

  function writeURL() {
    const next = new URLSearchParams();
    if (state.type) next.set("type", state.type);
    if (state.category) next.set("category", state.category);
    if (state.tag) next.set("tag", state.tag);
    if (state.page > 1) next.set("page", String(state.page));
    const query = next.toString();
    history.replaceState(null, "", `${location.pathname}${query ? "?" + query : ""}${location.hash}`);
    syncNavForQuery();
  }

  function renderTypeTabs() {
    if (!typeTabsMount) return;
    const allCount = rowData.filter((row) => matches(row, "type")).length;
    const items = [{ key: "", label: "全部", count: allCount }].concat(
      Object.entries(TYPE_META).map(([key, label]) => ({
        key,
        label,
        count: rowData.filter((row) => row.type === key && matches(row, "type")).length
      }))
    );
    typeTabsMount.innerHTML = items
      .map(
        (item) =>
          `<button class="type-tab${state.type === item.key ? " is-active" : ""}" type="button" data-type-value="${item.key}" aria-pressed="${state.type === item.key}">${item.label}<span class="tab-count">${item.count}</span></button>`
      )
      .join("");
    $$("[data-type-value]", typeTabsMount).forEach((button) => {
      button.addEventListener("click", () => {
        state.type = button.dataset.typeValue || "";
        state.page = 1;
        writeURL();
        renderWriting();
      });
    });
  }

  function renderCategoryChips() {
    if (!categoryChipsMount) return;
    const allCount = rowData.filter((row) => matches(row, "category")).length;
    const items = [{ key: "", label: "全部分类", count: allCount }].concat(
      Object.entries(CATEGORY_META).map(([key, label]) => ({
        key,
        label,
        count: rowData.filter((row) => row.category === key && matches(row, "category")).length
      }))
    );
    categoryChipsMount.innerHTML = items
      .map(
        (item) =>
          `<button class="category-chip${state.category === item.key ? " is-active" : ""}" type="button" data-category-value="${item.key}" aria-pressed="${state.category === item.key}">${item.label}<span class="chip-count">${item.count}</span></button>`
      )
      .join("");
    $$("[data-category-value]", categoryChipsMount).forEach((button) => {
      button.addEventListener("click", () => {
        state.category = button.dataset.categoryValue || "";
        state.page = 1;
        writeURL();
        renderWriting();
      });
    });
  }

  function renderPagination(totalPages) {
    if (!paginationMount) return;
    if (totalPages <= 1) {
      paginationMount.innerHTML = "";
      return;
    }
    let html = `<button class="page-btn page-step" type="button" data-page="${state.page - 1}"${state.page <= 1 ? " disabled" : ""} aria-label="上一页">${chevLeft}<span>上一页</span></button>`;
    for (let page = 1; page <= totalPages; page += 1) {
      html += `<button class="page-btn page-num${page === state.page ? " is-active" : ""}" type="button" data-page="${page}"${page === state.page ? ' aria-current="page"' : ""} aria-label="第 ${page} 页">${page}</button>`;
    }
    html += `<button class="page-btn page-step" type="button" data-page="${state.page + 1}"${state.page >= totalPages ? " disabled" : ""} aria-label="下一页"><span>下一页</span>${chevRight}</button>`;
    paginationMount.innerHTML = html;
    $$("[data-page]", paginationMount).forEach((button) => {
      button.addEventListener("click", () => {
        const page = Number(button.dataset.page);
        if (!Number.isFinite(page) || page < 1 || page > totalPages) return;
        state.page = page;
        writeURL();
        renderWriting();
        writingList.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
      });
    });
  }

  function renderWriting() {
    writingList.classList.add("is-ready");
    const filtered = rowData.filter((row) => matches(row));
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (state.page > totalPages) state.page = totalPages;
    renderTypeTabs();
    renderCategoryChips();
    if (activeTagButton) {
      activeTagButton.hidden = !state.tag;
      if (state.tag) {
        activeTagButton.innerHTML = `<span>标签：${escapeHTML(state.tag)}</span>${xIcon}`;
        activeTagButton.setAttribute("aria-label", `清除标签筛选 ${state.tag}`);
      }
    }
    if (resultCount) resultCount.textContent = `共 ${filtered.length} 条记录`;
    const start = (state.page - 1) * PAGE_SIZE;
    const visible = new Set(filtered.slice(start, start + PAGE_SIZE).map((row) => row.el));
    rowData.forEach((row) => {
      row.el.hidden = !visible.has(row.el);
    });
    writingList.hidden = filtered.length === 0;
    if (emptyState) emptyState.hidden = filtered.length !== 0;
    renderPagination(totalPages);
  }

  if (activeTagButton) {
    activeTagButton.addEventListener("click", () => {
      state.tag = "";
      state.page = 1;
      writeURL();
      renderWriting();
    });
  }

  renderWriting();
}

/* ============================================================
   Records: heatmap, calendar, quote-free helpers
   ============================================================ */
function makeDateMap() {
  const map = new Map();
  (activity?.entries || []).forEach((entry) => {
    const list = map.get(entry.date) || [];
    list.push(entry);
    map.set(entry.date, list);
  });
  return map;
}

const entryDateMap = makeDateMap();

function heatTotalFor(year) {
  if (!activity) return { total: 0, activeDays: 0, longest: 0 };
  return activity.yearStats?.[String(year)] || { total: 0, activeDays: 0, longest: 0 };
}

function renderHeatmapCard(card) {
  if (!card || !activity) return;
  let year = Number(card.dataset.year) || activity.latestYear;
  if (!activity.years.includes(year)) year = activity.latestYear;
  const compact = card.classList.contains("record-card--compact");
  const today = localISO(new Date());

  function draw() {
    const stats = heatTotalFor(year);
    const counts = activity.counts || {};
    const weeks = [];
    const cursor = new Date(year, 0, 1);
    cursor.setDate(cursor.getDate() - cursor.getDay());
    const last = new Date(year, 11, 31);
    last.setDate(last.getDate() + (6 - last.getDay()));
    while (cursor <= last) {
      const week = [];
      for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
        week.push(dateKey(cursor.getFullYear(), cursor.getMonth(), cursor.getDate()));
        cursor.setDate(cursor.getDate() + 1);
      }
      weeks.push(week);
    }

    const monthLabels = [];
    weeks.forEach((week, weekIndex) => {
      const firstOfMonth = week.find((date) => date.startsWith(String(year)) && date.slice(8) === "01");
      if (firstOfMonth) monthLabels.push({ weekIndex, label: `${Number(firstOfMonth.slice(5, 7))}月` });
    });

    const cells = weeks
      .map((week) => {
        const dayCells = week
          .map((date) => {
            if (!date.startsWith(String(year))) return '<span class="heat-cell is-empty" aria-hidden="true"></span>';
            const future = date > today;
            const count = future ? 0 : counts[date] || 0;
            const level = Math.min(4, count);
            const label = future ? `${formatDate(date)} · 还未到来` : `${formatDate(date)} · ${count ? count + " 次活跃" : "没有活跃"}`;
            return `<span class="heat-cell l${level}${future ? " is-future" : ""}" data-date="${date}" data-count="${count}" role="img" aria-label="${label}"></span>`;
          })
          .join("");
        return `<span class="heat-week">${dayCells}</span>`;
      })
      .join("");

    card.innerHTML =
      `<div class="record-head">` +
      `<h3 class="record-title">活跃热力图</h3>` +
      `<div class="heat-years" role="group" aria-label="选择年份">` +
      activity.years
        .map((itemYear) => `<button type="button" class="heat-year${itemYear === year ? " is-active" : ""}" data-heat-year="${itemYear}" aria-pressed="${itemYear === year}">${itemYear}</button>`)
        .join("") +
      `</div>` +
      `</div>` +
      `<div class="heatmap heatmap--${compact ? "compact" : "wide"}" role="group" aria-label="${year} 年活跃热力图，共 ${stats.total} 次活跃，${stats.activeDays} 天有记录">` +
      `<div class="heat-months" style="--weeks:${weeks.length}">${monthLabels.map((item) => `<span style="grid-column:${item.weekIndex + 1}">${item.label}</span>`).join("")}</div>` +
      `<div class="heat-scroll"><div class="heat-inner">` +
      `<div class="heat-weekdays" aria-hidden="true"><span></span><span>一</span><span></span><span>三</span><span></span><span>五</span><span></span></div>` +
      `<div class="heat-weeks" style="--weeks:${weeks.length}">${cells}</div>` +
      `</div></div>` +
      `<div class="heat-tooltip" hidden></div>` +
      `</div>` +
      `<div class="heat-foot"><span class="heat-summary">共 ${stats.total} 次活跃 · ${stats.activeDays} 天有记录</span><span class="heat-legend"><span>少</span><i class="heat-swatch l0"></i><i class="heat-swatch l1"></i><i class="heat-swatch l2"></i><i class="heat-swatch l3"></i><i class="heat-swatch l4"></i><span>多</span></span></div>`;

    const heatmap = $(".heatmap", card);
    const tooltip = $(".heat-tooltip", card);
    if (heatmap && tooltip) {
      heatmap.addEventListener("mouseover", (event) => {
        const cell = event.target.closest(".heat-cell[data-date]");
        if (!cell || cell.classList.contains("is-future")) return;
        const count = Number(cell.dataset.count) || 0;
        tooltip.textContent = count ? `${formatDate(cell.dataset.date)} · ${count} 次活跃` : `${formatDate(cell.dataset.date)} · 没有活跃`;
        tooltip.hidden = false;
        const cellRect = cell.getBoundingClientRect();
        const rootRect = heatmap.getBoundingClientRect();
        tooltip.style.left = `${cellRect.left - rootRect.left + cellRect.width / 2}px`;
        tooltip.style.top = `${cellRect.top - rootRect.top - 8}px`;
      });
      heatmap.addEventListener("mouseleave", () => {
        tooltip.hidden = true;
      });
    }

    $$("[data-heat-year]", card).forEach((button) => {
      button.addEventListener("click", () => {
        const nextYear = Number(button.dataset.heatYear);
        if (!nextYear || nextYear === year) return;
        year = nextYear;
        card.dataset.year = String(year);
        draw();
      });
    });
  }

  draw();
}

const CAL_WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];

function renderCalendarCard(card) {
  if (!card || !activity) return;
  const latest = activity.entries?.[activity.entries.length - 1];
  const fallback = latest ? latest.date : `${activity.latestYear}-01-01`;
  let viewYear = Number(fallback.slice(0, 4));
  let viewMonth = Number(fallback.slice(5, 7)) - 1;
  const dateParam = new URLSearchParams(location.search).get("date");
  let selectedDate = null;
  if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
    viewYear = Number(dateParam.slice(0, 4));
    viewMonth = Number(dateParam.slice(5, 7)) - 1;
    selectedDate = dateParam;
  }
  const today = localISO(new Date());

  function render() {
    const prefix = `${viewYear}-${pad2(viewMonth + 1)}`;
    if (!selectedDate || !selectedDate.startsWith(prefix)) {
      const dates = [...entryDateMap.keys()].filter((date) => date.startsWith(prefix)).sort();
      selectedDate = dates.length ? dates[dates.length - 1] : null;
    }
    const firstDay = new Date(viewYear, viewMonth, 1);
    const offset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    let cells = "";
    for (let index = 0; index < offset; index += 1) cells += '<span class="cal-blank" aria-hidden="true"></span>';
    for (let day = 1; day <= daysInMonth; day += 1) {
      const key = dateKey(viewYear, viewMonth, day);
      const list = entryDateMap.get(key) || [];
      const classes = ["cal-day"];
      if (list.length) classes.push("has-entry");
      if (key === today) classes.push("is-today");
      if (key === selectedDate) classes.push("is-selected");
      const label = `${viewYear} 年 ${viewMonth + 1} 月 ${day} 日${list.length ? `，${list.length} 条记录` : ""}`;
      cells += `<button type="button" class="${classes.join(" ")}" data-cal-date="${key}" aria-label="${label}" aria-pressed="${key === selectedDate}">${day}</button>`;
    }

    let selectedHTML = "";
    if (selectedDate) {
      const selectedList = entryDateMap.get(selectedDate) || [];
      const selectedDateObj = new Date(`${selectedDate}T00:00:00`);
      const weekday = ["日", "一", "二", "三", "四", "五", "六"][selectedDateObj.getDay()];
      selectedHTML =
        `<div class="cal-selected-head"><span>${Number(selectedDate.slice(5, 7))} 月 ${Number(selectedDate.slice(8, 10))} 日</span><span class="cal-weekday">周${weekday}</span></div>` +
        (selectedList.length
          ? `<div class="cal-entries">${selectedList
              .map(
                (entry) =>
                  `<a class="cal-entry" href="${entry.url}"><span class="cal-entry-kind">${entry.typeLabel}</span><span>${escapeHTML(entry.title)}</span>${arrowUpRight}</a>`
              )
              .join("")}</div>`
          : '<p class="cal-empty">这天没有记录。</p>');
    }

    card.innerHTML =
      `<div class="record-head">` +
      `<h3 class="record-title">日历</h3>` +
      `<div class="cal-nav">` +
      `<button type="button" class="cal-arrow" data-cal-prev aria-label="上个月">${chevLeft}</button>` +
      `<span class="cal-month">${viewYear} 年 ${viewMonth + 1} 月</span>` +
      `<button type="button" class="cal-arrow" data-cal-next aria-label="下个月">${chevRight}</button>` +
      `</div>` +
      `</div>` +
      `<div class="cal-weekdays" aria-hidden="true">${CAL_WEEKDAYS.map((day) => `<span>${day}</span>`).join("")}</div>` +
      `<div class="cal-days">${cells}</div>` +
      `<div class="cal-selected" aria-live="polite">${selectedHTML}</div>`;

    const prev = $("[data-cal-prev]", card);
    const next = $("[data-cal-next]", card);
    if (prev) {
      prev.addEventListener("click", () => {
        viewMonth -= 1;
        if (viewMonth < 0) {
          viewMonth = 11;
          viewYear -= 1;
        }
        selectedDate = null;
        render();
      });
    }
    if (next) {
      next.addEventListener("click", () => {
        viewMonth += 1;
        if (viewMonth > 11) {
          viewMonth = 0;
          viewYear += 1;
        }
        selectedDate = null;
        render();
      });
    }
    $$("[data-cal-date]", card).forEach((button) => {
      button.addEventListener("click", () => {
        selectedDate = button.dataset.calDate;
        render();
      });
    });
  }

  render();
}

$$("[data-heatmap-card]").forEach(renderHeatmapCard);
$$("[data-calendar-card]").forEach(renderCalendarCard);

/* ============================================================
   Article: reading progress, TOC scrollspy, code block enhance/copy
   ============================================================ */
const progressBar = $("[data-reading-progress]");
const articleBody = $(".article-body");
const tocLinks = $$(".toc a, .toc-mobile a");
const tocHeadings = articleBody ? $$("h2[id]", articleBody) : [];
let readingTicking = false;

function updateReading() {
  if (progressBar && articleBody) {
    const rect = articleBody.getBoundingClientRect();
    const total = articleBody.offsetHeight - window.innerHeight * 0.5;
    const scrolled = Math.min(Math.max(-rect.top + window.innerHeight * 0.25, 0), Math.max(total, 1));
    progressBar.style.transform = `scaleX(${Math.min(scrolled / Math.max(total, 1), 1)})`;
  }
  if (tocHeadings.length) {
    let activeId = tocHeadings[0].id;
    tocHeadings.forEach((heading) => {
      if (heading.getBoundingClientRect().top <= 150) activeId = heading.id;
    });
    tocLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${activeId}`;
      link.classList.toggle("is-active", isActive);
      if (isActive) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }
  readingTicking = false;
}

function requestReading() {
  if (readingTicking) return;
  readingTicking = true;
  window.requestAnimationFrame(updateReading);
}

if (progressBar || tocHeadings.length) {
  window.addEventListener("scroll", requestReading, { passive: true });
  window.addEventListener("resize", requestReading);
  updateReading();
}

/* Code blocks: add a copy button to any pre that doesn't already have one. */
function enhanceCodeBlocks() {
  $$(".article-body pre, .project-body pre, .prose pre").forEach((pre) => {
    if (pre.closest(".code-block") || pre.closest(".expressive-code")) return;
    const code = pre.querySelector("code");
    if (!code) return;
    const wrapper = document.createElement("div");
    wrapper.className = "code-block";
    const langMatch = Array.from(code.classList).find((name) => name.startsWith("language-"));
    const lang = pre.getAttribute("data-language") || (langMatch ? langMatch.replace("language-", "") : "text");
    const header = document.createElement("div");
    header.className = "code-head";
    header.innerHTML = `<span class="code-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="code-lang"></span><button class="copy-btn" type="button" data-copy aria-label="复制代码"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg><span data-copy-label>复制</span></button>`;
    $(".code-lang", header).textContent = lang;
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(header);
    wrapper.appendChild(pre);
  });
}

enhanceCodeBlocks();

$$("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const block = button.closest(".code-block");
    const code = block ? $("code", block) : null;
    if (!code) return;
    const label = $("[data-copy-label]", button);
    const original = label ? label.textContent : "";
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code.innerText);
      } else {
        throw new Error("clipboard unavailable");
      }
    } catch (_) {
      const field = document.createElement("textarea");
      field.value = code.innerText;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      try {
        document.execCommand("copy");
      } catch (_) {}
      field.remove();
    }
    if (label) {
      label.textContent = "已复制";
      window.setTimeout(() => {
        label.textContent = original;
      }, 1600);
    }
  });
});
