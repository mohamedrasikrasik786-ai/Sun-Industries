/**
 * Checks the built site in dist/ for the mistakes that are easy to ship and
 * hard to notice: dead links, missing alt text, weak titles, broken schema,
 * words we agreed never to publish. Run with `npm run check`.
 */
import fs from "node:fs";
import path from "node:path";

const dist = path.resolve("dist");
if (!fs.existsSync(dist)) throw new Error("No dist/ folder. Run `npm run build` first.");

const NEVER = [
  [/—/, "em dash"],
  [/laser cut|pipe clamp|uv print|steel (door|window)s?\b/i, "a product Sun Industries does not sell here"],
  [/\b(salem|hosur)\b/i, "an office the client asked us to leave out"],
  [/lorem ipsum|to be provided|\bTODO\b|undefined|\bNaN\b/i, "leftover placeholder text"],
];

const problems = [];
const pages = new Map();
for (const file of fs.readdirSync(dist, { recursive: true }).map(String)) {
  if (!file.endsWith(".html")) continue;
  const html = fs.readFileSync(path.join(dist, file), "utf8");
  if (/http-equiv="refresh"/i.test(html)) continue; // redirect pages for old links
  pages.set("/" + file.replaceAll("\\", "/").replace(/index\.html$/, ""), html);
}

const all = (html, re) => [...html.matchAll(re)];
const decode = (s) => s.replaceAll("&amp;", "&").replaceAll("&#38;", "&");
const hasId = (html, id) => html.includes(`id="${id}"`);
const seen = { title: new Map(), description: new Map() };

for (const [url, html] of pages) {
  const report = (message) => problems.push(`${url}  ${message}`);
  const body = html.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/g, "");
  const text = decode(body.replace(/<[^>]+>/g, " "));
  const title = decode(html.match(/<title>([^<]*)/)?.[1] ?? "");
  const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "");

  if (!title || title.length > 70) report(`title is ${title.length} characters (1 to 70)`);
  if (description.length < 70 || description.length > 170) report(`description is ${description.length} characters (70 to 170)`);
  for (const [kind, value] of Object.entries({ title, description })) {
    if (seen[kind].has(value)) report(`same ${kind} as ${seen[kind].get(value)}`);
    seen[kind].set(value, url);
  }
  if (!/<html[^>]* lang="/.test(html)) report("no page language");
  if (!html.includes('rel="canonical"')) report("no canonical link");

  const h1 = all(body, /<h1\b/g).length;
  if (h1 !== 1) report(`${h1} main headings (needs exactly 1)`);
  let level = 0;
  for (const [, n] of all(body.match(/<main[\s\S]*<\/main>/)?.[0] ?? "", /<h([1-6])\b/g)) {
    if (Number(n) > level + 1) report(`heading jumps from level ${level} to ${n}`);
    level = Number(n);
  }

  for (const [tag] of all(body, /<img\b[^>]*>/g)) {
    if (!/\salt(=|\s|>)/.test(tag)) report(`image without alt text: ${tag.slice(0, 90)}`);
    if (!/\swidth=/.test(tag) || !/\sheight=/.test(tag)) report(`image without a size (page will jump): ${tag.slice(0, 90)}`);
  }
  for (const [, id] of all(body, /\sid="([^"]+)"/g)) if (all(body, new RegExp(`\\sid="${id}"`, "g")).length > 1) report(`id "${id}" is used twice`);

  for (const [, raw] of all(html, /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(raw);
    } catch (e) {
      report(`structured data does not parse: ${e.message}`);
    }
  }
  for (const [re, what] of NEVER) if (re.test(text)) report(`contains ${what}: "${text.match(re)[0]}"`);

  // Every link and file on our own site must exist, down to the #part of the page.
  const refs = [...all(html.replace(/<script\b(?![^>]*\ssrc=)[\s\S]*?<\/script>/g, ""), /\s(?:href|src)="([^"]+)"/g).map((m) => m[1]), ...all(html, /\ssrcset="([^"]+)"/g).flatMap((m) => m[1].split(",").map((s) => s.trim().split(/\s+/)[0]))];
  for (const ref of new Set(refs.map(decode))) {
    if (/^(https?:|mailto:|tel:|data:)/.test(ref)) continue;
    const target = new URL(ref, `http://x${url}`);
    const clean = decodeURIComponent(target.pathname);
    const page = pages.get(clean) ?? pages.get(`${clean}/`);
    if (page) {
      if (target.hash && !hasId(page, target.hash.slice(1))) report(`link to a missing part of a page: ${ref}`);
    } else if (!fs.existsSync(path.join(dist, clean))) report(`dead link: ${ref}`);
  }
}

// Weight: what one page may cost a visitor before any photograph.
for (const [url, html] of pages) if (html.length > 180_000) problems.push(`${url}  page is ${Math.round(html.length / 1024)} KB (limit 175)`);
for (const file of ["share.jpg", "logo.png", "favicon.svg", "robots.txt", "sitemap.xml", "llms.txt"])
  if (!fs.existsSync(path.join(dist, file))) problems.push(`missing file: /${file}`);

if (problems.length) {
  console.error(`${problems.length} problem(s):\n` + problems.map((p) => `  ${p}`).join("\n"));
  process.exit(1);
}
console.log(`Site check passed: ${pages.size} pages, no problems.`);
