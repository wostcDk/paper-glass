import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { unified } from "@astrojs/markdown-remark";
import rehypeSlug from "rehype-slug";
import grayTheme from "./src/config/code-theme.mjs";

function normalizeBase(value) {
  if (!value || value === "/") return "/";
  return `/${String(value).replace(/^\/+|\/+$/g, "")}/`;
}

const site = (process.env.SITE_URL || "https://your-name.github.io").replace(/\/+$/, "");
const base = normalizeBase(process.env.BASE_PATH || "/");

// https://astro.build/config
export default defineConfig({
  site,
  base,
  trailingSlash: "always",
  output: "static",
  integrations: [mdx(), sitemap()],
  markdown: {
    processor: unified({
      rehypePlugins: [rehypeSlug]
    }),
    shikiConfig: {
      theme: grayTheme,
      wrap: false
    }
  },
  devToolbar: {
    enabled: false
  }
});
