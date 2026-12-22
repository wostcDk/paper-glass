#!/usr/bin/env node
/**
 * Optional: merge real GitHub contributions into the activity heatmap.
 *
 *   pnpm fetch:github
 *
 * Reads GITHUB_USERNAME and GITHUB_TOKEN (read-only token that can read
 * the user's public contributions: classic PAT with `read:user`, or a
 * fine-grained token with user read access).
 * A local .env file is loaded automatically. The result is written to
 * src/data/github-activity.json and picked up by the next `pnpm build`.
 * A public snapshot is committed so Pages builds show real contributions
 * without CI secrets; re-run this script to refresh it. Delete the file to
 * return to site-content-only activity.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";

async function loadDotEnv() {
  const file = ".env";
  if (!existsSync(file)) return;
  const text = await readFile(file, "utf8");
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    const [, key, rawValue] = match;
    if (process.env[key] !== undefined) continue;
    process.env[key] = rawValue.replace(/^['"]|['"]$/g, "");
  }
}

await loadDotEnv();

const username = process.env.GITHUB_USERNAME || process.argv[2] || "";
const token = process.env.GITHUB_TOKEN || "";
if (!username || !token) {
  console.error("Missing GITHUB_USERNAME or GITHUB_TOKEN.");
  console.error("Set both in .env (or the shell) and run `pnpm fetch:github` again.");
  console.error("A read-only token that can read your profile contributions is enough; never commit it.");
  process.exit(1);
}

const query = `
  query($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
      }
    }
  }
`;

async function fetchYear(year, from, to) {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "paper-glass-site"
    },
    body: JSON.stringify({ query, variables: { login: username, from, to } })
  });
  if (!response.ok) {
    throw new Error(`GitHub GraphQL request failed (${response.status}). Check the token's read-only user permissions.`);
  }
  const payload = await response.json();
  if (payload.errors?.length) {
    throw new Error(`GitHub GraphQL error: ${payload.errors.map((error) => error.message).join("; ")}`);
  }
  const calendar = payload.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) throw new Error(`No contribution calendar found for "${username}".`);
  return { year, calendar };
}

const now = new Date();
const currentYear = now.getUTCFullYear();
const targets = [
  { year: currentYear, from: `${currentYear}-01-01T00:00:00Z`, to: now.toISOString() },
  { year: currentYear - 1, from: `${currentYear - 1}-01-01T00:00:00Z`, to: `${currentYear - 1}-12-31T23:59:59Z` }
];

const days = {};
let totalContributions = 0;
for (const target of targets) {
  console.log(`Fetching GitHub contributions for ${username} — ${target.year}…`);
  const { calendar } = await fetchYear(target.year, target.from, target.to);
  totalContributions += calendar.totalContributions || 0;
  for (const week of calendar.weeks || []) {
    for (const day of week.contributionDays || []) {
      if (day.contributionCount > 0) {
        days[day.date] = (days[day.date] || 0) + day.contributionCount;
      }
    }
  }
}

const sortedDays = Object.fromEntries(Object.entries(days).sort(([a], [b]) => a.localeCompare(b)));
const outDir = join(process.cwd(), "src", "data");
await mkdir(outDir, { recursive: true });
const outFile = join(outDir, "github-activity.json");
await writeFile(
  outFile,
  JSON.stringify({ username, fetchedAt: new Date().toISOString(), totalContributions, days: sortedDays }, null, 2) + "\n",
  "utf8"
);

console.log(`Wrote ${Object.keys(sortedDays).length} active GitHub days (${totalContributions} contributions) to src/data/github-activity.json.`);
console.log("Run `pnpm build` to include them in the heatmap. Delete the file to use site activity only.");
