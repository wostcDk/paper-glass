# Firefly v6.17.0 构建验证与界面取证（Build Spike）

> 执行日期：2026-12-22（Asia/Shanghai）  
> 对象：`.research/Firefly-master`（由 `.research/firefly-master.zip` 解压，Firefly **v6.17.0** / Astro **7.4.13**；目录内无 `.git`）  
> 目的：验证"原版 Firefly 能否在本机安装、启动、出图"，并为后续"换皮 / 自建"提供一手视觉与工程证据。  
> 源码与架构层面的审计见同目录 [firefly-audit.md](firefly-audit.md)；本文只记录**实际执行、实际耗时、实际截图与观察**。

## 0. 结论（TL;DR）

| 项目 | 结果 |
|---|---|
| 依赖安装 | ✅ 成功。官方 npm registry，`Done in 48.5s`，exit 0。pnpm store 已预热，1199 个包全部 reuse（非冷缓存成绩） |
| dev 启动 | ✅ 成功但**很慢**：`astro ready in 125548 ms`（约 2 分 05 秒）；首次请求 `/` 还要 17.2s 冷编译，之后 0.01–0.6s |
| 页面可访问 | ✅ `/`、`/posts/firefly/`、`/projects/` 均 HTTP 200 |
| 截图 | ✅ 共 14 张（必选 5 张 + 扩展 9 张：暗色/移动/全页/prod 对照）；全部已用 `read_image` 逐张目视确认非空白 |
| 生产构建 | ✅ 额外验证：直接 `pnpm exec astro build --force` 成功，40 页 / `43.23s` / `dist` 377 文件 39.25MB。**未运行**完整 `pnpm build` 的生成器、字体子集、Pagefind（原因见 §5） |
| preview | ✅ 额外验证：`ready in 30 ms`，3 条路由 200，0 console error、0 failed request、0 broken image |
| 收尾 | 两个服务均已停止，4321 / 4322 已释放，无残留 Firefly node 进程；`src/` 0 个文件被修改 |
| 最大风险 | 首次 dev 启动慢且依赖网络/字体；Swup 首屏后预取约 **1.5MB HTML**；示例内容日期/草稿/外链音乐必须清理；`pnpm build` 会写 `src/constants` 生成文件，本次未验证 |

---

## 1. 环境与 npm registry 测速

| 组件 | 实际值 |
|---|---|
| 工作目录 | `E:\项目\个人网站-2`（PowerShell） |
| Node | v26.15.1（满足 `engines.node >=22.23.4`） |
| pnpm | 12.23.0（= `packageManager`；`.npmrc` 开启 `manage-package-manager-versions = true`） |
| npm | 11.21.3 |
| pnpm store | `E:\.pnpm-store\v11`（已存在，安装时大量 reuse） |
| 磁盘 | E: 剩余约 64.6GB |
| Chrome | 140.0.7339.185，`C:\Program Files\Google\Chrome\Application\chrome.exe` |
| 操作系统色彩方案 | **暗色**（系统 `prefers-color-scheme: dark`；影响下文 CLI 截图，见 §4） |

### 测速命令与结果

```powershell
npm ping --registry=https://registry.npmjs.org
# 总耗时 4.68s；npm notice PONG 3474ms

curl.exe -s -o NUL -w "http_code=%{http_code} time_total=%{time_total}s\n" -I https://registry.npmjs.org/astro
# http_code=200 time_total=1.524630s

curl.exe -s -o NUL -w "http_code=%{http_code} time_total=%{time_total}s\n" -I https://registry.npmmirror.com/astro
# http_code=200 time_total=0.284368s
```

结论：官方源可用（HEAD 1.52s，`npm ping` PONG 3.47s），npmmirror 明显更快（0.28s，约 5 倍），但**优先官方源**；本次安装直接用官方源，未切换镜像、未改全局配置。

---

## 2. 安装依赖（只动 `node_modules`）

为保证后台进程在调用结束后存活，安装/构建/服务都通过 `Start-Process cmd.exe /c <wrapper.cmd>` 启动，输出重定向到 `.research/tmp/*.log`，并记录 PID。包装脚本是可复现的（`.research/tmp/run-install.cmd` 等）。

实际执行（等价于在 `.research/Firefly-master` 下）：

```powershell
pnpm install --registry=https://registry.npmjs.org
```

日志：`.research/tmp/install.log`（wrapper 记录 `STARTED=14:20:43.50`、`EXIT_CODE=0`、`FINISHED=14:21:32.36`）。

**结果**

- `Done in 48.5s using pnpm v12.23.0`，exit code **0**；墙钟约 48.9s。
- 1199 个包解析/复用：`reused 1199, downloaded 0, added 1199`（store 已有缓存，**冷缓存安装会显著更慢**，本机数据不能当作 CI 耗时）。
- `esbuild postinstall: Done`；`preinstall` 的 `only-allow pnpm` 校验通过；没有 peer dependency / 引擎 / 原生模块报错。
- 7 条 `[WARN] Request took ~20.8s`（`@astrojs/runtime`、`@babel/{core,generator,parser,helper-*}`、`@astrojs/{mdx,language-server}`），是官方源个别 metadata 请求慢，不影响结果。
- pnpm 提示有新版本 12.30.1、Astro 提示有 7.5.3；**均未升级**，保持 lockfile 对应版本（重要）。
- 未使用 `--ignore-scripts`，未加 `--force`。

---

## 3. dev server 启动与可用性

### 启动命令

```powershell
# 工作目录：.research/Firefly-master
pnpm dev --host 127.0.0.1 --port 4321
```

本次通过 `.research/tmp/run-dev.cmd` 用 `Start-Process ... -WindowStyle Hidden` 启动，日志 `.research/tmp/dev.log`。  
记录：**wrapper cmd PID 53600 → node PID 25496**（监听 `127.0.0.1:4321`）。

### 时间线（来自 `.research/tmp/dev.log`）

| 时刻 | 事件 |
|---|---|
| 14:21:43 | 启动 |
| 14:23:59 | `[vite] connected.`（约 +2m16s） |
| 14:24:02 → 14:24:09 | `[content] Syncing content` → `Synced content`（约 7s） |
| 14:24:11 | `[WARN] [assets] The Zen Maru Gothic font family does not support ... 600` |
| 14:24:16 | `astro v7.4.13 ready in 125548 ms`；`Local http://127.0.0.1:4321/` |
| 14:24:18 → 14:24:25 | `[vite] [optimizer] bundling dependencies...`；astro-icon 加载图标包 |
| 14:24:41 | 第一条 `[200] / 411ms`（首次访问冷编译） |

- 从启动到 ready 约 **2 分 33 秒**（Astro 自报 125.5s，另有外层包装开销）；从启动到第一次首页 200 约 **2 分 58 秒**。
- 首次 `Invoke-WebRequest http://127.0.0.1:4321/` 耗时 **17.2s**（Vite 依赖优化 + 首编译），返回 200，HTML 1,015,379 bytes（dev 未压缩、内联大量样式/脚本）。
- 之后 probe 快速访问：`/` 0.08s、`/posts/firefly/` 0.60s、`/projects/` 0.17s（服务端日志 13–98ms）。
- 未做"第二次启动"计时；从日志看主要耗时在 content sync / 字体 / Vite optimize，**二次启动应更快，但未实测，不作承诺**。
- 启动无 error 退出；`EXIT_CODE` 只会在停止后写入（本次由我们 taskkill）。

### 路由探测

```powershell
curl.exe -s -o NUL -w "%{http_code} %{time_total}s %{size_download}B\n" http://127.0.0.1:4321/
curl.exe -s -o NUL -w "%{http_code} %{time_total}s %{size_download}B\n" http://127.0.0.1:4321/posts/firefly/
curl.exe -s -o NUL -w "%{http_code} %{time_total}s %{size_download}B\n" http://127.0.0.1:4321/projects/
```

| 路由 | HTTP | 首次/热访问 | dev HTML 大小 | 说明 |
|---|---|---|---|---|
| `/` | 200 | 首次 17.2s / 热 0.08s | 1,015,382 B | 首页；文章链接首项为 `/posts/firefly/` |
| `/posts/firefly/` | 200 | 0.60s | 1,032,481 B | 首页第一篇文章（置顶 Firefly 主题介绍，非 `/posts/guide/`） |
| `/projects/` | 200 | 0.17s | 916,913 B | 项目页路由存在且开启（`siteConfig.pages.projects: true`） |

---

## 4. 截图：方法、清单与验证

### 4.1 方法

- 没有下载 Playwright 浏览器；复用 Firefly devDependency 里已有的 `@playwright/test@1.65.1`，以 `executablePath` 指向**系统 Chrome 140** 启动 headless，脚本 `.research/tmp/capture.mjs`（以及 `probe.mjs`、`prod-probe.mjs`）。
- 选 Playwright 而不是纯 CLI 的原因：暗色要写站点自己的 `localStorage.theme = "dark"`；移动端要 `isMobile/hasTouch/移动 UA` + 精确 390×844；还要在 `load + document.fonts.ready + 4s` 后取图。脚本里 `animations: "disabled"`、`caret: "hide"`。
- 亮/暗验证：暗色场景先 `addInitScript(() => localStorage.setItem("theme", "dark"))` 并 `colorScheme: "dark"`，截图前确认 `html.dark` 为 true（报告里 `darkClass=True, themeStorage=dark`）；亮色场景 `colorScheme: "light"`、不写 theme（站点默认 `defaultMode: "system"`，系统暗色会被覆盖为 light）。
- 移动：390×844、DPR 1、`isMobile: true`、`hasTouch: true`、Android Pixel 8 UA；**输出恰为 390×844**。移动端默认走 `postListLayout.mobileDefaultMode: "grid"`。
- 全页图（`*-full.png`）用 `fullPage: true` 作为结构参考；**存在固定定位元素/懒加载造成的拼接伪影**（见 §6.6），首屏判断以非 full 图为准。

### 4.2 Chrome headless CLI 实测（补证，不作为交付截图）

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --disable-gpu --hide-scrollbars `
  --no-first-run --window-size=1440,1000 --screenshot=".research\tmp\cli-home-light.png" `
  --virtual-time-budget=6000 --user-data-dir=".research\tmp\chrome-cli-light" "http://127.0.0.1:4321/"
# exit 0，4.6s，产出 1440×1000 / 841,718 B

# 另一次加 --force-dark-mode / 独立 user-data-dir：exit 0，2.9s，1440×1000 / 776,935 B
```

- **重要发现**：本机系统色彩方案是暗色，`defaultMode: "system"` 使**不带任何 flag 的 CLI 截图也解析为暗色**（`cli-home-light.png` 实际是暗色页面）；`--force-dark-mode` 同样得到暗色，即该 flag 在本机**有效但无法用来得到亮色**。
- 因此：暗色可通过 CLI `--force-dark-mode` 或站点 localStorage 实现；**亮色截图必须显式模拟 `prefers-color-scheme: light`**（本次用 Playwright 的 `colorScheme: "light"`，可靠且可复现）。CLI 测试图留在 `.research/tmp/`，未计入交付截图。
- CLI 的 `--virtual-time-budget=6000` 下打字机副标题只到一半（"In Reddened Chrysal"），Playwright 等真实 4s 后文案完整（"In Reddened Chrysalis, I Once Rest"）——后续自动化取图应等真实时间/等动画稳定，别只靠 virtual time。

### 4.3 截图清单（`docs/research/screenshots/`）

必选 5 张：

| 文件 | 路由 / 场景 | 视口 | 模式 | 尺寸 | 大小 | 备注 |
|---|---|---|---|---|---|---|
| [home-desktop-light.png](screenshots/home-desktop-light.png) | `/` 首页 | 1440×1000 | 亮 | 1440×1000 | 949,410 B | 截图时随机壁纸为樱花粉（`d2`） |
| [home-desktop-dark.png](screenshots/home-desktop-dark.png) | `/` 首页 | 1440×1000 | 暗 | 1440×1000 | 832,953 B | 暗色壁纸（`d5` 雨中窗边）；`html.dark` 已确认 |
| [home-mobile-light.png](screenshots/home-mobile-light.png) | `/` 首页 | 390×844 | 亮 / 移动 | 390×844 | 295,117 B | `isMobile`，移动端 grid 布局 |
| [post-desktop-light.png](screenshots/post-desktop-light.png) | `/posts/firefly/` | 1440×1000 | 亮 | 1440×1000 | 855,854 B | 首页第一篇文章 |
| [projects-desktop-light.png](screenshots/projects-desktop-light.png) | `/projects/` | 1440×1000 | 亮 | 1440×1000 | 657,617 B | 2 个项目卡片 |

扩展对照 9 张（同样已目视确认）：

| 文件 | 场景 | 尺寸 | 大小 |
|---|---|---|---|
| [post-desktop-dark.png](screenshots/post-desktop-dark.png) | 文章页暗色（换暗色壁纸） | 1440×1000 | 825,723 B |
| [mobile-dark.png](screenshots/mobile-dark.png) | 首页移动暗色 | 390×844 | 380,304 B |
| [home-desktop-light-full.png](screenshots/home-desktop-light-full.png) | 首页亮色全页 | 1440×3281 | 1,402,907 B |
| [home-mobile-light-full.png](screenshots/home-mobile-light-full.png) | 首页移动亮色全页 | 390×4786 | 743,457 B |
| [post-desktop-light-full.png](screenshots/post-desktop-light-full.png) | 文章页亮色全页 | 1440×3680 | 1,362,567 B |
| [projects-desktop-light-full.png](screenshots/projects-desktop-light-full.png) | 项目页亮色全页 | 1440×1809 | 730,195 B |
| [home-desktop-light-prod.png](screenshots/home-desktop-light-prod.png) | **生产构建**首页亮色（preview 4322） | 1440×1000 | 699,279 B |
| [post-desktop-light-prod.png](screenshots/post-desktop-light-prod.png) | 生产构建文章页 | 1440×1000 | 810,129 B |
| [projects-desktop-light-prod.png](screenshots/projects-desktop-light-prod.png) | 生产构建项目页 | 1440×1000 | 647,858 B |

验证方式：全部用 `read_image` 目视过（非空白、内容完整、中文/字体正常）；PNG 头读取尺寸与上表一致；`capture-report.json` 记录 7 个 dev 场景 `status=200`、`navError=none`、0 console error、0 broken image；全页图另含噪点伪影说明（§6.6）。

### 4.4 dev 与 prod 的肉眼差异（务必知道）

- **草稿只在 dev 出现**：dev 首页有"草稿示例"（`draft: true`）→ `归档 14 / 文章示例 11`；prod 为 `归档 13 / 文章示例 10`（`归档 = 10 + 3`）。dev 不能代表发布后的信息架构。
- **壁纸按次随机**：`backgroundWallpaper.ts` 的 desktop 是 6 张列表（`d1..d6`）、mobile 是 `m1..m6`，亮/暗各一套；每次加载从列表随机。所以不同截图/不同次访问的主视觉不同，对比设计时不要误认为布局变化。
- prod 截图与 dev 截图版式、字体一致（Zen Maru Gothic 已加载），仅壁纸、计数不同。

---

## 5. 生产构建与 preview 补验

### 5.1 为什么只跑 `astro build`，没跑完整 `pnpm build`

任务要求"不修改任何 src 源码或配置"。阅读 `package.json` 的 `build`（8 步串行）与 `scripts/*` 可知完整构建会**写入 src**：

- `generate-github-card-data.ts` → `src/constants/github-card-data.json`（并访问 GitHub）
- `generate-lqips.ts` → `src/constants/lqips.json`
- `generate-vndb-covers.ts` → src 下封面目录（并访问 VNDB）
- 后续 `subset-fonts.ts` / `minify-inline-scripts.ts` / `run-pagefind.ts` 才写 `dist/`

因此本次只执行不写 src 的编译步骤，生成数据沿用仓库自带文件（二者均存在：`github-card-data.json` 427B、`lqips.json` 2405B）。**完整 `pnpm build` 尚未验证**，这是需要后续在副本/允许改 src 时补测的一项。

### 5.2 实际命令与结果

```powershell
# 工作目录：.research/Firefly-master（后台 wrapper：.research/tmp/run-build.cmd → build.log）
pnpm exec astro build --force
```

- 开始 14:27:53 → 结束 14:28:58，墙钟约 **65.7s**；`EXIT_CODE=0`。
- 日志要点：`[content] Syncing content` 4s；`[types] Generated 6.13s`；`[vite] built in 10.90s` 和 `2.07s`；图像优化 56 项 `Completed in 6.71s`；`[build] 40 page(s) built in 43.23s`；`sitemap-index.xml created`。
- 产物：`dist/` **377 文件 / 39.25MB**；`dist/index.html` **422,597 B**（约 413KB 原始，83KB gzip 传输）。
- 警告（非致命）：
  - `The Zen Maru Gothic font family does not support ... 600`（出现 3 次；可用字重 300/400/500/700/900）——配置里某处用了 600，实际回退，不影响出图。
  - Vite `Some chunks are larger than 500 kB after minification`——JS 主包偏大，后续可拆。
- 未执行 `prune-pio-assets`（39.25MB 里仍含未使用的看板娘资源，完整构建会裁剪）、字体子集化、内联脚本压缩、Pagefind 索引——**本次 39.25MB 是上限值**。

### 5.3 preview

```powershell
pnpm preview --host 127.0.0.1 --port 4322   # wrapper PID 45072 → node PID 46312；.research/tmp/preview.log
# astro v7.4.13 ready in 30 ms；Local http://127.0.0.1:4322/
```

- `/`、`/posts/firefly/`、`/projects/`、移动 `/` 全部 **200**；0 console error、0 failed request、0 broken image（对照 dev 亮色加载偶发 1 条 `/_image/... net::ERR_ABORTED`，属被取消的图片请求，最终图无破图）。
- 字体：`document.fonts.check('700 72px "Zen Maru Gothic"') === true`，首页 72px 展示标题使用的是已加载的 Zen Maru Gothic。
- prod 构建出的页面渲染正常（3 张 `*-prod.png` 已目视），可作为"原版可构建、可静态部署"的证据。

---

## 6. 原版界面观察（逐张看图 + DOM 实测）

以下几何数据来自 `.research/tmp/layout-probe.json`（1440×1000 亮色首页、文章、项目；390×844 移动首页），为 2026-12-22 当次 dev 采样。

### 6.1 全局骨架与关键尺寸

| 元素 | 桌面 1440×1000 | 移动 390×844 |
|---|---|---|
| `#navbar` | x=74, y=0, **1293×72**，居中悬浮圆角玻璃条 | x=0, y=0, **390×63**，顶栏（无圆角/无悬浮边距） |
| 壁纸横幅 | 首页 `--banner-height-home: 65vh` = **650px**；文章/项目页 `max(45vh, 380px)` = 450px | 首页 banner 文本层 **390×549**；`#main-grid` 从 y=500 开始 |
| `#main-grid` | x=58, y=**594**, 1325 宽（首页）；文章/项目 y=**394**。**主区上移压住横幅下缘约 56px**，形成"卡片浮在壁纸上"的层叠 | x=0, y=500, 390 宽 |
| 左栏 `#left-sidebar` | x=74, w=**280** | 隐藏；`#mobile-bottom-sidebar` 移到文章列表之后（y=3175，h=1456） |
| 中栏 `#post-list-container` | x=370, w=**701** | x=7, w=**376**（卡片） |
| 右栏 `#right-sidebar` | x=1086, w=**280** | 隐藏，合并进底部 sidebar |
| 第一张文章卡 | x=370, y=666, **701×264** | x=7, y=563, **376×381**（移动为封面在上） |
| 网格间距 | 74→354 左栏，370→1071 中栏，1086→1366 右栏：**栏间约 16px**，整体 58..1383 | 卡片左右 7px 边距 |
| 页高 | 首页 3281 / 文章 3680 / 项目 1809 | 首页 4786 |
| 横向溢出 | 无（`scrollW == innerW`） | 无 |

- 三段式比例约为 **280 / 701 / 280**（内容区 1325），`pageWidth: 100rem`（`--page-width: 100rem`）；1rem 圆角（`--radius-large: 1rem`）。
- 首页 1000px 首屏可见：完整 650px 横幅 + 中栏分类条 + 第一张文章卡（y=666..930）+ 第二张卡顶部约 50px；左栏只露出个人资料卡（底部图标行正好在折线附近，公告在折线以下）；右栏露出"最新动态"与"站点统计"上部。**首屏约 60% 被壁纸/标题占据，信息入口从 y≈594 才开始**，审美优先、密度中上。
- 文章页 1000px 首屏：450px 横幅（标题+摘要）→ 三栏从 394 开始 → 文章头图上半；项目页首屏可看到筛选区和两张项目卡大部分。

### 6.2 导航（桌面 / 移动）

- 桌面：左侧 logo（叶片图标 + "Firefly Blog"）→ 6 个一级菜单：**主页**（无下拉）、**文章 ˅**、**社交 ˅**、**我的 ˅**、**关于 ˅**、**链接 ˅** → 右侧圆角搜索框（"搜索"，带快捷键提示）→ 3 个图标按钮：**音乐**、**播放/暂停**、**亮/暗切换**（亮色为太阳，暗色为月亮）。导航是半透明毛玻璃（`--navbar-panel-blur: 12px`），会盖住横幅图，滚动时保持可见。
- 菜单内容比可见项多：`文章` 下有 归档/分类/标签/系列，`社交` 下有 友链/留言，`我的` 下有 动态/项目/相册/书签导航，`关于` 下有 关于我/打赏，`链接` 下有 GitHub/Gitee/Firefly文档。信息架构完整，**首页实际可见入口远多于 6 个**。
- 移动（<md）：只保留 logo + 搜索、音乐、主题切换、汉堡菜单 4 个图标；无文字菜单；首屏无搜索框展开。顶栏 63px，最高层 `#top-row` z-index 80。
- 无障碍/Semantics：每页有 `sr-only` 的 `<h1>`（首页 "Firefly"，文章页完整标题）；可见大标题是 `.banner-title`（div）与 `.banner-post-title`（div）——**视觉/SEO 可接受，但不要误以为可见标题是 h1**。

### 6.3 首页

**横幅（Hero）**

- 全屏宽动漫壁纸（桌面 65vh=650px，圆角无；下方用云朵/波浪形浅色遮罩过渡到内容区），图上叠加白色主标题 **"Lovely firefly!"**（`.banner-title`：72px / 700 / line-height 90px，**Zen Maru Gothic**，带文字阴影）、一行打字机副标题 "In Reddened Chrysalis, I Once Rest"（约 22px，带竖线光标），下方 4 个玻璃胶囊按钮：GitHub / 邮件 / 爱心 / RSS。
- 移动：标题 39px / 42.9px 行高，副标题缩到约 16px，4 个胶囊等宽排布；banner 文本层居中，背景图换成移动壁纸（`m1..m6`）。
- 亮/暗切换时壁纸换套（亮色樱花粉、暗色雨窗/夜景等），文字始终白色。

**左栏（自上而下）**

1. 个人资料卡：白底圆角，圆形 Q 版头像（白发女孩抱心），昵称 **XiaYe**（带下划线强调）、签名 "Hello, I'm XiaYe."、4 个方形 icon 按钮（GitHub / 邮件 / RSS / 设置齿轮）。
2. 公告："欢迎来到我的博客！这是一则示例公告。" + "了解更多" 按钮 + 关闭 ×。
3. 音乐卡：封面 + 歌名 "使一颗心免于哀伤" + 艺人 "知更鸟 / HOYO-MiX / Chevy" + 进度 0:00/0:00 + 6 个播放控制（列表、上一首、播放、下一首、循环、音量/歌词等）。
4. 分类：文章示例 11、博客指南 3（右侧绿色数字 pill，可点）。
5. 标签：胶囊 tag 云（博客、布局、密码保护、模板、示例、视频、文章示例、演示、指南…）+ "更多"。
- 卡片统一白底、1rem 圆角、轻微阴影/边线；标题左侧有绿色短竖线（▍）作为统一装饰。

**中栏**

- 顶部吸顶分类条：白底圆角卡片，含绿色圆形"首页"图标按钮 + 胶囊 tab（归档 14 / 文章示例 11 / 博客指南 3，当前项为浅绿底 + 绿字）+ 右侧"更多 ›"。
- 列表模式（桌面默认）：共 **10 篇/页**，底部页码 1 / 2。卡片为圆角白卡，**整卡可点**：
  - 有封面的卡片：左侧文字区（约 430px）+ 右侧封面图（约 220px 见方圆角，绝对定位内缩 16px）；文字区包含：置顶徽章（"置顶"）、日期 "1970-01-02"、分类 "文章示例"、标题（粗体约 30px，两行折行，前有绿色竖线）、2 行摘要（`line-clamp`，末尾省略号）、底部 tag 胶囊（#Markdown #Firefly #博客 +2）；卡片最右侧有浅绿竖条 + 箭头"进入"按钮。
  - 无封面卡片（如 Wiki Link 加密、KaTeX、MDX、草稿、Markdown 扩展）：纯文字 + 右侧浅绿箭头条，高度更矮。
  - 交错出现，形成节奏；首两张为置顶。
- 移动默认 grid 模式：单列卡片，封面 2:1 横图置顶（376×约 187），下方标题（2 行）、置顶/日期/分类元数据、摘要（被截断）、tags；元数据行在窄屏略显拥挤（置顶、日期、分类挤在一行）。10 张后分页 1/2。

**右栏**

- 桌面端（首页）：**最新动态**（2 条，带时钟图标、置顶标记；示例时间 2026-07-15，文案"又是美好的一天！"/"飞萤之火自无梦的长夜亮起，绽放在终竟的明天。"）+ "更多动态"；**站点统计**（文章 14、分类 2、标签 19、总字数 16,912、运行时长 721 天、最后活动 20807 天前）；**站点信息**（构建平台 Local Dev、博客版本 Firefly v6.17.0、文章许可 CC BY-NC-SA 4.0、展开构建信息）；**日历**（2026 年 12 月，今天 22 日高亮，下方 1–31 的浅绿热力格）。
- 文章页右栏换成：**最新动态** + **文章目录**（卡片，目录项带编号、表情、当前项浅绿高亮）；统计/站点信息/日历在文章页隐藏。
- 全页图能看到所有组件；首屏只露出前 1–2 个。

**页脚**：居中两行 `© 2026 XiaYe. All Rights Reserved. / RSS / Atom / Sitemap`、`Powered by Astro & Firefly`（绿色链接），很轻。

### 6.4 文章页（`/posts/firefly/`）

- 横幅：450px 高壁纸 + 文章大标题 **"Firefly 一款清新美观的 Astro 博客主题模板"**（`.banner-post-title`，44px/700，白字投影；≤1280px 为 2.35rem）；其下是带引号装饰的半透明深色摘要条（3 行，约 15px/1.7）；再下是作者/日期/阅读等元信息（截图首屏被压得很紧，主体在下方）。
- 中栏文章卡：顶部 `≡ 244 字`、`⏱ 1 分钟` 小胶囊 → 标题（粗体，绿色竖线）→ 日期 `1970-01-02` / 分类 `文章示例` / `# Markdown / Firefly / 博客 / 主题 / 模板` → 浅绿色"所属系列：Firefly 功能示例"折叠条（右侧 `6 ⌄`）→ 大图封面 → 正文。
- 正文（`.prose` 实测 x=406, w=629, 16px/28px，系统字体栈；H2 24px/700）：段落下有下划线链接、粗体、emoji 小标题；含 **GitHub 仓库卡片**（CuteLeaf/Firefly ★2.6k、saicaca/fuwari ★5.2k，带 Fork/MIT 信息；数据来自 `github-card-data.json` + 运行时缓存/请求）、截图、提示框；文末有"支持与分享"（分享/打赏按钮）、带 CC 水印的版权卡（作者 XiaYe、发布于 1970-01-02、CC BY-NC-SA 4.0）、"最后更新于 1970-01-02，距今已过 20808 天"、上下篇、**相关文章 / 随机文章**两列列表（各 5 条，带序号/标题/摘要）。
- 右栏目录：3 项（🌟 项目概述 / 🚀 技术架构 / 📖 配置说明），固定在文章旁（sticky）；右下角 2 个悬浮圆按钮（目录/回到首页）。
- 实测首屏：标题块从 y≈465 到 772，系列条 681 起，封面从 827 开始，1000px 处只看到封面上半；即**文章页首屏以标题/头图为主，正文要下滑**。

### 6.5 项目页（`/projects/`）

- 横幅仅"项目"两个字（居中，白字），无摘要。
- 中栏顶部是一张"项目"总览卡：绿色圆角方形火箭图标 + 标题"项目" + 副标题"这里展示我开发过的项目" + 右侧 `🚀 2 项目`；下方整行搜索框"搜索项目"；再下一行 5 个筛选 pill：**全部**（绿底激活）、计划中、开发中、已发布、已归档（各带小图标）。
- 下方 `.card-grid` 两列（各约 342px）：卡片 1"Firefly 主题模板"（封面是首页截图、右上绿色"已发布"徽章、日期 2025-10-01、#Astro / #Svelte +2、摘要、GitHub/文档链接、"查看详情 ›"）；卡片 2"示例项目"（**灰色占位图 + 火箭图标**、灰色"计划中"徽章、日期 1970-01-01、#文档 / #指南、摘要、查看详情）。**无封面时用占位图**，状态徽章有绿/灰两态。
- 桌面全页 1809px；首屏可见筛选区 + 两张卡的上半；项目页没有分页（2 条）。
- 该页的"归档/文章示例/博客指南/更多"分类条仍在（复用全站分类导航），右栏是 最新动态 + 站点统计 + 站点信息 + 日历。

### 6.6 暗色模式、移动与截图伪影

- **暗色**：html 背景 `oklch(0.16 0.014 165)`（近黑墨绿），卡片深灰绿、文字纯白，主色仍是薄荷绿（`--primary: oklch(0.7 0.14 165)`）；导航/公告/音乐/标签/项目筛选在暗色下对比清楚。首页、文章页在暗色下**换成另一套壁纸**（更暗、冷色居多），横幅文字仍白色可读。未发现明显的暗色破版/白块。
- **亮色**：页面底 `oklch(0.95 0.01 165)` 极浅薄荷绿，卡片白 `#fff`，主色 `oklch(0.7 0.14 165)`，按钮文字 `oklch(0.55 0.12 165)`，正文近黑；玻璃导航/横幅下缘的云朵过渡是识别度最高的两个视觉签名。
- **移动**：分类条是横向可滚动（截图中可见"归档 14 / 文章示例 11 / 博…"第三项被右边缘裁切，但"更多 ›"在右端，仍可滚动/点击）；首屏封面图与标题占比大，10 张卡导致页高 4786px；左/右栏全部下沉到列表之后（先看到资料/公告/音乐/分类/标签/最新动态/统计/站点信息/日历），移动用户要滑很久才能看到侧栏；"最新动态"在移动全页图里出现转圈占位（异步加载时序，非报错）。
- **fullPage 伪影（不是真缺陷）**：全页图中部出现的黑色胶囊工具栏（音乐/设置/目录等图标）是**固定定位的显示设置/快捷工具栏**在整页拼接时被画在滚动途中；首屏视口截图里它并不出现。移动全页图里"Firefly 代码块示例"卡片上方的大片空白、以及"最新动态"的 spinner，是懒加载图片/异步组件在 fullPage 截屏时未触发/未完成，正常滚动浏览会加载。**判断实际体验请以非 full 的首屏截图为准。**
- **示例数据痕迹**：多处 1970-01-01/02 日期导致"运行时长 721 天""最后活动 20807 天前""最后更新于 1970-01-02，距今已过 20808 天"；动态是 2026-07-15；"草稿示例"在 dev 可见；音乐 0:00/0:00、DOM 文本有"视频加载失败/暂无歌词"（外链音视频在当前网络不可用，首屏视觉不受影响）。这些是**上线前必须替换/关闭的 demo 内容**，不是主题 bug。

---

## 7. 性能观察（本地 preview 实测，非 Lighthouse）

> 方法：Playwright + `PerformanceObserver('largest-contentful-paint')` + `performance.getEntriesByType('resource'/'navigation')`，本机回环（无真实网络延迟），**不是** Lighthouse 分数，也不是线上真实用户数据。Lighthouse 未安装未运行，如需需另装 `lighthouse` 并对 preview/线上跑。  
> 数据文件：`.research/tmp/layout-probe.json`（dev）、`.research/tmp/prod-probe.json`（prod preview）、`.research/tmp/fetch-probe.mjs` 输出。

### 7.1 数字对照

| 页面 | dev 请求 / 资源传输 | dev DCL / load / LCP | prod 请求 / 资源传输 | prod DCL / load / LCP |
|---|---|---|---|---|
| 首页桌面 | 209 / 27.4MB | 628 / 821 / 828 ms | **77 / 2.18MB** | 1039 / 1091 / **860 ms** |
| 首页移动 | 187 / 12.4MB | 411 / 443 / 304 ms | **58 / 1.02MB** | 523 / 559 / **284 ms** |
| 文章桌面 | 215 / 27.7MB | 424 / 1795 / 396 ms | **84 / 2.15MB** | 641 / 1764 / **256 ms** |
| 项目桌面 | 193 / 23.3MB | 655 / 753 / 816 ms | **66 / 1.66MB** | 451 / 458 / **276 ms** |

- dev 数字不能当性能结论：Vite 未打包、逐模块加载，`fetch` 类 21MB 主要是"逐页预取 dev HTML（单页 0.9–1.0MB）×约 20 页"；prod 才是接近发布的形态。
- prod 首页 2.18MB 资源 + HTML 自身 83KB（gzip）；按类型：`fetch 1.59MB`、图片 0.36MB、JS 0.15MB、CSS 35KB、其它（字体/预加载）38KB。**fetch 预取占 70%+**。
- prod 首页 HTML 原始 413KB（gzip 83KB）；LCP 元素是首页横幅壁纸 webp（约 87KB，`d2...webp`），LCP 0.86s；移动 LCP 是移动壁纸 webp（约 65KB），0.28s。
- 说明：本次 preview 用的是直接 `astro build` 产物，**未跑字体子集化、内联脚本压缩、Pagefind**，所以真实完整 `pnpm build` 的 HTML/JS 可能更小、且多出搜索索引；prod 数字是保守上限。字体（Zen Maru Gothic）已验证正常加载。

### 7.2 关键发现：首屏后自动预取约 20 个页面、约 1.5MB HTML

`fetch-probe` 在生产首页 load 后 5s 抓到 **25 个 fetch 请求**：2 个 JSON API（`/api/allPostMeta.json`、`/api/dynamic.json`，各 ~1KB）+ 约 **20 个 HTML 页面**（每页 75–89KB）+ 2 个 0KB 请求。包括：

`/archive/`、`/categories/`、`/tags/`、`/series/`、`/friends/`、`/guestbook/`、`/dynamic/`、`/projects/`、`/gallery/`、`/booknav/`、`/sponsor/`、`/about/`、`/rss/`、`/archive/?category=文章示例`、`/archive/?category=博客指南`、`/archive/?tag=Markdown`、`/archive/?tag=Firefly`、`/archive/?tag=博客`、`/posts/firefly/`、`/posts/guide/`。

来源是 `astro.config.mjs` 的 Swup 配置：

```js
swup({
  ...
  preload: {
    hover: true,
    visible: true,
  },
  ...
})
```

`visible: true` 让首屏可见/已挂载链接在 load 后立刻整页预取。**这是最值得先调的性能项**：把 `visible` 设为 false（仅 hover 预取），或按需禁用预取，可直接省掉 ~1.5MB HTML 传输与后续解析；也避免移动网络下抢带宽。`preloadPage()` 在 `src/utils/navigation-utils.ts`，属于同一套机制。

其他性能/体积注意点：

- Vite 构建提示有 chunk >500KB；`build` 脚本另有字体子集化与内联脚本压缩，完整跑完会改善。
- 图片优化后仍以壁纸为大头（单张 LCP 图 ~87KB，头像/封面 5–100KB）；`dist` 含大量插画资源，后续换皮时按需精简。
- dev 下首页 `imageCount=11`、`linkCount=172`、`cardBase=34`，DOM 与 JS 组件相当多（Svelte islands、Swup、音乐、特效等），删减未用功能可明显减重。

---

## 8. 对后续开发的技术风险与建议

### 8.1 构建与运行

1. **首次 dev 启动成本高**：本机 ready 125.5s + 首次请求 17.2s。建议：开发时启动后先热身一次首页；频繁刷新不要重启 dev；如果只是验收/交付，用 `astro build` + `preview`（30ms 启动、页面更快）。若在 CI 或新机器上做，预留 3–5 分钟，并把 content sync/字体下载/依赖优化视作潜在失败点。
2. **环境与版本已对齐，别随手升级**：Node 26.15.1 满足 `>=22.23.4`；pnpm 12.23.0 与 `packageManager` 一致；Astro 锁 7.4.13（有 7.5.3 提示）、pnpm 有新版本提示。升级前需重新跑完整构建与截图对比。`pnpm-workspace.yaml` 里有 `allowBuilds: esbuild/workerd`、`minimumReleaseAgeExclude: rehype-code-group@2.0.1`、`overrides: katex` 等供应链/兼容约束——**不要为了装包去关闭这些策略**。
3. **`pnpm build` 全套未验证，且会写 `src/constants`**：`generate-github-card-data.ts` / `generate-lqips.ts` / `generate-vndb-covers.ts` 会改 src 下生成文件并访问 GitHub / VNDB；网络慢或挂掉时可能部分失败。后续：先在副本里跑完整 `pnpm build` 记录耗时与网络依赖；日常如果内容没变，直接用 `pnpm exec astro build --force`（本次已验证可用）即可。若跑完整构建，记得检查生成文件的 diff。
4. **没有 git**：`.research/Firefly-master` 是解压包。改皮/删内容前先复制一份或用 `.research/firefly-master.zip` 还原；不要直接在唯一副本上做破坏性改动。
5. **网络依赖**：dev/build 时 Astro Fonts API 会下载/复制字体（本次字体成功、Zen Maru Gothic 权重 600 警告）；GitHub 卡片、音乐/背景视频、评论、统计、VNDB 等依赖外网。离线或受限网络会退化（如音乐卡 0:00、视频失败提示）。上线前把外链音乐/视频/评论等不用的开关关掉，或换自托管资源。

### 8.2 内容与数据

6. **示例内容必须整体替换**：14 篇示例文章（含草稿、加密、Mermaid/PlantUML/KaTeX/MDX 演示）、11 条动态、2 个示例项目、XiaYe 头像/昵称/公告/音乐、6+6 张壁纸与大量封面图、GitHub 仓库卡片数据——都不是"你的内容"。保持原样会有 1970 日期、"20807 天前"、`CC BY-NC-SA` 版权卡、示例外链等明显痕迹。
7. **dev 与 prod 的文章数不一致**（草稿）：`draft: true` 的文章只在 dev 出现。清理内容后以 prod 为准；如果要保留草稿机制，明确草稿是否应出现在首页/归档/搜索/统计中，避免统计"归档 14"与实际发布 13 不一致。
8. **日期/时间计算**：示例 1970 年日期经 `dayjs` 换算出现"运行时长 721 天""最后活动 20807 天前""距今已过 20808 天"。换真实内容后复查这些派生字段（运行时长应对应建站日、最后活动取真实动态/文章日期）；动态里的 2026-07-15 等示例日期也需替换。注意时区（站点默认 zh_CN；本次截图环境 Asia/Shanghai）。
9. **素材许可**：插画、Q 版头像、封面、壁纸来自主题演示，版权不属于本项目（文章内容为 CC BY-NC-SA 4.0，代码许可见仓库 README）。"换皮"时应替换为有授权的图片；若沿用原图仅作内部评审，要在上线前移除。

### 8.3 视觉与"换皮"路线

10. **换皮优先改 token + config，不要先改组件**：
    - 颜色：`html` 上的 CSS 变量 `--page-bg`、`--card-bg`、`--primary`、`--btn-content`、`--radius-large`，以及 `--configHue`（`siteConfig.themeColor.hue`，当前 165）与 `html.dark` 下的暗色变量。
    - 版式：`siteConfig.pageWidth`（当前 100rem）、`postListLayout.defaultMode: "list"` / `mobileDefaultMode: "grid"`、`--banner-height-home: 65vh`、`--banner-height-non-home: max(45vh, 380px)`、圆角、玻璃模糊 `--navbar-panel-blur: 12px`。
    - 内容配置：`src/config/` 下 `siteConfig.ts`、`navBarConfig.ts`、`profileConfig.ts`、`backgroundWallpaper.ts`、`sidebarConfig.ts`、`announcementConfig.ts`、`musicConfig.ts` 等；页面开关 `siteConfig.pages`（关掉即 404 并从导航隐藏）。
    - 资产：`src/assets`、`public` 里的壁纸/头像/封面；`src/content/posts|dynamic|projects` 内容。  
    建议保留 `docs/research/firefly-audit.md` 里列出的复用/放弃清单作为施工图。
11. **识别度最高的 5 个视觉签名**（换皮时保留/替换要明确）：① 大幅动漫壁纸 Hero（首页 65vh + 大号 Zen Maru Gothic 标题 + 打字机副标题 + 胶囊社交按钮）；② 悬浮圆角毛玻璃导航条；③ 三栏 280/701/280 + 白色 1rem 圆角卡片 + 薄荷绿（oklch hue 165）主色与绿色竖线小标题；④ 带右侧封面的横向文章卡 + 置顶/日期/分类/tags 元信息 + 无封面时的浅绿箭头条；⑤ 两侧挂件（头像/公告/音乐/分类/标签；动态/统计/站点信息/日历；文章页 TOC）。
12. **信息密度与首屏**：原版首屏把 ~60% 给横幅，内容从 y≈594 才开始；1440×1000 下只能看到第一张卡 + 第二张顶部。若后续定位是"个人作品集/简历"，建议降低 banner（如 45–50vh）或把关键入口上移；若坚持原版观感，这是可接受的取舍。移动端 4786px 的长页 + 侧栏全部下沉对浏览不友好，可考虑缩减首页文章数或把资料/公告提到列表前。
13. **移动细节待打磨**：分类条第三项被裁切（有横向滚动/更多，但无渐隐提示）；卡片元数据行在 390px 下偏挤；首屏第一张卡被 844px 底边截断属正常滚动。后续做自己的版本时补滚动提示/减少元信息数量。
14. **无障碍/语义**：`sr-only` h1 已有；导航图标按钮可用 aria-label（按钮 DOM 中已有"亮色/暗色/跟随系统"文本，搜索有提示）。若要达 WCAG，需补焦点样式、对比度（绿色主色在浅底上的小字）、键盘下拉菜单验证（本次未测交互，只做视觉取证）。

### 8.4 选型建议（给 lead）

- **想最快得到"接近 Firefly 的完成度"**：保留 Firefly 作为底座，按 §8.3 换 token/config/内容/资产 + 关闭未用 feature（项目 `pages` 开关、音乐、动态、相册、留言、评论、Live2D 等），并先处理 Swup 预取与示例数据。风险主要在内容清理、构建脚本与外链依赖，不在版式。
- **想更轻、更可控、避免 Svelte/插件链**：只借它的视觉语言（三栏 280/701/280、1rem 圆角、薄荷绿 oklch、Zen Maru Gothic 72px Hero、卡片/挂件结构），用 Astro（或纯静态）重写。不要整套移植 Svelte islands、Swup、Expressive Code、Mermaid/PlantUML、Pagefind、Live2D、音乐播放器——这些是体积与维护成本的主要来源。
- 本次实证支持：**原版能装、能跑、能构建、能出图**；不存在"安装/构建失败"的阻断问题。真正的成本在首次启动等待、示例内容清理、外链/字体网络依赖，以及完整 `pnpm build` 尚未验证。

---

## 9. 复现、进程与产物清单

### 9.1 启动与停止（已验证）

```powershell
# 安装（官方源；约 48.5s，store 预热时）
cd E:\项目\个人网站-2\.research\Firefly-master
pnpm install --registry=https://registry.npmjs.org

# dev（约 2 分 05 秒 ready；首次请求再等 ~17s）
pnpm dev --host 127.0.0.1 --port 4321

# 仅编译（不写 src；约 66s 墙钟，40 页）
pnpm exec astro build --force

# 预览生产构建（30ms ready）
pnpm preview --host 127.0.0.1 --port 4322
```

本次后台启动方式（可复现，日志有 STARTED/EXIT_CODE）：`.research/tmp/run-install.cmd`、`run-dev.cmd`、`run-build.cmd`、`run-preview.cmd` → `Start-Process cmd.exe -ArgumentList '/c', "<abs path to cmd>" -WindowStyle Hidden -PassThru`。PID 记录在 `.research/tmp/*.pid`，日志在 `.research/tmp/*.log`。

**收尾状态（已执行并验证）**

| 服务 | 端口 | wrapper PID | node PID | 停止方式 | 现状 |
|---|---|---|---|---|---|
| dev | 4321 | 53600 | 25496 | `taskkill /PID 53600 /T /F` | 已停止；4321 无监听 |
| preview | 4322 | 45072 | 46312 | `taskkill /PID 45072 /T /F` | 已停止；4322 无监听 |

停止后检查：`Get-NetTCPConnection -LocalPort 4321,4322 -State Listen` 无结果；`Win32_Process` 中无命令行含 `Firefly-master` 的 node；本次未使用任何系统级 `kill`，只杀了对应 PID 树。如需重新查看页面，按 §9.1 重新启动即可。

### 9.2 修改范围核对

- `src/`：`Get-ChildItem src -Recurse -File | Where LastWriteTime > 3h` 计数 **0**（未改任何源码/配置）。
- 新增/变更仅：`.research/Firefly-master/node_modules`（pnpm install）、`dist/`、`.astro/`（Astro 构建缓存）、`docs/research/screenshots/`（14 张）、本文件、`.research/tmp/`（日志、脚本、探针 JSON、CLI 测试图）。
- 未改动 `package.json`、`pnpm-lock.yaml`、`astro.config.mjs`、`.npmrc`、任何 `src/config/*`；未升级 pnpm/Astro。

### 9.3 证据文件（`.research/tmp/`）

| 文件 | 内容 |
|---|---|
| `install.log` / `install.pid` | 安装输出（Done in 48.5s、WARN、esbuild postinstall、EXIT_CODE=0） |
| `dev.log` / `dev.pid` | dev 时间线、ready in 125548ms、HTTP 状态、停止前日志 |
| `build.log` / `build.pid` | 构建输出（40 pages、43.23s、warnings、EXIT_CODE=0） |
| `preview.log` / `preview.pid` | preview ready in 30ms |
| `capture.mjs` / `capture-run.log` / `capture-report.json` | 截图脚本与 7 个场景的状态、DOM/几何/颜色/字体/错误 |
| `probe.mjs` / `layout-probe.json` | 布局、标题层级、侧栏/卡片矩形、dev 性能/LCP |
| `prod-probe.mjs` / `prod-probe.json` | 生产 preview 的请求/传输/DCL/load/LCP/字体/错误 |
| `fetch-probe.mjs` | 生产首页 25 个 fetch 请求明细（Swup 预取证据） |
| `cli-home-light.png` / `cli-home-forcedark.png` | Chrome headless CLI 实测（两者均为暗色，证明系统暗色与 `--force-dark-mode` 的效果） |
| `run-*.cmd` | 后台包装脚本（可复现） |

> 备注：`.research/tmp/` 是临时证据目录，不属于正式交付；交付物为 `docs/research/build-spike.md` 与 `docs/research/screenshots/` 下 14 张 PNG。截图中所有时间/计数均为本次 2026-12-22 运行的快照（壁纸随机、草稿只在 dev 可见）。
