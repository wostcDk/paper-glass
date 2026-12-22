# 个人网站设计方案 v2 · 纸与玻璃（Paper & Glass）

> 阶段：设计方案确认稿（v2）　｜　日期：2026-12-22  
> 基础：Firefly v6.17.0 源码审计 + 实际构建取证 + 14 个设计对标 + 可交互高保真预览  
> 结论先说：**保留 Firefly 的博客内核与工程经验，去掉它的 ACG 外观和原始挂件；做一套黑白、克制、带 Apple 界面气质的原创视觉。**
>
> **v2 更新（按你的反馈）**：功能与内容密度已明显补齐——新增 **文章 / 随笔 / 日记 / 笔记** 四种内容类型、**技术 / 设计 / 生活 / 阅读** 四个分类、标签与归档；新增 **分类页、记录页、归档页、标签页**；首页与记录页加入 **GitHub 风格活跃热力图** 与 **日历**；导航加入 **文章 ▾ / 记录 ▾ 下拉菜单**；文章页加入类型/分类筛选、分页与右侧栏。功能变多，但通过下拉与筛选收纳，不把首页堆成挂件墙。

> **实现状态（2026-12-22 更新）**：v2 已确认，正式 Astro 站点已完成本地实现、QA 与部署工作流准备，详见根目录 [README](../README.md) 与 [实现说明](IMPLEMENTATION.md)。本文件保留为设计决策与原型依据；实现中的取舍（如筛选 URL、内置 Shiki 替代 Expressive Code、示例日期分布）记录在实现说明 §8。正式站截图在 [`docs/implementation/screenshots/`](implementation/screenshots/)。

**先看预览（推荐）**

- 交互预览：用浏览器打开 [`design-preview/index.html`](../design-preview/index.html)。如直接双击字体或脚本受限，在项目根目录运行 `node tools/serve-preview.mjs 4173 design-preview`，再访问 `http://127.0.0.1:4173/`；或双击 [`preview-design.cmd`](../preview-design.cmd)。
- 预览现包含 **9 个页面**：首页、文章、文章详情、分类、项目、记录、归档、标签、关于。可点：导航下拉、类型/分类/标签筛选、分页、带年份切换与悬停提示的热力图、可翻月/选日期的日历、搜索（`/` 或 `Ctrl/⌘ K`）、亮暗主题、移动菜单、文章目录、代码复制。
- 预览是**设计高保真原型**（纯 HTML/CSS/JS），不是最终 Astro 代码；数据为示例内容。自动检查 **162 项通过**，0 控制台错误、0 失败请求。
- 截图在 [`docs/design/screenshots/`](design/screenshots/)；源码研究见文末附录。

![首页 · 亮色 · 1440×1000](design/screenshots/home-desktop-light.png)

---

## 1. 研究结论：Firefly 该取什么、舍什么

我下载并审计了 Firefly v6.17.0 的完整源码（`.research/`，不进入最终仓库），装依赖、跑了开发服务器与生产构建，并截图核验了原版。完整记录见：[源码审计](research/firefly-audit.md)、[构建与界面取证](research/build-spike.md)。

**关键事实**

| 事实 | 对我们的意义 |
| --- | --- |
| 394 个 `src` 文件、119 个组件、31 份样式、69 个运行时依赖；默认带 360° 薄荷绿染色、壁纸 Hero、三栏 + 11 个侧栏挂件 | 它是一套功能完整的 ACG 博客主题，不是极简脚手架；只调主题色无法变成黑白极简 |
| 65 个源文件提及 Swup，依赖 6 个固定容器、10+ 个 `html/body` 状态类、15 个 localStorage 键；玻璃只用于导航/浮层，卡片本身是实色 | “在原版上换皮”要维持整套隐式契约，改动成本和回归风险都高 |
| 8 步串行构建，含 GitHub API、逐篇 OG、全量 LQIP、字体子集、Pagefind；实测安装约 49s、dev 首次 ready 约 2 分 05 秒、`astro build` 约 43s | 大量构建能力是主题的，不是个人站的；新站保留「构建 + 搜索索引」即可 |
| 原版生产首页加载后自动预取约 20 个 HTML（约 1.5MB），77 个请求 / 2.18MB 资源 | 对个人站是明显的性能浪费；新站不引入 Swup 预取 |
| 示例内容是动漫壁纸、头像、音乐、立绘、示例文章；素材不属于使用者 | 全部不带入最终站；只保留自有/原创的封面与占位图 |

**v2 对 Firefly 功能的重新取舍**

你的反馈很明确：功能不能太少。所以 v2 不再只做“极简博客四件套”，而是把 Firefly 里真正有用的内容能力，用我们自己的视觉语言重新做回来：

| Firefly 的模块 | v2 处理 | 说明 |
| --- | --- | --- |
| Markdown/MDX、frontmatter、阅读时间、文章排序 | **保留并精简** | 新增 `type`（文章/随笔/日记/笔记）、`category`（分类）、`tags` 字段 |
| SEO / JSON-LD、RSS、sitemap、robots、Pagefind、Expressive Code、图片优化 | **移植/复用** | 搜索范围覆盖全部类型；代码高亮保留 |
| 分类 / 标签 / 归档 | **重写得更完整** | 分类页（4 个主题卡片）、标签页（全部标签与数量）、归档页（按年时间线） |
| 日历（原侧栏挂件） | **重写为文章页侧栏卡片 + 记录页** | 可翻月、有内容日期带圆点、点选日期显示当天条目 |
| 站点统计（原侧栏） | **重写为记录页统计 + 首页速览** | 已发布、活跃天数、最长连续、覆盖分类；均由内容/活跃数据计算 |
| 首页文章流 | **重写为精选 + 混合类型最新列表** | 首页能直接看到文章、日记、笔记、随笔 |
| 导航 | **重写为五项 + 两个下拉** | 文章 ▾（全部/分类/日记/随笔/笔记/归档/标签）；记录 ▾（全部/日历/热力图） |
| 侧栏 | **只保留文章页一张紧凑右栏** | 日历 + 分类 + 标签；不恢复 Firefly 的 11 个 widget |
| 壁纸 Hero、主题色 hue、设置面板、三栏、音乐、Live2D/Spine、樱花/水波、B站/番剧/游戏、书签、打赏、广告、公告、多语言 UI、Swup | **仍移除** | 这些是视觉/维护/体积负担，与黑白极简冲突 |

**路线建议：不直接 Fork 换皮，采用「Firefly 内核 + 全新主题层」。**  
把 Firefly 当作上游参考与可移植内核：保留内容模型、Markdown 体验、SEO 思路与少量工具，把视觉、布局、交互全部重写。**MIT 许可与两段原始版权声明会完整保留，并在 README 与 `THIRD_PARTY_NOTICES.md` 中致谢 Firefly / Fuwari。**

> 备选：完整 Fork Firefly 后逐项换皮。可以做，但预计工作量更大、旧 ID/class/Swup 契约容易回归，成品仍会残留原主题的结构气味；因此不推荐。确认时如果你坚持完整 Fork，我可以按那条路走。

---

## 2. 设计概念：纸与玻璃

**内容像纸，界面像玻璃。**

- **纸**：正文、标题、日期、目录——平静地躺在纸面白上，阅读不被打扰。
- **墨**：只使用黑、白、灰，没有主题色、没有渐变文字、没有彩色光晕；强调只靠字重、反白、细线与留白。
- **光**：极浅的灰阶环境光与细腻噪点，像清晨的桌面，给玻璃一点可折射的层次。
- **玻璃**：导航、下拉面板、近况卡、文章/项目卡、日历/热力卡片、分类/统计卡与搜索面板。

### 2.1 设计原则

1. **内容优先，界面退后**：先看到人、文字和作品，而不是装饰。
2. **排版承担 80% 的质感**：大字号、克制字距、松紧合适的行距、清楚的字号层级。
3. **玻璃是层次，不是墙纸**：导航、下拉、卡片使用玻璃；正文、长文、表单保持实底高对比。
4. **不加眉标和装饰小字**：没有 `ABOUT ME`、`SELECTED WORKS`、`01 —`、`SCROLL TO EXPLORE`；标题旁只保留功能信息（全部记录、分类计数、年份）。唯一的小字是日期、阅读时间、标签、统计标签、占位提示。
5. **功能多，但入口要收得住**：用下拉菜单、类型标签、分类筛选、文章页右栏来收纳功能；首页仍只有 5 个内容区块。
6. **真实即高级**：不编造阅读量、star、访客数、年限；示例内容会清楚标注，上线前换成真实资料。
7. **轻动效、可关闭**：只做 opacity / transform；尊重 `prefers-reduced-motion` 与 `prefers-reduced-transparency`。

### 2.2 对标取法（不是照搬）

完整调研（14 个参考、实测参数、核验状态）见 [设计对标研究](research/design-benchmarks.md)。这里只留影响决策的部分：

- **Apple HIG · Materials** 建议玻璃材质克制使用，主要用于导航/控件等“功能层”，不要铺满内容层。→ 文章正文始终是纸面实底；v2 因记录/日历/分类卡片增多，视觉卡片上使用玻璃的比例比 v1 略高，但仍保持高不透明度与清晰边界，避免“每张卡都在糊背景”。
- **Apple 中国官网的字排**：中文大标题约 600 字重、近零字距，正文约 17px。→ 中文大标题使用 -0.03 ~ -0.04em 的克制字距；文章正文 18px / 1.95，阅读栏约 720px。
- **优秀个人站（Paco、Arun、Szymon、Emil、antfu 等）**：首屏以真实的人与内容为主，文案短、入口明确；不堆假数据、假英文、超大装饰编号。→ 我们保留左对齐首屏、真实入口与“现在”玻璃卡；不新增任何口号式大字或营销区块。
- **玻璃做得好的案例（Apple 导航、Raycast 面板、Linear 小件）**：高不透明度 + 中等模糊 + 1px 内高光；正文不压在玻璃上。→ 导航 26px、面板 36px 模糊；下拉菜单接近不透明以保证 7 项菜单可读；正文/文章列表不模糊。
- **GitHub 贡献图**：高密度信息用“小方块 + 五档明度 + 悬停提示”承载，不需要多余标题或解释。→ 我们的活跃热力图使用 5 档灰阶、年切换、悬停显示“日期 · N 次活跃”、图例“少→多”，不发明彩色色阶。

**有意识的取舍**：v2 增加了不少功能，但有意没有恢复三栏挂件或每个模块一张大卡。功能入口收在导航下拉、文章页筛选和右侧栏；首页只保留「精选文章 / 项目 / 记录 / 关于」四块正文内容。

---

## 3. 视觉系统

### 3.1 色彩：只有灰阶

| Token | 亮色 | 暗色 | 用途 |
| --- | --- | --- | --- |
| 背景 | `#F3F3F5` | `#08080A` | 页面纸面 |
| 主文字 | `#111113` | `#F5F5F7` | 标题、正文重点 |
| 次文字 | `#4D4D54` | `#B8B8C0` | 导语、说明 |
| 辅助文字 | `#6E6E76` | `#9898A1` | 日期、元信息、标签（按 WCAG AA 调整） |
| 发丝线 | `rgba(17,17,19,.10)` | `rgba(255,255,255,.10)` | 分隔、边框 |
| 热力图五档 | `#ECECEF` → `#D4D4D9` → `#AFAFB7` → `#75757F` → `#17171A` | `rgba(255,255,255,.07)` → `#2E2E35` → `#4C4C56` → `#858590` → `#F1F1F4` | 活跃热力图（无彩色） |
| 强调 | 无 | 无 | 按钮/激活态靠反白与墨色 |

### 3.2 字体与字号

- **拉丁**：Inter Variable（自托管，仅拉丁子集，约 48KB）。
- **中文**：系统 UI 回退（PingFang SC / Noto Sans SC / HarmonyOS Sans SC / MiSans / Microsoft YaHei）；不下载整套中文字体。
- **引用块**：系统衬线（Noto Serif SC / Songti SC / Source Han Serif / serif）作为编辑感重音。
- **代码**：系统等宽栈（SF Mono / Cascadia Code / Consolas）。

| 角色 | 预览实测（1440px） | 字重 | 说明 |
| --- | --- | --- | --- |
| 首页大标题 | 108px，行高 1.04 | 630 | 左对齐两行；中文克制字距（-0.038em） |
| 页面标题（文章/项目/记录/分类/归档/标签） | 99px | 630 | 大句号收尾，形成系列感 |
| 区块标题 H2 | 45px | 620 | 无副标题、无眉标 |
| 精选文章标题 | 41px | 620 | 2 行以内 |
| 列表/卡片标题 | 22–29px | 570–600 | 清楚、不平淡 |
| 正文/导语 | 16–20px，行高 1.65–1.85 | 400–450 | 中文行高更松 |
| 文章正文 | 18px，行高 1.95 | 400 | 最大宽度 720px |
| 功能元信息/计数 | 10–14px | 450–550 | 日期、类型、标签、分类数、统计标签 |

### 3.3 布局与新组件

- 容器最大 1240px（正文净宽约 1160px）；首屏上距约 172px。
- **导航**：五项 + 两个下拉（文章、记录）；下拉面板 236px 宽、接近不透明的玻璃底、圆角 20px，每项带 16px 线性图标；支持 hover、点击、键盘聚焦、`Esc` 关闭与点击外部关闭。移动端为分组折叠菜单：一级项 + 对应的子链接（两列小胶囊），高度超出时内部滚动。
- **文章页**：左侧主内容 + 右侧 300px 粘性 Rail（日历、分类、标签）；≤1000px 时 Rail 隐藏、列表单列，保持移动端轻盈。类型 Tab 带数量，分类 Chips 带数量；当前标签显示为可清除的“标签：CSS ×”。
- **内容卡片**：
  - 有封面：16:10 灰阶影像；没有封面：四套原创“类型砖块”——`日`（日记，横线纸）、`记`（笔记，深色点阵）、`随`（随笔，柔光）、`文`（文章，纸面光影），让不同内容一眼可辨，又不引入插画。
  - 分类页为 2×2 卡片：左侧大字浮雕砖块（明暗交替）+ 右侧名称、说明、最新两条、箭头。
  - 归档为按年分组的时间线；标签页为带数量的胶囊目录。
- **记录组件**：
  - 热力图：53–54 周 × 7 天，五档灰阶；顶部月份标签、左侧“一/三/五”星期标记（页面上）；年份切换（2026 / 2025）；悬停显示日期与次数；底部图例与汇总。
  - 日历：周一为首列；可翻月；有内容日期下方带圆点；今天用细描边标记；选中日为墨色实心；下方显示当天条目（类型 + 标题 + 链接）。
  - 统计：4 个数字卡（全部记录/已发布记录、活跃天数、最长连续、覆盖分类）。首页以 2×2 速览卡与热力图并排。
- 圆角：导航 22px、大卡 30–34px、侧栏卡 24px、媒体 21–24px、按钮/标签为胶囊。
- 断点：960px 以下导航折叠、Hero 单列；1000px 以下文章 Rail 隐藏；1100px 以下首页记录区单列；720px 以下移动布局；390px 无横向滚动。

### 3.4 玻璃配方

```css
.glass {
  background: linear-gradient(145deg, rgba(255,255,255,.80), rgba(255,255,255,.50));
  border: 1px solid rgba(255,255,255,.88);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.92),
              0 24px 64px -32px rgba(15,15,18,.24);
  backdrop-filter: blur(26px) saturate(135%);
  -webkit-backdrop-filter: blur(26px) saturate(135%);
}
```

- 下拉菜单使用单独的高不透明度表面（亮色约 98.5%→95%）+ 36px 模糊，保证 7 项菜单文字不被背后的 Hero 透字干扰。
- 暗色：深灰半透明渐变 + 白色低透明描边 + 内高光；不加彩色、不加发光。
- 降级：`@supports not (backdrop-filter)` 与 `prefers-reduced-transparency: reduce` 时统一换成实色表面。
- 正文/文章列表/长内容不压在玻璃上；亮图/暗图之上使用 scrim。
- 移动端热力图与表格允许在卡片内横向滚动；热力图右侧加渐隐提示可滑动。

### 3.5 动效

- 悬停/按钮：约 160–280ms；卡片抬升约 450ms；箭头轻移 2–3px。
- 滚动入场：约 0.7s，上移 20px + 淡入；只播一次；正式站加 no-JS 兜底。
- 下拉菜单：opacity + 6–8px 位移，约 220–280ms；不模糊动画。
- 热力图/日历交互：即时重绘 + 0.18s 的单元格 hover 缩放；无自动轮播。
- 环境光球：约 28–34s 极慢漂移；`prefers-reduced-motion` 下全部停用。
- 不做：滚动劫持、全屏 loading、鼠标跟随光斑、打字机、视差、背景视频、粒子、看板娘。

### 3.6 可访问性

- 所有交互元素有可见 `:focus-visible`；下拉支持点击、键盘聚焦与 `Esc`；搜索支持 `/`、`Ctrl/⌘ K`、升降键、回车、焦点循环；`Esc` 关闭后焦点返回。
- 移动菜单 `aria-expanded` / `aria-controls` 同步，打开时锁定背景滚动；菜单按钮在展开时切换为关闭图标。
- 图标按钮都有 `aria-label`；图片有 `alt`；每页一个 `h1`，无重复 `id`；正文对比度达到 AA。
- 日历日期为真实按钮并带 `aria-label`（含日期与记录数）；热力图整体带汇总 `aria-label`，每个格子带日期/次数标签。
- 预览自动检查 **162 项**（含 9 页、390px、亮暗、键盘/下拉/日历/热力图/筛选/分页/链接）；正式实现后再补 axe 与 Lighthouse 审核。

---

## 4. 页面与信息架构

**主导航**

- 首页
- **文章 ▾**：全部文章 / 分类 / 日记 / 随笔 / 笔记 / 归档 / 标签
- 项目
- **记录 ▾**：全部记录 / 日历 / 热力图
- 关于
- 右侧：搜索（`Ctrl/⌘ K`）、主题切换

**内容模型：类型 × 分类 × 标签**

- **类型（type）**：文章 `article`（长文）、随笔 `essay`、日记 `diary`、笔记 `note`。用于切换版式重心、列表标签、筛选 Tab。
- **分类（category）**：技术、设计、生活、阅读。用于“分类”页与文章页 Chips；分类与类型可交叉筛选。
- **标签（tags）**：文章/笔记的具体主题词；标签页与文章页 Rail 列出；对应到筛选。
- 这样既满足你说的“分类、日记、随笔、笔记等等”，也避免把“体裁”和“主题”混成同一层标签。

| 页面 | 预览文件 | 最终路由 | 首版 |
| --- | --- | --- | --- |
| 首页 | `index.html` | `/` | ✅ |
| 文章 Hub | `writing.html` | `/writing/` + 类型/分类静态索引 | ✅ |
| 文章详情 | `post.html` | `/writing/[slug]/` | ✅ |
| 分类 | `categories.html` | `/categories/` | ✅ |
| 项目 | `projects.html` | `/projects/` | ✅ |
| 记录 | `activity.html` | `/activity/`（`#heatmap`、`#calendar`） | ✅ |
| 归档 | `archive.html` | `/archive/` | ✅ |
| 标签 | `tags.html` | `/tags/` | ✅ |
| 关于 | `about.html` | `/about/` | ✅ |
| 404 | — | `/404.html` | ✅ |
| 搜索 | 任意页弹层 | Pagefind | ✅ |
| RSS / sitemap / robots | — | `/rss.xml` 等 | ✅ |
| 相册 / 友链 / 评论 / 统计 / 项目详情 | — | — | 可选 |

> 预览里类型/分类/标签筛选用 `?type=diary`、`?category=tech`、`?tag=CSS` 演示；正式站会生成对应的静态索引页（如 `/diary/`、`/categories/tech/`、`/tags/css/`），地址更干净，也更利于 SEO；交互体验保持一致。

### 4.1 首页

1. **Hero**：左对齐大字「你好，我是[你的名字]。」+ 一句定位 + 「阅读文章 / 看看项目」；右侧玻璃“现在”卡（头像、身份、在做/在读/所在、邮箱、社交）。
2. **精选文章**：一张大卡 + 3 条混合类型最新记录（日记/笔记/随笔）；每条带“日期 + 类型 · 分类”的侧栏小列和摘要。首页第一屏以下就能看到内容类型不再只有长文。
3. **项目**：三张玻璃项目卡 + 全部项目入口。
4. **记录**：一张紧凑热力图卡（2026/2025 切换、月份标签、悬停提示）+ 右侧 2×2 速览（已发布 24 / 活跃天数 / 最长连续 / 覆盖分类）；点击“全部记录 →”进入记录页。
5. **关于**：深色玻璃面板（左照片、右自述与按钮）。
6. **页脚**：品牌、首页/文章/项目/记录/关于、GitHub/邮件/RSS、版权、Firefly 致谢。

![首页 · 记录区块](design/screenshots/home-records-light.png)
![首页 · 暗色](design/screenshots/home-desktop-dark.png)
![首页 · 移动端](design/screenshots/home-mobile-light.png)
![导航 · 文章下拉](design/screenshots/nav-dropdown-light.png)

### 4.2 文章 Hub `/writing/`

- 页面标题「文章。」→ 玻璃类型 Tab：全部 24 / 文章 5 / 随笔 5 / 日记 7 / 笔记 7。
- 分类 Chips：全部分类 24 / 技术 7 / 设计 5 / 生活 10 / 阅读 2；右侧显示当前结果数，以及可清除的“标签：CSS ×”。
- 主列表：编辑式行卡（16:10 封面或类型砖块 + 标题 + 摘要 + 类型/分类/日期/阅读时间 + 箭头）；共 24 条示例，每页 8 条，底部有上一页 / 页码 / 下一页。
- 右侧 300px Rail：**日历**（可翻月、选日期、看当天条目）、**分类**（数量 + 链接）、**标签**（Top 12）；≤1000px 隐藏 Rail，主列表单列。
- 搜索按钮在工具栏右侧；类型/分类/标签可叠加组合。

![文章 Hub · 桌面](design/screenshots/writing-desktop-light.png)
![文章 Hub · 日记筛选](design/screenshots/writing-diary-light.png)
![文章 Hub · 移动端](design/screenshots/writing-mobile-light.png)

### 4.3 文章详情 `/writing/[slug]/`

返回“文章” → 大标题 → 导语 → 元信息（类型/分类/日期/阅读时间）→ 玻璃框封面 → 正文 + 右侧粘性 TOC（≤1060px 折叠为正文顶部目录）。  
正文 720px、18px/1.95；H2 约 33px；引用块为衬线；代码块固定暗色，带语言与复制按钮；标签可点（跳到按标签筛选的文章页）；上下篇为两张玻璃卡。

![文章页 · 桌面](design/screenshots/post-desktop-light.png)
![文章正文与目录](design/screenshots/post-body-light.png)
![代码块](design/screenshots/post-code-light.png)

### 4.4 分类 `/categories/`

页面标题「分类。」→ 2×2 玻璃卡：`技 / 设 / 生 / 读` 大字砖块（明暗交替）+ 分类名 + 一句说明 + 记录数 + 最新两条标题 + 箭头。点击进入该分类筛选后的文章页。

![分类页 · 桌面](design/screenshots/categories-desktop-light.png)
![分类页 · 移动端](design/screenshots/categories-mobile.png)

### 4.5 记录 `/activity/`

页面标题「记录。」，包含：

- **统计**：4 个数字卡——已发布记录、活跃天数、最长连续、覆盖分类。
- **活跃热力图** `#heatmap`：全年 53–54 周、五档灰阶、月份标签、星期标签、2026/2025 年份切换、悬停提示“日期 · N 次活跃”、图例“少→多”。
- **日历** `#calendar`：可翻月、有记录日期带圆点、今天细描边、选中实心；下方显示当天条目。
- **最近发布**：最近 5 条记录，类型胶囊 + 日期 + 标题 + 箭头；全部归档入口。

![记录页 · 桌面](design/screenshots/activity-desktop-light.png)
![记录页 · 日历与最近发布](design/screenshots/activity-calendar-light.png)
![记录页 · 暗色热力图](design/screenshots/activity-heatmap-dark.png)
![记录页 · 移动端](design/screenshots/activity-mobile-light.png)

### 4.6 归档 `/archive/`

页面标题「归档。」→ 按年份分组（2026：22 条；2025：2 条）；每行是日期、类型胶囊、标题、箭头；悬停整行淡底、标题微移。没有分页、没有多余栏目。

![归档页 · 桌面](design/screenshots/archive-desktop-light.png)

### 4.7 标签 `/tags/`

页面标题「标签。」→ 玻璃面板内的标签云：43 个标签，以出现次数降序，每个带数量；点击进入按该标签筛选的文章页。用于发现内容，而不是堆在每张卡上。

![标签页 · 桌面](design/screenshots/tags-desktop-light.png)

### 4.8 项目 / 关于 / 搜索 / 移动端

- **项目**：两列大卡（Lumen / Mono / Folio）+ 深色“更多项目，在 GitHub 上”瓷砖；项目详情页视材料可选。
- **关于**：大字自述「做简单的东西，过具体的生活。」+ 自述 + 斜放玻璃相框照片 + 现在/经历/关注三张事实卡 + 深色“保持联系。”面板。
- **搜索**：Spotlight 式玻璃浮层；覆盖全部 24 条记录与页面；空查询显示最近 5 条；支持中文关键词、升降键、回车、`Esc`、点击遮罩关闭。正式站接 Pagefind。
- **移动端**：导航收为图标；菜单分“文章 / 记录”两组列出全部子链接；文章页 Rail 隐藏；记录页热力图在卡片内横向滑动（右侧渐隐提示），日历完整保留。

![搜索浮层](design/screenshots/search-results-light.png)
![移动端菜单](design/screenshots/mobile-menu-light.png)
![项目页](design/screenshots/projects-desktop-light.png)
![关于页](design/screenshots/about-desktop-light.png)

---

## 5. 首版范围与延后项

**v2 首版范围**

- 文章 Hub（类型 Tab / 分类 Chips / 标签筛选 / 分页 / 搜索）、文章详情（TOC、代码复制、进度、上下篇）
- 分类页、归档页、标签页、项目页、关于页
- 记录页：统计、活跃热力图（年切换、悬停提示）、日历（翻月、选日期、当天条目）、最近发布
- 首页：Hero + 精选 + 混合类型最新列表 + 项目 + 记录速览 + 关于 + 页脚
- 亮/暗主题、首帧防闪烁；响应式（390 / 820 / 1440）；搜索（Pagefind）；RSS、sitemap、robots、canonical、JSON-LD
- 文章阅读时间/摘要/OG 基础信息、图片优化与懒加载
- README、内容维护说明、素材清单、MIT 与致谢、GitHub Actions 部署

**首版仍不做（与 Firefly 原版的区别）**

- 音乐播放器、Live2D / Spine、樱花 / 水波、主题色 hue、设置面板
- Bilibili / 番组计划 / VNDB / MyAnimeList / 书签导航
- 动态短记 / 留言板 / 相册 / 友链 / 打赏 / 广告 / 公告
- 多语言 UI、加密文章、评论、访问统计
- Swup、Svelte 岛、重型 Mermaid / PlantUML / GitHub 卡片插件、8 步联网构建

**以后可加（默认关闭）**

- 评论：Giscus；统计：Umami / 自建；相册 / 友链 / 动态；项目详情页；英文界面。
- 如果还想要更像 Firefly 的“丰富感”，建议按这个优先级加：**相册 → 友链 → 动态短记 → 评论**；每一项都以独立模块 + 开关加入，不把无关入口塞进主导航。

---

## 6. 技术实现

**以 Firefly 为上游参考与可移植内核，新建精简 Astro 主题（路线 B）。**

- 栈：Astro 7 + TypeScript + 原生 CSS 变量/组件样式 + 少量原生 JS；保留内容集合、Markdown/MDX、Expressive Code、Pagefind、RSS/sitemap、Astro 图片优化。**不引入 Svelte、Swup、Tailwind 运行时和 69 个原版依赖。**
- 内容模型：在 `src/content` 用一套 `writing` 集合承载文章/随笔/日记/笔记（frontmatter：`title`、`date`、`type`、`category`、`tags`、`description`、`cover?`、`draft`、`readingTime?`）；项目用 `projects` 集合。分类、标签、归档、统计、热力图全部在构建期从集合聚合。
- 路由：`/`、`/writing/`、`/writing/[slug]/`、`/diary/`、`/essays/`、`/notes/`、`/categories/`、`/categories/[category]/`、`/tags/`、`/tags/[tag]/`、`/archive/`、`/activity/`、`/projects/`、`/about/`、`/404.html`。预览中的 `?type=` 仅作演示；正式站生成静态索引，接受同样的筛选交互。
- 活跃数据：构建期从真实内容生成 `activity.json`（按日期聚合发布/更新次数、连续天数、分类覆盖），供热力图与日历读取；不依赖运行时外部接口。**数据源可选**：
  - A（默认）：站内创作活跃度（零外部依赖；内容越多图越丰富）；
  - B：合并你的 GitHub 真实提交（需要 GitHub 用户名，以及构建期只读 token / 公开数据适配器；有速率限制与隐私取舍，可选）。
  - 预览中为了展示完整一年的热力图效果，活跃数据是程序生成的示例（247 次活跃 / 109 天）；24 条可见记录与日历来自示例内容。正式站替换为真实数据。
- 构建：`astro build` + Pagefind 两步，无构建期外部 API（除非启用 GitHub 数据源），不写 `src/` 生成文件；本地/CI 统一 Node 24 LTS。
- 性能目标：静态零外部请求；首屏无阻塞字体/大图；JS 仅在主题、下拉、菜单、搜索、筛选、日历/热力图、复制处按需初始化；目标 Lighthouse Performance ≥ 95、Accessibility / Best Practices / SEO ≥ 95–100（最终以实测报告为准）。
- 兼容：现代 Chrome / Edge / Safari / Firefox；`backdrop-filter` 不支持或用户降低透明度时自动退回实色；`prefers-reduced-motion` 全关。
- 许可：保留 `LICENSE`（Firefly 与 Fuwari 的 MIT 版权声明）和 `THIRD_PARTY_NOTICES.md`；README 致谢；不复制任何原主题的动漫壁纸、音乐、头像、看板娘、示例文章配图。
- 预览与正式站区别：预览是 9 个静态页面 + 前端模拟数据；正式站由 Astro 内容集合驱动，新增/编辑 Markdown 即可发布，并生成归档/标签/分类/记录等页面。

**开源与部署路径**

1. Git 初始化；`.gitignore` 排除 `.research/`、`node_modules/`、`.astro/`、`dist/` 等；首次提交包含源码、文档与预览。
2. 仓库包含 `README.md`、`LICENSE`、`THIRD_PARTY_NOTICES.md`、`.github/workflows/deploy.yml`、`.env.example` 与内容指南。
3. 推荐 **GitHub Pages**（Actions 在 push 后构建发布；支持自定义域名）；如更看重国内访问速度，可加 Cloudflare Pages / EdgeOne Pages 配置。
4. 需要你的 GitHub 账号、仓库名（及可选域名）；首次推送和 Pages 设置可能需要你完成登录/授权。我可以先准备好仓库与 Actions，再和你一起上线。

---

## 7. 需要你提供的内容与图片

### 7.1 图片占位与提醒

| 素材 | 当前预览中的状态 | 你需要提供 | 规格建议 |
| --- | --- | --- | --- |
| 头像 / 品牌标识 | 单色圆角“你”字 monogram（占位） | 可选：头像或单色 monogram/logo；也可保留 monogram | 1:1，≥512×512 |
| 关于页 / 首页人像 | 灰阶剪影占位图，明确标「照片占位 · 待替换」 | 一张真人/生活/工作照（黑白或可转黑白） | 4:5，≥1200×1500 |
| 项目封面/截图 | 3 张原创演示封面（Lumen/Mono/Folio，示例项目） | 真实项目截图；或保留原创抽象封面 | 16:10，≥1600×1000 |
| 文章/日记/笔记封面 | 5 张原创灰阶封面 + 4 套“类型砖块”（无封面时使用） | 可选：给自己的封面；不提供也能用 | 16:10 或 3:2，≥1600×1000 |
| Favicon/Logo | 原创圆环 monogram | 可选 | SVG 或 512×512 PNG |
| 相册照片（如以后启用） | 首版不做 | 有真实照片再提供 | 4:5 / 3:2，≥1600px 长边 |

**必须由你提供的图片**：如果希望网站呈现真实的人，头像、关于页人像各 1 张即可；项目页最好补真实截图。其余封面已有原创素材；不提供时保留占位与标签，并在 `CONTENT-TODO.md` 里提醒。

### 7.2 文字与内容

当前预览里的 **24 条记录**（文章 5、随笔 5、日记 7、笔记 7）、43 个标签、4 个分类、3 个示例项目、全部姓名/简介/经历都是**示例占位**。需要你提供（或确认我先写占位稿）：

- 称呼/真名、头衔或一句话定位、所在城市（可选）
- 邮箱、GitHub、其他 1–2 个社交链接
- “现在”卡片的 3 条（在做/在读/所在；可删）
- 初始内容：**文章 2–4 篇 + 随笔 2–3 篇 + 日记 3–5 条 + 笔记 3–5 条**（标题 + 正文 Markdown）；内容越真实，分类、热力图、日历越有意义
- 2–4 个真实项目（名称、说明、年份、角色、技术/标签、链接、截图）
- 关于页 150–300 字自述、经历（可精简或删除）、关注主题
- 分类名称与类型名称是否需要改成你的习惯（当前：技术/设计/生活/阅读；文章/随笔/日记/笔记）
- 热力图数据源：站内创作活跃（默认）还是合并 GitHub 真实 commits

> 最小信息包：**称呼 + 一句话定位 + 邮箱 + GitHub + 头像/人像 + 1 个项目 + 2 篇文章**。其余可以边开发边补；未替换的示例会在上线前清理或标注，不会当作你的真实经历发布。

---

## 8. 确认后的推进计划

| 阶段 | 内容 | 产出 / 验收 |
| --- | --- | --- |
| 0 · 现在 | 确认方案与资料 | 你回复确认/修改点；本方案 + 交互预览 |
| 1 · 骨架与设计系统 | 新建 Astro 项目；token、布局、导航（含下拉）、页脚、主题、移动菜单、基础内容集合 | 本地可跑首页与设计系统；build 通过 |
| 2 · 内容与页面 | 文章 Hub（类型/分类/标签/分页/搜索）、文章详情、项目、关于、分类、归档、标签、记录（热力图/日历/统计）、RSS/sitemap；接入内容 | 全链路可点；新增/编辑 Markdown 自动出现在各列表与记录页 |
| 3 · 精修与验收 | 亮暗/390/820/1440、动效、可访问性、性能、链接、占位清理、README/素材清单 | 自动检查 + 截图 + Lighthouse 报告；无控制台错误、无横向滚动 |
| 4 · 开源与上线 | Git 初始化、MIT/致谢、Actions、GitHub 仓库与 Pages 部署、自定义域名（可选）、线上验收 | 公开仓库链接 + 线上地址 + 上线说明 |

预计 3–5 个工作日推进到可上线版本（不含等待你提供素材/GitHub 授权的时间）。每完成一个阶段会给你可查看页面与变更说明。

---

## 9. 需要你确认的事项

1. **v2 的功能结构**：  
   - 类型 = 文章 / 随笔 / 日记 / 笔记；分类 = 技术 / 设计 / 生活 / 阅读；两者可交叉筛选——是否符合你的习惯？  
   - 导航：**文章 ▾ / 记录 ▾** 两个下拉；记录页合并“热力图 + 日历 + 统计 + 最近发布”——位置与命名 OK 吗？  
   - 首页新增「记录」区块（热力图 + 速览）；文章页右侧栏放日历/分类/标签——是否接受？
2. **热力图数据源**：默认站内创作活跃（不需要 GitHub 数据）；还是希望合并你的 GitHub 真实 commits（需要用户名与只读 token/数据适配）？
3. **是否还要更多模块**：v2 已覆盖你点名的分类、日记、随笔、笔记、日历、热力图、下拉导航；如果仍觉得少，建议下一批从 **相册 → 友链 → 动态短记 → 评论（Giscus）** 里选，我可以继续加；不需要就不堆。
4. **视觉可调项**：玻璃量（v2 比 v1 多一些，可减）、功能密度、首页区块、主标题文案。当前方向仍是「纸与玻璃」黑白 + Apple 气质。
5. **你的资料/图片**：现在提供，还是先用占位继续？上线前需要 GitHub 仓库、用户名（及可选域名）与一次授权。
6. **技术路线**：仍推荐「Firefly 内核 + 全新主题层」；若坚持完整 Fork Firefly 换皮，也可以，但工作量和回归风险更大。

**最省事的回复方式**：  
「v2 可以，按这个开始」＋（可选）你的称呼、定位、邮箱、GitHub、图片/文章/项目资料，以及上面 1–6 的修改意见（例如「类型名改成…」「热力图接 GitHub」「再加相册」）。

---

## 附录：资料与来源

- 源码研究：[Firefly 源码审计](research/firefly-audit.md)｜[Firefly 构建取证与截图](research/build-spike.md)｜[设计对标研究](research/design-benchmarks.md)
- 上游项目：[CuteLeaf/Firefly](https://github.com/CuteLeaf/Firefly)（MIT）｜[saicaca/Fuwari](https://github.com/saicaca/fuwari)（MIT）
- 设计参考：[Apple HIG · Materials](https://developer.apple.com/design/human-interface-guidelines/materials)｜[Typography](https://developer.apple.com/design/human-interface-guidelines/typography)｜[Layout](https://developer.apple.com/design/human-interface-guidelines/layout)｜[Design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles)｜[Apple 中国官网](https://www.apple.com.cn/)
- 个人站样本：[Paco Coursey](https://paco.me/)｜[Arun Venkatesan](https://arun.is/)｜[Szymon Kaliski](https://szymonkaliski.com/)｜[Rauno Freiberg](https://rauno.me/)｜[Emil Kowalski](https://emilkowal.ski/)｜[antfu.me](https://antfu.me/)｜[Luke Harris](https://www.lkhrs.com/)
- 可交互预览：[`design-preview/index.html`](../design-preview/index.html)（首页）、[`writing.html`](../design-preview/writing.html)、[`post.html`](../design-preview/post.html)、[`categories.html`](../design-preview/categories.html)、[`projects.html`](../design-preview/projects.html)、[`activity.html`](../design-preview/activity.html)、[`archive.html`](../design-preview/archive.html)、[`tags.html`](../design-preview/tags.html)、[`about.html`](../design-preview/about.html)
- 预览样式与交互：`design-preview/assets/{style.css,data.js,chrome.js,app.js}`；原创封面与占位图：`design-preview/assets/`

> 说明：`.research/` 是本地调研资料，不进入最终开源仓库；预览中所有姓名、项目、文章、经历均为示例占位。热力图预览为程序生成的示例活跃数据，正式站由真实内容（和/或你选择的 GitHub 数据源）生成。
