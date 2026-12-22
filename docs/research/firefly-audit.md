# Firefly v6.17.0 源码审计与复用路线

> 只读审计 `.research/Firefly-master`（Firefly v6.17.0 / Astro 7.4.13）；未改模板源码，未实跑构建（实测见 `build-spike`，原版截图见 `docs/research/screenshots/`）。路径相对模板根，行号以解压版为准。目标基准：黑白极简、玻璃态卡片、Apple 气质、不要眉标式装饰小字与多余文案、个人网站、可开源上线 GitHub Pages/Vercel。

**结论**：Firefly 是「功能齐全的 ACG 风博客主题」，不是极简脚手架。值得带走的是内容模型、SEO/订阅、Pagefind、Expressive Code 和少量纯逻辑；它的身份（hue 染色、壁纸 hero、三栏堆件、Swup、设置面板）与目标相反，且样式与脚本通过全局 ID、body class、CSS 变量互相咬合。**推荐 B：新建精简 Astro 主题，只移植内核，视觉 100% 重写**；只有「Firefly 的功能一个都不能少」时才 fork 换皮。

## 1. 定位、版本、依赖与构建

### 1.1 基本盘

| 项 | 事实 | 依据 |
|---|---|---|
| 定位 | Fuwari 二次开发的「清新 ACG」全能博客；约 32 个路由文件，覆盖文章、追番、相册、动态、音乐等 | `README.md:6-7,63-71`；`src/pages/` |
| 技术栈 | Astro 7.4.13、Svelte 5.59.1、Tailwind 4.3.5、TS 6.0.3、Vite + Stylus；Node `>=22.23.4`、pnpm 12.23.0 | `package.json:4-8` |
| 默认气质 | hue=165（薄荷青绿）、亮暗跟系统、banner 壁纸、双侧栏、列表布局、100rem 页宽 | `siteConfig.ts:69-79`；`sidebarConfig.ts:14`；`backgroundWallpaper.ts:5` |
| 体量 | `src` 394 文件；组件 119 个 `.astro/.svelte`≈719 KB；样式 31 文件≈186 KB；utils 50 文件≈217 KB | 本次统计 |
| 依赖重量 | 69 runtime + 14 dev；`node_modules`≈977 MiB；pnpm store 约 1200 包；lock 13,602 行 | `package.json`；本机安装 |
| 工程化 | Biome、Astro check、Playwright（仅 code-group）、Actions 构建矩阵 Node 22/24、Pages/Vercel/Cloudflare 配置 | `.github/workflows/build.yml:20,46`；`deploy.yml:29` |

### 1.2 `src/` 地图

| 目录 | 内容 | 审计判断 |
|---|---|---|
| `pages/` | 首页分页、文章、归档、分类、标签、系列、搜索、关于、友链、留言、动态、项目、相册、书签、Bilibili/Bangumi/VNDB/MAL、打赏、RSS/Atom/llms/robots、OG、API | 只留约 8 个页面 |
| `layouts/` | `Layout.astro`（597 行：HTML 壳+主题脚本+全局挂件）、`MainGridLayout.astro`（188 行：三栏网格） | **不可复用**，须先重写 |
| `config/` + `types/` | 24 个配置 TS（含 index 汇总）、33 个类型文件，覆盖壁纸/侧栏/评论/音乐/看板娘/设置等 | 借「类型化配置」思路，不整套搬 |
| `components/` | layout 17、common 26、features 18、pages 23、widget 13 等文件；共 119 个 `.astro/.svelte` | 硬编码功能状态与主题 class，**基本不移植** |
| `styles/`（31，186 KB） | tokens、布局、壁纸、导航、卡片、动效、代码块、各功能页样式 | **全部重写**；只读 `variables.styl`、`navbar.css` 取思路 |
| `plugins/` | 15+ remark/rehype 插件及图表客户端脚本（KaTeX、Mermaid、PlantUML、代码组、GitHub 卡、wiki-link 等） | 只留 reading-time/excerpt/slug 级；重型插件删除 |
| `utils/`（50，217 KB） | 内容排序、URL、schema、TOC、LQIP、字体、栅格、Swup、设置等 | 少数纯逻辑可移植（第 4 节） |
| `content/` | posts（14 篇示例 + 14 张图）、dynamic、projects、spec | 只借 schema 与 Markdown 写法；内容/图片不复制 |
| `i18n/` | 438 个 key × 7 套语言（zh_CN/zh_TW/en/ja/ko/ru/es） | 仅 UI 级翻译、单语言构建；删 |
| `public/` | `pio` 14.6 MiB（Live2D/Spine）、assets 1.4 MiB（含 0.9 MiB 音乐）、gallery | 只保留自有 favicon；其余不复制 |

路由即文件：`/`→`[...page].astro`；`/posts/<id>/`→`posts/[...slug].astro`；`/archive/`、`/categories/`、`/tags/`、`/search/`、`/about/`、`/projects/`；`/rss.xml`、`/atom.xml`、`/sitemap-index.xml`、`/robots.txt`、`/llms.txt`、`/og/<slug>.png`；`/api/allPostMeta.json`、`/api/dynamic.json`。

### 1.3 构建管线（`package.json:13`，8 步串行）

| 步骤 | 脚本/证据 | 作用与代价 |
|---|---|---|
| GitHub 卡片数据 | `scripts/generate-github-card-data.ts:45-65` | 构建期必跑；扫全站 Markdown 的 `::github`，有指令时请求 GitHub API（5s 超时） |
| LQIP | `scripts/generate-lqips.ts:33-59,81-83`、`lqip-utils.ts` | 用 sharp 扫 `src`/`public` 全部图，生成 2×2 色块到 `src/constants/lqips.json`；图多则慢 |
| VNDB 封面 | `scripts/generate-vndb-covers.ts` | 仅启用时下载 |
| `astro build --force` | `astro.config.mjs` 全量；`og/[...slug].ts:31-67` | 强制弃缓存；逐篇用 Takumi + `@fontsource-variable/noto-sans-sc` 全部分片生成 1200×630 OG；Astro Font API 构建期拉字体（`astro.config.mjs:78-111`） |
| 裁剪看板娘 | `scripts/prune-pio-assets.ts:1-5` | 先复制整个 `public/`，构建后再删未启用的 14.6 MiB 资源 |
| 字体子集化 | `scripts/subset-fonts.ts:1-19,124-135` | 扫 `dist/**/*.html` 收字，只为本地字体生成 woff2；对 fontsource 字体无效 |
| 内联脚本压缩 | `scripts/minify-inline-scripts.ts:1-4` | esbuild 压 HTML 内联脚本，保留全局函数名 |
| Pagefind | `scripts/run-pagefind.ts:1-17`、`pagefind.yml` | 构建后索引 dist（兼容 Cloudflare `dist/client`），输出 `pagefind/` |

**判断**：8 步串行、联网、全量扫描、`--force`，构建时间与不确定性偏高。路线 B 只需「astro build → Pagefind」两步，其余按需加。

**图片优化**：`ImageWrapper.astro:75-120` 用 `import.meta.glob` 取 `src/` 图，交 Astro `<Picture>` 生成多宽度/格式；`CoverImage.astro:67-72` 固定 828 宽与 sizes；`image-utils.ts` 读 formats/quality；`public/` 与外链不优化（`astro.config.mjs:116-119` 设 `layout: "none"`）。

### 1.4 外部服务依赖

| 服务 | 位置/模式 | 处置 |
|---|---|---|
| GitHub API | 构建期 `generate-github-card-data.ts:45-65`；客户端补全 `GithubCardManager.astro:64-65` | 不移植 |
| Bilibili / Bangumi / VNDB / MAL | `bilibili-utils.ts:16-30`、`bangumi.astro:31-33,104`、`vndb-utils.ts:36-45`、`mal-utils.ts:64-72`；`siteConfig.ts:262-326` 含用户 ID 与明文 MAL Client ID | 全删；外部 API、限流、封面热链、隐私成本 |
| Memos | `dynamicConfig.ts:28-38`、`memos-adapter.ts` | 随动态删除 |
| 评论 | `commentConfig.ts:3-85`：Twikoo/Waline/Artalk/Giscus/Disqus；脚本多来自 unpkg/esm.sh | 删，或仅留 Giscus 懒加载 |
| 分析 | `analyticsConfig.ts:3-49`：GA/Clarity/Umami/51la；`Layout.astro:166-191` 注入 | 删；或其他只接一种 |
| 音乐 | `musicConfig.ts:27-44` Meting API；本地示例曲 `musicConfig.ts:51-59` | 删 |
| 图片/视频外链 | `backgroundWallpaper.ts:63` 远程 mp4；`coverImageConfig.ts:30-39` 随机封面 API；友链头像等 | 删，改自有/占位图 |
| 第三方 CDN | Spine（`SpineModel.astro:43-44,176-177`）、Waline/Artalk/Giscus | 随功能删 |

**部署**：自带 Pages workflow（`deploy.yml`，Node 24），但 `base: "/"` 写死（`astro.config.mjs:74`）、`siteConfig.site_url` 是作者域名（`siteConfig.ts:51`）、`trailingSlash: "always"`（`:75`）。用于 Pages **项目子路径**要改 `site`/`base` 与站内绝对 URL；Vercel 用 `vercel.json` 即可。

## 2. 视觉系统

### 2.1 骨架与样式层

- **`Layout.astro`**：引入 `main.css`/`immersive-reading.css`/`variables.styl`（43-46）；`<html>` 带壁纸、布局、标签/分类样式属性（160）；head 做 canonical/OG/Twitter、首页 `@graph` JSON-LD、favicon、主题预初始化、字体、RSS/Atom（193-254、344-513）；body 带 `is-home`/`sticky-navbar`/`dynamic-navbar`（515-524）；**无条件挂载** `ConfigCarrier`、`MusicManager`、`FloatingLyrics`、`SakuraEffect`、`WavesEffect`、`FancyboxManager`、`CodeGroupManager`、`GithubCardManager`（562-589），最后 `initLayout()`（594-597）。换皮必须逐项拆。
- **`MainGridLayout.astro`**：`#main-grid`（104-113）→ 左 `SidebarColumn`（115-125）→ `#content-column`（128）→ 分类条（130）→ `<main id="swup-container">`（132-136）→ `#content-wrapper`（139）→ 移动端底栏（145-149）；右栏（152-162）；Spine/Live2D（166-167）；`Footer`（171）；`FloatingControls`（175）；移动抽屉（178）。文章页再在 `#content-wrapper` 内由 `posts/[...slug].astro` 渲染 `#post-container`（244-253）。
- **样式文件**：

| 文件（行数） | 内容 | 关键行 |
|---|---|---|
| `variables.styl`（335） | 主题 token：primary/page-bg/card-bg、亮暗两套、圆角、阴影、模糊、间距、z-index | 7-84、91-154、234-246 |
| `main.css`（683） | Tailwind v4 + 各 CSS 入口；`card-base`、透明卡、按钮、浮层、主题切换保护、列表布局 | 1-11、234-239、287-365、384-430 |
| `layout-base.css`（253） | `#main-grid` 列几何、内容定位 `--content-top`、sticky/dynamic 导航 | 5-17、83-101、173-249 |
| `layout-styles.css`（665） | banner/overlay/fullscreen/none 四壁纸模式的几何与显隐 | 223-330、346-470、550-582 |
| `navbar.css`（327） | 导航毛玻璃层、semi/semifull/none 状态、滚动阴影、浮层玻璃 | 25-71、101-124、256-268 |
| `banner-home.css`（392）等 | 首页大标题、打字机副标题、玻璃圆按钮、内页/文章横幅 | `banner-home.css:329-392` |
| `transition.css`（116） | Swup 120ms 淡出/位移、`onload-animation` 错峰、进度条 | 10-94 |
| `expressive-code.css`（325） | EC 主题色、语言徽章、折叠、代码组、复制按钮 | 20-70、105-170、172-253 |
| `pages/*.css` 等 | 动态/相册/友链/书签/打赏、TOC、tags、waves、markdown、设置面板等 | — |

### 2.2 Token、玻璃、亮暗与主题色

- **单 hue 染色是全局的**：`--hue` 由内联脚本写到 `<html>`（`Layout.astro:403-404`，默认 165）；`--primary: oklch(0.70 0.14 var(--hue))`、`--page-bg: oklch(0.95 0.01 …)`，暗色 `--card-bg: oklch(0.23 0.015 …)`（`variables.styl:7-11,91-95`）。连「白底」都带色度；**要黑白必须重写 token 层，不能只调 hue=0**。
- **玻璃只用于导航与浮层，不是卡片**：`#navbar > div::before` 承担 `backdrop-filter`（`navbar.css:62-71`），semi 为 45% 卡底 + 内高光 + 发丝线（101-105）；浮层/抽屉/TOC/首页圆按钮也有 blur（`navbar.css:256,268`、`FloatingTOC.astro:39,105-106`、`banner-home.css:352-366`）。**`.card-base` 是实色 `--card-bg`**（`main.css:234-236`）；仅 `body.wallpaper-transparent` 时变半透明（`main.css:287-289`），且**仍无 backdrop-filter**。「玻璃态卡片」Firefly 并未实现，必须从零设计。
- **导航玻璃实现讲究**：`@property --navbar-surface-blur` 做过渡；注释提示滤镜必须挂 `::before`、勿加 will-change/z-index 以免采样失效（`navbar.css:22-71`）。抄一条 `backdrop-filter` 容易，抄对移动端表现难。
- **亮暗模式**：渲染前内联脚本按 `localStorage.theme || defaultMode` 解析 light/dark/system、加 `.dark`、为 EC 设 `data-theme`、同步 `meta[name=theme-color]`（`Layout.astro:363-407`），首帧不闪；切换时有 0.5s View Transition，并在过渡期关掉大量 blur/transition（`main.css:96-232`）。**这段防闪烁模式值得复用**，删 hue/壁纸分支即可。
- **设置面板**：`DisplaySettingsIntegrated.svelte` 1,064 行 + `setting-utils.ts` 958 行 + `displaySettingsConfig.ts`；总开关默认 false（`:24`），注释称开启壁纸切换会 +33 KB/页（`:14-24`）。**不移植。**

### 2.3 导航、侧栏、卡片、页脚

- **导航** `Navbar.astro`（464 行）：`#navbar`（126），按壁纸/首页算透明模式并在解析期修正（30-44、127+）；含双主题 Logo、菜单、搜索、音乐、亮暗/设置。桌面下拉 + 移动全屏抽屉 `NavMenuPanel.astro`（452 行）；static/fixed/dynamic 三模式（`siteConfig.ts:127-131`）。
- **侧栏** `SideBar.astro:46-58` 映射 11 种 widget；默认双栏（`sidebarConfig.ts:36-232`）+ 移动底栏（236+）。左：profile/announcement/music/categories/tags；右：dynamic/stats/siteInfo/calendar/TOC/广告。**双 320px 侧栏**是识别度也是内容膨胀源。
- **文章卡** `PostCard.astro:104-260`：`card-base`；`text-3xl` 粗标题 + 左侧主题色竖条（`before:w-1 before:h-5 … before:bg-(--primary)`，131-132）；`PostMeta` 图标胶囊（`PostMeta.astro:86-95`、`main.css:531-534`）；两行摘要；tags；右侧 30% 封面，hover 放大 1.1 + 箭头（249-258）。列表/网格/瀑布流由 `PostPage.astro` 切。
- **个人卡**（`Profile.astro:16-54`）：头像、名字、5×1 主题色短线、bio、图标按钮。**页脚**（`Footer.astro:31-89`）：虚线顶边、居中版权 + RSS/Atom/Sitemap + Powered by。
- **关于「眉标」**：Firefly 没有 uppercase eyebrow，但有等价噪音——标题前竖条、图标胶囊、pin/分类/tag 徽章、内页横幅标题、首页打字机副标题。目标站应只留「大标题 + 一行朴素元信息」。

### 2.4 为什么像 Firefly：7 个识别点

1. **全幅 ACG 壁纸 hero**：banner 65vh / fullscreen 100vh + 暗层 + 大标题阴影 + 打字机 + 玻璃圆按钮（`backgroundWallpaper.ts:65-159`；`banner-home.css:329-383`）。
2. **单 hue 染色的薄荷/青绿世界**：背景、按钮、标签、代码组、阴影都随 hue 变；360° 主题色是卖点。
3. **1rem 圆角白卡浮在带色纸面**：`--page-bg` 带色、`--card-bg` 实色、可选 border+soft shadow；暗色是带青调深灰，非纯黑。
4. **导航/浮层玻璃 + 高光发丝线**：局部使用，靠 `backdrop-filter` + `color-mix` 叠出「糖玻璃」（`navbar.css:25-124`）。
5. **三栏高密度**：双 320px 侧栏、11 个 widget、分类条、卡片、页脚连续堆叠。
6. **大号粗标题 + 封面叙事**：标题前竖条、30% 封面、hover 放大、标签胶囊，卡片「满」。
7. **重动效重装饰**：Swup 120ms、onload 错峰、主题 View Transition、打字机、壁纸轮播/视频、樱花 Canvas、波浪 SVG（`transition.css:10-94`；`Layout.astro:576-580`；`effectsConfig.ts`；`waves.css`）。

实机截图（`docs/research/screenshots/`）印证了上述判断：桌面为壁纸 hero + 三栏，导航条是毛玻璃，卡片为实白色；移动端为壁纸首屏 + 单列白卡。

## 3. 功能盘点与取舍

> **Keep**=保留内核；**Adapt**=改写/降级；**Remove**=不进首版。

| 功能 | 现状/证据 | 建议 | 理由 |
|---|---|---|---|
| 文章（MD/MDX） | `content.config.ts:62-91`；`posts/[...slug].astro`；MDX/KaTeX/代码组 | **Keep** | 核心；frontmatter 裁到 title/published/updated/description/tags/category/draft/pinned/image |
| 首页分页 | `[...page].astro:11-16`；`PostPage.astro`；列表/网格/瀑布 | **Adapt** | 改单列或双列编辑式；删布局切换与瀑布脚本 |
| 归档 | `archive.astro`；`ArchivePanel.astro`（年分组、URL 参数筛选、折叠，392 行） | **Keep（重写）** | 留按年时间线；筛选改静态标签页，不留近 400 行客户端面板 |
| 分类/标签 | `categories/index.astro`、`tags/index.astro`；`content-utils.ts:159-221` | **Adapt** | 标签留（静态 `/tags/<name>/`）；分类可留可并；别用 `?tag=` 客户端筛选 |
| 系列 | `series/index.astro`、`SeriesNav.astro`、`content-utils.ts:110-153` | **Remove** | 连载才需要，多一层分组/导航 |
| 搜索 | Pagefind：`run-pagefind.ts`、`pagefind.yml`、`search.astro:18-41`、`Navbar.astro:430-464`、`Search.svelte:95-120` | **Keep（换 UI）** | 必备；复用懒加载/HEAD 预检/API；重写面板；加 `force_language: zh` |
| RSS/Atom | `rss.xml.ts:11-31`、`atom.xml.ts:9-26`、`feed-utils.ts:93-206`；另有 `/rss/`、`/atom/` 两个 HTML 导览页 | **Adapt** | 留 `/rss.xml` + alternate；Atom 与导览页可删 |
| sitemap/robots | `astro.config.mjs:239-285`；`robots.txt.ts:5-21` | **Keep** | 标准 SEO；反向只列实际路由 |
| `llms.txt` | `llms.txt.ts:92-133` | **Adapt（可选）** | 低成本，首版后补 |
| TOC | `toc-utils.ts`（433 行）、`FloatingTOC`（370 行）、`SidebarTOC`、`toc-shared.ts`、`toc.css` | **Adapt** | 只留文章内一处；用 `headings` + IntersectionObserver 约 80 行重写；删双 UI/悬浮球/指示条 |
| 代码高亮 | `astro.config.mjs:164-237`；`expressiveCodeConfig.ts:9-45`；`expressive-code.css` | **Keep（精简）** | 留 EC 双主题 + 复制 + 行号；删折叠/code-group/语言徽章与 Logo |
| 图片与封面 | `ImageWrapper.astro:75-120`、`CoverImage.astro:57-81`、`image-utils.ts`、`lqip-utils.ts`、`generate-lqips.ts`；随机封面 `coverImageConfig.ts:30-39` | **Adapt** | Astro `<Picture>` + 占位/LQIP 可选；删随机 API、外链热图、远程视频 |
| 评论 | `commentConfig.ts:3-85`；`components/comment/*`（6 个） | **Remove / 可选 Giscus** | 首版无评论；要就只留 Giscus 懒加载 + 环境变量 |
| 分析 | `analyticsConfig.ts:3-49`、`Layout.astro:166-191` | **Remove / 单一可选** | 4 套追踪脚本过重且涉隐私 |
| 音乐 | `musicConfig.ts`；`MusicManager` 673 行、`MusicPlayerView` 1004 行、`FloatingLyrics` 375 行；示例 MP3 915 KB | **Remove** | 体量大、外部 API、曲目有版权，与极简不符 |
| Live2D/Spine | `pioConfig.ts`、`Live2DWidget.astro`、`SpineModel.astro`、`public/pio` 14.6 MiB；README 注明模型来自 B 站 UP 主 | **Remove** | 体积、许可、审美三重不合；裁剪脚本本身即包袱 |
| 樱花/波浪 | `effectsConfig.ts`；`SakuraEffect` 569 行、`WavesEffect` 355 行、`workers/sakura.worker.ts`、`waves.css` | **Remove** | Canvas/Worker 耗电，与玻璃叠加；纯装饰 |
| Bilibili/Bangumi/VNDB/MAL | 4 个页面（100–280 行）、`utils/*-utils.ts`、`components/pages/{...}`、`siteConfig.ts:262-326` | **Remove** | 4 个 API、token/ID、NSFW、封面热链、双模式；维护远大于价值 |
| 动态 | `content.config.ts:99-106`、`dynamicConfig.ts`、`DynamicFeed.svelte`、`api/dynamic.json.ts`、Memos | **Remove（可后补）** | collection + API + Svelte 流 + 评论；非必需 |
| 友链 | `friendsConfig.ts`、`friends.astro`、`spec/friends.mdx` | **Adapt / 可选** | 纯静态卡片列表可留；删评论/随机/说明文案 |
| 相册 | `galleryConfig.ts`、`gallery/*`、PhotoSwipe、密码相册 | **Remove（可后补）** | 配置/图片管理/灯箱；首版用占位图即可 |
| 项目 | `content.config.ts:108-131`、`projects/*`、`ProjectCard.astro` | **Keep / Adapt** | 贴合个人站；卡简化到标题+一句描述+链接/状态 |
| 书签导航 | `booknavConfig.ts`、`booknav.astro`（265 行） | **Remove** | 链接目录，维护重 |
| 打赏 | `sponsorConfig.ts`、`sponsor.astro`、二维码图 | **Remove** | 含收款码/名单/评论，非极简必需 |
| 广告 | `sidebarConfig.ts:176-231`、`Advertisement.astro` | **Remove** | 默认关闭，但与审美/体验冲突 |
| 公告 | `announcementConfig.ts`、`Announcement.astro` | **Remove** | 多余文案；如需要，一条可关闭纯文本 |
| 多语言 | `translation.ts:17-51`、`i18nKey.ts`（438 key）、7 套语言、`siteConfig.lang` | **Remove** | 仅 UI 翻译、无 locale 路由；按单语言构建；文章 `lang` 还会拆 Pagefind 索引 |
| 设置面板 | `DisplaySettingsIntegrated.svelte` 1,064 行、`setting-utils.ts` 958 行、`displaySettingsConfig.ts` | **Remove** | 运行时换肤/换壁纸/换布局，体积与状态复杂度高 |
| 主题色 | `siteConfig.themeColor.hue:165`、全站 hue 变量、360° 选择器 | **Remove** | 目标黑白；固定中性 token，不留运行时 hue |
| 移动端 | 768/1024/1280 断点、移动底栏、全屏抽屉、`blurRamp`（`backgroundWallpaper.ts:205-214`） | **Adapt** | 单列 + 顶部玻璃条 + 折叠菜单；不留长 widget 堆 |
| Swup | `astro.config.mjs:122-152`；65 个源文件提及；6 个容器 | **Remove** | 多容器 SPA 是重皮与高耦合源；MPA，最多原生 View Transitions |
| 亮暗模式 | `Layout.astro:344-483`；`LightDarkSwitch.svelte`；`.dark` + EC `data-theme` | **Keep** | 复用防闪烁预初始化，改纯黑白 token |
| 社交链接 | `profileConfig.links`；`Profile.astro:55-94`；banner links | **Keep / Adapt** | 自绘/内联 SVG；去多余 showName 与说明 |

**精华**：内容模型与排序/聚合、SEO/JSON-LD 实体、RSS/sitemap/robots、Pagefind 懒加载、EC 双主题、主题防闪烁、`navbar.css` 的工程细节。
**糟粕/负担**：四壁纸 × 三导航 × 双/单侧栏 × 列表/网格 × 主题色 × 设置面板的状态矩阵；Swup 编排；11 widget；15+ 插件；音乐/看板娘/特效/动漫数据；UI 级 7 语言；8 步构建与联网；ACG 素材的版权尾巴。
**v1 范围**：首页、文章、归档、标签、关于、搜索、RSS、sitemap、robots；可选项目与 `llms.txt`。其余不进首版。

## 4. 可复用资产（路径 / 行号 / 难度）

### 4.1 建议移植或借鉴

| 资产 | 精确位置 | 难度 | 要点 |
|---|---|---|---|
| 内容集合 | `content.config.ts:62-91`（posts）、`:108-131`（projects） | 低 | 直接改 schema；删 password/series/seriesOrder/prev*/next* |
| 排序、上下篇、标签/分类 | `utils/content-utils.ts:7-38,159-221` | 低 | pinned→日期；PROD 才滤 draft；去 i18n 依赖即可独立 |
| 相关文章 | `utils/content-utils.ts:228-342` | 中 | `Intl.Segmenter` + Jaccard + 半年半衰期；可选 |
| URL/canonical | `utils/url-utils.ts:36-55,78-98` | 低 | `url()` 感知 `BASE_URL`，利于子路径；删 i18n；canonical 剥查询串可留 |
| 路由模式 | `[...page].astro:11-16`、`posts/[...slug].astro:55-70`、`archive.astro`、`tags/index.astro` | 中 | 复用 `getStaticPaths` + `render(entry)` 的 `Content/headings`；页面壳不用 |
| SEO/JSON-LD | `Layout.astro:193-254`、`posts/[...slug].astro:158-197`、`schema-utils.ts:88-201`、`schema-image.ts:11-175` | 中 | Person/Organization/WebSite/BlogPosting/Breadcrumb + 稳定 `@id` 成熟；裁 Config 类型 |
| RSS | `rss.xml.ts:11-31`、`feed-utils.ts:93-142` | 中 | 摘要用 `@astrojs/rss` 即可；全文 RSS 需 AstroContainer + MDX/Svelte renderer + sanitize-html，暂不做 |
| Atom | `atom.xml.ts:9-26`、`feed-utils.ts:147-206` | 中 | 手写 XML；可选；只留 RSS 时整块删 |
| sitemap/robots/llms | `astro.config.mjs:239-285`、`robots.txt.ts:5-21`、`llms.txt.ts:92-133` | 低 | 反向重写过滤；llms 轻量 |
| Pagefind | `package.json:13`、`run-pagefind.ts:1-17`、`pagefind.yml:1-6`、`search.astro:18-41`、`Navbar.astro:430-464`、`Search.svelte:95-120` | 中 | 构建步骤与懒加载/probe 可抄；UI 重写；中文注意第 7 节 |
| Expressive Code | `astro.config.mjs:164-237`、`expressiveCodeConfig.ts:9-45` | 中 | 留 `one-light`/`one-dark-pro` + 行号 + 复制；删折叠/徽章/Logo/code-group |
| 图片组件 | `ImageWrapper.astro:75-120`、`CoverImage.astro:57-81`、`image-utils.ts`、`lqip-utils.ts`、`generate-lqips.ts:33-59,81-83` | 中 | `<Picture>` 响应式可参考；LQIP 可按需；删随机封面/远程 |
| 字体 | `fontConfig.ts:29-113`、`FontSetup.astro:63-94`、`subset-fonts.ts`、`astro.config.mjs:78-111` | 低-中 | 默认系统字体（`fontConfig.ts:92`）方向正确；新站系统字体 + 一个等宽即可 |
| 主题预初始化 | `Layout.astro:344-483` | 中 | 只取 theme/system/dark + `data-theme` + meta；删 hue/壁纸分支 |
| 轻量插件 | `plugins/remark-reading-time.mjs`、`remark-excerpt.js`；`rehype-slug`、`rehype-autolink-headings` | 低 | 直接移植或换官方包；`posts/[...slug].astro:68-70` 重复 `render` 两次，可合并 |

### 4.2 不建议移植

| 资产 | 位置 | 原因 |
|---|---|---|
| 布局/页面壳 | `Layout.astro`、`MainGridLayout.astro`、`Navbar.astro`、`SideBar.astro`、`PostCard.astro`、`Footer.astro` | 功能挂件、全局 state、Tailwind 风格串与 Swup 依赖 |
| 样式体系 | `src/styles/**` | 186 KB，以 hue 与四壁纸模式为轴；覆盖成本高于重写 |
| TOC 双实现 | `toc-utils.ts`、`FloatingTOC.astro`、`SidebarTOC.astro` | 绑定多 ID、Swup、滚动状态；重写更快 |
| 设置/布局运行时 | `DisplaySettingsIntegrated.svelte`、`setting-utils.ts`、`grid-layout-utils.ts`、`fullscreen-wallpaper-utils.ts` | 千行状态管理，只为运行时换肤 |
| 重型插件 | `remark-mermaid*`、`remark-plantuml*`、`rehype-code-group`、`remark-wiki-link.js`（601 行）、GitHub 卡片 | 依赖/样式/维护成本高 |
| OG 生成 | `og/[...slug].ts`（463 行）+ Noto 全分片 | Takumi + 字体 + 构建时间；用静态 OG 或不做 |
| i18n / 加密文章 | `src/i18n/**`；`crypto-utils.ts`、`EncryptedContent.astro` | i18n 非多语言路由；AES 密码文章是客户端加密 + 仅 noindex（`posts/[...slug].astro:233-236`），不是访问控制 |

## 5. 复用路线：A 对比 B

| 维度 | A：fork 换皮 | B：新主题 + 移植内核 |
|---|---|---|
| 工作量 | 需改 Layout/MainGridLayout/Navbar/PostCard/SideBar/Footer + 几乎全部 CSS，同时维持 Swup/主题/设置联动；>1 周且易回归 | 搭壳 + 移植 8–12 个小模块、页面/样式新写；约 3–5 天出 v1 |
| 可控性 | 低：改 ID/class 静默破坏 CSS 或 Swup；全局脚本持续运行 | 高：只留自己理解的代码，无隐藏运行时 |
| 性能 | 基线重：69 依赖、186 KB CSS、Svelte 岛、全局挂件、8 步构建 | 可近零 JS（主题内联、Pagefind 懒加载，EC 仅复制等小脚本）；CSS 自控 |
| 长期维护 | 上游 v6.x 快迭代，换皮越多合并越难 | 自主；可参考 Firefly release 吸收好点子，不背代码 |
| 审美匹配 | 低：hue、壁纸 hero、三栏、重动效是身份，拆掉只剩残壳 | 高：玻璃材质、字阶、留白、单色系统可完全按目标做 |
| 许可/功能 | 许可风险低（MIT），但须保留声明、素材仍不能用；功能全 | 许可同样低；v1 覆盖核心，其余按需加 |
| **结论** | 仅「功能全要」时选 | **推荐** |

**B 的保留清单（带 MIT 声明）**：`content.config.ts`（裁剪）；`content-utils.ts`（排序/聚合）；`url-utils.ts`、`date-utils.ts`；`schema-utils.ts`、`schema-image.ts`（裁类型）；`remark-reading-time.mjs`、`remark-excerpt.js`；`rss.xml.ts`/`robots.txt.ts`/`llms.txt.ts` 的生成逻辑；`scripts/run-pagefind.ts` + `pagefind.yml`（加 `force_language: zh`）；`astro.config.mjs` 的 sitemap/mdx/expressiveCode 子集；`expressiveCodeConfig.ts` 与 `expressive-code.css` 参考；`ImageWrapper.astro`/`lqip-utils.ts`/`generate-lqips.ts`（仅需 LQIP 时）；`Layout.astro:344-483` 主题预初始化思路；全文 RSS 再评估 `feed-utils.ts`。

**必须新写**（约 20–25 个文件）：`config/site.ts`；`content.config.ts`；`layouts/BaseLayout.astro`；`components/{Header,Footer,GlassCard,PostCard,Prose,Toc,Search,ThemeToggle}.{astro,svelte}`；`pages/{index,archive,about,404}.astro`、`pages/posts/[...slug].astro`、`pages/tags/index.astro`（及 `[tag].astro`）、`rss.xml.ts`、`robots.txt.ts`、可选 `llms.txt.ts`；`styles/{tokens,base,glass,prose}.css`；`utils/{content,url,schema}.ts`；`scripts/run-pagefind.ts`、`pagefind.yml`、`astro.config.mjs`。

**TOC 重写**：一次 `const { Content, headings } = await render(entry)`；只渲染 h2/h3；IntersectionObserver 高亮；不依赖 Swup，不引入 `TOCManager`。

**验收**：无 hue、无壁纸/特效脚本、无 Swup；系统字体栈；无 accent 竖条/眉标/图标胶囊；玻璃限于导航与少量 hero 卡，正文保持高对比；Node 24 下 `pnpm build` 通过；`dist/pagefind` 中文可搜；390px 无横向滚动；子路径部署可用。

### 5.1 隐藏契约（若选 A 或直接复用组件，必须保留）

- **Swup 容器**：`astro.config.mjs:127-134` 指定 `#banner-overlay-container`、`#banner-dim-container`、`#swup-container`、`#left-sidebar-dynamic`、`#right-sidebar-dynamic`、`#floating-toc-wrapper`；对应 `MainGridLayout.astro:133`、`WallpaperSection.astro:536-540`、`FloatingTOC.astro:26`。左右动态容器是**永远为空的占位**（`SidebarColumn.astro:63-68`），缺了 Swup 会退化为整页加载；`updateBodyClass: false`（`astro.config.mjs:143`），body class 由 `swup-transitions.ts` 的 hooks 手动维护（如 `:150-161`）。
- **全局 ID 是 CSS 契约**：`#navbar`、`#navbar-wrapper`、`#top-row`、`#content-panel(-inner)`、`#main-grid`、`#content-column`、`#content-wrapper`、`#wallpaper-wrapper`、`#post-container`、`#post-cover`、`#search-panel`、`#display-setting`、`#nav-menu-panel` 等；`banner-home.css:385-392` 明写「改 ID 会静默失效」。
- **`<html>` 属性/类**：`data-wallpaper-mode`、`data-fullscreen-layout`、`data-has-wallpaper`、`data-tag-style`、`data-category-style`、`data-theme`、`data-waves-enabled`、`data-gradient-enabled`、`data-banner-title-enabled`、`data-layout-init`、`dark`、`enable-card-border`（`Layout.astro:160`；`variables.styl:87-88`；`main.css:252-266`）。
- **`<body>` class**：`is-home`、`sticky-navbar`、`dynamic-navbar`、`wallpaper-transparent`、`card-follow-theme-hue`、`enable-card-border`、`menu-open`、`immersive-reading`、`device-*`（`Layout.astro:515-557`；`main.css:287-365,394-396`；`layout-base.css:45,64,83-101`；`layout-styles.css:550-582`）。
- **CSS 变量**：`--hue`、`--card-transparent-opacity`、`--navbar-glass-blur`、`--navbar-surface-blur`、`--navbar-panel-blur`、`--content-top`、`--cols-*`、`--content-ratio-*`、`--banner-height-*`、`--page-width`、`--content-delay`。
- **localStorage（至少 15 键）**：`theme`、`hue`、`overlayCardOpacity`、`fullscreenLayout`、`wallpaperMode`、`bannerTitleEnabled`、`cardBorderEnabled`、`cardFollowThemeEnabled`、`wavesEnabled`、`gradientEnabled`、`overlayBlur`、`overlayOpacity`、`bannerCarouselEnabled`、`sakuraEnabled`、`postListLayout`。
- **window 全局**：`window.swup`、`window.pagefind`、`window.__loadPagefind`、`window.__fireflyMusic`、`window.initSemifullScrollDetection`、`window.FloatingTOC`；依赖顺序见 `Layout.astro:566-570` 注释（MusicPlayerView 须在 slot 与 MusicManager 之后）。
- **索引标记**：`Markdown.astro:10` 的 `data-pagefind-body`、`pagefind.yml:1-6` 的排除、`astro.config.mjs:343` 标题锚点的 `data-pagefind-ignore`，都是跨文件隐式约定。

**因此 A 的「换皮」不是改一个 CSS 文件，而是维持以上整套契约——这是选 B 的核心理由。**

## 6. 许可、署名与素材

- **MIT 义务**：保留版权与许可声明（`LICENSE:1-22`：Copyright (c) 2024 saicaca；Copyright (c) 2025 CuteLeaf）；在软件及文档的副本/实质部分中附带；衍生可商用/闭源，但声明不可删，不提供担保。只在 README 写「灵感来自」而不保留许可文本不够。
- **Firefly 的署名位置**：`LICENSE:3-4`；`README.md:63-71`（参考组件设计请注明 Firefly）、`README.md:269-302`（Fuwari、素材版权、MIT 与版权声明）；`Footer.astro:64-86`；RSS `templateTheme`（`rss.xml.ts:26-28`）；Atom generator（`atom.xml.ts:20`）；`feed-utils.ts:202`；`SiteInfo.astro:104-105,130`。
- **重写视觉层后的 README 致谢（建议原文）**：
  > 本站视觉、布局与交互为原创实现；内容模型、RSS/SEO、搜索构建等参考并部分移植自 **Firefly**（MIT，Copyright (c) 2025 CuteLeaf，https://github.com/CuteLeaf/Firefly）与 **Fuwari**（MIT，Copyright (c) 2024 saicaca，https://github.com/saicaca/fuwari）。原始 MIT 许可全文与版权声明见 `LICENSE` 与 `THIRD_PARTY_NOTICES.md`；未使用原项目示例图片、音乐、壁纸、Live2D/Spine 模型或字体素材。
  如实际复制了代码文件，务必把两份 MIT 声明放入仓库并保留源文件版权；仅借鉴思路/架构则 MIT 义务不触发，但主动致谢是惯例。保留 Firefly 页脚「Powered by」不是 MIT 强制，沿用其代码结构时建议保留或说明。
- **绝不带入的素材**：`public/pio/**`（14.6 MiB；README 290 行注明切片来自 B 站 UP 主）；`public/assets/music/**`（HOYO-MiX 曲目 + 封面）；`src/assets/images/{DesktopWallpaper,MobileWallpaper}`、`avatar.avif`、`logo/firefly-*.png`、`effects/sakura.png`；`public/gallery/**`；`src/content/posts/images/**`、`guide/cover.avif`；`docs/images/**`；打赏二维码 `public/assets/images/sponsor/*`、广告图 `ad/*`。README 273 行明确流萤图版权归米哈游；远程壁纸/视频/随机图 API 也不要沿用。改用自有、CC0 或明确标注的占位图。
- **配置与隐私**：`siteConfig.ts:317` 明文 MAL Client ID（公开客户端标识也应迁移 env 并轮换）；VNDB `apiToken` 注释要求不入库（`:307`）；作者邮箱、统计 ID、友链头像 URL 等属个人配置。`FooterConfig.html` 经 `set:html` 原样注入（`Footer.astro:10-20,40`），仅放可信内容。密码文章是客户端 AES-256-GCM（`crypto-utils.ts:15-47`），密文仍在页面且仅 `noindex`，**不是访问控制**，开源站不建议保留。

## 7. 风险清单

| 风险 | 证据 | 等级 | 对策 |
|---|---|---|---|
| 构建时间/稳定 | 8 步串行、`--force`、逐篇 OG + Noto 全分片、全量 LQIP、构建期 GitHub API（`package.json:13`；`generate-github-card-data.ts:45-65`；`og/[...slug].ts:31-67`） | 高（原样）/低-中（新主题） | 不在原模板上优化；B 只留 build + pagefind；构建实测见 `build-spike`；CI 缓存依赖/字体 |
| Node 26 兼容 | 声明 `>=22.23.4`（`package.json:5-8`）；CI 只测 22/24（`build.yml:20,46`）；部署用 24（`deploy.yml:29`）；本机 Node 26.15.1 | 中 | 本地/CI/Vercel 统一 Node 24 LTS；26 不作唯一验证环境；失败先换 24 定位，勿盲改依赖 |
| Astro 7/依赖联动 | Astro 7.4.13、Svelte 5.59、Tailwind 4.3、TS 6；lock 13,602 行 | 中 | 沿用同一锁文件与版本族；不单独升级某包；`--frozen-lockfile`；避免 `--force` 掩盖缓存 |
| 字体体积/网络 | 正文默认 system（`fontConfig.ts:92`）；仅标题/副标题/代码走 fontsource；Font API 构建期拉取；本地子集扫全 HTML；OG 读 Noto 全分片 | 中 | Apple 风直接用系统字体，不加载中文 webfont；最多一个等宽；不把 Noto 全量发客户端 |
| Pagefind 中文 | 按 `<html lang>` 分索引；`posts/[...slug].astro:206` 可随文章 `lang` 变；中文仅 extended 支持分词、无词干；`pagefind.yml` 未设 `force_language`；开发模式假结果（`Search.svelte:20-33`） | 中 | `pagefind.yml` 加 `force_language: zh`；文章不设 `lang`；用 extended（`pnpm exec pagefind --help` 实测为 extended）；构建后用多字词/标题词验收；不混排 `lang` |
| 移动端毛玻璃 | Firefly 注释移动端 blur 逐帧重栅格，做 2px 量化/缓存/设备开关（`CLAUDE.md`；`backgroundWallpaper.ts:205-214`；`navbar.css:51`）；壁纸切换 +33 KB/页（`displaySettingsConfig.ts:14-24`） | 高（玻璃+动态背景叠） | 玻璃仅导航 + 1–2 个首屏卡；正文卡实色/高不透明；不做全屏视频/动画壁纸；限制同时 blur 层；`@supports` + `prefers-reduced-transparency/motion` 降级；390px 与 Lighthouse 实测 |
| 换皮/Swup 耦合 | 65 个源文件提及 swup；6 容器（`astro.config.mjs:127-134`）；大量 body/html 状态与 15 个 localStorage 键 | 高（仅 A） | 不走 A；若必须复用组件，先固定 5.1 的契约并逐页回归 |
| 第三方/隐私/供应链 | 多 CDN 脚本、4 个追踪器、4 个动漫/收藏 API、评论系统、外链图片、构建期外部请求 | 中 | v1 全移除；只保留 Pagefind 构建；统计最多一个；锁文件 + Dependabot；不引远程脚本 |
| 子路径部署 | `base: "/"` 写死、`site` 为作者域名、`trailingSlash: always`；Pages 项目页需子路径 | 中 | 新主题用 env 设 `site`/`base`；`url()`/canonical/sitemap/RSS 全走绝对解析；部署前验证 Pages 项目路径或自定义域名 |

**执行结论**：把 Firefly 当「参考实现 + 可移植 utils 库」，不是模板。先用一个周末完成 B 的最小闭环（首页/文章/归档/标签/搜索/RSS/SEO + 黑白玻璃视觉），再决定项目页、`llms.txt`、全文 RSS、Giscus 等可选件；Firefly 留在 `.research/` 对照与出处，不进最终构建链。

### 参考
- Pagefind 多语言/中文分词（v1.6.0，extended 支持 zh/ja/th 分词、无词干）：https://pagefind.app/docs/multilingual/
