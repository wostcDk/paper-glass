# 内容集合说明

> 本目录是正式站的内容源。当前 24 篇写作、3 个项目均为**示例占位内容**，上线前请替换为真实内容。字段以 `src/content.config.ts` 的 schema 为准；若 schema 有调整，请同步更新本文件。

## 目录结构

```text
src/content/
├── README.md
├── writing/            # 24 篇：文章 5、随笔 5、日记 7、笔记 7
└── projects/           # 3 个：lumen / mono / folio
```

文件名为条目 `id`（小写、连字符），与 URL 一一对应；改标题时不要改文件名。

## 写作 frontmatter

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `title` | string | 是 | 标题 |
| `description` | string | 是 | 摘要 / 导语，用于列表与详情页头 |
| `date` | YAML 日期 | 是 | `YYYY-MM-DD`，不加引号，如 `date: 2026-12-18` |
| `type` | enum | 是 | `article`（文章）/ `essay`（随笔）/ `diary`（日记）/ `note`（笔记） |
| `category` | enum | 是 | `tech`（技术）/ `design`（设计）/ `life`（生活）/ `reading`（阅读） |
| `tags` | string[] | 是 | 行内数组，如 `["设计", "产品", "克制"]` |
| `cover` | string | 否 | `/assets/covers/<filename>`；没有封面时整行省略 |
| `reading` | number | 是 | 预计阅读分钟数（整数） |
| `draft` | boolean | 是 | `true` 时仅开发环境可见；示例全部为 `false` |
| `featured` | boolean | 否 | 首页精选；当前仅 `simple-for-users` 为 `true` |

## 项目 frontmatter

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `title` | string | 是 | 项目名 |
| `year` | number | 是 | 年份，如 `2026` |
| `description` | string | 是 | 一句话说明 |
| `tags` | string[] | 是 | 行内数组 |
| `cover` | string | 是 | `/assets/covers/project-<name>.svg` |
| `order` | number | 是 | 排序，`1` 在最前 |
| `draft` | boolean | 是 | 同写作 |

## 新增一篇写作

1. 在 `writing/` 下新建 `<id>.md`，用一个小写英文短横线 id 作文件名。
2. 复制同类条目的 frontmatter 改写；字段顺序保持 `title` / `description` / `date` / `type` / `category` / `tags` / `cover` / `reading` / `draft` / `featured`。
3. 封面图放到 `public/assets/covers/`，frontmatter 写 `/assets/covers/<filename>`；没有封面就删除 `cover` 行，不要留空值。
4. 在 frontmatter 的 `---` 之后空一行写 Markdown 正文。标签由 `tags` 生成，正文里不需要再写标签区。
5. 本地预览检查；发布前确认 `draft` 状态、填写真实 `reading`，并按需要补充 `cover`。

## 新增一个项目

1. 在 `projects/` 下新建 `<name>.md`，按上表填写 frontmatter，`order` 递增。
2. 正文建议 2–3 段：背景、做法、结果；可加 1–2 个 `##` 小标题。不要写外链或无法核实的数字。
3. 封面放到 `public/assets/covers/project-<name>.svg`，并在 frontmatter 引用。

## 写作与占位约定

- 示例正文语气克制、具体，不塑造真实身份，不包含真实联系方式、外链或虚构数据。
- `article` / `essay` 正文 3–6 段、1–2 个 `##` 小标题；`diary` 1–3 段、约 150–300 字；`note` 2–4 段、约 250–500 字，可含短代码块。
- `simple-for-users.md` 的正文来自 `design-preview/post.html`，含 4 个 `##`、一个 `###`、一条引用、3 条列表与一段 CSS 代码块；修改时保留这些结构。
- 示例占位封面位于 `public/assets/covers/`：写作 5 张（`cover-folds`、`cover-orb`、`cover-arch`、`cover-type`、`cover-horizon`），项目 3 张（`project-lumen`、`project-mono`、`project-folio`）。

## 发布前检查

- [ ] 示例内容已替换为真实内容
- [ ] 确认每篇内容的 `draft` 状态（草稿不应进入生产构建）
- [ ] `date` 为不带引号的 YAML 日期，`tags` 为行内数组
- [ ] `cover` 路径对应的文件确实存在于 `public/assets/covers/`
- [ ] `featured` 只保留在真正想置顶的文章上
- [ ] 构建通过，草稿未出现在生产产物中
