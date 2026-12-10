/**
 * URL helpers for canonical links, the sitemap and structured data.
 * Pages are built as folders (/about/index.html), so the final URL of every
 * inner page ends in a slash; canonicals use that form.
 */
export function canonicalPath(pathname: string): string {
  if (pathname === "/" || pathname.endsWith("/")) return pathname;
  if (/\.[a-z0-9]+$/i.test(pathname)) return pathname;
  return `${pathname}/`;
}

export function absoluteUrl(path: string, site: URL | undefined): string {
  if (!site) throw new Error("Set `site` in astro.config.mjs: canonical URLs need it");
  return new URL(canonicalPath(path), site).href;
}

export interface Crumb {
  name: string;
  path: string;
}

/** Breadcrumb trail for an inner page: Home, then the page itself. */
export function crumbsFor(label: string, pathname: string): Crumb[] {
  return [
    { name: "Home", path: "/" },
    { name: label, path: canonicalPath(pathname) },
  ];
}
