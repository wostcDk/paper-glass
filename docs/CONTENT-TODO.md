# 上线前内容与素材清单（CONTENT-TODO）

> 当前状态：正式站已本地实现；以下所有示例内容、图片与个人信息仍为占位，**上线前必须替换或确认**。  
> 图片是唯一必须由你提供的素材；其余文字可以先由我写占位稿，或你直接改 Markdown。  
> 对应文件：`src/content/writing/*.md`、`src/content/projects/*.md`、`src/config/site.ts`、`public/assets/`。字段说明见 `src/content/README.md`。

## A. 图片素材

- [ ] **关于页人像**（建议提供；4:5，≥1200×1500；当前为带「照片占位 · 待替换」标签的灰阶剪影 `public/assets/portrait-placeholder.svg`）
- [ ] **项目截图 / 封面**（建议提供；16:10，≥1600×1000；当前为 `project-lumen.svg` / `project-mono.svg` / `project-folio.svg` 原创演示图）
- [ ] **头像 / 品牌标识**（可选，1:1，≥512×512；当前为“你”字 monogram；也可继续用 monogram）
- [ ] 文章/日记/笔记封面（可选；16:10 或 3:2，≥1600×1000；当前 5 张原创灰阶封面 + 无封面时的“类型砖块”）
- [ ] Favicon / Logo（可选；当前为原创圆环 monogram）
- [ ] 相册照片（首版未做；若启用再提供，4:5 / 3:2，≥1600px 长边）

替换方式：把文件放到 `public/assets/covers/` 或 `public/assets/`；写作 frontmatter 的 `cover` 写 `/assets/...`（不要带 base 前缀，系统会自动处理）；记得同步 `alt` 文案。

## B. 个人信息（`src/config/site.ts`）

- [ ] 称呼 / 真名（当前：你的名字）
- [ ] 身份 / 一句话定位（当前：独立开发者 · 写作者）
- [ ] 首页简介（当前示例）
- [ ] 邮箱（当前：hello@example.com）
- [ ] GitHub 链接（当前：https://github.com/）
- [ ] 其他社交链接（可选）
- [ ] “现在”卡片的 3 条（在做 / 在读 / 所在；可删）
- [ ] 关于页：大字自述、正文、照片占位提示、现在 / 经历 / 关注三张事实卡、联系文案
- [ ] 站点标题、页脚品牌、致谢文案（如想改）
- [ ] 社交分享图（可选；当前文章/项目用各自封面，首页无 og:image）

## C. 写作与项目内容

当前 24 篇示例（文章 5、随笔 5、日记 7、笔记 7）+ 3 个示例项目 + 43 个标签：

- [ ] 初始文章 2–4 篇（`type: article`）
- [ ] 初始随笔 2–3 篇（`type: essay`）
- [ ] 初始日记 3–5 条（`type: diary`）
- [ ] 初始笔记 3–5 条（`type: note`）
- [ ] 2–4 个真实项目（名称、说明、年份、标签、截图、正文；可加 `links` 外链）
- [ ] 删除/替换其余示例条目；检查每篇 `draft`、`featured`、`reading`
- [ ] 确认分类名称（当前：技术 / 设计 / 生活 / 阅读）与类型名称（文章 / 随笔 / 日记 / 笔记）是否要改
- [ ] 封面路径检查：`cover` 指向的文件确实存在于 `public/assets/covers/`
- [ ] 检查示例日期：为展示全年热力图，14 篇 2026 示例日期被分散到 1–10 月；换成真实内容后按真实发布日期填写

> 提示：`simple-for-users.md` 是首页精选，`featured: true` 只应保留在真正想放在首页大卡的一篇上；首页“最新 3 条”的 ID 在 `siteConfig.homeRecentIds` 中指定，换成真实内容后要同步修改（或改回按日期自动取）。

## D. 活跃热力图 / 日历

- [x] 数据源：站内内容发布日期 + **真实 GitHub 公开贡献快照**（`wostcDk`；2026-12-22 抓取；2 个活跃日 / 2 次贡献，已提交 `src/data/github-activity.json`）
- [ ] 检查合并口径：2026 共 24 次活跃 / 24 天 / 最长连续 3 天（站内 22 + GitHub 2）；2025 为 2 次 / 2 天；日历仍只列站内内容（12.17、12.22 仅在热力图）
- [x] 基础数据源无需额外 token 即可构建和部署（快照已提交；token 只在本地 `.env`，未进仓库）
- [ ] 如需刷新 GitHub 数据：本地 `.env` 配只读 `GITHUB_USERNAME` / `GITHUB_TOKEN` 后运行 `pnpm fetch:github` 并提交快照；或在 Actions 配 repository variable `GITHUB_USERNAME` + secret `GH_ACTIVITY_TOKEN`
- [ ] 不想显示 GitHub 贡献：删除 `src/data/github-activity.json` 并提交，热力图回到纯站内数据（22 次 / 22 天 / 最长 3 天）
- [ ] 替换真实内容后检查热力图统计（24 / 24 / 3 / 4 目前是示例内容 + 当前 GitHub 快照的结果，会随内容/贡献自动变化）

## E. 开源与部署

- [x] 创建 GitHub 仓库：<https://github.com/wostcDk/paper-glass>（空仓库，`main`）
- [x] 推送 `main` 分支（通过 GitHub API 推送；远程初始提交 `daf23c2` → 站点提交 `60903b7`）
- [x] Settings → Pages → Source 选 **GitHub Actions**（已启用）
- [ ] 如需自定义域名 / 非标准路径：设置 Actions variables `SITE_URL`、`BASE_PATH`
- [x] 首次上线成功（Actions 运行 `51058691088`）；检查首页、文章、搜索、记录、RSS、sitemap、移动端；线上地址 <https://wostcdk.github.io/paper-glass/>
- [ ] 仓库描述 / topics / About 链接；确认 LICENSE、THIRD_PARTY_NOTICES 可见
- [ ] 可选：替换 `siteConfig` 中书签/邮箱等真实联系方式，再公开

## F. 可选模块（当前未包含）

- [ ] 评论（Giscus）　- [ ] 访问统计（Umami / 自建）　- [ ] 相册　- [ ] 友链　- [ ] 动态短记　- [ ] 多语言　- [ ] 独立静态筛选页（`/diary/` 等）

## G. 发布前自检

```bash
pnpm check
pnpm build
pnpm test:qa
```

- [ ] 真实资料/图片已替换；没有残留 `你的名字`、`hello@example.com`、`example.com` 之类的占位（在 `src/` 与 `public/` 中搜索；GitHub 链接可保留为你的主页）
- [ ] `SITE_URL` 是真实地址（canonical / RSS / sitemap 才会正确）
- [ ] 线上工作流成功，QA 通过
- [ ] 24 篇示例文章、3 个示例项目、示例经历已替换或明确标注
