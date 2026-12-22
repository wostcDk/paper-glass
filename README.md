# 纸与玻璃 · 个人网站

一个黑白极简、带 Apple 界面气质的个人网站：内容像纸，界面像玻璃。以 [CuteLeaf/Firefly](https://github.com/CuteLeaf/Firefly) 为上游参考与内容架构灵感，采用 **Astro 7 静态站点**重新实现，不继承 Firefly 的 ACG 外观、Swup 或重型挂件。

> **当前状态：v2 设计已确认并完成正式实现。**  
> 文章 / 随笔 / 日记 / 笔记、分类、标签、归档、下拉导航、日历、GitHub 风格活跃热力图、Pagefind 中文全文搜索均已落地。  
> 本地实现、测试、GitHub 贡献抓取与仓库准备均已完成；GitHub Pages 已启用（GitHub Actions），但**远程仓库 `wostcDk/paper-glass` 目前还是空的，尚未推送**（提供的只读 token 可以读取贡献，但不能写仓库）。推送还需要一个带 Contents + Workflows 写权限的 token；所有姓名、项目、文章、图片和经历仍是示例占位，上线前请替换。

![首页 · 亮色](docs/implementation/screenshots/home-desktop-light.png)

![记录页 · 热力图与日历](docs/implementation/screenshots/activity-desktop-light.png)

## 已实现的功能

- **内容体系**：`文章 / 随笔 / 日记 / 笔记` 四种类型 × `技术 / 设计 / 生活 / 阅读` 四个分类 × 标签；三者可组合筛选、分页、空状态。
- **9 个页面 + 项目详情 + 404**：首页、文章 Hub、文章详情、分类、项目、记录、归档、标签、关于；3 个项目各有详情页。
- **下拉导航**：`文章 ▾`（全部文章 / 分类 / 日记 / 随笔 / 笔记 / 归档 / 标签）与 `记录 ▾`（全部记录 / 日历 / 热力图）；支持点击、悬停、键盘、Esc；移动端为分组菜单。
- **记录**：活跃热力图（365 天、5 档灰阶、年份切换、悬停提示、月份/星期标签、图例）、日历（翻月、日期圆点、选日期查看当天条目）、4 项统计、最近发布。
- **搜索**：Pagefind 1.6 中文全文索引，`force_language: zh`；`/` 或 `Ctrl/⌘ K` 打开，支持高亮摘要、方向键、回车、Esc；另有 manifest 提供页面与最近入口。
- **阅读体验**：桌面粘性 TOC 与滚动高亮、移动端折叠目录、阅读进度条、灰阶 Shiki 代码块 + 复制、上下篇导航。
- **视觉**：亮/暗主题（首帧防闪烁、持久化）、自托管 Inter 拉丁子集、系统中文栈、玻璃态导航/卡片/浮层、原创造型封面与类型砖块、响应式（390 / 820 / 1440）、减少动画/透明度降级、可见焦点。
- **SEO 与分发**：canonical、OG/Twitter、JSON-LD（WebSite + BlogPosting/CreativeWork）、RSS、sitemap、robots、404。
- **隐私与轻量**：无运行时第三方请求、无评论/统计/字体 CDN；图片全部来自本站；不引入 Swup / Svelte / Tailwind 运行时。

更多截图见 [`docs/implementation/screenshots/`](docs/implementation/screenshots/)；实现细节、与设计稿的差异见 [`docs/IMPLEMENTATION.md`](docs/IMPLEMENTATION.md)。

## 快速开始

环境：Node.js ≥ 22.23.4（CI 用 24，见 `.nvmrc`）、pnpm 12。

```bash
pnpm install
pnpm dev        # http://localhost:4321
pnpm build      # astro build + Pagefind 索引 → dist/
pnpm preview    # 本地预览 dist
pnpm check      # Astro / TypeScript 检查
pnpm test:qa    # 227 项 Playwright 端到端检查（需要已 build + Chrome）
```

`test:qa` 会自动启动一个临时静态服务器；默认寻找系统 Chrome，可用 `CHROME_PATH` 指定。

本地构建时可在 `.env` 中设置：

```dotenv
SITE_URL=https://your-name.github.io
BASE_PATH=/
```

- `SITE_URL` 用于 canonical、Open Graph、RSS 与 sitemap。**上线前必须改成真实地址。**
- `BASE_PATH`：用户站 / 自定义域名用 `/`；项目页（`https://<user>.github.io/<repo>/`）用 `/<repo>/`。GitHub Actions 会自动推断，见下文。

## 目录结构

```text
.
├── src/
│   ├── components/          # Header、Footer、SearchOverlay、WritingRow、ProjectCard、HeatmapCard…
│   ├── config/              # site.ts（个人资料/关于页文案）、taxonomy.ts（类型/分类）、code-theme.mjs（灰阶 Shiki）
│   ├── content/
│   │   ├── writing/         # 24 篇示例 Markdown（5 文章 / 5 随笔 / 7 日记 / 7 笔记）
│   │   ├── projects/        # 3 个示例项目（lumen / mono / folio）
│   │   └── README.md        # frontmatter 字段与新增内容步骤
│   ├── content.config.ts
│   ├── layouts/BaseLayout.astro
│   ├── lib/                 # content、activity、GitHub 数据、URL / base 工具
│   ├── pages/               # 首页、writing、categories、projects、activity、archive、tags、about、404、RSS、robots、manifest
│   ├── scripts/main.js      # 主题、下拉、搜索、筛选、分页、日历、热力图、TOC、复制
│   ├── styles/global.css
│   └── assets/fonts/        # Inter 可变字体（拉丁子集）
├── public/assets/           # 原创封面、头像/人像占位、favicon
├── tests/qa-site.mjs        # 端到端 QA
├── tools/                   # 本地服务器、v2 设计预览 QA/截图、正式站截图
├── design-preview/          # 已确认的 v2 设计原型（保留作对照，不参与正式构建）
├── docs/
│   ├── design-proposal.md   # v2 设计方案
│   ├── IMPLEMENTATION.md    # 实现说明、验证记录、与设计稿的差异
│   ├── CONTENT-TODO.md      # 上线前必须替换/确认的内容与素材
│   ├── implementation/screenshots/  # 正式站截图（44 张）
│   ├── design/screenshots/  # v2 原型截图（52 张）
│   └── research/            # Firefly 审计、构建取证、设计对标
├── scripts/fetch-github-activity.mjs
├── .github/workflows/deploy.yml
├── LICENSE                  # MIT（含 Firefly/Fuwari 原始版权声明）
└── THIRD_PARTY_NOTICES.md
```

## 内容与自定义

### 写文章

在 `src/content/writing/` 新建 `<slug>.md`：

```yaml
---
title: "标题"
description: "摘要 / 导语"
date: 2026-12-18       # YAML 日期，不加引号
type: article          # article | essay | diary | note
category: design       # tech | design | life | reading
tags: ["设计", "产品"]
cover: /assets/covers/cover-folds.svg   # 可选
reading: 8                              # 可选，不写则自动估算
draft: false
featured: true                          # 仅一篇
---

正文用 Markdown / MDX。`##` 标题会自动生成 TOC 锚点与右侧目录。
```

文件名就是 URL：`/writing/<slug>/`。*草稿（`draft: true`）只在开发模式可见，生产构建自动排除。* 完整字段、新增项目步骤见 [`src/content/README.md`](src/content/README.md)。

### 改个人信息 / 分类 / 关于页

- 姓名、定位、邮箱、GitHub、近况、关于页自述、经历、关注、页脚致谢：`src/config/site.ts`。
- 类型与分类的显示名、字形、简介、顺序：`src/config/taxonomy.ts`（改 key 需同步 `content.config.ts` 与现有内容的 frontmatter）。
- 分类 / 标签 / 归档 / 记录页、首页混合列表、写作统计均由内容集合在构建期自动聚合，无需手动维护。
- 主题 token、玻璃配方、断点等：`src/styles/global.css`。

### 图片与占位

| 素材 | 当前位置 | 上线前 |
| --- | --- | --- |
| 头像 / monogram | `siteConfig.monogram`（“你”字） + CSS 圆形 | 可选替换 |
| 关于页人像 | `public/assets/portrait-placeholder.svg`（带「照片占位」标签） | **建议**换成你的 4:5 真实照片 |
| 项目封面 | `public/assets/covers/project-*.svg`（原创演示图） | **建议**换成真实项目截图（16:10） |
| 文章封面 | 5 张原创 SVG；无封面条目使用“类型砖块” | 可选替换 |
| favicon | `public/favicon.svg` | 可选替换 |
| 相册 | 首版未做 | 若启用再准备 |

**所有姓名、简介、24 篇内容、3 个示例项目、经历和日期均为示例占位**；热力图与统计由这些示例内容日期（以及下面说明的真实 GitHub 贡献快照）计算，示例日期为了展示年度活跃度分布到了 2026 全年。完整清单见 [`docs/CONTENT-TODO.md`](docs/CONTENT-TODO.md)。

## 活跃热力图的数据来源

构建期按 `src/content/writing/` 的发布日期聚合，统计当日活跃次数、活跃天数、最长连续；**已合并 `wostcDk` 的真实 GitHub 贡献**。

- 当前公开快照：`src/data/github-activity.json`（`wostcDk`，2026-12-22 抓取；2026 年 2 个活跃日 / 2 次贡献；数据仅含公开的每日贡献次数）。快照已随仓库提交，所以 **GitHub Pages 无需额外配置 token 也能显示真实贡献**。
- 当前结果：2026 年 **24 次活跃 / 24 个活跃日 / 最长连续 3 天**（站内示例内容 22 次 + GitHub 2 次）；2025 年 **2 次 / 2 天**；已发布记录 24，覆盖分类 4。日历仍只列站内内容。
- 刷新快照（本地 `.env` 放 `GITHUB_USERNAME` + 只读 `GITHUB_TOKEN`，**不要提交 `.env`**）：

```bash
pnpm fetch:github     # 重新抓取最近两个自然年 → src/data/github-activity.json
pnpm build            # 热力图 = 站内内容 + GitHub 贡献次数
```

- 需要能读取该用户公开贡献的只读 token（classic PAT 的 `read:user` 或 fine-grained token 的用户读取权限；当前已实测可用）。脚本通过 GitHub GraphQL `contributionsCollection` 获取最近两个自然年。
- 自动更新（可选）：在仓库设置里配置 Repository variable `GITHUB_USERNAME` 与 secret `GH_ACTIVITY_TOKEN`，`deploy.yml` 会在构建前重新抓取并覆盖快照。
- 删除 `src/data/github-activity.json` 并提交，即回到只统计站内内容的模式（2026：22 次 / 22 天 / 最长连续 3 天）。

> 当前默认已启用 GitHub 数据源（使用已提交的公开快照）；不包含任何个人 token 或隐私数据。

## 验证

- `pnpm check`：Astro / TypeScript 0 errors、0 warnings（仅剩弃用 API 提示）。
- `pnpm build`：**36 个页面**（24 篇内容 + 3 个项目详情 + 9 个页面含 404）；Pagefind 索引 **27 个正文页 / 5,591 词 / 1 种语言（zh）**。
- `pnpm test:qa`：**227 项全部通过**，0 控制台错误 / 页面异常 / 失败请求。覆盖：亮暗主题、下拉菜单、Pagefind 中文搜索与高亮、类型/分类/标签/分页/空状态、日历翻月选日、热力图年份切换与提示、文章 TOC/粘性/进度/复制/灰阶代码、分类/归档/标签/项目/关于/404、移动菜单与 390px 横向溢出、86 个页面链接 + 14 个资源、canonical/meta/alt/按钮命名/重复 id。
- 子路径部署已验证：以 `BASE_PATH=/paper-glass/` 构建后再次运行同一套 QA，**227 项同样全部通过**；CSS、字体、封面、导航、Pagefind 搜索与结果链接均带正确前缀。`.github/workflows/deploy.yml` 会自动推断用户站或项目站路径。
- 验证细节与偏差记录：[`docs/IMPLEMENTATION.md`](docs/IMPLEMENTATION.md)。

```bash
pnpm install
pnpm build
pnpm test:qa
```

## 部署到 GitHub Pages

仓库已包含 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)：push 到 `main` 后安装依赖 → 构建（含 Pagefind）→ 跑 QA → 上传并部署到 GitHub Pages。

1. 目标仓库已创建：<https://github.com/wostcDk/paper-glass>（空仓库，默认分支 `main`）；将本仓库推到 `main`。
2. Settings → Pages → **Build and deployment → Source 选择 GitHub Actions**（一次即可）。
3. 等待 Actions 的 “Deploy to GitHub Pages” 完成；地址通常是 `https://<username>.github.io/<repo>/`。

工作流会自动设置：

- `SITE_URL` = `https://<owner>.github.io`，`BASE_PATH` = `/<repo>/`；仓库名为 `<owner>.github.io` 时 `BASE_PATH=/`。
- 使用自定义域名或其它部署根路径时，在仓库 **Settings → Variables → Actions** 设置 `SITE_URL`（如 `https://your-domain.com`）和 `BASE_PATH`（一般 `/`）。同时在该处配置 `GITHUB_USERNAME` 并添加 secret `GH_ACTIVITY_TOKEN` 即可启用真实 GitHub 贡献。
- 如果部署到 Cloudflare Pages / Vercel：构建命令 `pnpm build`，输出目录 `dist`，并设置 `SITE_URL` / `BASE_PATH` 环境变量。

> 目标仓库：<https://github.com/wostcDk/paper-glass>；上线后的 GitHub Pages 地址：<https://wostcDk.github.io/paper-glass/>。  
> 当前阻塞：只读 token 不能写仓库（Contents 写测试返回 403），本机到 `github.com:443` 的 git 传输也被网络重置；需要带 `Contents: Read and write` + `Workflows: Read and write` 权限的 token 后通过 GitHub API 推送（Pages 已启用）。本地也可以把写 token 放到 `.env` 的 `GITHUB_PUSH_TOKEN=`，与只读热力图 token 分开保存。

## 文档

- **设计方案 v2**：[`docs/design-proposal.md`](docs/design-proposal.md)（已确认的设计稿；保留为决策记录）
- **实现说明**：[`docs/IMPLEMENTATION.md`](docs/IMPLEMENTATION.md)（架构、数据流、路由、验证、与设计稿的差异、后续事项）
- **内容清单**：[`docs/CONTENT-TODO.md`](docs/CONTENT-TODO.md)
- **研究与取证**：[Firefly 源码审计](docs/research/firefly-audit.md)｜[构建与界面取证](docs/research/build-spike.md)｜[设计对标](docs/research/design-benchmarks.md)
- **v2 设计原型**：[`design-preview/README.md`](design-preview/README.md)（保留旧预览：`node tools/serve-preview.mjs 4173 design-preview` → http://127.0.0.1:4173/）
- **截图**：[`docs/implementation/screenshots/`](docs/implementation/screenshots/)（正式站，44 张）｜[`docs/design/screenshots/`](docs/design/screenshots/)（设计稿，52 张）

## 许可与致谢

- 本项目代码与原创视觉素材采用 **MIT**，版权声明与上游 Firefly / Fuwari 的 MIT 声明见 [`LICENSE`](LICENSE)。
- 上游：[CuteLeaf/Firefly](https://github.com/CuteLeaf/Firefly)（MIT）与 [saicaca/Fuwari](https://github.com/saicaca/fuwari)（MIT）；感谢两个项目的架构与经验。本项目与它们没有隶属或背书关系。
- 字体：Inter（SIL OFL 1.1，见 [`licenses/Inter-OFL.txt`](licenses/Inter-OFL.txt)）；中文使用系统字体。
- 其它依赖与设计参考见 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)。
- **没有**使用 Firefly 原版的动漫壁纸、音乐、头像、看板娘或示例文章配图；所有预演素材均为本项目原创。

## 说明：与设计稿的两处实现取舍

1. **筛选地址**：为保持设计稿中顺畅的组合筛选，文章/分类/标签筛选使用 `/writing/?type=diary&category=life&tag=…` 这样的查询参数（与原型一致）；分类、归档、标签 hub 是静态页面。设计稿中提到的独立 `/diary/`、`/categories/tech/`、`/tags/css/` 静态索引页**尚未生成**，后续可加（不影响当前功能与 SEO 基础：canonical 指向 `/writing/`，所有内容详情页均静态生成并带独立 URL）。
2. **代码高亮**：采用 Astro 内置 Shiki + 自研灰阶主题与语言标签/复制按钮，而不是 Firefly 的 Expressive Code + 插件；更轻（单页约 12.5KB，无额外依赖），并保证全灰阶。设计稿原提“Expressive Code”；效果与交互一致。

更多细节与验证见 [`docs/IMPLEMENTATION.md`](docs/IMPLEMENTATION.md)。
