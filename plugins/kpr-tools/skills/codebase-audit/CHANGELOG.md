# Changelog

Date-based versioning. Each meaningful change to the playbook gets an entry
per `MAINTENANCE.md`'s convention. Minor wording fixes don't.

---

## 2026-08-24

### Added
- **Step 1.6 — Reconcile against the decision log and the tracker.** Step 1.5
  imports the outside world's current truth; nothing imported the project's
  own. A finding that contradicts an Accepted decision record is not a finding
  — it is either the decision working as intended or genuine drift, and the
  module must say which and cite the record by ID. A finding an open ticket
  already covers links it instead of re-filing; reopening or re-filing against
  a closed ticket requires reading why it closed first. Step 3 gains a matching
  "Reconciled, not just observed" rule so it bites at write time.

  Written after a 2026-08-24 full-suite run on Volume filed a finding against
  the i18n surface — dormant by ADR-0160 (built, deregistered, no read path,
  revisit in v2). That was the third time the settled question was re-asked
  from the code alone, and the first time this skill was the one asking.

---

## 2026-08-10

### Added
- **Module 26 — Runtime Structural Verification** (conditional, Quality
  category). Every other module audits by reading the codebase; this one
  exists because reading can't confirm a specific narrow class of claim —
  that a region/component is actually site-wide, singleton, or shared in
  the *live rendered* app, not just structured that way in source. Extracts
  falsifiable structural claims from contracts/ADRs and code-naming
  convention, renders a small set of explicitly-disclosed representative
  surfaces (never claims exhaustive coverage), compares claim to observed
  DOM, and recommends converting any confirmed-but-unenforced invariant
  into a permanent regression test. Auto-skips for non-browser-rendered
  products (CLI, API-only) and, session-specifically, whenever no dev
  server or e2e runner is actually available to render against — never
  substitutes static inference for rendered evidence.
  - `modules.json`, `SKILL.md` (catalog table regenerated via
    `render-from-json.ps1`, Step 4 sequencing + dependency rationale,
    reference-layout tree, frontmatter dimension count 30 → 31).
  - New `references/03-quality/runtime-structural-verification.md`.
  - `commands/audit.md` (repo copy) and the installed
    `~/.claude/commands/audit.md`: `runtime-verification` / `structural`
    invocation name, module count, example.
  - `lint-drift.ps1`: PASS, all 6 invariants.

### Fixed
- The `references/` tree diagram under SKILL.md's "Reference layout"
  section (03-quality block) was missing Modules 23/24/25
  (`reuse-consolidation.md`, `workarounds.md`, `dead-code.md`) — noticed
  while adding Module 26's line to the same block. Predates this release;
  the catalog table in Step 2 (the linted source of truth) was already
  correct, only this prose tree was stale. Added all three lines in
  sequencing order (05 → 06 → 07 → 08 → 23 → 24 → 25 → 26).

## 2026-08-04

### Changed
- **"One file per audit run" is now the DEFAULT for every finding-producing
  and synthesis module**, not an exception. Started as a Module 00.3-only
  fix (a five-run project's `remediation-plan.md` had grown to 8,550 lines
  and stopped being readable end-to-end) and was generalized the same day
  once the same growth pattern was confirmed to apply to every other
  `*-audit.md` and `findings.md` identically.
  - **SKILL.md Step 3** rewritten: the default is now `<base-name>-<YYYY-MM-DD>.md`
    per run (nav links, same-day-rerun handling, keeping `README.md`
    current — all defined once, centrally, so module reference files cite
    Step 3 instead of each restating the mechanics). Exactly **two**
    exceptions remain undated: `system-architecture.md` (Module 01, always
    current-state) and `README.md` (Module 00.1, the index itself — points
    at the latest of everything else, doesn't accumulate its own history).
  - **`modules.json`** (source of truth) and **SKILL.md's Step 2 catalog
    table** — all ~24 non-exempt modules' `output_cell` updated to the
    dated pattern; table regenerated from the JSON to guarantee parity.
  - **24 individual module reference files** — each module's own "Output:"
    declaration (and every other self-reference to its own output filename
    within that same file) updated to the dated form + a pointer to Step 3.
    Two files (`security.md`, `devops.md`) had locally restated the old
    "append a dated section" instruction; trimmed to defer to Step 3.
  - **Module 00.1 (`audit-index.md`)** — the largest substantive rewrite:
    every table row's link now points at the dated pattern, the
    Conventions section rewritten (the old "audit documents are
    append-only" line was flatly wrong under the new default), the
    Completeness gate now globs for today's dated file instead of checking
    a fixed filename, "Last Updated" is now derived from the filename's
    embedded date rather than file mtime (which a checkout/clone can
    reset).
  - **Module 00.2 (`findings.md`)** — Step 0's delta comparison now globs
    for the most recent `findings-*.md` instead of reading one fixed path;
    Output structure template gets the same nav-link treatment as 00.3.
  - **Module 00.4 (`compliance-readiness.md`)** — the per-framework
    `<framework>-readiness-<date>.md` + `<framework>-controls-<date>.csv`
    now dated (SOC 2 Type II and equivalents specifically require evidence
    *over time*, so the preserved run-history is part of the deliverable,
    not incidental). The top-level `compliance/README.md` summary stays
    undated by design — same role as Module 00.1, an index pointing at the
    latest per-framework report, not a history of its own.
  - **Illustrative examples updated to model the correct citation format**
    across `remediation-plan.md`'s ticket-body template (`Source:` lines),
    `findings.md`'s example table row, `soc2.md`'s CSV examples, and
    `compliance-readiness.md`'s CSV example — all previously showed
    `security-audit.md §3.1`-style bare citations, which would have taught
    future ticket-filing the wrong provenance format (a real ticket should
    cite the specific dated run that found the issue, not the module
    generically).
  - The no-tracking-system fallback (`remediation-tickets.md`) got the same
    date-suffix treatment for consistency, since it's the same underlying
    output artifact on a different branch.
  - `~/.claude/commands/audit.md` (outside this repo, not version-controlled)
    had the same fallback filename fixed directly.

### Known gaps (next maintenance pass)
- `MAINTENANCE.md` references `tools/render-from-json.ps1` and
  `tools/lint-drift.ps1` for keeping `modules.json` and SKILL.md's
  generated catalog block in sync, and for validating the six drift
  invariants. Neither script exists in this installation (no `tools/`
  directory at all) — this change hand-edited both `modules.json` and the
  SKILL.md table to keep them consistent, but the automated regeneration
  and lint gate MAINTENANCE.md describes are currently aspirational, not
  real. Worth either writing those scripts or updating MAINTENANCE.md to
  stop claiming they exist.
- This CHANGELOG file itself didn't exist before this entry, despite
  `MAINTENANCE.md` prescribing it since at least whenever that doc was
  written. Started here rather than backfilling history that wasn't
  recorded contemporaneously.
