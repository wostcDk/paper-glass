# 实现说明（Implementation Notes）

> 对应已确认的 v2 设计稿。记录正式站的架构、数据流、关键取舍、验证结果与仍待完成的事项。  
> 最后更新：2026-12-22

## 1. 概览

- **技术栈**：Astro 7.4.13 静态输出 + TypeScript + 原生 CSS/JS + Pagefind 1.6 + Shiki（Astro 内置）+ Pagefind 搜索；无 React / Svelte / Swup / Tailwind 运行时。
- **内容**：`writing` 与 `projects` 两个 content collections，使用 Astro content layer（`glob` loader）。24 篇写作 + 3 个项目为**示例占位**。
- **构建**：`pnpm build` = `astro build && pagefind --site dist`；36 个页面、Pagefind 27 个正文页。
- **部署**：GitHub Pages Actions（`.github/workflows/deploy.yml`），自动处理用户站/项目站 `base`；已本地验证子路径构建并完成线上部署。
- **状态**：**已上线** → <https://wostcdk.github.io/paper-glass/>（仓库 <https://github.com/wostcDk/paper-glass>，Pages Source: GitHub Actions）。首次部署工作流运行 `51058691088` 成功（build → QA 227 项 → Configure Pages → deploy）；线上页面、搜索、热力图与移动端均已验收。因本机 git HTTPS 到 github.com 会被重置，推送走 GitHub REST API（Git Data）；本地 git 保留完整开发提交历史，远程为 API 生成的初始提交 + 站点提交 + 后续提交。

## 2. 路由与页面

| 路由 | 文件 | 内容 |
| --- | --- | --- |
| `/` | `src/pages/index.astro` | Hero + 速览卡、精选文章、混合类型最新 3 条、3 个项目、记录热力图 + 统计、关于 |
| `/writing/` | `src/pages/writing/index.astro` | 全部 24 条；类型 Tab / 分类 Chip / 标签筛选 / 分页 / 搜索入口 / 右栏日历+分类+标签 |
| `/writing/[slug]/` | `src/pages/writing/[slug].astro` | 24 篇全文；TOC、进度、代码复制、标签、上下篇、JSON-LD |
| `/categories/` | `src/pages/categories/index.astro` | 4 个分类卡片（数量 + 最新两条） |
| `/projects/` | `src/pages/projects/index.astro` | 3 张项目卡 + GitHub 更多瓷砖 |
| `/projects/[slug]/` | `src/pages/projects/[slug].astro` | 3 个项目详情页（设计稿中的可选项，已实现） |
| `/activity/` | `src/pages/activity.astro` | 统计、年度热力图、日历、最近发布；`#stats` / `#heatmap` / `#calendar` |
| `/archive/` | `src/pages/archive.astro` | 按年分组（2026：22；2025：2） |
| `/tags/` | `src/pages/tags/index.astro` | 43 个标签与数量 |
| `/about/` | `src/pages/about.astro` | 自述、照片占位、3 张事实卡、联系面板 |
| `/404.html` | `src/pages/404.astro` | 404 页面 |
| `/rss.xml` | `src/pages/rss.xml.ts` | RSS 2.0（24 条） |
| `/robots.txt` | `src/pages/robots.txt.ts` | 允许抓取 + sitemap |
| `/sitemap-index.xml` | @astrojs/sitemap | 自动生成 |
| `/search-manifest.json` | `src/pages/search-manifest.json.ts` | 最近 5 条、24 条索引摘要、页面入口（供搜索建议与本地回退） |

路由由 `getStaticPaths` 在构建期静态生成，无服务端运行时。

## 3. 内容模型

`src/content.config.ts`：

- `writing`: `title`, `description`, `date`（YAML 日期）, `type`（article/essay/diary/note）, `category`（tech/design/life/reading）, `tags[]`, `cover?`, `reading?`, `draft`, `featured`, `updated?`。
- `projects`: `title`, `year`, `description`, `tags[]`, `cover`, `order`, `draft`, `links[]`。

约定：

- 文件名为 `id` / URL slug；`draft: true` 仅开发环境可见。
- `reading` 未填时按正文长度估算（约 350 字/分钟，最低 1 分钟）。
- 分类/类型显示名与顺序在 `src/config/taxonomy.ts`；个人资料、近况、关于页在 `src/config/site.ts`。
- 内容说明与新增步骤见 `src/content/README.md`。

**示例数据说明**：

- 24 篇内容（5 文章、5 随笔、7 日记、7 笔记）、43 个标签、3 个项目、全部个人资料均为示例；上线前替换。
- 为了让热力图能展示一年内的分布，14 篇 2026 年示例内容的发布日期从原型的秋冬季分散到了 1–10 月（9 月 16–18 日形成 3 天连续、2 月 8–9 日与 8 月 15–16 日各 2 天连续）。原型截图保留原始日期；**只改了日期字段，不改标题、类型、分类、标签、正文或排序首页可见内容**。
- 首页前 8 条、最近发布 5 条、分类最新两条未受影响；月份默认选中仍为 2026-12。

## 4. 动态数据的组装

`src/lib/content.ts` 提供读取、排序、标签/分类/年份聚合、相邻文章、项目摘要、`WritingSummary` 序列化。

`src/lib/activity.ts` 的 `buildActivityData(entries, github?)` 在构建期计算：

- `counts`：`YYYY-MM-DD → 活跃次数`（默认每条内容 = 1；GitHub 可选合并）。
- `years`：最近两个年份（2026、2025）。
- `entries`：供日历使用（日期、类型、标题、URL）。
- `stats`：已发布记录、最新年份活跃天数、最长连续、覆盖分类。
- `yearStats`：各年 total / activeDays / longest。

服务端把 `activity` 通过 `<script type="application/json" id="page-data">` 嵌入首页、文章 Hub、记录页（`BaseLayout` 的 `pageData` prop）；客户端 `src/scripts/main.js` 读取后渲染热力图与日历。统计卡与快捷统计由服务端直接渲染（无 JS 也可见）。**热力图与日历的 DOM 由客户端生成**；未启用 JS 时这两块不会绘制（其余内容与列表是静态 HTML）。

### GitHub 贡献

- `scripts/fetch-github-activity.mjs` 用 GraphQL `contributionsCollection` 获取当前年 + 上一年，写出 `src/data/github-activity.json`。
- `src/lib/github.ts` 在构建时读取并校验；`buildActivityData` 将贡献次数叠加进 `counts`，因此会同时影响活跃次数、活跃天数与最长连续；日历仍只展示站内内容。
- 环境变量：`GITHUB_USERNAME`、`GITHUB_TOKEN`（只读 token；classic PAT 的 `read:user` 或 fine-grained token 的用户读取权限；用户提供的 fine-grained token 已实测可用）。
- **当前状态：已启用**。已为 `wostcDk` 抓取快照（2026-12-22；2026-12-17、2026-12-22 各 1 次贡献），并把公开快照 `src/data/github-activity.json` 随仓库提交，因此部署无需在 Actions 配置 token 即可显示真实贡献。
- 当前结果：2026 共 **24 次活跃 / 24 个活跃日 / 最长连续 3 天**（站内 22 + GitHub 2）；2025 共 **2 次 / 2 天**；已发布 24、覆盖分类 4。日历只列站内内容（12.17 与 12.22 只在热力图显示）。
- 刷新：本地 `.env` 放只读 `GITHUB_USERNAME` / `GITHUB_TOKEN`，运行 `pnpm fetch:github` 后提交新快照；或配置仓库变量 `GITHUB_USERNAME` + secret `GH_ACTIVITY_TOKEN`，`deploy.yml` 在构建前自动刷新。token 不进入仓库（`.env` 已 gitignore）。
- 验证：以 fixture（2026-01-15:+5、12-18:+3、12-19:+2、2025-11-11:+4）构建，统计从 24/22/3/4 → 24/23/3/4，2026 汇总 22 → 32，2025 汇总 2 → 6，2026-01-15 等级 l1 → l4；fixture 已移除，随后用真实快照复验。 
- 无快照时自动回到站内数据（2026：22 次 / 22 天 / 最长 3 天）。

## 5. 客户端交互（`src/scripts/main.js`）

- **主题**：`paper-glass-theme` localStorage；`BaseLayout` 内联脚本首帧设置 `data-theme`，避免闪烁；跟随系统变化（未手动选择时）；同步 `theme-color`。
- **下拉导航**：`[data-dropdown]` hover/focus/click 状态机；`dataset.openMode` 防止 hover 后点击误关闭；Esc 关闭并把焦点还给触发按钮；点击外部关闭；`aria-expanded` 同步；筛选 URL 的 `type` 会同步 `aria-current` 到下拉项。
- **移动菜单**：`hidden` 切换、背景滚动锁定、`aria-expanded` / `aria-label` 同步、图标切换为关闭；点击链接/外部/Esc 关闭。
- **搜索**：
  - 打开方式：按钮、`/`、`Ctrl/⌘ K`；焦点进入输入框；Esc 关闭并还原焦点；背景滚动锁定；Tab 焦点循环。
  - 空查询：manifest 最近 5 条。
  - 非空查询：先用 manifest 立即显示标题/摘要/标签匹配（避免冷 CDN 下等待 Pagefind），同时动态 `import(<base>pagefind/pagefind.js)` → `init()` → `search(q)` → `data()`；Pagefind 返回后替换为全文结果 + 高亮摘要，并追加 manifest 中匹配的静态页面（日记/随笔/笔记/关于/分类/记录等）。
  - Pagefind 会在空闲时（`requestIdleCallback`，或 2.2s 兜底）预加载，也会在鼠标悬停/聚焦搜索按钮时提前加载；首次打开弹层即开始加载。线上优化前冷启动首次 Pagefind 搜索约 7s（GitHub Pages CDN + wasm/index 下载）；加入 manifest 即时结果 + 空闲预热后复测：输入「极简」约 **0.17s** 出现 manifest 结果、约 **2.7s** 被 Pagefind 全文高亮结果替换；本地 <1s。 
  - 生产构建外（如 dev）或 Pagefind 不可用时，自动回退到 manifest 子串搜索。
  - Pagefind 返回的 URL 会按 `base` 归一化；已用子路径构建验证。
- **文章 Hub**：服务端输出全部 24 条 `.article-row`（带 `data-entry-type/category/tags`）；`main.js` 从 DOM 读取、生成类型 Tab / 分类 Chip（动态计数）、筛选、8 条/页分页、空状态、active tag、URL 同步（`history.replaceState`）。在脚本启动前，CSS 先隐藏第 9 条以后，避免闪现；无 JS 时全部 24 条可见。
- **热力图**：按年生成 53/54 周网格、月份标签、周标签、5 档等级、图例、tooltip、年份切换；未来日期视觉弱化；`aria-label` 提供日期+次数。移动端在卡片内横向滚动并带右侧渐隐提示。
- **日历**：周一起始；可翻月；有内容的日期带圆点；今天描边；选中实心；默认选中当前月最后一条；下方列出条目；`aria-pressed`；`aria-live` 更新。
- **文章**：TOC 滚动高亮（阈值 150px）、阅读进度条、复制按钮（Clipboard API + textarea 回退）、灰阶代码块装饰（给 Shiki `<pre>` 加 header、语言、复制）。
- **滚动入场**：IntersectionObserver 添加 `.is-visible`；`prefers-reduced-motion` 时直接显示。
- **初始数据工具**：`withBase` 服务端用于链接/资源；客户端使用 `<html data-base>`；搜索/日历/热力图链接均已在服务端或数据里拼好。

## 6. 视觉实现要点

- 设计 token 与组件样式继承已确认的 `design-preview/assets/style.css`，搬到 `src/styles/global.css` 并补充实现细节；字体从 `src/assets/fonts` 经 Vite 处理（带 hash，自动适配 base）。
- **glass**：26px 模糊；下拉单独使用高不透明度表面（36px）确保 7 项菜单可读；暗色独立配方；`prefers-reduced-transparency` 与不支持 `backdrop-filter` 时退回实色。
- **响应式**：960px 折叠导航；1000px 隐藏文章 Rail；1100px 记录区单列；720px 移动布局；390px 无横向溢出。
- **滚动容器修正**：`html/body` 使用 `overflow-x: clip` 而不是 `hidden`，否则 `body` 会成为滚动容器，导致文章右侧 TOC 的 `position: sticky` 失效（在实现中发现并修复）。
- **代码块**：`src/config/code-theme.mjs` 是自研全灰阶 Shiki 主题（背景 `#0c0c0e`，冷灰 token，实测无彩色泄漏）；Shiki 的 `.line` 为 block 且源码换行会形成空行，因此 `.code-block code { white-space: normal }` + `.line { white-space: pre }`，行高约 25px。
- **字体**：Inter 拉丁可变子集（约 48KB）+ 斜体（约 52KB，当前正文渲染可能不用斜体；保留给引用/强调）；`font-display: swap` + preload；中文系统栈。
- **图像**：原创 SVG 封面/头像/人像占位；无位图压缩负担；`img` 带 `width/height` / `alt` / lazy（首屏主图除外）。
- **图标**：`src/components/Icon.astro` 内联 SVG（线性、24 viewBox），无图标库。
- **页脚**：品牌、5 个导航链接、3 个社交/订阅图标、版权、Firefly 致谢。

## 7. 搜索实现细节

- `pagefind.yml`：`force_language: zh`（ISO 639-1 `zh`，不是 `zh-CN`；否则中文检索退化为按字匹配）；排除 `data-pagefind-ignore`、`nav`、`footer`。
- 仅文章详情页与项目详情页带 `data-pagefind-body`；TOC、返回链接、标签、上下篇等带 `data-pagefind-ignore`。Pagefind 索引 27 个正文页（24 + 3 项目）/ 5,591 词 / 1 语言。
- `data.meta.title` 来自正文第一个 `<h1>`，即文章标题；在客户端去掉 ` — ` 之后的后缀。
- 已测关键词：`极简` → 搭建网站文章；`backdrop-filter` → 2 篇；`日记` → 7 篇日记 + 文章/日记页面；`重构` 等中文词；不存在词 → 空态。
- 静态页面（关于、分类、记录等）不在 Pagefind 正文索引中，由 `search-manifest.json` 提供页面级匹配与最近建议。
- 本轮 spike 记录：`.research/spikes/search-code-spike.md`（不进入最终仓库）。

## 8. 与设计稿的差异 / 取舍

| 设计稿 | 正式实现 | 原因 |
| --- | --- | --- |
| 类型/分类/标签筛选（组合） | `/writing/?type=…&category=…&tag=…` 查询参数 + 客户端筛选 | 与原型交互一致；组合筛选灵活 |
| “最终生成静态 `/diary/`、`/categories/tech/`、`/tags/css/` 索引页” | 分类/归档/标签 hub 是静态页；筛选索引未单独生成 | 降低重复页面与维护成本；详情页、归档、标签、分类 hub 均已静态生成；可后续补 |
| Expressive Code（Firefly 方案） | Astro 内置 Shiki + 自研灰阶主题 + 自研 header/复制 | 更轻、依赖更少；效果一致；无需移植 EC 内部 CSS 覆盖 |
| 项目详情为可选项 | 已实现 3 个项目详情页 | 让项目卡片有真实落点，内容更完整 |
| 首页最近 3 条由日期决定 | 固定 `homeRecentIds`（12.20 日记 / 12.16 笔记 / 12.12 随笔） | 保留原型的混合类型编排；日期调整后仍稳定 |
| 24 条示例内容沿用原型日期 | 14 条 2026 年日期被分散到 1–10 月 | 让活跃热力图能呈现全年分布与连续记录（统计仍来自真实内容日期） |
| Preview 中热力图为 247 次/109 天示例 | 正式站 = 内容日期 + 真实 GitHub 快照：24 条内容、2026 共 24 次活跃 / 24 天 / 最长 3 天 | 正式站不使用虚构活跃数字；已合并 `wostcDk` 的公开贡献 |
| 搜索覆盖“24 条内容 + 页面” | Pagefind 覆盖正文；manifest 补充页面与最近入口 | Pagefind 只索引带 `data-pagefind-body` 的详情页；避免列表页重复命中 |

## 9. 验证记录（2026-12-22）

- `pnpm check`：45 files，**0 errors / 0 warnings / 1 hint**（唯一 hint 为 `document.execCommand` 弃用提示，仅用于剪贴板回退）。
- `pnpm build`：**36 pages**；`sitemap-index.xml` 生成；Pagefind 索引 27 页 / 5,591 词 / 1 语言 / 0 filters / 0 sorts。
- `pnpm test:qa`：**227 checks passed, 0 failed**；0 console errors / page errors / failed requests。
  - 覆盖全部 9 个页面、3 个项目详情、404、RSS/robots/sitemap/manifest。
  - 覆盖主题持久化、下拉（click/hover/Esc/aria）、Pagefind 中文搜索与 `<mark>` 高亮、筛选/分页/空状态、URL 同步、日历翻月选日、热力图年切换与 tooltip、TOC 粘性/scrollspy、进度条、复制、代码灰阶与行高、移动菜单与搜索、390px 无溢出。
  - 链接检查：86 个内部链接（含查询参数）+ 14 个资源全部 200；无遗留 `.html` 链接。
  - 文档基础：每页唯一 h1、meta description、canonical、alt、按钮命名、无重复 id。
- 子路径：`BASE_PATH=/paper-glass/ SITE_URL=https://your-name.github.io pnpm build` 后，`BASE_PATH=/paper-glass/ pnpm test:qa` 同样 **227 项全部通过**；首页/文章/详情/记录 200、CSS 生效、封面前缀正确、导航前缀正确、Pagefind 搜索命中且结果 URL 带 `/paper-glass/`、canonical 正确；0 错误。随后已恢复默认 `/` 构建并复跑 227 项通过。
- 视觉：`docs/implementation/screenshots/` 44 张（1440 亮/暗、390 移动、搜索、下拉、代码块、记录页各状态、项目详情、404）。
- GitHub 合并：fixture 验证通过并移除；随后抓取 `wostcDk` 真实快照（2 个活跃日 / 2 次贡献）并提交，2026 统计 24/24/3/4，2026-12-17 与 2026-12-22 在热力图可见（12.17 使 12.16–12.18 形成连续 3 天）；QA 的动态统计断言已改为读取页面数据，227 项通过。
- 线上部署（2026-12-22）：GitHub Actions 运行 `51058691088`、`51060394024` 均 success；`https://wostcdk.github.io/paper-glass/` 及首页/文章/详情/记录/分类/项目/归档/标签/关于全部 200；线上 Chrome 验证 canonical（`https://wostcdk.github.io/paper-glass/`）、统计 24/24/3/4、2026 汇总「共 24 次活跃 · 24 天有记录」、下拉菜单、写作筛选（日记 7 条）、移动菜单（10 个子链接）、390px 无横向溢出、0 console/page/request 错误。线上额外验证：RSS 内链接带 `/paper-glass/`、robots 指向 sitemap、缺失路径返回自定义 404（HTTP 404 + 页面标题「页面不存在」）、搜索结果点击进入正确文章；搜索延迟与优化见 §5。

## 10. 已知限制 / 后续

- **上线已完成**：<https://wostcdk.github.io/paper-glass/>；后续推送到 `main` 即自动触发构建 + QA + 部署。
- **本地发布通道**：本机 `git push` 到 `github.com:443` 被网络重置，首次上线用 GitHub API（Git Data）推送；后续更新如遇同样问题可继续用本地 `.research/push-api.mjs`（需 `.env` 的 `GITHUB_PUSH_TOKEN` 或写权限 `GITHUB_TOKEN`）或在本机用 GitHub Desktop 推送。写 token 仅保存在本机 `.env`（已 gitignore）；只读 token 已在聊天中公开过，上线后建议轮换。
- 所有个人资料、内容、项目、图片是占位；上线前替换（`docs/CONTENT-TODO.md`）。
- 热力图/日历由客户端渲染；禁用 JS 时统计可见但图与日历为空（列表 URL 等仍是静态 HTML）。
- 独立静态筛选页（`/diary/` 等）未生成；见 §8。
- 搜索 Pagefind 中文依赖 `force_language: zh` 与词典；生僻词可能退化为单字匹配；页面结果由 manifest 补充，未做相关度融合排序。
- 未做评论、访问统计、相册、友链、多语言、文章密码、搜索同义词；当前均为默认关闭/未包含。
- 未在真实移动设备/Safari 上人工验收；已用 Chrome headless（本地 + 线上）覆盖 390 / 820 / 1440、暗色与减少动画场景。
- 要自动刷新 GitHub 数据时，Actions 中默认 `GITHUB_TOKEN` 不足以读取贡献，需要配置 `GH_ACTIVITY_TOKEN` secret（或手动刷新并提交快照）；当前已提交的快照不依赖该 secret。
- 依赖审计 / Lighthouse 尚未在线上跑最终报告；可上线后补测并归档。

## 11. 复现命令

```bash
pnpm install
pnpm check
pnpm build
pnpm test:qa
node tools/capture-site.mjs docs/implementation/screenshots
```

预览已确认的设计原型（独立于正式站）：

```bash
node tools/serve-preview.mjs 4173 design-preview
# http://127.0.0.1:4173/
```
