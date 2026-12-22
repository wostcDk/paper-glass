import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const writing = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/writing" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    type: z.enum(["article", "essay", "diary", "note"]),
    category: z.enum(["tech", "design", "life", "reading"]),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    reading: z.number().optional(),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false)
  })
});

const projects = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    year: z.number(),
    description: z.string(),
    tags: z.array(z.string()).default([]),
    cover: z.string(),
    order: z.number().default(0),
    draft: z.boolean().default(false),
    links: z
      .array(
        z.object({
          label: z.string(),
          url: z.string()
        })
      )
      .default([])
  })
});

export const collections = { writing, projects };
