# Detect and fix documentation drift and staleness

A doc is *stale* when reality moved and the doc didn't. Drift is silent: nothing errors, the page still renders, and a reader trusts a fact that is no longer true. This is the maintenance loop — detect drift, fix or flag it, and prevent the next round with ownership and a CI gate. Every doc this skill emits already carries the two fields that make drift queryable: `owner` and `last_reviewed`.

## Contents

- [The five drift signals](#the-five-drift-signals)
- [How to detect each signal](#how-to-detect-each-signal)
- [Ownership: who answers for a doc](#ownership-who-answers-for-a-doc)
- [The same-commit discipline](#the-same-commit-discipline)
- [Doc-debt tracking](#doc-debt-tracking)
- [The CI staleness gate](#the-ci-staleness-gate)
- [The staleness report format](#the-staleness-report-format)
- [Volume adjustments](#volume-adjustments)

## The five drift signals

Check every doc against these. Each maps to a detector you can automate.

| # | Signal | Drift question | Severity default |
|---|---|---|---|
| 1 | **Stale review** | Is `last_reviewed` older than the code paths this doc covers were last changed? | warn → fail past cadence |
| 2 | **Broken example** | Does a fenced command / snippet still run clean against the stated `version`? | fail |
| 3 | **Signature mismatch** | Does a documented function/flag/param still match the real signature in code? | fail |
| 4 | **Dead link** | Does every internal `related[]` slug and external URL still resolve? | fail (internal) / warn (external) |
| 5 | **Orphaned / unowned** | Does the doc have an `owner` and a parsable `last_reviewed`? Is it wired into nav? | fail |

Severity is the *default* — a published API reference fails on signal 3; a draft explanation only warns. The CI gate (below) reads severity per `status`.

## How to detect each signal

### 1. Stale review vs code change date

Compare frontmatter `last_reviewed` against the last commit touching the code paths the doc documents. The doc declares those paths in a `code_paths` hint (a tag like `code-path:src/webhooks/verify.ts`, or a dedicated frontmatter key once the schema carries it). Without that hint, fall back to the doc's `section` → directory mapping.

```bash
# Newest commit date for the code paths a doc covers (ISO, UTC)
git log -1 --format=%cs -- src/webhooks/verify.ts src/webhooks/sign.ts
# → 2026-05-30   ;  if > last_reviewed (2026-04-01) AND delta > cadence → STALE
```

A doc with no `last_reviewed` cannot be checked — that is itself signal 5 (fail), never a silent pass.

### 2. Broken examples

Extract every fenced block tagged as runnable, execute it in a clean environment, and diff real output against the documented output. Tag blocks so the harness knows what to run and what to assert:

````markdown
```bash {test="run" expect="status: ok"}
curl -s https://api.acme.dev/health
```
````

A block with no test tag is documentation-only and skipped. A tagged block that exits non-zero, or whose stdout doesn't contain `expect`, is a failed example → drift. (See `00-method/source-of-truth.md` for the extract-and-run harness; examples are *tested, never invented*.)

### 3. Signature mismatches

Parse the real signature from source, parse the documented one from the doc, compare. Drive it off the same extraction the API reference is generated from — never re-type signatures.

```bash
# TypeScript: dump public API surface, diff against what docs claim
npx api-extractor run --local         # emits the real .api.md
git diff --exit-code etc/acme.api.md  # nonzero = surface changed → docs may have drifted
```

```bash
# Python: docstring signatures vs runtime signatures
python -m pytest --doctest-modules src/   # doctests fail when a signature drifts
```

Per-language extractors: TS/JS → API Extractor or TypeDoc JSON; Python → `inspect.signature` / Sphinx; Go → `go doc`; Rust → `cargo doc --no-deps` + rustdoc JSON; Java → Javadoc doclet; OpenAPI → diff the committed spec against the regenerated one.

### 4. Dead links

```bash
# Internal: every related[] slug must resolve to a real doc slug
# External: HTTP check, allow 200/301/302/308, flag 4xx/5xx and timeouts
npx lychee --no-progress --include-fragments './docs/**/*.md'
```

Internal `related[]` and cross-link slugs failing = fail (a reader hits a 404 inside your own set). External links = warn (link rot is real but often transient); re-check before flagging a hard failure.

### 5. Orphaned / unowned

A doc is orphaned if no nav/index references it (reachable only by direct URL) or if `owner` / `last_reviewed` is missing or unparsable. Walk the nav tree (sidebar config, `_category_.json`, or the section index) and assert every published doc appears exactly once.

## Ownership: who answers for a doc

Every doc carries `owner` (a person, team, or handle) and `last_reviewed` (ISO date) in frontmatter — both required by the canonical schema. The owner is *accountable*, not necessarily the author: they triage drift reports for their docs and either fix or delegate.

- **Set `owner` to the team that owns the code**, not the person who happened to write the doc. Code moves between people; the team endures.
- **`last_reviewed` is a promise**, not a publish date. Bump it only after you re-verified the doc against current code — not on every typo fix. A trivial edit doesn't reset the staleness clock.
- **Review cadence by audience:** user/marketing ≈ 180 days · developer reference / API ≈ 90 days · operator runbook ≈ 90 days (or after any incident it covers) · explanation/ADR ≈ 365 days (rationale ages slowly; mark superseded ADRs `status: archived` rather than re-reviewing).

## The same-commit discipline

**The core rule: docs change in the same commit as the code that invalidates them.** A PR that changes a public signature, a flag, an env var, or a user-visible flow is incomplete until its docs change with it. This keeps `last_reviewed` honest and prevents drift from ever landing.

Enforcement (normal projects, PR-based):

- A CI check maps changed code paths → docs that declare those paths, and **fails the PR** if code changed but the mapped docs did not (and no `docs: n/a` label justifies it).
- An "Edit on GitHub" footer and PR-based review are valid defaults here.

Solo-dev adaptation: there is no PR to block. Replace the gate with a **pre-commit hook** that warns when staged code paths have mapped docs that aren't also staged, and let the staleness CI job (below) catch anything that slips. Out-of-scope doc fixes you can't do in the same commit become a **doc-debt ticket** (next section) — not a silent skip.

```bash
# .git/hooks/pre-commit (solo adaptation) — warn, don't block
changed=$(git diff --cached --name-only -- 'src/**')
[ -z "$changed" ] && exit 0
# map each changed path to docs that declare code-path:<path>; warn if none are staged
git grep -l "code-path:" -- 'docs/**/*.md' >/dev/null || \
  echo "WARN: code changed; confirm docs are updated or file a doc-debt ticket."
```

## Doc-debt tracking

When a doc is stale and you can't fix it now, record the debt — never leave a silent gap (Output Contract). Two surfaces:

1. **In-doc marker**, so the gap is loud in the rendered page and greppable in CI:

   ```markdown
   <!-- DOC-DEBT(signature): `createClient` gained a `region` param in v2.5
        (src/client.ts:42). Update Options table + example. owner: @platform-team
        ticket: PLAT-481  due: 2026-07-01 -->
   ```

2. **A tracked ticket** in the project's ticket source. Normal projects: GitHub Issue (label `doc-debt`) or the project tracker. **Volume / `--site volume`: an Airtable ticket — never a GitHub Issue or PR.** One ticket per drifted doc; link it from the in-doc marker.

Do not flip a drifted-but-still-mostly-true doc to `status: draft` to dodge the gate — that hides it from readers who still need it. Keep it `published`, mark the debt, and fix on cadence.

## The CI staleness gate

A scheduled job (nightly or weekly) that runs all five detectors and emits the report. It does **not** block PRs by itself — the same-commit gate does that. The staleness job catches the slow rot the per-PR gate can't see (external link rot, cadence expiry, examples that break due to upstream changes).

```yaml
# .github/workflows/docs-staleness.yml
name: docs-staleness
on:
  schedule: [{ cron: "0 6 * * 1" }]   # Mondays 06:00 UTC
  workflow_dispatch: {}
jobs:
  staleness:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }       # full history — detectors read git log dates
      - run: ./scripts/docs-staleness.sh --cadence-default 90 --report docs/_reports/staleness.md
      # Fail only on hard signals; cadence/external-link warnings open/append doc-debt tickets.
      - run: ./scripts/docs-staleness.sh --fail-on broken-example,signature-mismatch,dead-internal-link,unowned
```

Gate policy by `status`: `published` fails on signals 2/3/4-internal/5; `draft` only warns; `archived` is skipped entirely (it is intentionally frozen).

## The staleness report format

The detector's output. One file, regenerated each run, also surfaced in the audit. Keep it scannable: a summary line, a table sorted by severity, then per-doc detail only for failures.

```markdown
# Documentation staleness report

- Generated: 2026-06-07T06:00Z · Commit: a1b2c3d · Cadence default: 90 days
- Scanned: 142 docs · 🔴 Fail: 3 · 🟡 Warn: 7 · ✅ Pass: 132
- Gate: FAIL (3 hard signals) — see Failures below

| Doc (slug) | Owner | last_reviewed | Signal | Severity | Evidence |
|---|---|---|---|---|---|
| verify-webhook-signature | platform-team | 2026-04-01 | signature-mismatch | 🔴 fail | `createClient` gained `region` param — src/client.ts:42 |
| rotate-api-key | platform-team | 2026-01-15 | broken-example | 🔴 fail | step 3 `app keys revoke` exits 2 (flag renamed `--id`→`--key-id`) |
| webhook-event-types | platform-team | 2025-11-02 | stale-review | 🔴 fail | code changed 2026-05-30; 156d > 90d cadence |
| sdk-quickstart | dx-team | 2026-03-20 | dead-link-external | 🟡 warn | https://old.cdn/acme.js → 404 |
| auth-concepts | identity | 2026-02-11 | stale-review | 🟡 warn | 116d since review; no code change detected |

## Failures (must fix or ticket before next run)

### verify-webhook-signature — signature-mismatch 🔴
- Documented: `createClient(options)` with `{ timeout, retries }`.
- Actual (src/client.ts:42): added required `region: string`.
- Action: update the Options reference table + the verify example; bump `last_reviewed`.
- Ticket: PLAT-481

### rotate-api-key — broken-example 🔴
- Step 3 `app keys revoke <id>` now errors; flag renamed to `--key-id`.
- Action: re-run all 4 steps against v2.5, paste real output, bump `last_reviewed`.
- Ticket: PLAT-482
```

Each failure row cites the affected doc *and* the `file:line` (or command) it drifted from — same evidence standard as the audit (`audit-and-coverage.md`). A report row without evidence is an opinion, not a finding.

## Volume adjustments

When the doc set lives in Volume (`--site volume`):

- **Tickets are Airtable, never GitHub Issues/PRs.** Doc-debt markers reference an Airtable record id; the report's "Ticket" column holds Airtable ids. No "Edit on GitHub" footer, no `pr_link`.
- **`last_reviewed` lives in the values map** once the landed `volume:doc-page` schema carries it. Until the migration grows that field, the staleness job reads `last_reviewed` from the authoring-side Markdown frontmatter (the single source the rows were generated from), not from the `collection_items` row — and you surface the missing-field gap as an Airtable ticket on Volume rather than inventing a column. Re-read the current migration each run (`content-model-and-frontmatter.md` §4).
- **Same-commit discipline still applies** to the repo that generates the rows: regenerate and re-publish the affected `collection_items` in the same change that alters the code.
