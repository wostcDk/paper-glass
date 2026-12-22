/* Paper & Glass — preview content data.
   Every entry below is fictional sample content for design review only.
   In the final Astro build this comes from content collections / Markdown frontmatter. */
(function () {
  const types = {
    article: { label: "文章", glyph: "文", order: 1 },
    essay: { label: "随笔", glyph: "随", order: 2 },
    diary: { label: "日记", glyph: "日", order: 3 },
    note: { label: "笔记", glyph: "记", order: 4 }
  };

  const categories = {
    tech: { name: "技术", glyph: "技", desc: "代码、工具与做东西的过程。" },
    design: { name: "设计", glyph: "设", desc: "界面、排版，以及关于克制的练习。" },
    life: { name: "生活", glyph: "生", desc: "日常、散步，和一些具体的小事。" },
    reading: { name: "阅读", glyph: "读", desc: "读过的书，留下的句子。" }
  };

  const entries = [
    {
      id: "simple-for-users",
      type: "article",
      category: "design",
      title: "把复杂留给自己，把简单留给用户",
      excerpt: "关于克制、默认值与好设计：为什么真正困难的工作，是让一切看起来毫不费力。",
      date: "2026-12-18",
      reading: 8,
      cover: "assets/covers/cover-folds.svg",
      tags: ["设计", "产品", "克制"],
      href: "post.html"
    },
    {
      id: "build-this-site",
      type: "article",
      category: "tech",
      title: "我如何搭建这个网站：从 Firefly 到黑白极简",
      excerpt: "从一份功能繁多的模板出发，删掉多余的部分，只留下真正需要的。",
      date: "2026-12-06",
      reading: 12,
      cover: "assets/covers/cover-orb.svg",
      tags: ["Astro", "Firefly", "设计系统"],
      href: "post.html"
    },
    {
      id: "five-product-lessons",
      type: "article",
      category: "tech",
      title: "做产品这几年，我学到的五件事",
      excerpt: "关于取舍、反馈与耐心：一些在真实项目里慢慢长出来的体会。",
      date: "2026-10-28",
      reading: 9,
      cover: "assets/covers/cover-arch.svg",
      tags: ["产品", "团队", "复盘"],
      href: "post.html"
    },
    {
      id: "apple-interface-notes",
      type: "article",
      category: "design",
      title: "从 Apple 的界面里学到的事",
      excerpt: "留白、层级与克制：那些看起来“什么都没做”的设计，其实做了很多。",
      date: "2026-09-16",
      reading: 9,
      cover: null,
      tags: ["Apple", "交互", "细节"],
      href: "post.html"
    },
    {
      id: "write-blog-again",
      type: "article",
      category: "tech",
      title: "为什么我又开始写博客",
      excerpt: "在信息流之外，给自己留一块可以慢慢写、慢慢想的地方。",
      date: "2025-10-18",
      reading: 7,
      cover: null,
      tags: ["写作", "博客", "记录"],
      href: "post.html"
    },
    {
      id: "less-is-more",
      type: "essay",
      category: "life",
      title: "少即是多：我的桌面与工作流",
      excerpt: "一张桌子、几件趁手的工具，以及一套让注意力回到事情本身的方法。",
      date: "2026-11-24",
      reading: 6,
      cover: "assets/covers/cover-type.svg",
      tags: ["桌面", "工具", "效率"],
      href: "post.html"
    },
    {
      id: "whitespace-is-breath",
      type: "essay",
      category: "design",
      title: "留白不是空，是呼吸",
      excerpt: "聊一聊留白、节奏，以及页面里那些没有被放进去的东西。",
      date: "2026-11-10",
      reading: 5,
      cover: "assets/covers/cover-horizon.svg",
      tags: ["留白", "节奏", "设计"],
      href: "post.html"
    },
    {
      id: "walk-thoughts",
      type: "essay",
      category: "life",
      title: "散步时想到的几件事",
      excerpt: "走路的时候，脑子反而比坐在桌前更清醒。",
      date: "2026-12-12",
      reading: 4,
      cover: null,
      tags: ["散步", "日常", "观察"],
      href: "post.html"
    },
    {
      id: "design-of-design",
      type: "essay",
      category: "reading",
      title: "重读《设计中的设计》",
      excerpt: "原研哉说的“无”，不是没有，而是让事物回到它本来的样子。",
      date: "2026-10-12",
      reading: 6,
      cover: null,
      tags: ["阅读", "设计", "原研哉"],
      href: "post.html"
    },
    {
      id: "year-end-letter",
      type: "essay",
      category: "life",
      title: "写在年末：给明年的一封信",
      excerpt: "把今年没来得及说的话，留给明年的自己。",
      date: "2025-12-30",
      reading: 5,
      cover: null,
      tags: ["年末", "总结"],
      href: "post.html"
    },
    {
      id: "ordinary-afternoon",
      type: "diary",
      category: "life",
      title: "十二月的一个普通下午",
      excerpt: "阳光落在桌角，我把手头的事情慢慢做完。",
      date: "2026-12-20",
      reading: 2,
      cover: null,
      tags: ["日常"],
      href: "post.html"
    },
    {
      id: "tea-on-cold-day",
      type: "diary",
      category: "life",
      title: "降温了，煮一壶茶",
      excerpt: "窗外很冷，屋里有一壶热茶。",
      date: "2026-12-14",
      reading: 2,
      cover: null,
      tags: ["天气", "日常"],
      href: "post.html"
    },
    {
      id: "clean-room",
      type: "diary",
      category: "life",
      title: "把房间重新整理了一遍",
      excerpt: "扔掉了一些东西，也找回了一些东西。",
      date: "2026-12-02",
      reading: 2,
      cover: null,
      tags: ["整理", "日常"],
      href: "post.html"
    },
    {
      id: "after-rain-walk",
      type: "diary",
      category: "life",
      title: "雨停之后去走了走",
      excerpt: "路边的树落了很多叶子，空气很干净。",
      date: "2026-11-28",
      reading: 1,
      cover: null,
      tags: ["散步", "天气"],
      href: "post.html"
    },
    {
      id: "friday-off-work",
      type: "diary",
      category: "life",
      title: "周五，收工",
      excerpt: "关掉电脑，去厨房做一顿简单的晚饭。",
      date: "2026-11-20",
      reading: 1,
      cover: null,
      tags: ["日常", "工作"],
      href: "post.html"
    },
    {
      id: "weekend-market",
      type: "diary",
      category: "life",
      title: "周末的早市",
      excerpt: "买了一把青菜和两个橘子，老板多送了一根葱。",
      date: "2026-11-08",
      reading: 2,
      cover: null,
      tags: ["早市", "周末"],
      href: "post.html"
    },
    {
      id: "after-autumn",
      type: "diary",
      category: "life",
      title: "入秋以后",
      excerpt: "天黑得早了，适合把灯打开，慢慢做点事。",
      date: "2026-10-30",
      reading: 2,
      cover: null,
      tags: ["季节", "日常"],
      href: "post.html"
    },
    {
      id: "safari-backdrop",
      type: "note",
      category: "tech",
      title: "backdrop-filter 在 Safari 里为什么会失效",
      excerpt: "记录一个关于层叠上下文与 -webkit- 前缀的小坑。",
      date: "2026-12-16",
      reading: 3,
      cover: null,
      tags: ["CSS", "Safari", "玻璃"],
      href: "post.html"
    },
    {
      id: "design-token-layers",
      type: "note",
      category: "design",
      title: "Design Token 的三层结构",
      excerpt: "原始值、语义层与组件层，各自应该放在哪里。",
      date: "2026-12-08",
      reading: 4,
      cover: null,
      tags: ["设计系统", "Token", "CSS"],
      href: "post.html"
    },
    {
      id: "astro-content-draft",
      type: "note",
      category: "tech",
      title: "Astro 内容集合与草稿过滤",
      excerpt: "怎么让 draft 只在开发环境出现，而生产构建自动隐藏。",
      date: "2026-11-30",
      reading: 3,
      cover: null,
      tags: ["Astro", "内容集合"],
      href: "post.html"
    },
    {
      id: "chinese-typesetting-notes",
      type: "note",
      category: "design",
      title: "中文排版的几条备忘",
      excerpt: "行高、字距、断行与标点，先记住这几件事。",
      date: "2026-11-18",
      reading: 2,
      cover: null,
      tags: ["中文排版", "CSS", "阅读"],
      href: "post.html"
    },
    {
      id: "git-commands",
      type: "note",
      category: "tech",
      title: "Git 常用但容易忘的命令",
      excerpt: "改提交信息、找回丢失的提交、清理分支。",
      date: "2026-11-12",
      reading: 2,
      cover: null,
      tags: ["Git", "工具"],
      href: "post.html"
    },
    {
      id: "reading-notes-book",
      type: "note",
      category: "reading",
      title: "《置身事内》读书笔记",
      excerpt: "把书里的几个概念重新讲给自己听。",
      date: "2026-10-20",
      reading: 4,
      cover: null,
      tags: ["阅读", "经济", "笔记"],
      href: "post.html"
    },
    {
      id: "pagefind-search",
      type: "note",
      category: "tech",
      title: "如何给静态站点做全文搜索",
      excerpt: "Pagefind 的索引、中文分词与几条实践。",
      date: "2026-09-28",
      reading: 4,
      cover: null,
      tags: ["Pagefind", "搜索", "Astro"],
      href: "post.html"
    }
  ];

  entries.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  const tagCounts = {};
  entries.forEach((entry) => entry.tags.forEach((tag) => (tagCounts[tag] = (tagCounts[tag] || 0) + 1)));

  const pages = [
    { title: "首页", meta: "个人网站首页", href: "index.html", group: "页面", keywords: "首页 主页 个人网站" },
    { title: "文章", meta: "全部文章、日记、随笔与笔记", href: "writing.html", group: "页面", keywords: "文章 写作 博客" },
    { title: "分类", meta: "按主题浏览全部内容", href: "categories.html", group: "页面", keywords: "分类 技术 设计 生活 阅读" },
    { title: "日记", meta: "一天一天，具体而微", href: "writing.html?type=diary", group: "页面", keywords: "日记 日常" },
    { title: "随笔", meta: "关于生活、阅读与设计的片段", href: "writing.html?type=essay", group: "页面", keywords: "随笔 生活 阅读 设计" },
    { title: "笔记", meta: "学到的、想到的，先记下来", href: "writing.html?type=note", group: "页面", keywords: "笔记 知识 记录" },
    { title: "归档", meta: "按时间查看全部内容", href: "archive.html", group: "页面", keywords: "归档 时间线 全部" },
    { title: "标签", meta: "全部标签与数量", href: "tags.html", group: "页面", keywords: "标签 主题" },
    { title: "项目", meta: "作品与实验", href: "projects.html", group: "页面", keywords: "项目 作品 开源" },
    { title: "记录", meta: "写作热力图、日历与统计", href: "activity.html", group: "页面", keywords: "记录 热力图 日历 统计 活跃" },
    { title: "关于", meta: "关于我", href: "about.html", group: "页面", keywords: "关于 简介 经历 联系" }
  ];

  window.SITE_DATA = {
    types,
    categories,
    entries,
    tagCounts,
    pages,
    homeRecent: ["ordinary-afternoon", "safari-backdrop", "walk-thoughts"]
  };
})();
