#!/usr/bin/env node
// ui-conformance-audit — generic triage.
//
// Takes scan.mjs's output and applies the "expected in this zone" rules
// from the SAME config scan.mjs used (embedded in its output under
// `config.expectedByZone`) to split raw regex hits into real findings vs.
// hits that are correct-by-design for their zone (a primitive's own file
// using the raw element it wraps; test fixtures; a zone this audit
// deliberately doesn't govern). Zero repo-specific knowledge lives here.
//
// Usage: node classify.mjs <scanJsonPath> <outPath>
//
// expectedByZone shape (in the config):
// {
//   "zone-name": ["detector-id", "detector-id", ...],
//   "another-zone": ["*"]   // "*" = every hit in this zone is expected (skip entirely)
// }
// A zone not listed has nothing suppressed — every hit in it is a finding.
// Test-file hits (rec.test === true, from scan.mjs's isTest()) are always
// suppressed regardless of zone.

import fs from "node:fs";

const [, , SCAN_PATH, OUT] = process.argv;
if (!SCAN_PATH || !OUT) {
  console.error("Usage: node classify.mjs <scanJsonPath> <outPath>");
  process.exit(1);
}

const d = JSON.parse(fs.readFileSync(SCAN_PATH, "utf8"));
const R = d.results;
const EXPECTED = d.config.expectedByZone ?? {};

const zoneExpected = (zone, det) => {
  const s = EXPECTED[zone];
  if (!s) return false;
  return s.includes("*") || s.includes(det);
};

const rows = [];
for (const r of R) {
  for (const [det, v] of Object.entries(r.hits)) {
    const expected = zoneExpected(r.zone, det) || r.test;
    rows.push({
      file: r.file,
      zone: r.zone,
      test: r.test,
      det,
      cat: v.cat,
      count: v.count,
      verdict: expected ? (r.test ? "test-fixture" : "expected-by-zone") : "finding",
    });
  }
}

const findings = rows.filter((r) => r.verdict === "finding");
console.log("TOTAL detector rows:", rows.length, "| FINDINGS:", findings.length, "| hits in findings:", findings.reduce((a, b) => a + b.count, 0));

console.log("\n=== FINDINGS by category ===");
const byCat = {};
for (const f of findings) { byCat[f.cat] ??= { hits: 0, files: new Set() }; byCat[f.cat].hits += f.count; byCat[f.cat].files.add(f.file); }
for (const [k, v] of Object.entries(byCat).sort((a, b) => b[1].hits - a[1].hits)) console.log(String(v.hits).padStart(6), String(v.files.size).padStart(5), " ", k);

console.log("\n=== FINDINGS by detector ===");
const byDet = {};
for (const f of findings) { byDet[f.det] ??= { hits: 0, files: new Set(), cat: f.cat }; byDet[f.det].hits += f.count; byDet[f.det].files.add(f.file); }
for (const [k, v] of Object.entries(byDet).sort((a, b) => b[1].hits - a[1].hits)) console.log(String(v.hits).padStart(6), String(v.files.size).padStart(5), " ", k.padEnd(38), v.cat);

console.log("\n=== FINDINGS by zone ===");
const byZone = {};
for (const f of findings) { byZone[f.zone] ??= { hits: 0, files: new Set() }; byZone[f.zone].hits += f.count; byZone[f.zone].files.add(f.file); }
for (const [k, v] of Object.entries(byZone).sort((a, b) => b[1].hits - a[1].hits)) console.log(String(v.hits).padStart(6), String(v.files.size).padStart(5), " ", k);

console.log("\n=== TOP 30 finding files ===");
const byFile = {};
for (const f of findings) { byFile[f.file] ??= { hits: 0, zone: f.zone, dets: [] }; byFile[f.file].hits += f.count; byFile[f.file].dets.push(f.det + ":" + f.count); }
for (const [k, v] of Object.entries(byFile).sort((a, b) => b[1].hits - a[1].hits).slice(0, 30)) console.log(String(v.hits).padStart(5), v.zone.padEnd(20), k);

fs.writeFileSync(OUT, JSON.stringify({ rows, findings }, null, 1));
