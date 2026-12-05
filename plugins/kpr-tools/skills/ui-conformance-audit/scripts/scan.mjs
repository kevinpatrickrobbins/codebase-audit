#!/usr/bin/env node
// ui-conformance-audit — generic scanner.
//
// Walks every file `git ls-files` returns, assigns each a "zone" per a
// discovered config, and runs a set of regex detectors over UI-bearing
// files. Zero repo-specific knowledge lives in this script — everything
// that varies between codebases (zone patterns, detector regexes, which
// hits are expected-by-design in which zone) comes from the config JSON
// passed on the command line. See ../SKILL.md for how that config gets
// built, and ../references/default-detectors.json for a starter set of
// detectors that don't need any repo-specific knowledge to be useful.
//
// Usage: node scan.mjs <repoRoot> <configPath> <outPath>
//
// Config shape:
// {
//   "codeExtensions": [".ts",".tsx",".js",".jsx",".css",".html", ...],
//   // Extensions actually run through detectors; codeExtensions not in
//   // this list are still enumerated (for the file-inventory count) but
//   // not read/scanned.
//   "uiExtensions": [".ts",".tsx",".js",".jsx",".css",".html"],
//   "zones": [
//     { "name": "string", "match": "regex-source-string-or-array-of-them" }
//   ],
//   // Evaluated in order; first match wins. No match -> zone "unclassified".
//   "detectors": [
//     {
//       "id": "string, unique",
//       "cat": "string, a grouping label for the report (e.g. raw-element, raw-color)",
//       "target": "string, what this should probably be instead — shown in the report",
//       "pattern": "regex source string (no slashes)",
//       "flags": "regex flags, usually \"g\"",
//       "appliesTo": "code" | "css" | "all"   // "code" = every non-.css UI ext; "css" = .css only
//     }
//   ]
// }
//
// Output JSON shape: { scanned, totalFiles, skippedBinaryOrData, config, results }
// results[]: { file, ext, zone, test: bool, bytes, ui: bool, hits: {detId: {cat,target,count,lines:[{line,n,sample}]}}, total }

import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [, , ROOT, CONFIG_PATH, OUT] = process.argv;
if (!ROOT || !CONFIG_PATH || !OUT) {
  console.error("Usage: node scan.mjs <repoRoot> <configPath> <outPath>");
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
const CODE_EXT = new Set(config.codeExtensions);
const UI_EXT = new Set(config.uiExtensions);

const files = execSync("git ls-files", { cwd: ROOT, maxBuffer: 1 << 28 })
  .toString()
  .split("\n")
  .map((s) => s.trim())
  .filter(Boolean);

const zoneRules = config.zones.map((z) => ({
  name: z.name,
  res: (Array.isArray(z.match) ? z.match : [z.match]).map((m) => new RegExp(m)),
}));

function zoneOf(f) {
  for (const rule of zoneRules) {
    if (rule.res.some((re) => re.test(f))) return rule.name;
  }
  return "unclassified";
}

const isTest = (f) =>
  /\.(test|spec)\.[a-z]+$/.test(f) ||
  /(^|\/)(__tests__|__mocks__)\//.test(f) ||
  /\.gate\.test\./.test(f);

const detectors = config.detectors.map((d) => ({
  id: d.id,
  cat: d.cat,
  target: d.target,
  re: new RegExp(d.pattern, d.flags ?? "g"),
  appliesTo: d.appliesTo ?? "all",
}));

const results = [];
let scanned = 0,
  skippedBinaryOrData = 0;

for (const f of files) {
  const ext = path.extname(f).toLowerCase();
  const abs = path.join(ROOT, f);
  let stat;
  try {
    stat = fs.statSync(abs);
  } catch {
    continue;
  }
  if (!stat.isFile()) continue;

  const zone = zoneOf(f);
  const rec = { file: f, ext, zone, test: isTest(f), bytes: stat.size, hits: {}, total: 0, ui: UI_EXT.has(ext) };

  if (!UI_EXT.has(ext)) {
    skippedBinaryOrData++;
    results.push(rec);
    continue;
  }
  let src;
  try {
    src = fs.readFileSync(abs, "utf8");
  } catch {
    results.push(rec);
    continue;
  }
  scanned++;

  const isCss = ext === ".css";
  const lines = src.split("\n");

  for (const d of detectors) {
    if (d.appliesTo === "css" && !isCss) continue;
    if (d.appliesTo === "code" && isCss) continue;

    const found = [];
    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i];
      const t = raw.trim();
      // Skip obvious comment-only lines so a hit mentioned only in prose
      // (a doc comment showing the "don't do this" example) doesn't
      // false-positive. Deliberately crude — a detector match inside an
      // end-of-line comment on a real code line still counts, matching
      // this tool's own "over-count slightly, triage narrows it" bias.
      if (t.startsWith("//") || t.startsWith("*") || t.startsWith("/*")) continue;
      d.re.lastIndex = 0;
      const m = raw.match(d.re);
      if (m && m.length) {
        found.push({ line: i + 1, n: m.length, sample: t.slice(0, 180) });
      }
    }
    if (found.length) {
      rec.hits[d.id] = {
        cat: d.cat,
        target: d.target,
        count: found.reduce((a, b) => a + b.n, 0),
        lines: found.slice(0, 40),
      };
      rec.total += found.reduce((a, b) => a + b.n, 0);
    }
  }
  results.push(rec);
}

fs.writeFileSync(
  OUT,
  JSON.stringify({ scanned, totalFiles: files.length, skippedBinaryOrData, config, results }, null, 1),
);

// ---------- summary to stdout ----------
const byZone = {};
for (const r of results) {
  byZone[r.zone] ??= { files: 0, ui: 0, withHits: 0, hits: 0 };
  byZone[r.zone].files++;
  if (r.ui) byZone[r.zone].ui++;
  if (r.total) {
    byZone[r.zone].withHits++;
    byZone[r.zone].hits += r.total;
  }
}
console.log("FILES TOTAL:", files.length, "| UI-SCANNED:", scanned, "| NON-UI:", skippedBinaryOrData);
console.log("\nZONE                     files   uiFiles  filesWithHits  hits");
for (const [z, v] of Object.entries(byZone).sort((a, b) => b[1].hits - a[1].hits)) {
  console.log(z.padEnd(24), String(v.files).padStart(5), String(v.ui).padStart(8), String(v.withHits).padStart(13), String(v.hits).padStart(7));
}
const byDet = {};
for (const r of results) for (const [k, v] of Object.entries(r.hits)) { byDet[k] ??= { files: 0, hits: 0, cat: v.cat }; byDet[k].files++; byDet[k].hits += v.count; }
console.log("\nDETECTOR                                 files    hits  category");
for (const [k, v] of Object.entries(byDet).sort((a, b) => b[1].hits - a[1].hits)) {
  console.log(k.padEnd(40), String(v.files).padStart(5), String(v.hits).padStart(7), " ", v.cat);
}
