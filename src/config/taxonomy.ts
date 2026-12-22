export const WRITING_TYPES = ["article", "essay", "diary", "note"] as const;
export type WritingType = (typeof WRITING_TYPES)[number];

export const CATEGORY_KEYS = ["tech", "design", "life", "reading"] as const;
export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export const TYPES: Record<WritingType, { label: string; glyph: string; order: number }> = {
  article: { label: "文章", glyph: "文", order: 1 },
  essay: { label: "随笔", glyph: "随", order: 2 },
  diary: { label: "日记", glyph: "日", order: 3 },
  note: { label: "笔记", glyph: "记", order: 4 }
};

export const CATEGORIES: Record<CategoryKey, { name: string; glyph: string; desc: string }> = {
  tech: { name: "技术", glyph: "技", desc: "代码、工具与做东西的过程。" },
  design: { name: "设计", glyph: "设", desc: "界面、排版，以及关于克制的练习。" },
  life: { name: "生活", glyph: "生", desc: "日常、散步，和一些具体的小事。" },
  reading: { name: "阅读", glyph: "读", desc: "读过的书，留下的句子。" }
};

export function isWritingType(value: string): value is WritingType {
  return (WRITING_TYPES as readonly string[]).includes(value);
}

export function isCategoryKey(value: string): value is CategoryKey {
  return (CATEGORY_KEYS as readonly string[]).includes(value);
}
