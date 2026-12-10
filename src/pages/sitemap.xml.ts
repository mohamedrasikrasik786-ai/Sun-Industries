import type { APIRoute } from "astro";
import { absoluteUrl } from "../lib/seo";

// Every .astro page in this folder is listed automatically (404 excluded),
// so a new page never needs a manual sitemap edit.
const pageFiles = Object.keys(import.meta.glob("./*.astro"));

export const GET: APIRoute = ({ site }) => {
  const urls = pageFiles
    .map((file) => file.replace(/^\.\//, "").replace(/\.astro$/, ""))
    .filter((name) => name !== "404")
    .map((name) => (name === "index" ? "/" : `/${name}/`))
    .sort((a, b) => a.length - b.length || a.localeCompare(b))
    .map((path) => `  <url><loc>${absoluteUrl(path, site)}</loc></url>`);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
