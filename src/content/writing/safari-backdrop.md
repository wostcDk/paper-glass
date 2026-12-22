---
title: "backdrop-filter 在 Safari 里为什么会失效"
description: "记录一个关于层叠上下文与 -webkit- 前缀的小坑。"
date: 2026-12-16
type: note
category: tech
tags: ["CSS", "Safari", "玻璃"]
reading: 3
draft: false
---

给卡片加上毛玻璃效果之后，Chrome 里一切正常，到了 Safari 却像没生效：背景没有糊，卡片看起来只是一块半透明的色块。查了一圈才发现，问题通常不在属性本身，而在它生效所依赖的条件。

## 两个常见原因

一是缺少 `-webkit-backdrop-filter` 前缀。Safari 对 `backdrop-filter` 的支持较晚，旧版本只认带前缀的写法。二是模糊被挡住了：元素自身的背景太不透明，或者父级用了 `overflow: hidden`、`transform`、`filter` 这类属性，改变了元素所在的层叠上下文，效果就可能表现得不正常。

```css
.glass {
  -webkit-backdrop-filter: blur(20px) saturate(140%);
  backdrop-filter: blur(20px) saturate(140%);
  background: rgba(255, 255, 255, 0.6);
}
```

## 排查顺序

先确认前缀是否齐全，再看元素背后的内容是否真的能被模糊出来，最后用开发者工具逐层检查父级的 `overflow`、`transform` 与 `filter`。如果只是想快速验证，可以临时去掉父级上的这些属性，看效果是否恢复。还有一点：Safari 对嵌套的毛玻璃比较敏感，能少一层就少一层。

写下来提醒自己：玻璃效果好看，但它依赖的条件比想象中多。
