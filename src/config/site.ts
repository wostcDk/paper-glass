/**
 * Personal profile, contact info and about-page copy.
 * Everything here is placeholder sample content until replaced by the owner.
 */
export const siteConfig = {
  title: "你的名字",
  description: "独立开发者与写作者。把想法做成简单、好用的产品，也在这里记录过程与思考。",
  author: "你的名字",
  role: "独立开发者 · 写作者",
  email: "hello@example.com",
  github: "https://github.com/",
  locale: "zh-CN",

  monogram: "你",

  intro: "独立开发者与写作者。把想法做成简单、好用的产品，也在这里记录过程与思考。",
  now: [
    { label: "在做", value: "个人网站 2.0" },
    { label: "在读", value: "《设计中的设计》" },
    { label: "所在", value: "中国 · 你的城市" }
  ],

  homeRecentIds: ["ordinary-afternoon", "safari-backdrop", "walk-thoughts"],

  about: {
    statement: ["做简单的东西，", "过具体的生活。"],
    lead: "我是你的名字，一名独立开发者与写作者。过去几年，我做过产品设计，也写过前端与 iOS；现在更想安静地做一些自己真正会用的小工具。",
    paragraphs: [
      "我相信好的工具应该安静、可靠，并且对人友好。它们不急着证明自己，只是在你需要的时候，刚好在那里。",
      "这个网站是我的一个角落：放一些做完的项目，一些想清楚或没想清楚的字。如果恰好对你有一点用，那就很好。"
    ],
    homeSummary:
      "我是你的名字，一名独立开发者与写作者。相信好的工具应该安静、可靠，并且对人友好。这里记录我做产品、写代码和日常思考的过程。",
    portrait: "/assets/portrait-placeholder.svg",
    portraitAlt: "个人照片占位图",
    portraitNote: "照片占位 · 待替换",
    facts: {
      now: [
        { label: "在做", value: "个人网站 2.0，以及一些小工具" },
        { label: "在读", value: "《设计中的设计》" },
        { label: "关注", value: "设计系统、开发工具与写作" }
      ],
      timeline: [
        {
          time: "2024 — 现在",
          title: "独立开发与写作",
          detail: "做自己的产品，也接一些感兴趣的设计与开发合作。"
        },
        {
          time: "2022 — 2024",
          title: "产品设计师 · 某公司",
          detail: "负责设计系统与核心产品的体验设计。"
        },
        {
          time: "2018 — 2022",
          title: "计算机科学 · 某大学",
          detail: "在这里开始写代码，也开始写东西。"
        }
      ],
      focus: ["设计系统", "交互细节", "中文排版", "开发工具", "独立开发", "开源"],
      focusNote: "最近在琢磨：如何把中文排版做得更舒服，以及怎样让一个页面在少一点装饰之后，依然有温度。"
    },
    contactTitle: "保持联系。",
    contactText: "如果你有项目想聊，或者只是想打个招呼，欢迎写信给我。我通常会在两个工作日内回复。"
  },

  footerCredit: {
    text: "基于",
    name: "Firefly",
    url: "https://github.com/CuteLeaf/Firefly",
    suffix: "改造 · 使用 Astro 构建"
  }
} as const;

export const socialLinks = [
  { label: "GitHub", icon: "github", href: siteConfig.github, external: true },
  { label: "邮箱", icon: "mail", href: `mailto:${siteConfig.email}`, external: false },
  { label: "RSS", icon: "rss", href: "/rss.xml", external: true }
] as const;
