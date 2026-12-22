import type { APIRoute } from "astro";
import rss from "@astrojs/rss";
import { siteConfig } from "@/config/site";
import { getWritingEntries } from "@/lib/content";
import { withBase } from "@/lib/url";

export const GET: APIRoute = async (context) => {
  const entries = await getWritingEntries();
  const site = context.site ?? new URL("https://example.com");

  return rss({
    title: siteConfig.title,
    description: siteConfig.description,
    site,
    trailingSlash: true,
    customData: "<language>zh-CN</language>",
    items: entries.map((entry) => ({
      title: entry.data.title,
      description: entry.data.description,
      pubDate: entry.data.date,
      link: new URL(withBase(`/writing/${entry.id}/`), site).href,
      categories: [entry.data.type, entry.data.category, ...entry.data.tags]
    }))
  });
};
