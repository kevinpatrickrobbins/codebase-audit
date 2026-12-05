# Write a README that works as the front door

The README is the one doc everyone reads first and most read *only*. Two readers arrive at once: an **evaluator** deciding "is this worth my time?" in under a minute, and a **new contributor** asking "how do I run it?". Serve both above the fold, then route everyone else out to the real docs. The README is a **hub, not a manual** — its job is to orient and link, not to teach the whole system.

## Contents

- [The above-the-fold rule](#the-above-the-fold-rule)
- [Canonical section order](#canonical-section-order)
- [README vs links-out (hub, not manual)](#readme-vs-links-out-hub-not-manual)
- [The cross-mode exception to purity](#the-cross-mode-exception-to-purity)
- [Quickstart: the load-bearing section](#quickstart-the-load-bearing-section)
- [Configuration table](#configuration-table)
- [Badges](#badges)
- [Copy-ready README template](#copy-ready-readme-template)
- [Verification checklist](#verification-checklist)

## The above-the-fold rule

Everything that decides "stay or go" must fit in the **first screen** (~the first 50 lines, no scrolling on a laptop): **project name → one-line value proposition → quickstart**. An evaluator who scrolls to find what the project *is* has already half-left; a contributor who can't find the install command in the first screen assumes it's hard.

- **Name** is the H1, matching the repo/package name exactly.
- **One-line value prop** is one sentence answering "what is this and who is it for?" — no marketing, no "blazingly fast", a plain statement of the job it does.
- **Quickstart** is the shortest tested path from clone to a visible result. If it doesn't fit above the fold, it's too long — move depth to install/usage and keep the 60-second happy path up top.

## Canonical section order

Standard-Readme aligned. Keep this order; omit a section only when it genuinely doesn't apply (say why in your head, not in the file).

| # | Section | Purpose | Length target |
|---|---|---|---|
| 1 | **Title (H1)** | Exact project name | 1 line |
| 2 | **Badges** | Build, version, coverage, license — machine-checkable status | 1 line |
| 3 | **One-liner** | The value prop sentence | 1–2 lines |
| 4 | **Quickstart** | Clone → run → see a result, tested | ≤ 15 lines |
| 5 | **Install** | Prereqs + full install for each supported platform/method | as needed |
| 6 | **Usage** | The 2–3 most common real tasks, each a short tested example | as needed |
| 7 | **Configuration** | Options table (env vars, flags, file keys) — see [below](#configuration-table) | a table |
| 8 | **Links to deeper docs** | Hub rail: full reference, guides, architecture, API | a list |
| 9 | **Contributing** | How to propose a change; link to CONTRIBUTING.md | short + link |
| 10 | **License** | SPDX identifier + link to LICENSE | 1 line |

Optional, in this slot order when present: **Table of contents** (only if the README exceeds ~2 screens), **Security** (how to report a vuln — link to SECURITY.md), **Maintainers / Acknowledgements**, **FAQ** (link out if it grows past ~5 entries).

## README vs links-out (hub, not manual)

The single discipline that keeps a README healthy: **decide for every fact whether it lives here or is linked**. Duplicated facts drift; the README is the most-forked, least-reviewed file, so duplication here rots fastest.

| Belongs IN the README | Lives elsewhere — link to it |
|---|---|
| Name, one-liner, badges | Full feature list / capabilities matrix → docs site |
| The single quickstart happy path | Step-by-step tutorials → `02-user/onboarding-and-tutorials` |
| Minimal install + prereqs | Per-platform install edge cases → install guide |
| 2–3 canonical usage examples | Complete how-to catalog → how-to section |
| A configuration *summary* table | Exhaustive config reference → `config-and-deployment` |
| Pointers to deeper docs | Full API reference → `api-reference` / generated docstrings |
| Contributing in one paragraph | Full process, DCO, style → `CONTRIBUTING.md` |
| License identifier | License text → `LICENSE` |
| How to report a vulnerability (1 line) | Disclosure policy → `SECURITY.md` |

Rule of thumb: if a section wants a third subsection, it wants to be its own doc — replace it with a one-line summary plus a link. **Never retype a version number, signature, env-var default, or limit that already lives in code or another doc** (quality bar point 5) — link instead.

## The cross-mode exception to purity

The purity rule (`00-method/diataxis.md`) says one Diátaxis mode per doc. The README is the deliberate, *only* exception: it necessarily spans modes — quickstart is **tutorial-shaped**, usage is **how-to**, configuration is **reference**, the value-prop and "why" are **explanation**. Resolve this by keeping each **section internally pure and short**, then linking out to the full doc in that mode. The README hosts a *teaser* of each mode and owns none of them in depth. If any section starts teaching, enumerating exhaustively, or arguing — it has outgrown the hub; cut it to a summary and link to the real doc.

## Quickstart: the load-bearing section

This is the section most often broken and most consequential. Treat it as a tested artifact, not prose.

- **Start from a clean state** the reader actually has — a fresh clone or a fresh install, nothing assumed pre-built.
- **Every command runs as written**, in order, copy-pasted, on a clean machine. Run them yourself before shipping (quality bar point 3 — examples tested, never invented).
- **End on a visible result** — a URL that returns something, a printed line, a created file. State the expected output so the reader knows it worked.
- **Pin the toolchain** if it matters (`node >= 20`, `python >= 3.11`) — and pin it once, here or in install, never both.

```bash
# Quickstart — tested 2026-06-07 on a clean clone, node 20.11
git clone https://github.com/acme/widget.git
cd widget
npm install
npm run dev
# → server on http://localhost:3000 ; open it and you should see the dashboard
```

## Configuration table

Summarize options as a table — name, type, default, and what it controls. Keep it to the options a reader sets in the first week; link the exhaustive list to the config reference. Defaults must match the code (cross-link or generate; never hand-copy a default that will drift).

```markdown
| Variable | Type | Default | Description |
|---|---|---|---|
| `PORT` | number | `3000` | HTTP port the server binds to. |
| `DATABASE_URL` | string | — (required) | Postgres connection string. |
| `LOG_LEVEL` | enum | `info` | One of `debug`, `info`, `warn`, `error`. |
| `CACHE_TTL` | number (s) | `300` | Response cache lifetime; `0` disables caching. |

Full reference: [Configuration & deployment](./docs/config-and-deployment.md).
```

## Badges

One line of badges, machine-checkable, in this order: **build status → released version → coverage → license**. Each links to its source (CI run, registry page, license file). Skip vanity badges. If a badge can't reflect real status (no CI yet), omit it rather than show a fake "passing" — an invented status badge is a fabricated asset (quality bar point 3).

```markdown
[![CI](https://github.com/acme/widget/actions/workflows/ci.yml/badge.svg)](https://github.com/acme/widget/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@acme/widget.svg)](https://www.npmjs.com/package/@acme/widget)
[![coverage](https://codecov.io/gh/acme/widget/branch/main/graph/badge.svg)](https://codecov.io/gh/acme/widget)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
```

## Copy-ready README template

Fill every brace; delete sections that don't apply. The frontmatter is the canonical set from `00-method/content-model-and-frontmatter.md` — `audience: evaluator` is the primary reader (the new contributor is served by the same above-the-fold content).

```markdown
---
title: "Widget"
slug: readme
summary: "A self-hostable webhook router that fans one inbound event out to many endpoints with retries and signing."
audience: evaluator
diataxis: how-to
section: root
order: 0
status: published
tags: [webhooks, router, self-hosted]
related: [api-reference, getting-started, config-and-deployment]
version: "2.4"
last_reviewed: 2026-06-07
owner: platform-team
seo:
  title: "Widget — self-hosted webhook router"
  description: "Fan one inbound webhook out to many endpoints with retries and HMAC signing. Self-hostable, MIT-licensed."
  canonical_url: "https://github.com/acme/widget"
---

# Widget

[![CI](https://github.com/acme/widget/actions/workflows/ci.yml/badge.svg)](https://github.com/acme/widget/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@acme/widget.svg)](https://www.npmjs.com/package/@acme/widget)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

Self-hostable webhook router that fans one inbound event out to many endpoints, with automatic retries and HMAC request signing.

## Quickstart

```bash
git clone https://github.com/acme/widget.git
cd widget && npm install
cp .env.example .env        # set DATABASE_URL
npm run dev
# → http://localhost:3000 ; POST a test event:
curl -X POST http://localhost:3000/ingest -d '{"type":"ping"}'
# → {"routed":1,"status":"ok"}
```

## Install

**Prerequisites:** Node 20+, Postgres 14+.

```bash
npm install @acme/widget          # as a library
# or run the container:
docker run -e DATABASE_URL=... -p 3000:3000 ghcr.io/acme/widget:2.4
```

## Usage

Route an inbound event to two endpoints:

```bash
widget routes add --match "type=invoice.*" --to https://billing.internal/hook
widget routes add --match "type=invoice.*" --to https://audit.internal/hook
widget serve
```

See [more guides](./docs/) for filtering, signing, and dead-letter handling.

## Configuration

| Variable | Type | Default | Description |
|---|---|---|---|
| `PORT` | number | `3000` | HTTP port. |
| `DATABASE_URL` | string | — (required) | Postgres connection string. |
| `RETRY_MAX` | number | `3` | Max delivery attempts before dead-letter. |
| `SIGNING_SECRET` | string | — | Enables HMAC signing when set. |

Full reference: [Configuration & deployment](./docs/config-and-deployment.md).

## Documentation

- [Getting started](./docs/getting-started.md) — first integration, end to end
- [API reference](./docs/api-reference.md) — endpoints, payloads, errors
- [Architecture](./docs/architecture.md) — how routing and retries work

## Contributing

Issues and pull requests welcome. Read [CONTRIBUTING.md](./CONTRIBUTING.md) for the
dev setup, branch workflow, and review process. Report vulnerabilities per [SECURITY.md](./SECURITY.md).

## License

[MIT](./LICENSE) © Acme, Inc.
```

## `--site volume` variant

When the target is Volume, the README is the docs collection's landing item, not a repo file. Honor Volume's solo-dev rules (`content-model-and-frontmatter.md` §7): **remove the Contributing-via-PR and "report an Issue" lines** — there are no pull requests or GitHub Issues. Replace the Contributing section with a short "How this is maintained" note; out-of-scope follow-ups become **Airtable tickets**, not Issues. Drop the GitHub-actions CI badge unless the project truly runs GitHub CI. No "Edit on GitHub" footer. The body serializes to a `volume:doc-page` item per the content-model mapping.

## Verification checklist

Run before declaring the README done (subset of `00-method/quality-bar.md` tuned for the front door):

```text
ABOVE THE FOLD
[ ] Name, one-line value prop, and quickstart all visible in the first screen
[ ] Value prop states what it is + who it's for; no marketing filler

QUICKSTART (load-bearing)
[ ] Every command run on a clean clone, in order, copy-pasted — tested today
[ ] Ends on a stated, visible result; toolchain pinned where it matters

HUB DISCIPLINE
[ ] No section teaches/enumerates/argues in depth — each is a summary + link
[ ] No retyped version, default, signature, or limit (linked or generated instead)
[ ] Links-out rail present and every link resolves

SECTIONS & META
[ ] Canonical order: title, badges, one-liner, quickstart, install, usage, config, links, contributing, license
[ ] Configuration is a table; defaults match code
[ ] Badges reflect real status (none invented); each links to its source
[ ] Canonical frontmatter complete; audience = evaluator; last_reviewed = today
[ ] --site volume: no PR/Issues/"Edit on GitHub"; Airtable for follow-ups
```
