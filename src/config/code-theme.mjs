// 站点唯一主题：深色底 + 全灰阶语法高亮（Shiki 与 Expressive Code 通用）。
// 不是内置主题的改色补丁，而是完整的 TextMate/VS Code 主题 JSON。
// 所有颜色都是灰阶（R≈G≈B），没有彩色 token 泄漏。
export default {
  name: "site-mono-dark",
  type: "dark",
  colors: {
    "editor.background": "#0c0c0e",
    "editor.foreground": "#e9e9ee",
    "editorLineNumber.foreground": "#5c5c66",
    "editorLineNumber.activeForeground": "#a1a1aa",
    "editor.selectionBackground": "#2b2b33",
    "editor.lineHighlightBackground": "#131316",
    "editorCursor.foreground": "#f4f4f5",
    "editorGroupHeader.tabsBackground": "#0c0c0e",
    "tab.activeBackground": "#0c0c0e",
    "tab.activeForeground": "#d4d4d8",
    "tab.inactiveBackground": "#0c0c0e",
    "tab.inactiveForeground": "#7c7c86",
    "titleBar.border": "#1c1c21",
    "widget.shadow": "#000000",
  },
  tokenColors: [
    {
      name: "Comment",
      scope: ["comment", "punctuation.definition.comment", "string.comment"],
      settings: { foreground: "#5e5e68", fontStyle: "italic" },
    },
    {
      name: "Keyword / storage",
      scope: ["keyword", "storage", "storage.type", "storage.modifier", "keyword.control", "keyword.other"],
      settings: { foreground: "#f4f4f6" },
    },
    {
      name: "String",
      scope: ["string", "string.quoted", "string.template", "string.regexp", "markup.inline.raw"],
      settings: { foreground: "#b0b0ba" },
    },
    {
      name: "Constant / number",
      scope: ["constant", "constant.numeric", "constant.language", "constant.character", "support.constant", "variable.other.constant"],
      settings: { foreground: "#d0d0d8" },
    },
    {
      name: "Function",
      scope: ["entity.name.function", "support.function", "variable.function", "meta.function-call"],
      settings: { foreground: "#e4e4ea" },
    },
    {
      name: "Type / class / tag / attribute",
      scope: [
        "entity.name.type",
        "entity.name.class",
        "entity.name.tag",
        "entity.other.attribute-name",
        "support.type",
        "support.class",
        "entity.other.inherited-class",
      ],
      settings: { foreground: "#dcdce2" },
    },
    {
      name: "Variable / property",
      scope: ["variable", "variable.other", "variable.parameter", "variable.other.property", "support.type.property-name", "meta.object-literal.key"],
      settings: { foreground: "#c4c4ce" },
    },
    {
      name: "Punctuation / operator",
      scope: [
        "punctuation",
        "punctuation.separator",
        "punctuation.terminator",
        "punctuation.definition",
        "meta.brace",
        "keyword.operator",
        "keyword.operator.assignment",
      ],
      settings: { foreground: "#74747e" },
    },
    {
      name: "Invalid / deprecated",
      scope: ["invalid", "invalid.illegal", "invalid.deprecated"],
      settings: { foreground: "#8a8a94" },
    },
  ],
};
