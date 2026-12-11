// Tripwire for the pipe-in-table-cell class: GFM (and kramdown) split table rows
// on an unescaped `|` even inside inline code, so such a cell silently steals the
// rest of the row — the built page loses content without any build error.
// Rows are compared against their OWN header row. Files under the paths that
// _config.yml excludes from the site are reported separately and never gate,
// because a row that never builds cannot lose content on the page.
// Usage: node check-table-pipes.mjs [docsDir]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DOCS = path.resolve(process.argv[2] || path.join(HERE, "..", "..", "docs"));

const cfg = fs.readFileSync(path.join(DOCS, "_config.yml"), "utf8");
// same shape build.mjs parses, extended to also accept an inline `[a, b]` list
const EXCLUDE = (cfg.match(/^exclude:\n((?:[ \t]*-[ \t]*.+\n?)+)/m)?.[1] ?? "")
  .split("\n").map((l) => l.replace(/^[ \t]*-[ \t]*/, "").trim().replace(/^["']|["']$/g, "")).filter(Boolean);
for (const m of cfg.matchAll(/^exclude:[ \t]*\[([^\]]*)\]/gm)) {
  EXCLUDE.push(...m[1].split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean));
}
const isExcluded = (rel) => EXCLUDE.some((e) => rel === e || rel.startsWith(e + "/") || rel.split(path.sep).includes(e));

const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (p.endsWith(".md")) files.push(p);
  }
})(DOCS);

const cells = (line) => {
  const s = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  let n = 1;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "\\") {
      i++;
      continue;
    }
    if (s[i] === "|") n++;
  }
  return n;
};

let tables = 0;
const bad = [];
for (const f of files) {
  const rel = path.relative(DOCS, f);
  const offsite = isExcluded(rel);
  const lines = fs.readFileSync(f, "utf8").split("\n");
  let fence = false;
  let hdr = -1;
  for (let i = 0; i < lines.length; i++) {
    const L = lines[i];
    if (/^\s*(```|~~~)/.test(L)) {
      fence = !fence;
      hdr = -1;
      continue;
    }
    if (fence || !/^\s*\|/.test(L)) {
      hdr = -1;
      continue;
    }
    if (/^\s*\|[\s:|-]+\|?\s*$/.test(L) && hdr < 0) {
      hdr = cells(lines[i - 1] ?? L);
      if (!offsite) tables++;
      continue;
    }
    if (hdr < 0) continue;
    const n = cells(L);
    if (n !== hdr) {
      const raw = L.replace(/\\\|/g, "");
      bad.push({
        at: `${rel}:${i + 1}`,
        want: hdr,
        got: n,
        pipes: (raw.match(/\|/g) || []).length - (hdr - 1),
        offsite,
        hint: /`[^`]*\|[^`]*`/.test(raw) ? "unescaped | inside inline code" : "cell count differs",
      });
    }
  }
}
const gated = bad.filter((b) => !b.offsite);
const offsite = bad.filter((b) => b.offsite);
console.log(`tables (built surface): ${tables} | rows with mismatched cell count: ${gated.length} | off-site (excluded by _config.yml): ${offsite.length}`);
for (const b of gated) console.log(`  MISMATCH ${b.at} expect ${b.want} cells, got ${b.got} (${b.pipes} extra pipes) — ${b.hint}`);
for (const b of offsite) console.log(`  note     ${b.at} expect ${b.want} cells, got ${b.got} — off-site, not gated`);
process.exit(gated.length ? 1 : 0);
