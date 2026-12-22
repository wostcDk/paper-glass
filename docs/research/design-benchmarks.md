# 设计对标研究：黑白极简 × Apple 界面语言 × 克制玻璃态

> 调研日期：2026-12-22｜调研方式：逐站读取正文与公开 HTML/CSS（`curl`），配合 1440×1000 无头浏览器首屏截图；Apple HIG 通过官方 `.md` 文本端点核验。以下数值均来自当次页面或样式表，站点改版后可能变化。
> 
> **一句话结论**：Apple 感来自「清楚的内容层级 + 克制的材质 + 精细的字排与动效」，而不是把玻璃、渐变和大标题铺满。个人站首先要像一个人，其次才像一件作品；首屏是内容入口，不是 Landing Page 的转化海报。

**最关键的 8 条（可直接进入方案）**

1. **不做 Landing Page**：首屏 = 姓名 + 一句定位 + 真实入口，紧接着就是最新写作/精选项目；不要大口号 + 双 CTA + 三 Feature 卡片。
2. **字排是主视觉**：中文标题 600 字重、近零字距、32–48px；正文 16–17px / 1.75；文章栏 680–720px；全站 ≤2 字体族、≤3 字重，拒绝 300 字重。
3. **玻璃只做界面层**：一页 1–2 处——首选滚动吸顶导航，其次一张压在灰阶影像上的 Now/名片卡；纯白底不做玻璃，内容卡片不做玻璃。
4. **黑白的质感靠「暖纸 + 墨 + 细线」**：暖纸白 `#FAFAF8`、墨黑 `#1A1A1A`、1px 发丝线；圆角分级 10–12 / 16–20 / 20–24px，卡片只给作品和相册。
5. **动效轻、短、可关**：hover 120–180ms、入场 240–320ms，只动 opacity/transform；滚动揭示只播一次；`prefers-reduced-motion` 全关；无打字机/视差/看板娘/自动播放。
6. **导航 ≤5 项**：首页 / 写作 / 项目 / 关于（+ 有真实照片才加相册）；砍掉 Firefly 的动态、留言板、音乐、番剧、Live2D/Spine、樱花/水波、壁纸切换、360° 主题色、赞助等装饰性模块；Now 并入首页/关于。
7. **真实即高级**：真名、真日期、真项目、真照片、一处只属于你的细节；不造假数据、假英文装饰、眉标（eyebrow）、超大编号与满屏标签。
8. **中文单独对待**：`lang="zh-CN"`、全角中文标点、不两端对齐、中文走系统字体回退、只自托管拉丁子集；375px 移动端先验收，再谈桌面气场。

---

## 一、14 个主参考的逐项观察

### A. Apple 官方：先核验「苹果感」到底是什么

#### 1. Apple 官网（美国 / 中国）— 官网的节奏与玻璃导航

- URL：[apple.com](https://www.apple.com/)｜[apple.com.cn](https://www.apple.com.cn/)｜[MacBook Pro 产品页](https://www.apple.com/macbook-pro/)
- **实际观察**：1440px 首屏截图中，美国站是 12 项顶部全局导航（Apple 标志 + Store…Support + 搜索/购物袋），首屏一张近全宽、大幅留白的浅色瓦片：居中礼物图形、双行大标题 “Last-minute gifts they'll love.”、副标题、“Shop gifts” 单一蓝色胶囊按钮；下一屏是 “iPhone / Meet the most powerful iPhone lineup ever.”。中国站同构，标题为「压轴好礼，正中他们心意。」，副标题「抓紧出手，佳节好礼来这选。」，下方是「iPhone / 来见见 iPhone 迄今最强阵容」；中文标题明显是 600 左右的中粗，而非 800/900。CSS 核验：`.typography-headline` 48px / 1.083 / 600 / 字距 −0.002em，窄屏 40→32px；`.typography-tile-subhead` 28/24/19px；正文 17px；中文回退 `SF Pro SC, PingFang SC`。全局导航在滚动遮罩态为 `rgba(250,250,252,.92)` + `saturate(180%) blur(20px)`；中国站首页的 `button-blur` 为 `blur(20px) saturate(80%)`。
- **可借鉴**：① 一屏只讲一件事，标题、副标题、一个主按钮，留白撑住气场；② 中文大标题用 600 字重、近零字距，避免「粗黑 + 紧字距」的压迫感；③ 玻璃导航的配方是「高不透明度（约 92%）+ 中等模糊，仅用于浮在内容之上的导航」，不是透明卡片。
- **不要照搬**：官网本质是营销/商品页，首屏大图、单一 CTA、蓝色胶囊都属于转化逻辑；个人站不需要 CTA 英雄区，也不应堆 12 项导航、照搬苹果蓝或产品瓦片。MacBook Pro 页的 hero 在无头截图里未完成渲染（只见导航），其视觉判断未纳入本报告，仅参考了 CSS 字号数据。

#### 2. HIG · Materials — 玻璃到底该用在哪

- URL：[developer.apple.com/design/human-interface-guidelines/materials](https://developer.apple.com/design/human-interface-guidelines/materials)（正文经官方 [`materials.md`](https://developer.apple.com/design/human-interface-guidelines/materials.md) 核验；[中文页](https://developer.apple.com/cn/design/human-interface-guidelines/materials)）
- **实际观察**：材料被定义为「在前景与背景之间建立深度、分层与层级」的视觉效果，分两类：Liquid Glass 用于浮在内容之上的控件与导航；标准材料用于内容层。原文明确写道：**“Don’t use Liquid Glass in the content layer.”**、**“Use Liquid Glass effects sparingly.”**，过度使用会分散对内容的注意；*clear* 变体只适用于照片/视频等视觉丰富背景之上，文字多的场景用 *regular* 变体；在明亮内容上使用 clear 可加 **35% 不透明度的暗色压层**；厚材料对比度更好，薄材料更能保留环境；避免在薄材料上使用最低对比的 quaternary 文本层级。
- **可借鉴**：① 玻璃只做「界面层」——固定导航、移动端菜单、图片灯箱工具条、命令面板；② 内容卡片（文章、项目、关于）用实色或极轻半透明 + 1px 描边，不做模糊；③ 模糊必须服务于可读性：玻璃下若是亮图，加暗色 scrim（约 30%–40%）；正文不压在 clear 玻璃上。
- **不要照搬**：不要把「玻璃」当万能卡片皮肤，不要把 regular 与 clear 混用；不要因为视觉好看就把半透明、模糊扩展到整个内容层；不要忽略「降低透明度/提高对比度」等无障碍设置。

#### 3. HIG · Typography / Layout — 字号、字重与秩序

- URL：[Typography](https://developer.apple.com/design/human-interface-guidelines/typography)｜[Layout](https://developer.apple.com/design/human-interface-guidelines/layout)（均经官方 `.md` 端点核验；中文页同为 `/cn/...`）
- **实际观察**：Typography 明确建议「避免 Light 字重」，优先 Regular / Medium / Semibold / Bold；「尽量减少字体族数量」；长文或宽栏要增加行距（loose leading），三行以上避免紧行距；强调系统字体与动态字号，测试可读性。Layout 强调按重要性从上到下/从左到右排序，用留白、容器形状或分隔线分组，善用渐进披露，保持间距一致，并「把控件与内容区分开」。
- **可借鉴**：① 全站最多两种主字体（一种拉丁无衬线 + 一种等宽；中文走系统字体），字重只用 400/500/600；② 正文行高给足：中文 1.75 左右，英文 1.6–1.7；③ 分组优先用留白和细线，而不是给每块加一张卡；④ 控件（导航、筛选、按钮）用比内容更轻、更统一的处理。
- **不要照搬**：不要把 HIG 的 App 控件规范硬搬成网页组件库；不要用 300 字重的大标题冒充精致；不要为每段内容套一个「容器形状」；不要把「对齐」理解成所有东西都居中。

#### 4. Apple 设计原则 — 从 Clarity / Deference / Depth 到现行八原则

- URL：[Design principles（现行）](https://developer.apple.com/design/human-interface-guidelines/design-principles)（经 [`design-principles.md`](https://developer.apple.com/design/human-interface-guidelines/design-principles.md) 核验，2026-06-08 重新引入）
- **实际观察**：现行官方八原则是 **Purpose / Agency / Responsibility / Familiarity / Flexibility / Simplicity / Craft / Delight**。与个人站最相关的是：Simplicity —「简洁不是极简主义（Simplicity isn’t minimalism）」「只保留必要内容」「建立层级」；Agency —「Stay out of the way」；Delight —「不要误把愉悦当装饰（Don’t mistake delight for decoration）」。而任务点名的 **Clarity / Deference / Depth** 是 iOS 7–9 时代旧 HIG 的三大主题（Deference：UI 帮助人理解内容、绝不与内容竞争；Clarity：各级字号清晰易读、装饰克制；Depth：视觉分层与真实动效传达层级）。**核验说明**：旧版 Apple 原始链接现重定向至新版 `designing-for-ios`，已无 “Deference” 字样；archive.org 在本环境不可达；三原则表述只见于第三方转述（[TechCrunch 2013](https://techcrunch.com/2013/06/10/apple-publishes-ios-7-transition-guide-to-help-developers-adopt-flat-design/)、[腾讯 ISUX 2015 译文](https://cloud.tencent.cn/developer/article/1154184)），属搜索摘要级证据，不应当作现行 Apple 规范引用。
- **可借鉴**：把三原则当「姿态」而非规范：Deference = 内容最大、界面退后；Clarity = 一眼看清主次；Depth = 只在需要表达层级时使用层叠、玻璃、动效。现行「简洁 ≠ 极简主义」提醒我们：删装饰，不删信息与人的温度。
- **不要照搬**：不要一边喊 Apple 风、一边堆满装饰；不要把 2013 年的旧三原则说成 2026 年 Apple 官方现行原则；不要把「Delight」当作添加动效/彩蛋的许可证。

### B. 国际极简个人站：真实首屏是怎么组织的

#### 5. Rauno Freiberg — 把「个人介绍」做成一件互动作品

- URL：[rauno.me](https://rauno.me/)
- **实际观察**：首屏是一组「sheet/卡片」式界面：浅灰背景上一张白色大卡，巨型文字 “Rauno Freiberg is an Estonian interaction designer working with Vercel and Devouring Details”，CSS 为 85px / 400 字重；叠一个高饱和黄色圆形作为唯一亮色；顶部中央是细刻度页序指示，右侧露出下一张带黑色字形的卡片；底部文案 “Make it fast. Make it beautiful. Make it consistent…” 与 Projects / Field Notes 等入口。字体为自托管 `X` + Inter + JetBrains Mono；部分浮层使用 `backdrop-filter: blur(6px)`；非主卡片有 0.35s ease-in-out 淡入、延迟 0.8s；用 transform/opacity 做交互过渡。
- **可借鉴**：① 个人站可以有一个「签名时刻」——独特的版式、交互或一件作品，而不是通用模板；② 大字、细字重（400）与单一点缀色可以撑住气质；③ 首屏用第一人称说清「我是谁、做什么、现在在哪」。
- **不要照搬**：不要照搬黄色圆形、巨型 sheet 和 85px 排版——中文长句会失控，移动端成本高；不要为了「高级」给每个访客加学习成本高的交互；不要把它当长文博客模板。

#### 6. Arun Venkatesan — 头像、信息三栏与「关于本网站」

- URL：[arun.is](https://arun.is/)
- **实际观察**：深色主题（暗色 `#212121`、浅色 `#f1f1f1`），顶部左侧小几何标志、右侧 Blog / Newsletter / Work 三个链接；内容区约 1120px、左对齐三栏。姓名 “Arun Venkatesan” 为粗体，左侧贴一个很小的圆形头像；三句自我介绍；下方三栏 Experience / Interviews / Writing（每项带真实链接与红色小箭头）；最后是 “About this site” 说明摄影、字体 Inter + Space Grotesk + Space Mono、Figma/Photoshop、Astro/React/Tailwind、Netlify——像一段 colophon（版本说明）；正文 `line-height:1.5`；链接下划线；过渡为 `transform .4s ease, opacity .4s ease`。
- **可借鉴**：① 小尺寸头像/标志与真名并列，比大圆头像更克制、更像个人；② 三栏只适合「经历 / 写作 / 访谈」都真实充分的人；③ “About this site” 用字体、工具、照片来源交代个性，是成本很低的「人味」；④ 细节箭头、下划线、等宽字体带来编辑感而非产品感。
- **不要照搬**：三栏在移动端会挤压；不要把 24 条旧文章按无序堆叠；不要照抄头像、箭头颜色；信息不足时三栏会显得空。

#### 7. Szymon Kaliski — 去界面化的「个人知识站」

- URL：[szymonkaliski.com](https://szymonkaliski.com/)
- **实际观察**：首屏几乎只有文字：左上姓名，下面一行 Main / Projects / Notes / Music / Bio，当前项加下划线；正文 “Hi! I'm fascinated by…”，内嵌下划线链接、项目符号列表、`* * *` 分隔线；Newsletter 用简单输入框 + 箭头；日期 + 标题列表；再往下才是带图的 Projects、Articles、Stats（记录 13 年时间开支的图表）。无卡片、无封面、无玻璃、无头像；CSS 走系统字体栈（`-apple-system, Avenir Next, Segoe UI…`），容器 `max-width:64rem`，正文栏约 30–34em；暗色跟随 `prefers-color-scheme`（`#1a1a1a` / `#e8e8e8`），亮色 `#fff/#111`。
- **可借鉴**：① 「个人站」完全可以靠内容本身成立：真实的好奇、项目、自我量化数据，比装饰更有个性；② 系统字体栈零加载成本，阅读舒适；③ 日期可见的列表、季度 newsletter、RSS/Webring 等老派网络元素，能有效对抗模板感。
- **不要照搬**：视觉层级偏弱、几乎无「界面设计」，不适合作为 Apple 气质的直接模板；不要照搬 24 条 newsletter 长列表和原始分隔符；Stats 这种自我量化需要长期真实数据，否则会变成伪数据装置。

#### 8. Paco Coursey — 窄栏、静默导航与一处衬线斜体

- URL：[paco.me](https://paco.me/)
- **实际观察**：近黑暖灰背景，窄栏居中（约 640px 宽，内容左对齐）；首屏没有常驻顶栏，只有姓名、一句 “Crafting interfaces.”（衬线斜体，Newsreader）和两段简介；下面三栏 Building / Projects / Writing，列标题小而灰；每项是项目名、灰色一句说明、外链箭头；再往下是 Now 与联系区。样式表加载 Söhne、Inter、Newsreader 三款：正文用 Söhne，衬线点缀用 Newsreader；链接下划线；过渡主要作用于 border-color / color / opacity。
- **可借鉴**：① 首页不必有顶栏——三栏就是目录；② 全站只用一处衬线斜体做「人性化重音」，高级且省钱；③ “Now” 一段话比整页履历更能让人感到鲜活；④ 文案短、动词明确，项目一句话说清「是什么」。
- **不要照搬**：不要到处用衬线斜体或照抄他的英文句子；640px 窄栏适合纯文字，加入项目图/相册后需放宽到 720–1040px；长期只做近黑主题要考虑阅读疲劳，本站应提供亮色默认或完整双主题。

#### 9. Luke Harris — 强个性、可读的「野生个人网」

- URL：[www.lkhrs.com](https://www.lkhrs.com/)
- **实际观察**：深绿底亮绿字的单色系统（配色并非黑白，但结构值得看）；左上像素仙人掌标志，左侧留出一条细线形成页边栏；H1 “Luke’s Wild Website” 为 900 字重；正文 18–20px（`clamp(1.125rem, …, 1.25rem)`）；首屏是一份 10 项 “Table of Contents”（Home / Blog / Photos / Mutex / About / Now / Uses / Stats / Blogroll / Contact），像一本小书的目录。字体是单一可变字体 Recursive（CASL/MONO 轴）；标题 `clamp(2.8rem, …, 3.11rem)`（约 44.8–49.8px）900 字重；段落最大宽度 38.75rem（620px）；整体 12 栏栅格、左侧 3 栏留给标志。有 Now / Uses / Stats / Blogroll 等栏目。
- **可借鉴**：① 强个性可以来自名字、文案、标志、版式，而不是更多特效；② `clamp` 字号阶梯 + 单一可变字体是低成本、高性能的方案；③ Now / Uses / Blogroll 是有内容才值得保留的「个人站标配」；④ 620px 中文/英文正文宽度值得参考。
- **不要照搬**：不要照搬深绿配色、900 字重和复古感——与黑白 Apple 气质冲突；首屏 10 项目录 + 顶栏重复，不适合移动端；目录式首页好玩但会推迟真正内容。

#### 10. Emil Kowalski — 作品与文章各 4–7 条，动作干脆

- URL：[emilkowal.ski](https://emilkowal.ski/)（**域名核验**：[emilkowalski.com](https://emilkowalski.com/) 现指向另一位波兰营销从业者的链接页，不是设计工程师 Emil Kowalski 的作品集；后者现用 `emilkowal.ski`）
- **实际观察**：正文为 “Emil Kowalski / Design Engineer / Today: Currently working on AI for UI”，过往 Linear、Vercel；Projects 仅 4 项（aiforui.dev、Sonner、animations.dev、Vaul），每项一句白话说明；Writing 为 7 篇带一句话摘要的文章；结尾一句 More。CSS：自定义 Sans/Mono/Serif 与 `font-settings:"cv01","ss03"`；亮/暗 `#fff/#000`；过渡 `transform .2s cubic-bezier(.165,.84,.44,1)`、`opacity .2s`、`background .12s`；行高 1.5 / 1.75；局部有 `backdrop-filter: blur(1.5px)`。无截图，以上为正文 + CSS 核验。
- **可借鉴**：① 首页项目 ≤4、文章 ≤7，每条一句「是什么」，比堆 20 个作品更可信；② 微交互 120–200ms、快出缓停，才叫「干脆」；③ “Today” 一句话比长履历更有当下感。
- **不要照搬**：不要全站套同一个 cubic-bezier，也不要给大字加过度动效；自托管字体需确认授权；不要因为极简就做成没有内容的「链接页」——他仍先给身份、项目和文章，再给社交链接。

### C. 玻璃态与材质：做得高级的案例

#### 11. Linear — 深色工业感，玻璃只给交互件

- URL：[linear.app](https://linear.app/)
- **实际观察**：首屏文案 “Where your teams plan, build, and review software”，顶部 Product / Resources / Customers / Pricing / Now / Contact + 登录/注册，深色底上放产品界面主视觉；导航下还有公告条。公开 CSS 中，玻璃只出现在按钮/键帽等小件：`.variant-glass` 悬停 `backdrop-filter: blur(8px)`，secondary 按钮 `blur(4px)` + `--color-bg-translucent`，border 变体 2px 半透明边框 + `blur(8px)`。主体表面并不靠大面积模糊，而靠深色底、细边、克制高光与产品截图建立质感。（正文 + CSS 核验；无头截图未成功。）
- **可借鉴**：① 玻璃的合理尺度是 4–8px 模糊 + 半透明底，用在按钮/键盘/浮层这类「小面积交互件」；② 高级感主要来自对深色层次、1px 边线与高光的控制，不是 blur 半径；③ 用真实产品画面/作品截图当主视觉，比抽象插画更有说服力。
- **不要照搬**：不要照搬深色紫色光晕、营销用产品大图与复杂渐变；个人站没有产品矩阵，强行「大屏 UI 主视觉」会像假 SaaS；不要把 blur 扩展到每个表面。

#### 12. Raycast — 浮层材质：20–24px 模糊 + 饱和度

- URL：[www.raycast.com](https://www.raycast.com/)
- **实际观察**：首屏 “Your shortcut to everything.”、一句简介、Download for Mac / Homebrew，下方是 Raycast 启动器与键盘按键的产品化演示；导航 Store / Pro / Agents / iOS / Teams / Enterprise / Blog / Pricing。CSS 中导航栏 `backdrop-filter: blur(20px)`；surface 与 menu 为 `blur(24px) saturate(1.5)`，文字 `#ffffffe6` / `#ffffffd9`；搜索框 `blur(10px)`；选中背景仅 `blur(2px)`；字体 Inter。（正文 + CSS 核验；无头截图未成功。）
- **可借鉴**：① 一套可抄的「浮层」配方：导航 20px、菜单/面板 24px + `saturate(1.5)`、文字不透明度约 85%–90%；② 模糊强度与层级成正比：越「浮」越模糊，选中态几乎不模糊；③ 玻璃要跟产品自身语义一致（命令面板、菜单、搜索），不是装饰贴纸。
- **不要照搬**：`saturate(1.5)` 是为深色自绘 UI 调的，放到浅色/黑白页面会腻，建议 1.1–1.3 或干脆不饱和；不要在正文卡片上 `blur(24px)`；不要照搬它的键盘/启动器主视觉。

> **旁证（不计入 14 个主参考）**：Vercel 首页在 2026-12-22 抓取到的是 “Agentic Infrastructure” 深色首页，字体以 Geist / Geist Mono 为主，CSS 里虽有大量 Tailwind `backdrop-blur-*` 工具类，但主体观感靠纯黑/纯白表面、1px 细边和产品截图，而非玻璃；这从侧面说明成熟团队也把 blur 当局部工具，而非全站皮肤（仅正文 + CSS 核验）。

### D. 中文语境：不要把西文排版规则直接翻译过来

#### 13. antfu.me — 中文长文与双语个人站的可读参数

- URL：[antfu.me](https://antfu.me/)｜中文长文示例：[《为什么我不使用 Prettier》](https://antfu.me/posts/why-not-prettier-zh)
- **实际观察**：暗色近黑底、居中的约 650px 内容列；顶部右侧是文字导航（Blog / Projects / Talks / Sponsors）+ 若干线性图标，左上一个小签名标志；姓名 40px 粗体，简介 5 组「身份/项目/角色」标签，每个标签带真实 logo（Vercel、Nuxt、Vitest 等）；中文文章 `<article lang="zh">`，正文 16px、`line-height:1.75`、`max-width:65ch`；H1 `2.25em / 800`、H2 `1.5em / 700`；字体栈 `Inter, ui-sans-serif, system-ui, …` 后接系统 CJK 回退，无中文字体下载；中英文文章独立成篇（`-zh` 版本），不是每句硬翻；无玻璃，交互克制。
- **可借鉴**：① 中文长文 `16px / 1.75 / 65ch` 是被验证过的舒适组合，桌面可升到 17px；② 中文不加载整套网络字体，靠 PingFang / 微软雅黑 / Noto 回退，性能与观感平衡；③ 徽章只在承载真实身份/项目时使用（有 logo、有链接）；④ 双语按文章粒度切换，不做全站「中英装饰性混排」。
- **不要照搬**：不要照搬满屏项目徽章——那是他 10 年开源履历支撑的；不要全站只有暗色；不要用 16px 作为中文下限再往下压；移动端不要把 9 个图标硬塞一行（他会隐藏部分文字）；不要照抄他的简介阵列。

#### 14. W3C《中文排版需求》（clreq）— 中文排版的底线

- URL：[www.w3.org/TR/clreq/](https://www.w3.org/TR/clreq/)（Group Note Draft，2026-11-04 版；`curl` 遇 403，经 `web_fetch` 取得正文）
- **实际观察**：这是需求文档而非 CSS 教程，系统整理中文排版特性：汉字与标点为 1:1 方块；横排/直排的差异；行首行尾禁则（标点不能随意落在行首/行尾）；行内标点、着重号、省略号；中文与西文混排（比例字体、词间空白、数字）；段落对齐与行距（6.4 节）等。它强调中文排版与西文既有差异，需要专门处理，而不是默认沿用西文断行与排版规则。文档不含现成像素配方，因此本站的像素值需结合 Apple 中文官网与 antfu.me 的实测参数落定。
- **可借鉴**：① 页面设置正确的 `lang="zh-CN"`，让浏览器做中文断行、标点压缩与字体回退；② 中文正文不要加负字距，也不要逐字加空格；中英混排保持自然（数字/英文前后不硬塞空格，交给字体与浏览器）；③ 用全角中文标点；行宽控制在每行约 30–40 个汉字，避免行首出现逗号、句号、右引号。
- **不要照搬**：不要把印刷书籍的直排、分栏、悬挂标点等全部搬到博客（Web 支持与收益有限）；不要把 clreq 当万能检查表而忽略屏幕阅读场景；不要做两端强制对齐——窄屏容易形成字间「河流」；不要对中文标题套用西文级别的负 tracking。

---

## 二、横向总结：可复用的规律与参数

### 2.1 首屏与导航

| 模式         | 观察到的样本                                                                                  | 对本站的建议                                                                    |
| ---------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| 左对齐文字首屏    | Paco、Szymon、antfu、Arun、Emil（Emil 为文字 + 列表）                                              | **首选**。顶部姓名 + 一句定位 + 真实内容入口，不像 Landing Page                               |
| 居中大标题 hero | Apple 官网、Linear、Raycast（产品/品牌站）                                                         | 只用于单件作品或摄影页；首页不建议整屏居中 CTA                                                 |
| 常驻顶栏       | Apple 12 项；Arun 3 项；Luke 10 项目录                                                         | 个人站顶栏 ≤5 项：首页 / 写作 / 项目 / 关于（+ 相册）                                        |
| 无顶栏、靠栏目导航  | Paco、Rauno（面板/卡片切换）                                                                     | 首页可简化；文章页仍建议保留轻量返回/导航                                                     |
| 胶囊/玻璃导航    | Apple（满宽导航条）、Raycast（20px blur）                                                         | **6 个个人站均未使用悬浮胶囊导航**；胶囊是产品站语法，不必强求。若做玻璃，用在「滚动后才出现的顶栏」，静态页脚不需要             |
| 头像/个人标识    | Arun 小圆头像 + 真名；antfu 左上小签名 + 顶部图标；Luke 像素仙人掌；Rauno 以字排 + sheet 为标识；Paco/Szymon/Emil 纯文字 | 头像/标志**非必需**；若用，32px 以内、与姓名基线对齐；或一个单色字母/印章式 monogram。不要大圆头像 + 渐变环 + 在线状态点 |

**首屏结构建议**（从上到下）：`姓名（H1，32–48px）` → `一句 15–30 字的定位（含当前身份/城市/在做的事）` → `2–4 个文字入口（写作 · 项目 · 关于 · RSS）` → 首屏下半或下一屏立即出现 **最新写作/精选项目**。不允许出现「整屏只有一句大口号和向下箭头」。

### 2.2 字体层级与中文排版

- **观察值**：Apple 中文大标题 48px / 600 / −0.002em（窄屏 40→32px），正文 17px；antfu 正文 16px / 1.75 / 65ch，H1 2.25em / 800；Luke 正文 18–20px，H1 clamp 至约 50px / 900，段落 620px；Arun 正文 1.5 行高；Paco 640px 窄栏 + 一处衬线斜体；HIG 建议避免 Light、减少字体族、长文放宽行距。
- **推荐 token**：

| 用途           | 字号（桌面，clamp）                                         | 字重      | 字距              | 行高                      |
| ------------ | ---------------------------------------------------- | ------- | --------------- | ----------------------- |
| 拉丁展示字/姓名（可选） | `clamp(2.75rem, 2rem + 3vw, 4.5rem)`                 | 400–500 | −0.03em         | 1.05–1.1                |
| 中文首页主标题      | `clamp(2rem, 1.5rem + 2vw, 3rem)`（32–48px）           | 600     | 0 ~ 0.01em      | 1.15–1.2                |
| 区块标题 H2      | `clamp(1.375rem, 1.2rem + 0.8vw, 1.875rem)`（22–30px） | 600     | 0               | 1.25                    |
| 卡片/列表标题      | 17–19px                                              | 600     | 0               | 1.4                     |
| 正文           | 16–17px（中文不低于 16px）                                  | 400     | 0               | 中文 1.75–1.8；纯英文 1.6–1.7 |
| 元信息（日期/阅读时间） | 13–14px                                              | 500     | 拉丁 +0.01–0.02em | 1.5                     |

- **中文与拉丁混排**：中文标题不加负字距、不用 800/900；拉丁展示字才收紧到 −0.02 ~ −0.03em；中文正文用全角标点；行宽 30–40 汉字（约 680–720px / 17px）；不要两端对齐，不要手动逐字加空格；`lang="zh-CN"` 必写。若中英同级混排，中文字号可比拉丁略大 0–2px（视觉等大），不要用同一套西文行高硬套中文。
- **字体选择与性能**：主字体 = 系统 UI 无衬线栈（`-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif`）；需要统一拉丁观感时自托管 **Inter Variable** 或 **Geist** 的拉丁子集（woff2，约 20–60KB），中文仍走系统回退。**不要自托管整套中文字体**（动辄数 MB）；如品牌标题必须特殊中文字体，只对标题做子集化并 `unicode-range` 按需加载。等宽用于日期/代码（JetBrains Mono / Geist Mono，单字重）。全站字体族 ≤2（+1 等宽），字重 ≤3 档（400/500/600）。`font-display: swap`，只 preload 首屏拉丁字体；不要从 Google Fonts 远程 `@import`。**SF Pro 是 Apple 平台界面字体，不要盗链/自托管到网站**；用 Inter/Geist 或系统栈接近其气质。
- **可选人味**：全站至多一处拉丁衬线斜体（如 Newsreader Italic）作为重音；不要给中文标题加宋体混排，除非整体走编辑/刊物方向。

### 2.3 留白、栅格、圆角、描边、阴影

- **留白**：个人站的内容区明显比营销站窄：正文 620–720px，首页/列表 680–1040px；区块垂直间距用 `clamp(64px, 9vw, 120px)`；文章顶部 64–96px。首屏 padding-top 桌面 96–128px、移动 56–72px，不要 100vh 空屏。
- **栅格**：12 栏，容器 `min(1120px, 100% − 48px)`，栏距 24px；断点 640 / 896 / 1120。文章页单栏；项目列表 2 栏（桌面）/1 栏（移动）；相册 2–3 栏瀑布或统一 4:3。所有元素对齐到 4/8px 基线。
- **圆角**：按钮/输入 10–12px；卡片 16–20px；大图/媒体 20–24px；胶囊 999px 只用于筛选 chip 与主按钮。**同一层级只用一个圆角**，不要混用 6/14/28/36px 制造「精致感」。
- **描边**：1px hairline——亮色 `rgba(17,17,17,.08)`、暗色 `rgba(255,255,255,.10)`；玻璃再加一条内高光 `inset 0 1px 0 rgba(255,255,255,.65)`。
- **阴影**：亮色：`0 1px 2px rgba(0,0,0,.04), 0 8px 24px rgba(0,0,0,.06)`；暗色：阴影几乎不可见，改用「更亮的表面色 + 1px 边 + 内高光」表达层级。**禁止彩色阴影、发光阴影、晕染大阴影**。
- **个人站少用卡片**：本轮 6 个个人站几乎都没有「全站卡片化」；卡片只用于项目封面、相册、玻璃时刻。Firefly 默认的「侧栏 + 卡片网格 + 多模块」信息密度，改造时应整体让位给「正文列 + 少量媒体」。

### 2.4 玻璃态配方：用在刀刃上

**从案例提取的真实配方**：Apple 导航 `rgba(250,250,252,.92)` + `blur(20px) saturate(180%)`；Apple CN 按钮 `blur(20px) saturate(80%)`；Raycast 导航 `blur(20px)`、菜单/表面 `blur(24px) saturate(1.5)`（文字约 90% 白）、搜索框 `blur(10px)`、选中态 `blur(2px)`；Linear 按钮 `blur(4px)`、悬停/玻璃变体 `blur(8px)`；HIG 要求内容层不用 Liquid Glass、bright 背景上加约 35% 压暗层。

**给本站的一套配方（黑白基底）**：

```css
/* 仅用于：滚动置顶导航 / 一张“Now/名片”玻璃卡 / 灯箱工具条 / 移动菜单 */
.glass {
  background: rgba(255, 255, 255, .62);
  -webkit-backdrop-filter: blur(20px) saturate(1.15);
  backdrop-filter: blur(20px) saturate(1.15);
  border: 1px solid rgba(255, 255, 255, .72);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .85), 0 8px 32px rgba(0, 0, 0, .08);
}
@media (prefers-color-scheme: dark) {
  .glass {
    background: rgba(24, 24, 26, .66);
    border-color: rgba(255, 255, 255, .12);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, .12), 0 8px 32px rgba(0, 0, 0, .35);
  }
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass { background: #f7f7f5; }
}
@media (prefers-reduced-transparency: reduce) {
  .glass { background: #f7f7f5; -webkit-backdrop-filter: none; backdrop-filter: none; }
}
```

- **核心认知**：玻璃必须「背后有东西可透」。纯白平背景上的半透明白卡只会变成灰卡片；只有压在**黑白影像/项目封面/滚动内容**上，模糊才有意义。若首屏没有影像，宁可用「暖纸白卡片 + 1px 边 + 轻阴影」，不要假玻璃。
- **放在哪**：① 滚动后出现的吸顶导航（内容从下面滚过）；② 首屏唯一一张「目前 / 在做」玻璃名片，压在灰阶主视觉上；③ 图片灯箱的关闭/翻页胶囊；④ 移动端菜单。**一张页面最多 1–2 处玻璃**。
- **不放在哪**：文章列表卡、项目卡、正文容器、表单、标签、页脚、每个 section 外壳；不要在玻璃里再套玻璃；不要把正文放在 clear 玻璃/亮图之上。
- **可读性**：玻璃上正文对比度至少 4.5:1、标题尽量 7:1；暗玻璃文字用 `rgba(255,255,255,.9)` 起步，不要用 60% 灰；亮图之上加渐变 scrim；用 `text-shadow` 只作最后补救。HIG 的「不要用最低对比层级」同样适用。
- **高光**：只做顶部 1px 内高光 + 极轻的顶部线性渐变（白 8%→0），不描彩虹边、不叠多层反光。
- **性能与降级**：模糊半径 16–24px 封顶，移动端降到 12–16px 或直接实色；不要对 `backdrop-filter` 做逐帧动画，只过渡 background/border/opacity；不要同时开大面积 `filter: blur()`、SVG 噪点动画和视差；用 `@supports` + `prefers-reduced-transparency` 兜底；Windows Chrome/Edge/Firefox 实测滚动帧率；确保无 JS 时仍可读。

### 2.5 动效：短、轻、可关

| 场景                 | 建议参数                                                           | 说明                                       |
| ------------------ | -------------------------------------------------------------- | ---------------------------------------- |
| hover / focus / 按钮 | 120–180ms，`cubic-bezier(.2,.8,.2,1)`                           | 下划线展开、边框/底色变化、箭头轻微右移 2px；不要给整张文字卡放大 1.08 |
| 卡片/列表入场            | 240–320ms，`cubic-bezier(.16,1,.3,1)`，fade + translateY(8–12px) | 只播一次；stagger 30–40ms，最多 4–5 项；无 JS 默认可见  |
| 页面/路由过渡            | 200–260ms opacity + 4–8px 位移                                   | 可选 View Transitions；不要全屏遮罩/加载动画          |
| 吸顶玻璃导航出现           | 180–240ms opacity/background/border                            | 不要动画 blur 半径；用透明→实色过渡或直接切换               |
| 主题切换               | 120–180ms color/background                                     | 不做全屏扩散圆；尊重 `prefers-reduced-motion`      |
| 图片/灯箱              | 180–280ms opacity + scale(0.98→1)                              | 只给 `transform/opacity`，避免布局抖动            |

观察依据：Apple 导航过渡 `.32s cubic-bezier(.4,0,.6,1)`、产品瓦片 `transform .3s cubic-bezier(0,0,.5,1)`；Emil 的 `.2s cubic-bezier(.165,.84,.44,1)` 与 `background .12s`；Arun 的 `.4s ease`；Rauno 卡片 `.35s ease-in-out .8s`。个人站取 120–320ms 足够。

**滚动揭示**：用 IntersectionObserver，`threshold: 0.15`、只播一次、位移 8–12px、时长 300–400ms；首屏内容不依赖揭示（避免 LCP 前空白）；`@media (prefers-reduced-motion: reduce)` 下全部取消位移/视差/自动轮播，仅保留 opacity 或直接显示。**不做**：滚动劫持、全屏 pinned 动画、鼠标跟随光斑、自动播放背景视频、打字机循环、跑马灯、全站视差、页面载入遮罩。

### 2.6 个人网站的信息架构：什么时候值得保留

| 页面                           | 观察到的做法                                                                                                       | 何时值得保留 / 本站建议                                                                   |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| 首页                           | 所有样本都有；Rauno 做成作品、Paco/Szymon/antfu 是「介绍 + 内容入口」                                                             | **必有**。结构：身份一句 → 当前在做 → 最新 3–5 篇 → 精选 2–3 个项目 →（相册 3–6 张）→ 联系/RSS。不做全屏 CTA hero |
| 写作                           | Arun 24 篇列表；antfu 有博客索引；Paco 有 Writing；Emil 7 篇                                                              | **核心**。真实文章 ≥3 篇再上线；列表展示日期、标题、1 行摘要；不要只靠卡片封面；提供 RSS；搜索等 >30 篇再加                 |
| 项目                           | Linear/Raycast 产品页；Emil 4 项；Paco 3 项；Arun 经历栏                                                                | **有 ≥2 个真实项目就保留**。首页精选 2–3 个；每个项目：名称、1 句是什么、角色/年份、真实截图或线稿、1 个结果/状态；不做假数据仪表盘     |
| 关于                           | Szymon `/bio`；antfu 主页长简介；Luke `/about` + `/now` + `/uses`                                                   | **必有**。150–300 字 + 现在在做什么 + 联系方式 + 可选 colophon（字体/工具/照片来源）；不要「从小热爱设计」式套话与虚构时间线  |
| 相册                           | Luke `/photos`；antfu `/photos`；Szymon 项目图                                                                    | **有真实照片才做**。3–6 张起，统一灰阶或低饱和；提供拍摄地点/日期/器材等轻说明；没有内容就不建空相册                         |
| 友链 / Blogroll                | Luke、Szymon（Webring / RSS / Blogroll）                                                                        | **可选，低优先**。只列你真正在读的 ≤8 个站；用文字链接 + 一句推荐；不做头像墙、不做「友链交换」SEO 页                      |
| Now / Uses / Stats           | Luke、Szymon；antfu 首页有 Now 信息                                                                                 | Now 合并进首页/关于，季度更新即可；Uses 可放关于页末；Stats 只在有长期真实数据时保留（Szymon 13 年追踪），否则是伪数据装置      |
| 动态 / 留言板 / 音乐 / 番剧 / 追番 / 赞助 | Firefly 源码自带（`dynamic`、`guestbook`、`music`、`bangumi`、`bilibili`、`vndb`、`mal`、`sponsor` 等模块与 Live2D/Spine 组件） | **新站默认全部不做**。留言板需审核与反垃圾，音乐/看板娘/特效增加体积与分心；等有真实需求再加。开源模板可保留能力，但默认关闭并移出主导航         |

**本站推荐导航**：`首页 / 写作 / 项目 / 关于`（+ 有真实照片时加 `相册`），右侧仅 RSS 或一个邮件图标。首页模块不超过 5 个；页脚 = 版权 + RSS + Email + 一个回到顶部，不放社交图标墙。

### 2.7 黑白极简如何避免冷、空、模板感、Landing Page 化

- **避免「冷」**：用暖纸白（`#FAFAF8` / `#F7F7F5`）与墨黑（`#141414` / `#1C1C1C`）替代纯白纯黑；正文大一号、行高松一点；全站保留 1–2 处「人的痕迹」：手写签名式 monogram、一处衬线斜体、一句具体的第一人称（「最近在重读《…》」）、一张真实照片、一段 colophon。黑白之外最多一个功能色（如链接下划线/焦点环），且不发光。
- **避免「空」**：留白要有内容托底——首屏可见姓名、定位与至少 2 个内容入口；首页 80vh 内看到最新写作或精选项目；不要「大标题 + 空白 + 向下箭头」。留白用在大区块之间，不用在信息缺失处。
- **避免「模板感」**：不要所有区块都「居中标题 + 三卡片」；首页可做非对称（左侧姓名/右侧一句话或一张图）；列表用编辑式排版而不是统一卡片；保留有意义的细节（日期格式、阅读时间、项目状态、更新于）；至少一个只属于你的栏目或作品；拒绝未使用的占位模块。
- **避免「Landing Page 化」**：不写「让我们开始吧」「准备好改变了吗」；不放两个大 CTA；不放 Feature 三栏图标、客户 Logo、Testimonial、定价、Scroll to explore、满屏视频；不追「转化」，首页终点是「读一篇 / 看一个项目 / 了解你 / 联系」。
- **记住**：像个人站的关键不是极简，而是**真实、具体、有取舍**。Apple 感是字排、节奏、材质与细节的总和；只保留「字体、留白、细线、一个玻璃时刻、克制动效」，就已经足够高级。

---

## 三、对本网站的落地建议

### 3.1 设计原则（8 条）

1. **内容优先，界面退后**（Deference）：首屏三秒内看清「你是谁 + 最近写了什么 / 做了什么」；任何不承载信息的装饰都删掉。
2. **字排承担 80% 的「Apple 感」**：中文标题 600 + 近零字距 + 32–48px；正文 16–17px / 1.75；文章栏 680–720px；全站 ≤2 字体族、≤3 字重；拒绝 300 字重。
3. **黑白是「暖纸 + 墨」，不是纯白纯黑**：底色 `#FAFAF8`，正文 `#1A1A1A`，辅助灰 2–3 档；强调只用下划线、字重、反白，最多一个低饱和功能色。
4. **一页只留一个「高级玻璃」时刻**：首选滚动吸顶导航；其次一张压在灰阶影像上的 Now/名片卡；玻璃只做 chrome（界面层），绝不做内容卡片皮肤；纯色背景上不做玻璃。
5. **留白有节奏，内容有密度**：大区块间距 64–120px，首屏不空转；列表紧凑可扫，卡片只给作品/相册；用细线、留白与字号分层，不用满屏圆角容器。
6. **动效是反馈，不是节目**：hover 120–180ms，入场 240–320ms，页面过渡 ≤260ms；动效只做 opacity/transform；滚动揭示一次；`prefers-reduced-motion` 全关；无自动播放/视差/光标跟随。
7. **先像一个人，再像一位设计师**：真名、真简介、真日期、真项目、真照片、真联系；一处只属于你的细节（monogram、衬线斜体、一句 Now、一个栏目）；不做假数据、假头衔、假英文装饰。
8. **可访问、可维护、可开源**：语义 HTML、键盘可操作、可见 focus、对比度达标；`lang="zh-CN"`；图片有 alt/尺寸；内容与主题分离；占位与示例在 README 标注；不复制参考站文案与受版权保护素材。

### 3.2 明确「不要做」清单

- ❌ **标题旁/上方的小字眉标（eyebrow）**：`ABOUT ME`、`SELECTED WORKS`、`01 —`、`关于我 / ABOUT`、`MY STORY` 等；标题自己就能说明自己。中文标题旁不要加英文翻译装饰。
- ❌ **超大无意义编号**：`01 / 02 / 03` 巨型数字、`2026` 水印、章节号；编号只允许出现在真实有序内容（文章列表、步骤、时间线）中，且小号。
- ❌ **渐变文字**（`background-clip: text`）、紫蓝渐变、霓虹、极光、彩色光晕、彩虹描边、发光阴影、3D 球体/流体 blob。
- ❌ **到处玻璃**：每张卡都 `backdrop-filter`；纯白底上的半透明卡；玻璃套玻璃；正文压在 clear 玻璃/亮图上；移动端大面积实时模糊。
- ❌ **emoji 堆砌**：`✨🚀💡👋` 当标题/列表图标；emoji 最多极偶尔一个，或全站不用。图标用 16–20px 单色线性 SVG。
- ❌ **过度圆角 / 胶囊化一切**：所有容器 24–32px 圆角、药丸标签满屏、头像加渐变环；按 10–12 / 16–20 / 20–24px 三级使用。
- ❌ **满屏标签 / 徽章 / Logo 墙**：把技术栈、兴趣、状态做成几十个 chip；除非有真实项目/经历，每篇文章标签 ≤2，首页不堆徽章。
- ❌ **假数据与假成果**：虚构阅读量/点赞/访客数/GitHub star、假工作年限、假客户评价、假项目结果、假「10w+」；没有数据就不展示数字。
- ❌ **假英文装饰**：`BASED IN CHINA`、`EST. 2024`、`CRAFTED WITH LOVE`、`SCROLL TO EXPLORE`、`A PERSONAL WEBSITE` 之类；中英混排必须承担真实信息（语言切换、原文标题、技术名词、专名）。
- ❌ **Landing Page 模板**：满屏口号 + 两个 CTA + 三 Feature 卡 + Testimonial + 「Let's work together」大按钮；不要把首页写成产品发布页。
- ❌ **表演型动效**：打字机循环、全屏 loading/进入动画、滚动劫持、满屏视差、自动轮播/视频背景、鼠标跟随光圈、音乐自动播放、Live2D/Spine 看板娘、樱花/水波/落雪特效。
- ❌ **花哨元细节**：自定义光标、隐藏滚动条、彩色选中文本、全站反色 hover、闪烁动画、过度 hover 缩放（>1.05）。
- ❌ **导航与内容过载**：顶栏 10 项、社交图标一排 8 个、页脚放满友链/统计/赞助；首页超过 5 个模块；无内容的动态/留言板/音乐/番剧/相册。
- ❌ **排版错误**：中文 300 字重、全中文负字距、正文 <16px、长文 1.4 行高、无 `lang` 属性、正文两端对齐、使用未授权 SF Pro 字体文件。

### 3.3 内容与图片占位策略

**文案（先真实，后丰富）**

- 首页只写「最小真实集」：姓名 / 你希望别人怎么称呼你、一句当前身份（可含城市或正在做的事）、2–4 个入口、3–5 篇最近文章、2–3 个真实项目或作品、联系邮箱。写不出来就少放，不要用假话填满。
- 模板示例内容统一标记：如 `[示例]`、`占位项目`、`YYYY-MM-DD`，README 中说明「预览内容均为示例，请替换为你的真实信息」；不要把 Firefly 自带示例文章或个人资料当成成品上线，也不要用 Lorem ipsum 充当正式文案。
- 空状态也是内容：文章不足 3 篇时写「第一篇文章正在写」比展示空列表更诚实；项目少就做列表不做作品集墙；没有相册就不建导航入口。
- 中文为主；英文只出现在真实必要处（技术名词、英文原文链接、语言切换、项目原名）。双语时按文章/页面粒度提供，不做逐句「中英对照」装饰。
- 关于页用具体细节代替形容词：在哪里、正在读什么/做什么、喜欢什么类型的东西、怎么联系；一段 colophon（字体、工具、照片来源）能自然带来人味。

**图片（统一系统，缺图也成立）**

- 先定义 3 种尺寸/比例：项目封面 16:10（1600×1000）、文章头图/相册 3:2（1500×1000）、头像 1:1（256×256）。全部用 `aspect-ratio` 占位，带 `width/height`，防止 CLS。
- 占位图风格：**灰阶、低对比、无文字营销感**——纸纹/细颗粒、灰色几何块、单色摄影（可用你已有的真实黑白照片）、极简线稿或项目名排版卡。避免随机彩色 Unsplash 风景、假团队、3D 渲染、渐变 blob、AI 人脸。占位图在 `alt` 与 README 中如实标注；预览图角落可有一个极小的 `占位图` 标签（非装饰，属于素材状态说明），上线后移除。
- 头像/标识：优先单色 monogram（姓名首字母/一个印章式字符）或小尺寸真实照片；不要插画式 AI 头像、不要 glow ring。
- 所有图片本地化到 `public/` 或 `src/assets/`，不要热链；输出 AVIF/WebP、响应式 `srcset`、首屏图 eager + `fetchpriority="high"`，其余 lazy；保留 1–2 张真实摄影作为全站「暖度锚点」（放在 About 或相册），比十张占位图有效。
- 开源注意：占位图与字体的来源、授权写入 README / CREDITS；不直接使用参考站（Apple、Linear、Raycast、Rauno 等）的截图、插画、文案或标识作为自己的素材。

---

## 四、参考来源 URL 汇总与核验状态

**主参考（14 个）**

| #   | 参考                              | URL                                                                                                                                                                     | 核验方式 / 状态                                              |
| --- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1   | Apple 官网（美国 / 中国）               | [apple.com](https://www.apple.com/) · [apple.com.cn](https://www.apple.com.cn/) · [MacBook Pro](https://www.apple.com/macbook-pro/)                                     | 正文 + 首屏截图 + CSS 核验；MacBook Pro 首屏截图未完成渲染               |
| 2   | Apple HIG · Materials           | [materials](https://developer.apple.com/design/human-interface-guidelines/materials) · [中文](https://developer.apple.com/cn/design/human-interface-guidelines/materials) | HTML 200 但正文由 JS 渲染；经官方 `materials.md` 全文核验（200）       |
| 3   | Apple HIG · Typography / Layout | [typography](https://developer.apple.com/design/human-interface-guidelines/typography) · [layout](https://developer.apple.com/design/human-interface-guidelines/layout) | 同上，经官方 `.md` 端点核验；中文页可访问                               |
| 4   | Apple Design principles         | [design-principles](https://developer.apple.com/design/human-interface-guidelines/design-principles)                                                                    | 现行八原则经官方 `.md` 核验；旧 Clarity/Deference/Depth 仅第三方转述（见下） |
| 5   | Rauno Freiberg                  | [rauno.me](https://rauno.me/)                                                                                                                                           | 正文 + 1440 首屏截图 + CSS                                   |
| 6   | Arun Venkatesan                 | [arun.is](https://arun.is/)                                                                                                                                             | 正文 + 首屏截图 + CSS                                        |
| 7   | Szymon Kaliski                  | [szymonkaliski.com](https://szymonkaliski.com/)                                                                                                                         | 正文 + 首屏截图 + CSS                                        |
| 8   | Paco Coursey                    | [paco.me](https://paco.me/)                                                                                                                                             | 正文 + 首屏截图 + CSS                                        |
| 9   | Luke Harris                     | [lkhrs.com](https://www.lkhrs.com/)                                                                                                                                     | 正文 + 首屏截图 + CSS                                        |
| 10  | Emil Kowalski                   | [emilkowal.ski](https://emilkowal.ski/)                                                                                                                                 | 正文 + CSS；截图未成功（未据此写视觉结论）                               |
| 11  | Linear                          | [linear.app](https://linear.app/)                                                                                                                                       | 正文 + CSS；截图未成功                                         |
| 12  | Raycast                         | [raycast.com](https://www.raycast.com/)                                                                                                                                 | 正文 + CSS；截图未成功                                         |
| 13  | antfu.me                        | [antfu.me](https://antfu.me/) · [中文长文](https://antfu.me/posts/why-not-prettier-zh)                                                                                      | 主页首屏截图 + 正文 + CSS；中文文章正文 + CSS                         |
| 14  | W3C《中文排版需求》                     | [w3.org/TR/clreq](https://www.w3.org/TR/clreq/)                                                                                                                         | `curl` 403，经 `web_fetch` 取得正文（2026-11-04 版）            |

**补充访问（不计入 14 个主参考）**

- [Lee Robinson — leerob.com](https://leerob.com/)：HTTP 200，正文核验：首屏为姓名 + 长简介，随后 Notes（Things I believe、Understanding AI 等 10 个主题入口）与 Blogs 列表（带日期，最新至 2026-12）；系统字体栈；侧栏式信息架构。首屏截图未成功，仅作文本级旁证。
- [Vercel — vercel.com](https://vercel.com/)：HTTP 200，正文 + CSS 核验：当期为 “Agentic Infrastructure” 深色首页，Geist / Geist Mono；以纯黑白与细边为主，blur 工具类只是备用。首屏截图未成功。
- [Firefly 模板源码（本仓库 `.research/Firefly-master`）](https://github.com/CuteLeaf/Firefly)：抗「过度设计」的本地反例。README/源码显示其自带壁纸切换、360° 主题色、侧边栏、动态、樱花/水波特效、音乐播放器、Live2D/Spine、番剧/哔哩哔哩/VNDB/MyAnimeList、相册、留言板、赞助等大量模块；若全开，就是与「黑白极简、Apple 气质」相反的方向。改造时建议：**保留文章/项目/相册等内容能力，默认关闭或移除装饰性模块与相关导航**。

**访问失败 / 核验受限 / 仅搜索摘要级证据**

| 对象                                        | 情况                                                                                                                                                                                                                                                                                                                           |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Brian Lovin — `brianlovin.com`            | **未纳入**。`curl` 与无头浏览器均返回 HTTP 429 / Vercel Security Checkpoint（截图显示「我们正在验证您的浏览器」），首页、`/about`、`/writing`、`/bookmarks` 全部 429；不引用其设计细节                                                                                                                                                                                        |
| Emil Kowalski 旧域名 `emilkowalski.com`      | 可访问但是另一位波兰营销从业者的链接页，**不是**设计工程师作品集；已改用其现站 `emilkowal.ski`                                                                                                                                                                                                                                                                    |
| 旧版 Apple HIG（Clarity / Deference / Depth） | 原 Apple Library 链接重定向至新版 `designing-for-ios`，不再含 “Deference”；archive.org 在本环境连接超时。三原则表述仅见第三方转述（[TechCrunch 2013](https://techcrunch.com/2013/06/10/apple-publishes-ios-7-transition-guide-to-help-developers-adopt-flat-design/)、[腾讯 ISUX 2015](https://cloud.tencent.cn/developer/article/1154184)），属于搜索摘要级证据，文中已标注，不作为现行规范 |
| Apple HIG 页面 HTML                         | 页面返回 200，但正文由 JavaScript 渲染，`web_fetch` 只得到标题；正文一律以官方 `.md` 端点为准                                                                                                                                                                                                                                                             |
| W3C clreq                                 | `curl` 遇 403（Cloudflare）；`web_fetch` 成功取得正文，已核验为 Group Note Draft（2026-11-04）                                                                                                                                                                                                                                                |
| 无头截图失败的站点                                 | Linear、Raycast、Vercel、Emil、Lee Robinson、ouorz（已抓取正文但未采用）；相关结论只基于正文 + 公开 CSS，不声称做过视觉截图判断                                                                                                                                                                                                                                      |
| archive.org                               | 连接超时，未取得旧 HIG 快照                                                                                                                                                                                                                                                                                                             |

> 说明：截图与 CSS 仅用于 2026-12-22 当次页面状态；参考站可能随时改版。报告中的字号、行高、模糊与不透明度数值来自当次公开样式表或截图估算，不构成对参考站设计的版权复制；落地时应使用自己的版式、文案与素材。
