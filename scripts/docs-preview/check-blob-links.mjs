// Verifies that every GitHub blob URL written into docs/ points at a path that
// actually exists in this repository — the drift tripwire for the 2026-12-12
// rewrite of relative links that escaped the docs/ site root. Offline by design:
// it resolves against the checked-out tree, never against github.com.
// Usage: node check-blob-links.mjs [docsDir]
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const ROOT = path.resolve(process.argv[2] || path.join(REPO, "docs"));
// scoped to this repository: docs cite other projects (OmO, FreeBSD, …) by blob
// URL too, and those refs are not ours to resolve
const ORIGIN = execFileSync("git", ["remote", "get-url", "origin"], { cwd: REPO, encoding: "utf8" })
  .trim().match(/[:/]([^/]+)\/([^/.]+?)(?:\.git)?$/);
const SLUG = ORIGIN ? `${ORIGIN[1]}/${ORIGIN[2]}` : null;
// actions/checkout gives us the current SHA only, so refs other than the
// default branch are resolved through git and skipped when not fetched locally.
const LOCAL_REFS = new Set(["main", "HEAD", "master"]);

const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (p.endsWith(".md")) files.push(p);
  }
})(ROOT);

const refHasPath = (ref, rel) => {
  if (LOCAL_REFS.has(ref)) return fs.existsSync(path.join(REPO, rel));
  try {
    execFileSync("git", ["cat-file", "-e", `${ref}:${rel}`], { cwd: REPO, stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
};
const refIsLocal = (ref) =>
  LOCAL_REFS.has(ref) ||
  (() => {
    try {
      execFileSync("git", ["rev-parse", "--verify", "--quiet", `${ref}^{commit}`], { cwd: REPO, stdio: "ignore" });
      return true;
    } catch {
      return false;
    }
  })();

let total = 0, external = 0;
const seen = new Set();
const missing = [];
let skipped = 0;
for (const f of files) {
  for (const m of fs.readFileSync(f, "utf8").matchAll(/github\.com\/([^/\s)]+\/[^/\s)]+)\/blob\/([^/\s)]+)\/([^\s)`"']+)/g)) {
    if (SLUG && m[1] !== SLUG) { external++; continue; }
    const ref = m[2];
    const rel = m[3].split("#")[0].replace(/[.,;:]$/, "");
    if (!rel) continue;
    total++;
    if (!refIsLocal(ref)) {
      skipped++;
      if (!seen.has(`${ref}|${rel}`)) console.log(`  SKIP (ref not fetched locally) ${ref}/${rel}`);
      seen.add(`${ref}|${rel}`);
      continue;
    }
    const key = `${ref}|${rel}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (!refHasPath(ref, rel)) missing.push(`${path.relative(REPO, f)} -> ${ref}/${rel}`);
  }
}
console.log(`blob links (this repo): ${total} | external cited repos: ${external} | distinct (ref,path): ${seen.size - skipped} | missing: ${missing.length} | skipped: ${skipped}`);
for (const b of missing) console.log(`  MISSING ${b}`);
process.exit(missing.length ? 1 : 0);
