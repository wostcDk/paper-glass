import { getCollection, type CollectionEntry } from "astro:content";
import { CATEGORIES, CATEGORY_KEYS, TYPES, type CategoryKey, type WritingType } from "@/config/taxonomy";
import { siteConfig } from "@/config/site";
import { withBase } from "./url";

export type WritingEntry = CollectionEntry<"writing">;
export type ProjectEntry = CollectionEntry<"projects">;

export interface WritingSummary {
  id: string;
  type: WritingType;
  typeLabel: string;
  category: CategoryKey;
  categoryLabel: string;
  title: string;
  description: string;
  date: string;
  reading: number;
  tags: string[];
  cover: string | null;
  url: string;
}

export interface ProjectSummary {
  id: string;
  title: string;
  year: number;
  description: string;
  tags: string[];
  cover: string;
  url: string;
}

export interface TagCount {
  tag: string;
  count: number;
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function formatDate(date: Date | string): string {
  return (typeof date === "string" ? date : isoDate(date)).replaceAll("-", ".");
}

export function typeLabel(type: WritingType): string {
  return TYPES[type].label;
}

export function categoryName(category: CategoryKey): string {
  return CATEGORIES[category].name;
}

function isPublished(entry: { data: { draft: boolean } }): boolean {
  return import.meta.env.DEV || !entry.data.draft;
}

function readingMinutes(entry: WritingEntry): number {
  if (entry.data.reading) return entry.data.reading;
  const body = entry.body ?? "";
  const chars = body.replace(/\s+/g, "").length;
  return Math.max(1, Math.round(chars / 350));
}

export async function getWritingEntries(): Promise<WritingEntry[]> {
  const entries = await getCollection("writing", isPublished);
  return entries.sort((a, b) => {
    const delta = b.data.date.valueOf() - a.data.date.valueOf();
    return delta !== 0 ? delta : a.id.localeCompare(b.id);
  });
}

export function toWritingSummary(entry: WritingEntry): WritingSummary {
  const type = entry.data.type;
  const category = entry.data.category;
  return {
    id: entry.id,
    type,
    typeLabel: typeLabel(type),
    category,
    categoryLabel: categoryName(category),
    title: entry.data.title,
    description: entry.data.description,
    date: isoDate(entry.data.date),
    reading: readingMinutes(entry),
    tags: entry.data.tags,
    cover: entry.data.cover ? withBase(entry.data.cover) : null,
    url: withBase(`/writing/${entry.id}/`)
  };
}

export function getWritingSummaries(entries: WritingEntry[]): WritingSummary[] {
  return entries.map(toWritingSummary);
}

export function getFeaturedEntry(entries: WritingEntry[]): WritingEntry | undefined {
  return entries.find((entry) => entry.data.featured) ?? entries.find((entry) => entry.data.type === "article") ?? entries[0];
}

export function getHomeRecentEntries(entries: WritingEntry[]): WritingEntry[] {
  const wanted = siteConfig.homeRecentIds as readonly string[];
  const picked = wanted
    .map((id) => entries.find((entry) => entry.id === id))
    .filter((entry): entry is WritingEntry => Boolean(entry));
  if (picked.length >= 3) return picked.slice(0, 3);
  return entries.filter((entry) => !entry.data.featured).slice(0, 3);
}

export function getTagCounts(entries: WritingEntry[]): TagCount[] {
  const counts = new Map<string, number>();
  entries.forEach((entry) => {
    entry.data.tags.forEach((tag) => counts.set(tag, (counts.get(tag) ?? 0) + 1));
  });
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "zh-CN"));
}

export function getCategorySummaries(entries: WritingEntry[]) {
  return CATEGORY_KEYS.map((key) => {
    const items = entries.filter((entry) => entry.data.category === key);
    return {
      key,
      ...CATEGORIES[key],
      count: items.length,
      latest: items.slice(0, 2).map(toWritingSummary)
    };
  });
}

export function getYearGroups(entries: WritingEntry[]) {
  const groups = new Map<string, WritingEntry[]>();
  entries.forEach((entry) => {
    const year = isoDate(entry.data.date).slice(0, 4);
    const bucket = groups.get(year) ?? [];
    bucket.push(entry);
    groups.set(year, bucket);
  });
  return [...groups.entries()]
    .sort((a, b) => Number(b[0]) - Number(a[0]))
    .map(([year, list]) => ({ year, entries: list }));
}

export function getAdjacentEntries(entries: WritingEntry[], id: string) {
  const index = entries.findIndex((entry) => entry.id === id);
  return {
    previous: index >= 0 ? entries[index + 1] ?? null : null,
    next: index >= 1 ? entries[index - 1] ?? null : null
  };
}

export async function getProjectEntries(): Promise<ProjectEntry[]> {
  const entries = await getCollection("projects", isPublished);
  return entries.sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));
}

export function toProjectSummary(entry: ProjectEntry): ProjectSummary {
  return {
    id: entry.id,
    title: entry.data.title,
    year: entry.data.year,
    description: entry.data.description,
    tags: entry.data.tags,
    cover: withBase(entry.data.cover),
    url: withBase(`/projects/${entry.id}/`)
  };
}
