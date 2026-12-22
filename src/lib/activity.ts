import type { WritingSummary } from "./content";
import type { GithubActivity } from "./github";

export interface CalendarEntry {
  date: string;
  type: string;
  typeLabel: string;
  title: string;
  url: string;
}

export interface YearStats {
  total: number;
  activeDays: number;
  longest: number;
}

export interface ActivityStats {
  published: number;
  activeDays: number;
  longest: number;
  categories: number;
  latestYear: number;
}

export interface ActivityData {
  latestYear: number;
  years: number[];
  counts: Record<string, number>;
  entries: CalendarEntry[];
  stats: ActivityStats;
  yearStats: Record<string, YearStats>;
}

function daysInYear(year: number): string[] {
  const result: string[] = [];
  const cursor = new Date(Date.UTC(year, 0, 1));
  while (cursor.getUTCFullYear() === year) {
    result.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return result;
}

function summarizeYear(counts: Record<string, number>, year: number): YearStats {
  let total = 0;
  let activeDays = 0;
  let current = 0;
  let longest = 0;
  for (const day of daysInYear(year)) {
    const count = counts[day] ?? 0;
    if (count > 0) {
      total += count;
      activeDays += 1;
      current += 1;
      if (current > longest) longest = current;
    } else {
      current = 0;
    }
  }
  return { total, activeDays, longest };
}

/**
 * Build all activity data from published writing entries at build time.
 * When optional GitHub contributions are supplied, their per-day counts are
 * merged into the heatmap only; the calendar still shows site entries.
 */
export function buildActivityData(entries: WritingSummary[], github?: GithubActivity | null): ActivityData {
  const counts: Record<string, number> = {};
  entries.forEach((entry) => {
    counts[entry.date] = (counts[entry.date] ?? 0) + 1;
  });
  if (github?.days) {
    Object.entries(github.days).forEach(([date, count]) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(count) || count <= 0) return;
      counts[date] = (counts[date] ?? 0) + count;
    });
  }

  const entryYears = [...new Set(entries.map((entry) => Number(entry.date.slice(0, 4))))].sort((a, b) => a - b);
  const countYears = [...new Set(Object.keys(counts).map((date) => Number(date.slice(0, 4))))].sort((a, b) => a - b);
  const latestYear = countYears.length ? countYears[countYears.length - 1] : entryYears.length ? entryYears[entryYears.length - 1] : new Date().getUTCFullYear();
  const years = [...new Set([latestYear, latestYear - 1, ...entryYears, ...countYears])].sort((a, b) => b - a).slice(0, 2);
  const yearStats: Record<string, YearStats> = {};
  years.forEach((year) => {
    yearStats[String(year)] = summarizeYear(counts, year);
  });

  const latestStats = yearStats[String(latestYear)] ?? { total: 0, activeDays: 0, longest: 0 };
  const categorySet = new Set(entries.map((entry) => entry.category));

  return {
    latestYear,
    years,
    counts,
    entries: entries
      .map((entry) => ({
        date: entry.date,
        type: entry.type,
        typeLabel: entry.typeLabel,
        title: entry.title,
        url: entry.url
      }))
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)),
    stats: {
      published: entries.length,
      activeDays: latestStats.activeDays,
      longest: latestStats.longest,
      categories: categorySet.size,
      latestYear
    },
    yearStats
  };
}
