/** URL helpers that keep every internal link and asset base-aware. */
export const BASE = import.meta.env.BASE_URL || "/";

export function withBase(path = "/"): string {
  if (/^(https?:|mailto:|tel:|data:|#)/.test(path)) return path;
  const [rawPath, ...hashParts] = path.split("#");
  const suffix = hashParts.length ? `#${hashParts.join("#")}` : "";
  const clean = rawPath.replace(/^\/+/, "");
  return `${BASE}${clean}${suffix}`;
}

export function absoluteUrl(path: string, site: URL | undefined): string {
  return new URL(withBase(path), site ?? "https://example.com").href;
}

/** Normalise a pathname by removing the configured base prefix. */
export function stripBase(pathname: string): string {
  const base = BASE.endsWith("/") ? BASE.slice(0, -1) : BASE;
  let result = pathname;
  if (base && result.startsWith(base)) result = result.slice(base.length);
  if (!result.startsWith("/")) result = `/${result}`;
  return result;
}
