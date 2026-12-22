/* Paper & Glass — preview interactions (vanilla JS, no dependencies). */
(function () {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (selector, scope) => (scope || document).querySelector(selector);
  const $$ = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));

  const DATA = window.SITE_DATA || { entries: [], categories: {}, types: {}, tagCounts: {}, pages: [], homeRecent: [] };
  const entries = DATA.entries;
  const PREVIEW_TODAY = "2026-12-22";
  const PAGE_SIZE = 8;
  const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
  const pad2 = (value) => String(value).padStart(2, "0");
  const dateKey = (y, m, d) => `${y}-${pad2(m + 1)}-${pad2(d)}`;
  const formatDate = (value) => value.replaceAll("-", ".");
  const escapeHTML = (value) =>
    String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const typeLabel = (type) => (DATA.types[type] ? DATA.types[type].label : type);
  const categoryName = (category) => (DATA.categories[category] ? DATA.categories[category].name : category);

  const arrowUpRight =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  const arrowRight =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const arrowLeft =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
  const chevLeft =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>';
  const chevRight =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  const xIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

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
     Search overlay
     ============================================================ */
  const searchLayer = $("[data-search-layer]");
  const searchInput = $("[data-search-input]");
  const searchResults = $("[data-search-results]");
  const searchPanel = $(".search-panel");
  let lastFocused = null;
  let activeResult = 0;
  let currentResults = [];

  const docIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v5h5M10 12h5M10 16h5"/></svg>';
  const pageIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 10h8M8 14h5"/></svg>';

  const entryIndex = entries.map((entry) => ({
    group: "内容",
    icon: docIcon,
    title: entry.title,
    meta: `${typeLabel(entry.type)} · ${categoryName(entry.category)} · ${formatDate(entry.date)}`,
    href: entry.href,
    keywords: `${entry.title} ${entry.excerpt} ${entry.tags.join(" ")} ${typeLabel(entry.type)} ${categoryName(entry.category)}`
  }));
  const pageIndex = DATA.pages.map((item) => ({
    group: "页面",
    icon: pageIcon,
    title: item.title,
    meta: item.meta,
    href: item.href,
    keywords: item.keywords
  }));
  const searchIndex = entryIndex.concat(pageIndex);

  function renderSearch(query) {
    if (!searchResults) return;
    const normalized = query.trim().toLowerCase();
    const results = normalized
      ? searchIndex.filter((item) => `${item.title} ${item.meta} ${item.keywords}`.toLowerCase().includes(normalized))
      : entryIndex.slice(0, 5);
    currentResults = results;
    activeResult = 0;
    if (!results.length) {
      searchResults.innerHTML = '<div class="search-empty">没有找到相关内容，换个关键词试试。</div>';
      return;
    }
    const groupName = normalized ? "搜索结果" : "最近";
    searchResults.innerHTML =
      `<div class="search-group-label">${groupName}</div>` +
      results
        .map(
          (item, index) =>
            `<a class="search-result${index === 0 ? " is-active" : ""}" href="${item.href}" role="option" aria-selected="${index === 0}" data-result-index="${index}">` +
            `<span class="search-result-icon">${item.icon}</span>` +
            `<span class="search-result-body"><span class="search-result-title">${escapeHTML(item.title)}</span><span class="search-result-meta">${escapeHTML(item.meta)}</span></span>` +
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

  function openSearch() {
    if (!searchLayer || !searchInput) return;
    closeAllDropdowns();
    lastFocused = document.activeElement;
    setMenu(false);
    searchLayer.hidden = false;
    searchOpen = true;
    syncBodyLock();
    searchInput.value = "";
    renderSearch("");
    window.requestAnimationFrame(() => searchInput.focus({ preventScroll: true }));
  }

  function closeSearch(restoreFocus = true) {
    if (!searchLayer || searchLayer.hidden) return;
    searchLayer.hidden = true;
    searchOpen = false;
    syncBodyLock();
    if (restoreFocus && lastFocused instanceof HTMLElement) lastFocused.focus({ preventScroll: true });
  }

  $$("[data-search-open]").forEach((button) => button.addEventListener("click", openSearch));
  $$("[data-search-close]").forEach((button) => button.addEventListener("click", () => closeSearch()));

  if (searchInput) {
    searchInput.addEventListener("input", () => renderSearch(searchInput.value));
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
     Shared content templates
     ============================================================ */
  function entryThumb(entry, lazy = true) {
    if (entry.cover) {
      return `<div class="article-thumb"><img src="${entry.cover}" alt="${escapeHTML(entry.title)} 的封面" width="1600" height="1000"${lazy ? ' loading="lazy"' : ""} /></div>`;
    }
    return `<div class="article-thumb type-tile type-tile--${entry.type}" data-type="${entry.type}" aria-hidden="true"><span class="type-glyph">${DATA.types[entry.type].glyph}</span></div>`;
  }

  function entryMeta(entry) {
    return (
      `<div class="meta-line">` +
      `<span class="entry-type">${typeLabel(entry.type)}</span><span class="dot"></span>` +
      `<span>${categoryName(entry.category)}</span><span class="dot"></span>` +
      `<time datetime="${entry.date}">${formatDate(entry.date)}</time><span class="dot"></span>` +
      `<span>${entry.reading} 分钟阅读</span>` +
      `</div>`
    );
  }

  function entryRow(entry) {
    return (
      `<a class="article-row" href="${entry.href}" data-id="${entry.id}">` +
      entryThumb(entry) +
      `<div class="article-main">` +
      `<h2 class="article-title">${escapeHTML(entry.title)}</h2>` +
      `<p class="article-excerpt">${escapeHTML(entry.excerpt)}</p>` +
      entryMeta(entry) +
      `</div>` +
      `<span class="round-arrow" aria-hidden="true">${arrowUpRight}</span>` +
      `</a>`
    );
  }

  /* ============================================================
     Home: recent list + quick stats
     ============================================================ */
  function renderHomeRecent() {
    const mount = $("[data-home-recent]");
    if (!mount) return;
    mount.innerHTML = DATA.homeRecent
      .map((id) => entries.find((entry) => entry.id === id))
      .filter(Boolean)
      .map(
        (entry) =>
          `<a class="post-row" href="${entry.href}">` +
          `<span class="post-aside"><time class="post-date" datetime="${entry.date}">${formatDate(entry.date)}</time><span class="post-type">${typeLabel(entry.type)} · ${categoryName(entry.category)}</span></span>` +
          `<span class="post-main"><span class="post-title">${escapeHTML(entry.title)}</span><span class="post-desc">${escapeHTML(entry.excerpt)}</span></span>` +
          `<span class="round-arrow" aria-hidden="true">${arrowUpRight}</span>` +
          `</a>`
      )
      .join("");
  }

  /* ============================================================
     Writing: type tabs + category chips + tag filter + pagination
     ============================================================ */
  const writingList = $("[data-writing-list]");

  if (writingList) {
    const params = new URLSearchParams(location.search);
    const state = { type: "", category: "", tag: "", page: 1 };
    if (DATA.types[params.get("type")]) state.type = params.get("type");
    if (DATA.categories[params.get("category")]) state.category = params.get("category");
    state.tag = params.get("tag") || "";
    state.page = Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1);

    const typeTabsMount = $("[data-type-tabs]");
    const categoryChipsMount = $("[data-category-chips]");
    const activeTagButton = $("[data-active-tag]");
    const resultCount = $("[data-result-count]");
    const emptyState = $("[data-writing-empty]");
    const paginationMount = $("[data-pagination]");

    function matches(entry, omit) {
      if (omit !== "type" && state.type && entry.type !== state.type) return false;
      if (omit !== "category" && state.category && entry.category !== state.category) return false;
      if (omit !== "tag" && state.tag && !entry.tags.includes(state.tag)) return false;
      return true;
    }

    function writeURL() {
      const next = new URLSearchParams();
      if (state.type) next.set("type", state.type);
      if (state.category) next.set("category", state.category);
      if (state.tag) next.set("tag", state.tag);
      if (state.page > 1) next.set("page", String(state.page));
      const query = next.toString();
      history.replaceState(null, "", `${location.pathname}${query ? "?" + query : ""}`);
    }

    function renderTypeTabs() {
      if (!typeTabsMount) return;
      const allCount = entries.filter((entry) => matches(entry, "type")).length;
      const items = [{ key: "", label: "全部", count: allCount }].concat(
        Object.entries(DATA.types).map(([key, meta]) => ({
          key,
          label: meta.label,
          count: entries.filter((entry) => entry.type === key && matches(entry, "type")).length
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
      const allCount = entries.filter((entry) => matches(entry, "category")).length;
      const items = [{ key: "", label: "全部分类", count: allCount }].concat(
        Object.entries(DATA.categories).map(([key, meta]) => ({
          key,
          label: meta.name,
          count: entries.filter((entry) => entry.category === key && matches(entry, "category")).length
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
      const filtered = entries.filter((entry) => matches(entry));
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
      const pageEntries = filtered.slice(start, start + PAGE_SIZE);
      writingList.innerHTML = pageEntries.map(entryRow).join("");
      writingList.hidden = pageEntries.length === 0;
      if (emptyState) emptyState.hidden = pageEntries.length !== 0;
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

    /* rail */
    const railCats = $("[data-rail-categories]");
    if (railCats) {
      railCats.innerHTML = Object.entries(DATA.categories)
        .map(([key, meta]) => {
          const count = entries.filter((entry) => entry.category === key).length;
          return `<li><a href="writing.html?category=${key}"${state.category === key ? ' aria-current="true"' : ""}><span>${meta.name}</span><span class="rail-count">${count}</span></a></li>`;
        })
        .join("");
    }
    const railTags = $("[data-rail-tags]");
    if (railTags) {
      const topTags = Object.entries(DATA.tagCounts)
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh-CN"))
        .slice(0, 12);
      railTags.innerHTML = topTags
        .map(([tag, count]) => `<a class="rail-tag" href="writing.html?tag=${encodeURIComponent(tag)}">${escapeHTML(tag)}<span>${count}</span></a>`)
        .join("");
    }
  }

  /* ============================================================
     Categories page
     ============================================================ */
  const categoryGrid = $("[data-category-grid]");
  if (categoryGrid) {
    categoryGrid.innerHTML = Object.entries(DATA.categories)
      .map(([key, meta]) => {
        const items = entries.filter((entry) => entry.category === key);
        const latest = items.slice(0, 2);
        return (
          `<a class="category-card glass" href="writing.html?category=${key}" aria-label="查看${meta.name}分类下的 ${items.length} 条记录">` +
          `<span class="category-glyph" aria-hidden="true">${meta.glyph}</span>` +
          `<span class="category-body">` +
          `<span class="category-head"><span class="category-name">${meta.name}</span><span class="category-count">${items.length} 条记录</span></span>` +
          `<span class="category-desc">${meta.desc}</span>` +
          `<span class="category-latest">${latest.map((entry) => `<span class="category-latest-item"><span class="category-latest-kind">${typeLabel(entry.type)}</span><span class="category-latest-title">${escapeHTML(entry.title)}</span></span>`).join("")}</span>` +
          `<span class="category-foot"><span class="round-arrow" aria-hidden="true">${arrowUpRight}</span></span>` +
          `</span>` +
          `</a>`
        );
      })
      .join("");
  }

  /* ============================================================
     Archive / tags / recent lists
     ============================================================ */
  function archiveRow(entry) {
    return (
      `<a class="archive-row" href="${entry.href}">` +
      `<time class="archive-date" datetime="${entry.date}">${entry.date.slice(5).replace("-", ".")}</time>` +
      `<span class="archive-type" data-type="${entry.type}">${typeLabel(entry.type)}</span>` +
      `<span class="archive-title">${escapeHTML(entry.title)}</span>` +
      `<span class="archive-arrow" aria-hidden="true">${arrowUpRight}</span>` +
      `</a>`
    );
  }

  const archiveMount = $("[data-archive]");
  if (archiveMount) {
    const years = {};
    entries.forEach((entry) => {
      const year = entry.date.slice(0, 4);
      if (!years[year]) years[year] = [];
      years[year].push(entry);
    });
    archiveMount.innerHTML = Object.keys(years)
      .sort()
      .reverse()
      .map(
        (year) =>
          `<section class="archive-year" aria-label="${year} 年">` +
          `<div class="archive-year-head"><h2>${year}</h2><span>${years[year].length} 条记录</span></div>` +
          `<div class="archive-rows">${years[year].map(archiveRow).join("")}</div>` +
          `</section>`
      )
      .join("");
  }

  const recentMount = $("[data-recent]");
  if (recentMount) {
    recentMount.innerHTML = entries.slice(0, 5).map(archiveRow).join("");
  }

  const tagCloud = $("[data-tag-cloud]");
  if (tagCloud) {
    const tags = Object.entries(DATA.tagCounts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh-CN"));
    tagCloud.innerHTML =
      `<div class="tag-cloud-head"><h2>全部标签</h2><span>${tags.length} 个标签</span></div>` +
      `<div class="tag-cloud">${tags
        .map(
          ([tag, count]) =>
            `<a class="tag-index-item" href="writing.html?tag=${encodeURIComponent(tag)}"><span>${escapeHTML(tag)}</span><span class="tag-index-count">${count}</span></a>`
        )
        .join("")}</div>`;
  }

  /* ============================================================
     Heatmap + calendar + stats
     ============================================================ */
  function hashString(value) {
    let hash = 2166136261;
    for (let index = 0; index < value.length; index += 1) {
      hash ^= value.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function seededRandom(seed) {
    let state = seed + 0x6d2b79f5;
    return function () {
      state = Math.imul(state ^ (state >>> 15), state | 1);
      state ^= state + Math.imul(state ^ (state >>> 7), state | 61);
      return ((state ^ (state >>> 14)) >>> 0) / 4294967296;
    };
  }

  const heatCache = {};
  function getHeatData(year) {
    if (heatCache[year]) return heatCache[year];
    const data = new Map();
    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31);
    for (let cursor = new Date(start); cursor <= end; cursor.setDate(cursor.getDate() + 1)) {
      const key = dateKey(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
      if (key > PREVIEW_TODAY) continue;
      const random = seededRandom(hashString(key));
      const weekend = cursor.getDay() === 0 || cursor.getDay() === 6;
      let count = 0;
      if (random() < (weekend ? 0.43 : 0.29)) {
        count = 1 + Math.floor(random() * 3);
        if (random() < 0.2) count += 1 + Math.floor(random() * 2);
      }
      count = Math.min(count, 5);
      if (count) data.set(key, count);
    }
    heatCache[year] = data;
    return data;
  }

  function heatStatsFor(year) {
    const data = getHeatData(year);
    let total = 0;
    let activeDays = 0;
    let longest = 0;
    let current = 0;
    for (let cursor = new Date(year, 0, 1); cursor <= new Date(year, 11, 31); cursor.setDate(cursor.getDate() + 1)) {
      const key = dateKey(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
      if (key > PREVIEW_TODAY) break;
      const count = data.get(key) || 0;
      if (count) {
        total += count;
        activeDays += 1;
        current += 1;
        longest = Math.max(longest, current);
      } else {
        current = 0;
      }
    }
    return { total, activeDays, longest, active: data };
  }

  const entryDateMap = new Map();
  entries.forEach((entry) => {
    if (!entryDateMap.has(entry.date)) entryDateMap.set(entry.date, []);
    entryDateMap.get(entry.date).push(entry);
  });

  function renderHeatmapCard(card) {
    if (!card) return;
    let year = Number(card.dataset.year) || 2026;
    const compact = card.classList.contains("record-card--compact");

    function draw() {
      const stats = heatStatsFor(year);
      const data = stats.active;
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
        if (firstOfMonth) {
          monthLabels.push({ weekIndex, label: `${Number(firstOfMonth.slice(5, 7))}月` });
        }
      });
      if (monthLabels.length && monthLabels[0].weekIndex > 0) {
        monthLabels.unshift({ weekIndex: 0, label: "1月" });
      }
      const cells = weeks
        .map((week, weekIndex) => {
          const dayCells = week
            .map((date, dayIndex) => {
              if (!date.startsWith(String(year))) return `<span class="heat-cell is-empty" aria-hidden="true"></span>`;
              const future = date > PREVIEW_TODAY;
              const count = future ? 0 : data.get(date) || 0;
              const level = Math.min(4, count);
              const label = future ? `${formatDate(date)} · 还未到来` : `${formatDate(date)} · ${count ? count + " 次活跃" : "没有活跃"}`;
              return `<span class="heat-cell l${level}${future ? " is-future" : ""}" data-date="${date}" data-count="${count}" role="img" aria-label="${label}"></span>`;
            })
            .join("");
          return `<span class="heat-week" data-week="${weekIndex}">${dayCells}</span>`;
        })
        .join("");

      card.innerHTML =
        `<div class="record-head">` +
        `<h3 class="record-title">活跃热力图</h3>` +
        `<div class="heat-years" role="group" aria-label="选择年份">` +
        [2026, 2025].map((itemYear) => `<button type="button" class="heat-year${itemYear === year ? " is-active" : ""}" data-heat-year="${itemYear}" aria-pressed="${itemYear === year}">${itemYear}</button>`).join("") +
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

  function renderQuickStats() {
    const mount = $("[data-quick-stats]");
    if (!mount) return;
    const stats = heatStatsFor(2026);
    const items = [
      { value: entries.length, label: "已发布" },
      { value: stats.activeDays, label: "活跃天数" },
      { value: stats.longest, label: "最长连续" },
      { value: Object.keys(DATA.categories).length, label: "覆盖分类" }
    ];
    mount.innerHTML = `<div class="quick-stats-grid">${items.map((item) => `<div class="quick-stat"><strong>${item.value}</strong><span>${item.label}</span></div>`).join("")}</div>`;
  }

  const statsMount = $("[data-stats]");
  if (statsMount) {
    const stats = heatStatsFor(2026);
    const items = [
      { value: entries.length, label: "已发布记录" },
      { value: stats.activeDays, label: "活跃天数" },
      { value: stats.longest, label: "最长连续" },
      { value: Object.keys(DATA.categories).length, label: "覆盖分类" }
    ];
    statsMount.innerHTML = items
      .map(
        (item) =>
          `<div class="stat-card glass"><strong class="stat-value">${item.value}</strong><span class="stat-label">${item.label}</span></div>`
      )
      .join("");
  }

  $$("[data-heatmap-card]").forEach(renderHeatmapCard);
  renderQuickStats();

  function renderCalendarCard(card) {
    if (!card) return;
    const monthAttr = card.dataset.month || "2026-12";
    let viewYear = Number(monthAttr.slice(0, 4)) || 2026;
    let viewMonth = (Number(monthAttr.slice(5, 7)) || 12) - 1;
    const dateParam = new URLSearchParams(location.search).get("date");
    let selectedDate = null;
    if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
      viewYear = Number(dateParam.slice(0, 4));
      viewMonth = Number(dateParam.slice(5, 7)) - 1;
      selectedDate = dateParam;
    }
    const weekdays = ["一", "二", "三", "四", "五", "六", "日"];

    function render() {
      const prefix = `${viewYear}-${pad2(viewMonth + 1)}`;
      if (!selectedDate || !selectedDate.startsWith(prefix)) {
        const dates = [...entryDateMap.keys()].filter((date) => date.startsWith(prefix)).sort();
        selectedDate = dates.length ? dates[dates.length - 1] : null;
      }
      const firstDay = new Date(viewYear, viewMonth, 1);
      const offset = (firstDay.getDay() + 6) % 7;
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
      const today = PREVIEW_TODAY;
      let cells = "";
      for (let index = 0; index < offset; index += 1) cells += `<span class="cal-blank" aria-hidden="true"></span>`;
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
                    `<a class="cal-entry" href="${entry.href}"><span class="cal-entry-kind">${typeLabel(entry.type)}</span><span>${escapeHTML(entry.title)}</span>${arrowUpRight}</a>`
                )
                .join("")}</div>`
            : `<p class="cal-empty">这天没有记录。</p>`);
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
        `<div class="cal-weekdays" aria-hidden="true">${weekdays.map((day) => `<span>${day}</span>`).join("")}</div>` +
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

  $$("[data-calendar-card]").forEach(renderCalendarCard);

  renderHomeRecent();

  /* ============================================================
     Article: reading progress, TOC scrollspy, code copy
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
})();
