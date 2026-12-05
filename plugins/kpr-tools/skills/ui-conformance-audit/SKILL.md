---
name: ui-conformance-audit
description: Use when asked to audit a repo for hand-rolled HTML/CSS that bypasses an existing design-token system or shared component library — "audit for primitive/token conformance", "find raw Tailwind classes that should be design tokens", "how much of this codebase actually uses our component library", "find CSS drift". Also use when asked to re-run a previous audit from this skill to measure progress since remediation. Works on any JSX/TSX + CSS-ish codebase with (or without) a formal design-token system; the first phase is discovering what that repo's own conventions actually are, not assuming Volume's or any other specific stack's. Explicit invocation: /ui-conformance-audit.
---

# ui-conformance-audit

Finds every place a codebase hand-rolls HTML or CSS that an existing design token or shared component already covers — or could cover if one were created — and reports it as a rigorously-evidenced, artifact-published audit. **This skill produces a report, not a fix.** Remediation is real, repo-specific engineering work with its own judgment calls (which detector categories are actually worth fixing, what the right token/primitive mapping is, whether a codemod is safe to automate) — see §Scope boundary below for why that's deliberately a separate, later step, not something this skill attempts itself.

Origin: built by generalizing a from-scratch audit run on the Volume codebase (`docs/audits`-style: 4,482 files enumerated, 41 detectors, zone-classified, hand-triaged) into something reusable on any repo. If you're working in Volume specifically and want that exact historical run's numbers, they're the published artifact `primitive-token-conformance.html`, not something to re-derive from this skill.

## Scope boundary — audit, not remediation

This skill's output is: an inventory of hits, a triaged findings count, and a **proposed** wave-by-wave remediation plan. It does **not** touch source files. If the user wants the findings actually fixed, that's a separate ask — treat it the way any coding work is treated (plan, confirm scope, execute with the project's own tests/gates, commit per the project's own conventions). Don't blur the two: an audit that quietly starts "fixing things it finds" stops being a trustworthy measurement and starts being an unreviewed mass edit.

If the user says "audit and fix" in the same request, run the audit to completion, publish the report, and treat the fix as a distinct follow-up — confirm the wave plan with them before writing any code, exactly as you would for any other multi-file change.

## Phase 0 — Discover the repo's own conventions

**Do not assume Tailwind, do not assume any specific token-naming convention, do not assume a two-design-system split like Volume's PDS/Tenant-DS.** Read the repo to find out what's actually there:

1. **Find the styling approach.** Grep for `tailwind.config` / `@tailwindcss` / a Tailwind CSS import — if absent, check for CSS Modules (`*.module.css`), styled-components/emotion (`styled(`, `css\``), or plain global CSS. The default detector set in `references/default-detectors.json` is written Tailwind-class-shaped; if the repo uses something else, the detector *patterns* need rewriting (the *categories* — raw elements, hardcoded colors, inline styles, anti-patterns — still apply, just expressed differently). Say so to the user if this is a significant mismatch rather than silently forcing Tailwind-shaped regexes onto a non-Tailwind repo.

2. **Find the design-token source.** Look for a file that reads like a token definition: CSS custom properties (`:root { --* }`), a Tailwind `@theme` block, a `tokens.ts`/`theme.ts`/`design-tokens.json`. Note its path and its naming prefix (Volume's was `--pds-*`; another repo might be `--ds-*`, `--brand-*`, or unprefixed). If there are **multiple** token files with different prefixes serving different rendering contexts (e.g. one for admin chrome, one for user-generated/rendered content) — that's a two-system split like Volume's; note both prefixes and what governs the boundary between them, because that boundary is itself a thing to audit (content from one system leaking into the other).

3. **Find the shared component/primitive library.** Look for a `components/ui/`, `packages/*/components/`, or similar directory whose exports follow one naming convention (Volume's was `Pds*`). Read a few of its own source files to learn real conventions (ref-as-prop vs forwardRef, how variants are expressed, what a "primitive" vs. a "block"/"feature component" means in this repo — don't assume every component-shaped directory is meant to be exhaustively used everywhere; some repos have deliberate exceptions, e.g. Volume's tenant-rendered output is correctly NOT supposed to use the admin component library at all).

4. **Find the contract, if one exists.** A written spec for the design system (`design-system.md`, a Storybook README, a CONTRIBUTING section) tells you the actual RULE, not just the pattern — e.g. "sub-12px text is banned" is a rule you can't discover from grepping alone. If none exists, say so explicitly in the report rather than inventing one; the audit's "target" column can say "no documented rule — worth writing one" for a whole category.

5. **Confirm before scanning at scale.** Once you have a working hypothesis (token prefix, component prefix, contract source, whether a two-system split exists), either state it back to the user in one message and ask them to confirm/correct, or — if the evidence is unambiguous (a single obviously-canonical tokens file, one component library, no sign of a second system) — proceed and say what you assumed. Getting this wrong produces a wrong audit at scale; a wrong assumption caught at 5 files is cheap, caught at 5,000 is a wasted run.

## Phase 1 — Build the scan config

Using what Phase 0 found, write a config JSON (see `scripts/scan.mjs`'s header comment for the exact shape) with:

- **`zones`** — path-pattern rules classifying every file (the token-source file itself; the primitive-library source; the app(s) that consume it; a "tenant-render"/"generated-output" zone if a two-system split exists; test/doc/infra zones that should just be inventoried, not scanned for findings). Model this on how the repo's own directory structure actually divides responsibility — don't force Volume's exact zone list onto an unrelated repo.
- **`detectors`** — start from `references/default-detectors.json`'s universal set (raw elements, hardcoded colors, inline styles, html-strings, anti-patterns — these need no repo-specific knowledge). Then **add repo-specific detectors** for the categories that do: raw palette-color utility classes that should route through the discovered token prefix, raw type-scale utilities that should route through the discovered type roles, raw radius/shadow utilities, any legacy/shim class family the repo is mid-migration away from (Volume's was shadcn-convention classes; another repo's might be Bootstrap classes, an old internal library's prefix, anything). Each of these needs the *target* token vocabulary named specifically, not "a token" — a vague target makes the eventual remediation plan useless.
- **`expectedByZone`** — for each zone, which detector IDs are **expected there by design**, not a violation. The primitive-library's own source zone expects raw elements (that's what a Button primitive's own implementation looks like). A generated/tenant-render zone likely expects its OWN token system's classes, not the admin one. Get this wrong and either real findings hide inside a bloated "expected" zone, or the primitive library's own necessary raw markup shows up as thousands of false-positive findings — both make the report untrustworthy. When genuinely unsure whether a zone/detector combination is expected, leave it un-suppressed (a finding a human dismisses in triage is cheap; a suppressed real violation is invisible).

## Phase 2 — Scan

```bash
node <skill-dir>/scripts/scan.mjs <repoRoot> <configPath> <scanOutPath>
```

Prints a zone/detector summary to stdout and writes the full per-file, per-line JSON to `scanOutPath`. Sanity-check the stdout summary against Phase 0's expectations before moving on — if the primitive-library zone shows zero raw-element hits, either the library is unusually clean or the zone pattern is wrong; check which before trusting the rest of the run.

## Phase 3 — Triage

```bash
node <skill-dir>/scripts/classify.mjs <scanOutPath> <findingsOutPath>
```

Applies `expectedByZone` from the config (embedded in the scan output) to split raw hits into real findings vs. expected-by-zone vs. test-fixture. Prints findings-by-category/detector/zone and the top 30 offending files. This is the number that goes in the report's headline stat, not the raw scan total — the raw total conflates real violations with correct-by-design code.

**Spot-check before trusting the aggregate.** Pick 3-5 of the largest single-detector, single-file hit clusters and actually read them. This is where you catch category errors the regex can't (a "hardcoded hex" cluster that's actually a legitimate color-swatch data table, not styling; a "raw button" cluster inside a file that turns out to be the component library's own generated Storybook fixtures, not real app code). Note anything reclassified — it goes in the report's §Verified exempt section with the specific reasoning, not silently dropped from the count.

## Phase 4 — Look for confirmed live bugs, not just conformance gaps

A conformance gap ("this uses a raw hex instead of a token") is a style/maintainability issue. Some gaps are also **live bugs** — code that's silently broken right now, which is a different and higher-priority thing to report. Check for this pattern specifically, since a pure regex scan won't surface it on its own:

- A build-scan/content-scan config (Tailwind's `@source`/`content`, a CSS-in-JS extraction step, a bundler glob) that doesn't cover every directory using the classes it's supposed to generate. Verify against the *actual built output*, not just the source — grep the compiled CSS for a sample of the classes in question.
- A token reference using a name close to, but not exactly, a real declared token (a prefix typo, an old name post-rename). `var(--x, fallback)` with no matching `--x` declaration anywhere always renders the fallback, silently, forever — grep the token source for every `var()` name used elsewhere in the codebase and confirm each one resolves.
- A dependency the code assumes is installed but isn't (a CSS framework plugin referenced by class name with no corresponding package/plugin registration) — check `package.json` and the build config, not just usage.

Each of these, once found, needs verifying against real evidence (built CSS output, a live render, a direct token-source lookup) before calling it "confirmed" in the report — a source-level regex hit alone is a hypothesis, not a bug report. See the `evidence-and-inference` skill's discipline if available; the distinction matters a lot more here than "probably fine, didn't check."

## Phase 5 — Report

Copy `references/report-template.html`, fill every `{{PLACEHOLDER}}` with real content from the triage output, delete any section that doesn't apply (no confirmed bug → delete §Confirmed live bugs; no two-system split → delete anything assuming one), and add sections the specific findings warrant that aren't templated (a category with enough volume to deserve its own deep-dive table, the way Volume's original run gave typography its own section). Then:

1. Load the `artifact-design` skill (required before any Artifact publish) — this template is already designed to that skill's "utilitarian, polished, honor what's already there" register for a data-dense report; extend it rather than restyling from scratch.
2. Publish via the `Artifact` tool. Pick a `favicon` and a specific title (not "Audit Report" — name it after the repo/system, matching every other artifact-design title rule).
3. **On a re-run** (measuring progress after a remediation pass): pass the artifact's existing `url` so it updates in place rather than forking into a second, disconnected report. Re-run Phases 2-3 with the *identical* config used the first time (diff the config files if unsure) — reproduce the original total exactly before trusting the new one, the way you'd re-verify any before/after measurement. Add a "what changed, wave by wave" section comparing the two runs' category/zone breakdowns, and be explicit about categories that didn't move and why (real scanner-noise limitation vs. genuinely unaddressed work) — see the artifact's own §"What didn't move, and why" pattern from the Volume run as a model for how to write this honestly rather than just reporting a smaller number.

## Anti-patterns (don't do)

- ❌ Force Volume's exact detector list, zone names, or token-naming assumptions onto a repo that doesn't share them. Phase 0 exists so this doesn't happen — actually do it, don't skip to scanning.
- ❌ Report a raw scan total as if it were the finding count. Always triage first; the headline number is the post-triage one.
- ❌ Call something a "confirmed bug" from a source-level regex hit alone. Verify against built output or a live render.
- ❌ Start fixing findings mid-audit. See §Scope boundary.
- ❌ Publish a report with unfilled `{{PLACEHOLDER}}` text, or a section templated for a pattern (two-DS split, a specific bug) that doesn't apply to this repo.
- ❌ On a re-run, change the detector config between the "before" and "after" scan without saying so — that invalidates the comparison silently.
