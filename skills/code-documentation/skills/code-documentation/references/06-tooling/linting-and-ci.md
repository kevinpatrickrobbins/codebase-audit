# Linting and CI: docs-as-tests automation

The quality bar (`00-method/quality-bar.md`) defines "finished." This file makes the machine enforce it. Treat docs as tests: prose style, Markdown hygiene, link integrity, example freshness, and coverage all run in CI and **fail the build** when a doc drifts. A reviewer should never be the first to notice a dead link or a stale signature.

## Contents

- [The five gates](#the-five-gates)
- [1. Vale — prose linting](#1-vale--prose-linting)
- [2. markdownlint — Markdown hygiene](#2-markdownlint--markdown-hygiene)
- [3. lychee — dead-link checking](#3-lychee--dead-link-checking)
- [4. Doc tests — examples that cannot rot](#4-doc-tests--examples-that-cannot-rot)
- [5. Doc coverage — % of public surface documented](#5-doc-coverage--of-public-surface-documented)
- [The CI gate (GitHub Actions)](#the-ci-gate-github-actions)
- [Volume note: solo-dev, CI on push](#volume-note-solo-dev-ci-on-push)
- [Rollout order](#rollout-order)

---

## The five gates

| Gate | Tool | Catches | Blocking? |
|---|---|---|---|
| Prose | Vale + Google/Microsoft packages | Passive voice, jargon, banned terms, "click here", weak headings | Yes (errors) |
| Markdown | markdownlint-cli2 | Skipped heading levels, bare URLs, broken tables, trailing junk | Yes |
| Links | lychee | 404s, dead anchors, stale cross-links | Yes |
| Examples | doctest / mdBook test / tsx eval | Code samples that no longer compile, run, or match output | Yes |
| Coverage | interrogate / doc-coverage / docs-coverage | Undocumented public API or features below threshold | Yes (threshold) |

Run all five on every change to `docs/**`, every doc-bearing source file, and on a weekly schedule (links rot without any commit). Keep each tool's config in the repo root so local runs and CI agree.

---

## 1. Vale — prose linting

[Vale](https://vale.sh) lints prose against syntax-aware style rules. Install the **Google** and **Microsoft** style packages (both ship with Vale's package registry) — they encode exactly the house style the quality bar demands (sentence case, second person, no "click here", no future tense in instructions).

`.vale.ini` (repo root), ready to use:

```ini
StylesPath = .github/styles
MinAlertLevel = suggestion

# Pull style packages with: vale sync
Packages = Google, Microsoft

Vocab = Project

[*.{md,mdx}]
BasedOnStyles = Vale, Google, Microsoft

# Demote rules that fight technical docs; keep the load-bearing ones as errors.
Google.Headings = warning
Google.WordList = warning
Microsoft.Contractions = NO
Vale.Spelling = error

# Don't lint fenced code or frontmatter as prose.
BlockIgnores = (?s)^---\n.*?\n---
TokenIgnores = (\x60[^\x60]+\x60)
```

Project-specific terms (product names, APIs, accepted jargon) go in an accept list so spelling and term rules stop flagging them. Create `.github/styles/config/vocabularies/Project/accept.txt`:

```text
Volume
Diátaxis
lychee
markdownlint
[Ww]ebhook
HMAC
```

Run locally before pushing:

```bash
vale sync          # download Google + Microsoft packages (once / on config change)
vale docs/         # lint; exits non-zero on any error-level alert
```

`MinAlertLevel = suggestion` shows everything locally; CI should fail only on **error** (pass `--minAlertLevel=error` in the workflow) so style nits stay advisory while genuine defects block.

---

## 2. markdownlint — Markdown hygiene

[markdownlint-cli2](https://github.com/DavidAnson/markdownlint-cli2) enforces structural Markdown rules — most importantly **MD001** (heading levels increment by one, never skip) and **MD034** (no bare URLs), which directly back quality-bar points 6 and 10.

`.markdownlint-cli2.jsonc` (repo root):

```jsonc
{
  "config": {
    "default": true,
    "MD013": false,           // line length — prose wraps freely
    "MD033": { "allowed_elements": ["br", "img", "details", "summary"] },
    "MD041": false,           // first line need not be h1 — frontmatter precedes it
    "MD024": { "siblings_only": true }  // duplicate headings OK across sections
  },
  "globs": ["docs/**/*.md", "README.md"],
  "ignores": ["**/node_modules/**", "**/CHANGELOG.md"]
}
```

```bash
npx markdownlint-cli2 "docs/**/*.md" "README.md"   # exits non-zero on any violation
npx markdownlint-cli2 --fix "docs/**/*.md"          # auto-fix the mechanical ones
```

---

## 3. lychee — dead-link checking

[lychee](https://github.com/lycheeverse/lychee) is a fast async link checker for internal anchors, relative paths, and external URLs. Run it in CI **and** weekly on a schedule — external links rot with no commit to trigger a push build.

`lychee.toml` (repo root):

```toml
# Skip noisy or rate-limited hosts; treat these as informational.
exclude = [
  "^https://localhost",
  "^https://example\\.com",
  "linkedin\\.com",        # 999s bots
]
max_retries = 2
timeout = 20
accept = [200, 206, 429]    # 429 = alive but rate-limited; don't fail the build on it
# Verify in-page heading anchors, not just that the file exists.
include_fragments = true
```

```bash
lychee --config lychee.toml "docs/**/*.md" "README.md"
lychee --cache --config lychee.toml "docs/**/*.md"   # --cache to skip recently-OK URLs in CI
```

---

## 4. Doc tests — examples that cannot rot

Quality-bar point 3 ("examples tested, never invented") is enforced here: make every runnable snippet a test the build executes. Pick the harness per language; the principle is identical — **the example in the doc is the source the test runs**, so a sample cannot silently drift from the code.

| Language / source | Harness | How it runs |
|---|---|---|
| Rust | built-in `cargo test --doc` | Runs every ` ```rust ` block in `///` docs and `.md` (via `#[doc = include_str!(...)]`). |
| Rust books / guides | `mdbook test` | Compiles and runs every Rust code block in the book. |
| Python | `doctest` (`python -m doctest -v`) or `pytest --doctest-glob='*.md'` | Executes `>>>` interactive examples and Markdown blocks. |
| TypeScript / JS | `tsx` eval or `node --test` against extracted blocks | Type-check + run; see snippet below. |
| Go | built-in `go test` on `Example*` functions | `Output:` comment is asserted against stdout. |

TypeScript: extract fenced `ts` blocks and execute them with [tsx](https://github.com/privatenumber/tsx) so a wrong signature fails the build. Minimal extractor + runner:

```bash
# docs-test.sh — run every ```ts block in docs/ through tsx
set -euo pipefail
tmp="$(mktemp -d)"
awk '
  /^```ts$/      { f=1; n++; out=ENVIRON["tmp"] "/snippet" n ".ts"; next }
  /^```$/ && f   { f=0; next }
  f              { print > out }
' tmp="$tmp" docs/**/*.md
for f in "$tmp"/*.ts; do echo "→ $f"; npx tsx "$f"; done
```

Mark a block as illustrative-only (won't compile, e.g. shows an error) so the runner skips it — Rust uses ` ```ignore ` / ` ```no_run `; for the extractor above, fence such blocks as ` ```ts,ignore ` and add `&& $0 !~ /ignore/` to the open guard. Document the convention next to the script so the skip is intentional, never accidental.

When an example needs a real response or screenshot you cannot generate as text, do **not** invent it — capture it from the running app or leave the explicit TODO-capture placeholder (`00-method/quality-bar.md`, "Assets that cannot be generated as text").

---

## 5. Doc coverage — % of public surface documented

Coverage answers "what fraction of the public API/feature surface has docs?" and gates regressions. Use the language-native tool; set a floor and **fail under it**.

| Stack | Tool | Command |
|---|---|---|
| Python | [interrogate](https://github.com/econchick/interrogate) | `interrogate -v --fail-under 90 src/` |
| Rust | rustdoc coverage (nightly) | `cargo +nightly rustdoc -- -Z unstable-options --show-coverage` |
| TS/JS | [documentation](https://github.com/documentationjs/documentation) | `npx documentation lint src/**/*.ts` |
| Go | built-in | `go doc ./...` checked against an exported-symbol list |

`pyproject.toml` example for interrogate (ratchet the floor upward over time, never down):

```toml
[tool.interrogate]
fail-under = 90
ignore-init-method = true
ignore-magic = true
ignore-private = true
exclude = ["tests", "build"]
```

For products without an introspectable API (apps, sites), define coverage as **documented features ÷ shipped features** from a checklist in `docs/` and assert it in the same job — a thin custom script counting `status: published` docs against a feature manifest is enough to catch a feature shipping undocumented.

---

## The CI gate (GitHub Actions)

For normal projects, gate the **pull request**: docs cannot merge until all five pass. Make this a required status check on the default branch. Drop this at `.github/workflows/docs.yml`:

```yaml
name: docs
on:
  pull_request:
    paths: ["docs/**", "README.md", "**/*.rs", "**/*.py", "**/*.ts"]
  schedule:
    - cron: "0 6 * * 1"   # Monday 06:00 UTC — catch externally-rotted links
permissions:
  contents: read
jobs:
  prose:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: errata-ai/vale-action@v2
        with:
          files: docs/
          fail_on_error: true
          vale_flags: "--minAlertLevel=error"
  markdown:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: DavidAnson/markdownlint-cli2-action@v14
        with:
          globs: "docs/**/*.md README.md"
  links:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: lycheeverse/lychee-action@v2
        with:
          args: "--config lychee.toml --cache docs/**/*.md README.md"
          fail: true
  doctests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: cargo test --doc          # swap for your stack:
      # - run: python -m pytest --doctest-glob='*.md' docs/
      # - run: bash docs-test.sh       # the tsx extractor above
  coverage:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: pipx run interrogate -v --fail-under 90 src/
```

Each job is independent, so a contributor sees every failing gate at once, not one at a time. Pin action versions (shown) and review bumps — a docs gate is supply-chain surface too.

---

## Volume note: solo-dev, CI on push

Volume is a solo-developer project: there are **no pull requests** and the same five gates run **on push**, not on a PR. For Volume targets:

- Trigger on `push` to the working branch, not `pull_request`; keep the weekly `schedule` for link rot.
- **No** PR status checks, no required-reviewer gates, no "Edit on GitHub" reference — none of those exist in Volume's workflow (`AGENTS.md §0`).
- A failing gate files an **Airtable ticket**, not a GitHub Issue. When a doc test or link check breaks on push, the job's failure step should create/update the Airtable work item, not open an Issue.
- Docs are structured `collection_items`, not flat `.md` files (`00-method/content-model-and-frontmatter.md`). Run Vale/markdownlint/doctests against the **exported Markdown / extracted body RTP**, not against a `docs/` tree that doesn't exist — emit the body to a temp dir in the job, lint that, discard it.

```yaml
# Volume variant — replace the `on:` block above with:
on:
  push:
    branches: [main]
    paths: ["content/**", "**/*.ts"]
  schedule:
    - cron: "0 6 * * 1"
```

For everything below the trigger, the five jobs are identical to the standard gate.

---

## Rollout order

Adding all five at once on a legacy doc set buries the team in failures. Introduce them in this order, each non-blocking (warning) for one cycle before flipping to blocking:

1. **markdownlint** — mechanical, mostly auto-fixable; clears the noise floor first.
2. **lychee** — high-signal, near-zero false positives once `exclude` is tuned.
3. **Vale** — start with errors-only (`--minAlertLevel=error`); ratchet to warnings later.
4. **Doc tests** — once examples are stabilized; this is the gate that proves the docs are true.
5. **Coverage** — set the floor at the *current* measured percentage, then ratchet upward; never lower it to make a build pass.
