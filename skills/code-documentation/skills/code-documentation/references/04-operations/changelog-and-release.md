# Changelogs, release notes, and migration guides

Three artifacts, three jobs, three docs — **never one blended file**. The changelog is a *reference* (what changed, by version, for someone diffing). Release notes are an *explanation/announcement* (why this release matters, for the person deciding to upgrade). A migration guide is a *how-to* (the exact steps to cross a breaking change). They have different audiences and different modes; keep them separate (`diataxis.md`, purity rule).

## Contents

- [Pick the artifact](#pick-the-artifact) — which of the three, in 10 seconds
- [SemVer: what the version number promises](#semver-what-the-version-number-promises)
- [The changelog (Keep a Changelog)](#the-changelog-keep-a-changelog) — format, rules, copy-ready template
- [Conventional Commits → automated changelog](#conventional-commits--automated-changelog)
- [Release notes (the narrative)](#release-notes-the-narrative) — different doc, different reader
- [Migration / upgrade guides](#migration--upgrade-guides) — breaking changes, before/after, codemods
- [Grounding in real commits and tags](#grounding-in-real-commits-and-tags)
- [Volume target](#volume-target) — `volume:changelog-entry`, no PR/Issue links

## Pick the artifact

| Reader's job | Artifact | Mode | Lives in |
|---|---|---|---|
| "What changed in 2.4.0?" (scanning, diffing) | **Changelog** | Reference | `CHANGELOG.md` (root) |
| "Should I upgrade, and what's exciting?" | **Release notes** | Explanation | release page / blog / GitHub Release body |
| "How do I move my code from 1.x to 2.0?" | **Migration guide** | How-to | `docs/migrations/v2.md` |

A single release can produce all three. Write each to its own reader; cross-link, do not merge.

## SemVer: what the version number promises

Given `MAJOR.MINOR.PATCH` (e.g. `2.4.1`):

- **MAJOR** — incompatible API changes (a breaking change). MUST ship a migration guide.
- **MINOR** — backward-compatible new functionality.
- **PATCH** — backward-compatible bug fixes.

Pre-release suffixes: `2.0.0-rc.1`, `2.0.0-beta.2`. Build metadata: `2.0.0+20260607`. `0.y.z` is initial development — anything may change; many tools treat a `0.x` minor bump as potentially breaking. The changelog's *category* of change (Added/Changed/Removed/…) must agree with the version bump: a `Removed` entry in a PATCH release is a defect.

## The changelog (Keep a Changelog)

Rules (Keep a Changelog 1.1.0 + SemVer):

- Changelogs are **for humans**, not a raw `git log` dump.
- One entry per *notable* change, written as a past-tense sentence describing the effect on the user — not the commit subject.
- **`## [Unreleased]` stays at the top**, accumulating changes between releases; on release, rename it to the version + date and start a fresh `Unreleased`.
- Group entries under the six canonical categories **in this fixed order**, omitting empty ones: **Added, Changed, Deprecated, Removed, Fixed, Security**.
- Dates are ISO 8601 (`YYYY-MM-DD`). Newest version first.
- Link each version heading to its compare/diff view at the bottom.
- `yanked` releases: mark the heading `## [1.4.2] - 2026-05-01 [YANKED]`.

Copy-ready template — replace bracketed placeholders, delete unused categories:

```markdown
# Changelog

All notable changes to this project are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Webhook delivery retries with exponential backoff.

## [2.4.0] - 2026-06-07

### Added
- `POST /v2/exports` endpoint to request a bulk data export.
- `--format json` flag on `app report`.

### Changed
- `createClient()` now defaults `timeout` to 5000 ms (was 3000 ms).

### Deprecated
- `app login --token`; use `app auth login` instead. Removed in 3.0.0.

### Removed
- The undocumented `legacyMode` option.

### Fixed
- Race condition that duplicated webhook deliveries under high load.

### Security
- Patched timing side-channel in HMAC signature comparison (CVE-2026-XXXXX).

[Unreleased]: https://github.com/acme/app/compare/v2.4.0...HEAD
[2.4.0]: https://github.com/acme/app/compare/v2.3.1...v2.4.0
```

Category guide — pick exactly one per entry:

| Category | Use for | SemVer floor |
|---|---|---|
| **Added** | new features | MINOR |
| **Changed** | changes to existing behavior | MINOR (MAJOR if breaking) |
| **Deprecated** | soon-to-be-removed features (still work) | MINOR |
| **Removed** | features deleted this release | MAJOR |
| **Fixed** | bug fixes | PATCH |
| **Security** | vulnerability fixes — always call out, even in a PATCH | PATCH |

## Conventional Commits → automated changelog

[Conventional Commits](https://www.conventionalcommits.org/) make the changelog generable instead of hand-curated. Commit subjects follow `type(scope): description`; a `!` or a `BREAKING CHANGE:` footer marks an incompatible change.

```text
feat(webhooks): add delivery retries with backoff
fix(auth): prevent token refresh race condition
feat(client)!: change default timeout to 5000ms

BREAKING CHANGE: createClient() default timeout is now 5000ms, not 3000ms.
```

Type → changelog category → SemVer bump:

| Commit `type` | Changelog category | Bump |
|---|---|---|
| `feat` | Added | MINOR |
| `fix` | Fixed | PATCH |
| `perf` / `refactor` (user-visible) | Changed | PATCH–MINOR |
| `feat!` / any `BREAKING CHANGE:` | Changed / Removed | MAJOR |
| `docs` / `test` / `chore` / `ci` / `build` / `style` | usually omitted (not user-facing) | none |

Generation tools read these and emit the changelog + bump the version. Match the tool to the ecosystem; verify the version is on `PATH` before claiming it works:

```bash
# JS/TS monorepos — changesets (per-change markdown, accumulates, then versions)
npx changeset            # author a change entry interactively
npx changeset version    # consume entries, bump versions, update CHANGELOG.md

# Conventional-Commits-driven, multi-ecosystem
npx conventional-changelog -p angular -i CHANGELOG.md -s
# release-please v4+ runs as a GitHub Action, not a CLI command
# see: https://github.com/googleapis/release-please-action for the Action-based workflow

# Rust
cargo install git-cliff && git cliff -o CHANGELOG.md

# Python
pip install commitizen && cz changelog
```

Generated changelogs are a draft, not the deliverable: **edit the prose** so each entry describes the user-visible effect (Keep a Changelog rule), drop noise (`chore:` churn), and merge duplicate entries. Mark the file as generated and note the tool in a comment so a maintainer does not hand-edit what the next run overwrites.

## Release notes (the narrative)

Release notes are **not** the changelog. The changelog answers "what changed" for someone already upgrading; release notes answer "why should I care, and what should I do" for someone deciding. Different reader, so a different doc and mode (Explanation, occasionally a How-to for the upgrade path). Cross-link to the changelog for the exhaustive list — never paste it in.

Structure (lead with value, not a category dump):

```markdown
# Acme 2.4.0 — Faster exports, safer webhooks

_Released 2026-06-07_

## Highlights
Bulk exports are now a single API call, and webhook deliveries retry
automatically — no more lost events during upstream blips.

## Bulk data export
Request a full export with one call to `POST /v2/exports` instead of paging
through `/v2/records`. [See the export guide](../guides/bulk-export.md).

## Upgrading
This is a minor release; no code changes required. The only behavior change:
`createClient()` now defaults `timeout` to 5000 ms.
See the [full changelog](../../CHANGELOG.md#240---2026-06-07).

## Thanks
To everyone who reported the duplicate-delivery bug.
```

Rules: write for the reader's benefit, not the implementation; quote real feature/endpoint names verbatim (i18n + truth); link out for the long tail; a MAJOR release's notes MUST link the migration guide prominently. For visual proof (a new UI), capture a real screenshot per `quality-bar.md` — never invent one.

## Migration / upgrade guides

A migration guide is a **how-to** (one mode): the reader has a goal — "get my code onto the new MAJOR" — and wants a reliable, ordered recipe. Required whenever a release removes or breaks anything. One guide per breaking version (`v2.md`, `v3.md`).

Each breaking change gets a **before → after** pair so the reader can pattern-match against their own code:

```markdown
---
title: "Migrate from 1.x to 2.0"
slug: migrate-1x-to-2x
summary: "Upgrade your integration across the 2.0 breaking changes: client options and the removed legacy mode."
audience: developer
diataxis: how-to
section: migrations
order: 20
status: published
tags: [migration, breaking-change, v2]
related: [changelog-and-release]
version: "2.0"
last_reviewed: 2026-06-07
owner: platform-team
---

## Before you start
- You are on 1.x and want to move to 2.0.
- Estimated effort: ~15 minutes for a typical integration.
- Back up or branch before you begin.

## 1. Update the dependency
`npm install @acme/client@^2.0.0`

## 2. Rename the `legacyMode` option (removed)
The `legacyMode` flag is gone; the new behavior is always on.

**Before (1.x):**
```ts
const client = createClient({ apiKey, legacyMode: true });
```
**After (2.0):**
```ts
const client = createClient({ apiKey });
```

## 3. Account for the new default timeout
`timeout` now defaults to 5000 ms. If you relied on the old 3000 ms,
set it explicitly: `createClient({ apiKey, timeout: 3000 })`.

## 4. Run the codemod (optional)
We ship a codemod for the `legacyMode` removal:
`npx @acme/codemods v2-remove-legacy-mode ./src`

## Verify
Run your test suite, then `app doctor --check-version` — it reports `2.0.0` and no deprecated calls.
```

Migration-guide checklist:
- Every breaking change from the MAJOR's `Removed`/`Changed` (breaking) entries appears, in upgrade order.
- Each has a real, tested before/after — copied from the codebase, not invented.
- Codemods are listed only if they exist and run; otherwise omit (no fictional tooling).
- A final **Verify** step gives an observable success check.
- Deprecations announced in the prior MINOR are restated, with the version they were removed.

## Grounding in real commits and tags

Never hand-write a changelog from memory. Read the actual history:

```bash
git log --oneline v2.3.1..HEAD          # commits since the last tag
git tag --sort=-creatordate | head -5   # recent versions, for ordering
git diff v2.3.1..HEAD -- src/           # what actually changed, to verify categories
```

Map each notable commit to one category; reconcile the version bump against the highest-severity change (a single breaking change forces MAJOR regardless of how many `feat`s shipped). If a "Removed" or "Changed (breaking)" entry exists, confirm a migration guide is linked before release. CVE numbers and dates are facts — verify them, never approximate.

## Volume target

When `--site volume`, a changelog entry is a `volume:changelog-entry` `collection_items` row, not a Markdown file (`content-model-and-frontmatter.md` §5). Honor Volume's solo-dev rules (`AGENTS.md §0`):

- **No PR or GitHub-Issue links** anywhere in entries, release notes, or migration guides. There is no `pr_link` field — its absence is intentional. Reference work via **Airtable** tickets or a generic public reference URL (a docs page, a CVE record), never an Issue/PR URL.
- **No "Edit on GitHub"** footer.
- Version compare links (`v2.3.1...v2.4.0`) are GitHub affordances — drop them for Volume; link to the prior changelog entry's slug instead.
- Validate field ids against the **landed** `collection_schemas` migration before emitting `metadata` keys (`content-model-and-frontmatter.md` §4); emit only declared fields, and ticket any schema gap in Airtable rather than writing keys that silently vanish.

A changelog entry serialized for `volume:changelog-entry` (one row per released version; body holds the categorized list as RTP):

```jsonc
{
  "schemaId": "volume:changelog-entry",
  "items": [
    {
      "title": "2.4.0",
      "slug": "v2-4-0",
      "tags": ["changelog", "minor"],
      "featured": false,
      "values": {
        "version": "2.4.0",
        "released_at": "2026-06-07",
        "body": { "type": "doc", "content": [ /* Added/Changed/… as headings + lists (RTP) */ ] }
      }
    }
  ]
}
```

Confirm `released_at` (or the equivalent date field) and `body` are field ids the landed schema actually declares before relying on them; if not, encode the date in `tags` and surface the gap as an Airtable ticket.
