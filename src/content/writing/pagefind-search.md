---
title: "如何给静态站点做全文搜索"
description: "Pagefind 的索引、中文分词与几条实践。"
date: 2026-09-16
type: note
category: tech
tags: ["Pagefind", "搜索", "Astro"]
reading: 4
draft: false
---

静态站点没有后端，搜索通常要在构建时就把索引做好。Pagefind 的做法是扫描构建产物、生成一套静态索引，浏览器端按需加载，不需要额外的服务。

## 基本流程

先正常跑 `astro build`，再对输出目录执行 `npx pagefind --site dist`。生成的文件放在 `dist/pagefind/`，部署时一起上传即可。页面里引入 Pagefind 的 UI 脚本，搜索框就会自己接上。

## 索引与中文

Pagefind 对中文有基础支持，但粒度比较粗，单字和短词通常能找到，长句和同义词就不太可靠。实践里可以做几件事：用 `data-pagefind-body` 限定只索引正文区域，避免导航和页脚重复命中；给标题和摘要加上权重；结果里展示摘要，让用户先看到上下文。

还有一点容易被忽略：本地预览时如果索引文件没有被正确提供，搜索会静默失败，先确认 `/pagefind/pagefind.js` 能访问，再怀疑其他问题。最后，搜索是锦上添花，站点的内容先用分类、标签和归档组织好，搜索才好用。
