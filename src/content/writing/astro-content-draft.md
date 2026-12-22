---
title: "Astro 内容集合与草稿过滤"
description: "怎么让 draft 只在开发环境出现，而生产构建自动隐藏。"
date: 2026-06-06
type: note
category: tech
tags: ["Astro", "内容集合"]
reading: 3
draft: false
---

给内容集合的 schema 加上 `draft: z.boolean().default(false)` 之后，草稿的可见性还需要在查询时处理。否则草稿仍然会进构建，只是多了一个字段而已。

## 让查询统一走一个入口

我在 `src/lib/content.ts` 里把过滤条件收进查询函数：开发环境返回全部内容，生产构建只保留非草稿。页面只调用这个入口，不各自去拿 `getCollection` 的结果。这样草稿在本地写的时候随时能预览，部署后又不会意外露面。

```ts
const isPublished = (entry: { data: { draft: boolean } }) =>
  import.meta.env.DEV || !entry.data.draft;

export async function getWritingEntries() {
  const entries = await getCollection("writing", isPublished);
  return entries.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
```

## 两个容易忽略的地方

一是 `getStaticPaths` 生成详情页时也要走同一个入口，否则草稿的页面仍然会被生成；二是 RSS、站点地图和搜索索引之类的地方，也要记得复用同一份过滤结果，不能只照顾列表页。生产构建前最好再扫一遍输出目录，确认没有草稿的标题。开发时可以用 `import.meta.env.DEV` 判断，但不要把它写进组件里到处散落，收口在一处更不容易漏。

草稿机制的意义，是让人敢写没写完的东西。
