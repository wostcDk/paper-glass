import type { APIRoute } from "astro";
import { formatDate, getWritingEntries, getWritingSummaries } from "@/lib/content";
import { withBase } from "@/lib/url";

export const GET: APIRoute = async () => {
  const summaries = getWritingSummaries(await getWritingEntries());

  const latest = summaries.slice(0, 5).map((entry) => ({
    title: entry.title,
    meta: `${entry.typeLabel} · ${entry.categoryLabel} · ${formatDate(entry.date)}`,
    href: entry.url
  }));

  const entries = summaries.map((entry) => ({
    title: entry.title,
    meta: `${entry.typeLabel} · ${entry.categoryLabel} · ${formatDate(entry.date)}`,
    href: entry.url,
    keywords: `${entry.description} ${entry.tags.join(" ")} ${entry.typeLabel} ${entry.categoryLabel}`
  }));

  const pages = [
    { title: "首页", meta: "个人网站首页", href: withBase("/"), keywords: "首页 主页 个人网站" },
    { title: "文章", meta: "全部文章、日记、随笔与笔记", href: withBase("/writing/"), keywords: "文章 写作 博客" },
    { title: "分类", meta: "按主题浏览全部内容", href: withBase("/categories/"), keywords: "分类 技术 设计 生活 阅读" },
    { title: "日记", meta: "一天一天，具体而微", href: withBase("/writing/?type=diary"), keywords: "日记 日常" },
    { title: "随笔", meta: "关于生活、阅读与设计的片段", href: withBase("/writing/?type=essay"), keywords: "随笔 生活 阅读 设计" },
    { title: "笔记", meta: "学到的、想到的，先记下来", href: withBase("/writing/?type=note"), keywords: "笔记 知识 记录" },
    { title: "归档", meta: "按时间查看全部内容", href: withBase("/archive/"), keywords: "归档 时间线 全部" },
    { title: "标签", meta: "全部标签与数量", href: withBase("/tags/"), keywords: "标签 主题" },
    { title: "项目", meta: "作品与实验", href: withBase("/projects/"), keywords: "项目 作品 开源" },
    { title: "记录", meta: "活跃热力图、日历与统计", href: withBase("/activity/"), keywords: "记录 热力图 日历 统计 活跃" },
    { title: "关于", meta: "关于我", href: withBase("/about/"), keywords: "关于 简介 经历 联系" }
  ];

  return new Response(JSON.stringify({ latest, pages, entries }), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate"
    }
  });
};
