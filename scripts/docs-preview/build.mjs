// Builds the docs site from docs/ into dist/ (gitignored), emulating the
// Jekyll /docs GitHub Pages build: guide/home layouts, includes, pretty
// permalinks, relative-.md-link rewriting, GFM heading slugs.
// Usage: npm run build  (in scripts/docs-preview, after npm install)
import { marked } from "marked";
import { gfmHeadingId } from "marked-gfm-heading-id";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const SRC = path.join(REPO, "docs");
const OUT = process.env.DOCS_OUT || path.join(REPO, "dist");
const config = fs.readFileSync(path.join(SRC, "_config.yml"), "utf8");
const unquote = (v) => v.replace(/^["']|["']$/g, "");
const grab = (key) => config.match(new RegExp(`^${key}:\\s*(.+)$`, "m"))?.[1].trim();
const BASE = grab("baseurl");
const SITE = { title: grab("title"), description: grab("description"), url: grab("url") };
// mirrors the exclude list in docs/_config.yml (entries are relative to source, dir or file)
const EXCLUDE = (config.match(/^exclude:\n((?:[ \t]*-[ \t]*.+\n?)+)/m)?.[1] ?? "")
  .split("\n").map((l) => l.replace(/^[ \t]*-[ \t]*/, "").trim().replace(/^["']|["']$/g, "")).filter(Boolean);
const excluded = (rel) => EXCLUDE.some((e) => rel === e || rel.startsWith(e + "/"));

marked.use(gfmHeadingId({ prefix: "" }));

const read = (p) => fs.readFileSync(p, "utf8");
const layout = (n) => read(path.join(SRC, "_layouts", n));
const include = (n) => read(path.join(SRC, "_includes", n));

// mirrors the defaults map in docs/_config.yml: "- scope: {path}" + "values: {k: v}".
// Parsed rather than copied because the hand-mirrored map this replaces silently
// drifted from the config (that is how the exclude bug went unnoticed).
const DEFAULTS = (() => {
  const body = config.match(/^defaults:\n([\s\S]*)$/m)?.[1] ?? "";
  const out = [];
  let cur = null, mode = null;
  for (const line of body.split("\n")) {
    if (!line.trim() || /^\s*#/.test(line)) continue;
    if (/^  -\s+scope:/.test(line)) { cur = { path: "", values: {} }; out.push(cur); mode = "scope"; continue; }
    if (/^    scope:/.test(line)) { mode = "scope"; continue; }
    if (/^    values:/.test(line)) { mode = "values"; continue; }
    const m = line.match(/^      ([\w-]+):\s*(.+?)\s*$/);
    if (!m || !cur) continue;
    if (mode === "scope") { if (m[1] === "path") cur.path = unquote(m[2]); }
    else cur.values[m[1]] = unquote(m[2]);
  }
  return out.filter((d) => Object.keys(d.values).length);
})();
const defaultsFor = (rel) =>
  Object.assign({}, ...DEFAULTS.filter((d) => rel.startsWith(d.path))
    .sort((a, b) => a.path.length - b.path.length).map((d) => d.values));

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith(".") || e.name.startsWith("_")) return [];
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : p;
  });
}

const sitePathOf = (rel) => (rel === "index.md" ? "/" : "/" + rel.replace(/\.md$/, "") + "/");

// front matter wins over defaults, as in jekyll's Convertible#to_liquid
const FRONT_MATTER = /^---\n([\s\S]*?)\n---\n?/;
const frontMatter = (text) => {
  const m = text.match(FRONT_MATTER);
  if (!m) return {};
  const out = {};
  for (const l of m[1].split("\n")) {
    const kv = l.match(/^([A-Za-z_][\w-]*):\s*(.+?)\s*$/);
    if (kv) out[kv[1]] = unquote(kv[2]);
  }
  return out;
};
const stripFrontMatter = (text) => text.replace(FRONT_MATTER, "");

function rewriteMdLinks(html, rel) {
  // jekyll-relative-links emulation: relative .md hrefs -> absolute baseurl pretty paths
  const fromDir = path.posix.dirname(sitePathOf(rel));
  return html.replace(/(href=")(?!https?:|mailto:|\/\/|[a-z][a-z0-9+.-]*:)([^"#]+?\.md)(#[^"]*)?(")/g, (m, open, href, hash, close) => {
    const target = path.posix.normalize(path.posix.join(fromDir, href)).replace(/\.md$/, "") + "/";
    return `${open}${BASE}${target}${hash ?? ""}${close}`;
  });
}

// mirrors jekyll-titles-from-headings (shipped enabled by github-pages): the first
// ATX h1 becomes page.title unless front matter / _config defaults already set one.
const firstHeading = (md) => {
  let fence = false;
  for (const line of md.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) { fence = !fence; continue; }
    if (fence) continue;
    const m = line.match(/^#\s+(.+?)\s*#*\s*$/);
    if (m) return m[1]
      .replace(/\s*\{:[^}]*\}\s*$/, "")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[*_`]/g, "").trim();
  }
  return undefined;
};

function liquid(tpl, page, content) {
  // order matters: includes expand first so their internals flow through the
  // later stages (same as Jekyll, where includes are rendered in place)
  let out = tpl.replace(/{% include ([\w.-]+\.html) %}/g, (_, n) => include(n));
  out = out.replace(/{% if page.lang == 'zh' %}([\s\S]*?){% else %}([\s\S]*?){% endif %}/g,
    (_, zh, en) => (page.lang === "zh" ? zh : en));
  const vars = {
    "page.lang": page.lang ?? "en",
    "page.title": page.title ?? SITE.title,
    "page.name": page.name ?? "",
    "page.url": page.url ?? "/",
    "site.title": SITE.title,
    "site.description": SITE.description,
    "site.url": SITE.url,
    "site.baseurl": BASE,
    content,
  };
  out = out.replace(/\{\{\s*page\.title\s*\|\s*default:\s*site\.title\s*\}\}/g, page.title ?? SITE.title);
  // jekyll 3.10 exposes pages only as content/dir/name/path/url — no page.stem, no page.slug
  out = out.replace(/\{\{\s*page\.title\s*\|\s*default:\s*page\.name\s*\|\s*remove:\s*"\.md"\s*\}\}/g,
    page.title ?? String(page.name ?? "").replace(/\.md$/, ""));
  out = out.replace(/\{\{\s*page\.description\s*\|\s*default:\s*site\.description\s*\}\}/g, page.description ?? SITE.description);
  out = out.replace(/\{\{\s*page\.lang\s*\|\s*default:\s*'en'\s*\}\}/g, page.lang ?? "en");
  return out.replace(/\{\{\s*([a-z.]+)\s*\}\}/g, (m, k) => (k in vars ? vars[k] : m));
}

let built = 0;
for (const file of walk(SRC)) {
  const rel = path.relative(SRC, file);
  if (!rel.endsWith(".md") || excluded(rel)) continue;
  const text = read(file);
  const meta = { ...defaultsFor(rel), name: path.basename(rel), ...frontMatter(text), url: sitePathOf(rel) };
  meta.title = meta.title ?? firstHeading(text);
  const body = rewriteMdLinks(marked.parse(stripFrontMatter(text)), rel);
  let html;
  html = liquid(layout(`${meta.layout}.html`), meta, body);
  const outPath = rel === "index.md"
    ? path.join(OUT, "index.html")
    : path.join(OUT, rel.replace(/\.md$/, ""), "index.html");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html);
  built++;
}

fs.cpSync(path.join(SRC, "assets"), path.join(OUT, "assets"), { recursive: true, verbatimSymlinks: true });
if (fs.existsSync(path.join(SRC, "reports"))) fs.cpSync(path.join(SRC, "reports"), path.join(OUT, "reports"), { recursive: true, verbatimSymlinks: true });
// Jekyll copies root-level static files verbatim; mirror the ones we ship
for (const f of ["llms.txt", "sitemap.xml", "robots.txt"]) {
  if (fs.existsSync(path.join(SRC, f))) fs.copyFileSync(path.join(SRC, f), path.join(OUT, f));
}
console.log(`built ${built} pages -> ${path.relative(REPO, OUT)}`);
