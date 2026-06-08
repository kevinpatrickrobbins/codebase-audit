# Docs for machines: llms.txt, AGENTS.md, and RAG-ready pages

The reader here is a model: a retrieval pipeline, a web-browsing assistant, or a coding agent operating in the repo. It has no patience for narrative, a small context window, and no way to ask a follow-up. Write so **both humans and models** can consume the same source — never a hidden machine-only fork that drifts from the docs people read.

Three artifacts, three jobs. Pick by what the machine needs to do.

## Contents

- [Pick the artifact](#pick-the-artifact)
- [1. The llms.txt standard](#1-the-llmstxt-standard) — root discovery file + `/llms-full.txt`
- [2. AGENTS.md / CLAUDE.md](#2-agentsmd--claudemd) — the coding-agent operating manual
- [3. RAG-ready page structure](#3-rag-ready-page-structure) — chunkable, front-loaded, stable anchors
- [4. The cross-cutting principle](#4-the-cross-cutting-principle)
- [Verify before done](#verify-before-done)

## Pick the artifact

| The machine needs to… | Artifact | Lives at | Diátaxis |
|---|---|---|---|
| Discover and navigate your docs at inference time | `/llms.txt` (+ `/llms-full.txt`) | site root | reference |
| Build, test, and modify code in this repo | `AGENTS.md` (+ `CLAUDE.md`) | repo root | how-to |
| Retrieve a precise answer from a chunked corpus | RAG-ready page structure | every doc | (the doc's own mode) |

These compose: `AGENTS.md` and your RAG pages are *generated/authored content*; `/llms.txt` is the *index* that points a model at them. Generate the index from the pages — never hand-maintain a second copy of the facts (single source of truth, see `content-model-and-frontmatter.md`).

---

## 1. The llms.txt standard

`/llms.txt` is a Markdown file at the site root that gives a model a curated, link-first map of your documentation — the machine-readable counterpart to `robots.txt` and `sitemap.xml`, but for *meaning*, not crawling. A model fetches it, reads the summary, and follows only the links relevant to the query instead of scraping nav-bar-and-footer HTML.

### Format (exact, ordered)

1. **One H1** — the project/site name. The only H1 in the file.
2. **One blockquote** — a short summary with the key facts a reader needs to understand everything else.
3. *(Optional)* zero or more prose paragraphs / lists giving orientation — **no headings**, just context.
4. **H2 sections** — each a named list of links. Every list item is `[title](url): one-line description`.
5. *(Optional)* an H2 named exactly **`## Optional`** — links a model may skip when its context budget is tight. This name is reserved and load-bearing; tools treat it as droppable.

### `/llms.txt` template

```markdown
# Acme API

> Acme is a payments API for marketplaces. These docs cover authentication,
> the REST resources, webhooks, and the official SDKs. All examples target
> API version 2.4.

Read the quickstart first if you are integrating from scratch. Reference pages
are the source of truth for request and response shapes.

## Docs

- [Quickstart](https://docs.acme.dev/quickstart): Create a key and make your first charge in 10 minutes.
- [Authentication](https://docs.acme.dev/auth): API keys, scopes, and OAuth for connected accounts.
- [Webhooks](https://docs.acme.dev/webhooks): Event types, delivery, retries, and signature verification.

## API reference

- [Charges](https://docs.acme.dev/api/charges): Create, capture, refund, and list charges.
- [Customers](https://docs.acme.dev/api/customers): Store and reuse payment methods.

## Optional

- [Changelog](https://docs.acme.dev/changelog): Dated, versioned API changes.
- [Brand assets](https://docs.acme.dev/brand): Logos and usage terms.
```

Rules that make or break it:
- **Curate, don't dump.** Link the pages a model should read to answer real questions; omit marketing and duplicate routes. A focused 30-link file beats a 300-link mirror of the sitemap.
- **Descriptions are for the model.** Each `: description` states what the page answers, so the model can route without fetching. Treat it like the `summary` frontmatter field — and ideally generate it from that field.
- **Absolute URLs.** A model fetches `/llms.txt` out of context; relative links are unresolvable.
- **Stable link targets.** These URLs are an API. Don't churn slugs; redirect if you must move a page.

### `/llms-full.txt` — the whole corpus inline

`/llms.txt` is an *index of links*; `/llms-full.txt` is the **full text of every linked doc concatenated into one file**, so a model ingests the entire corpus in a single fetch with no follow-up requests. Use it when the docs are small enough to fit a context window and you want zero-round-trip ingestion.

- Same H1 + blockquote header, then each doc's full Markdown in sequence, separated by a clear delimiter (an H2 per doc or a `---` rule).
- **Generate it, never hand-write it.** It is a build artifact — concatenate the source pages at publish time so it cannot drift from them. A stale `/llms-full.txt` is worse than none.
- Keep code fences and headings intact; a model parses structure from them.

```markdown
# Acme API — full documentation

> Full text of the Acme API docs, concatenated for single-fetch ingestion.
> Generated from source on build; do not edit by hand.

---

## Quickstart
<full markdown of the quickstart page>

---

## Authentication
<full markdown of the auth page>
```

> Note (`--site volume`): emit `/llms.txt` and `/llms-full.txt` as generated build outputs from the published `collection_items`, not as hand-edited rows. Any follow-up (e.g. "regenerate on publish") is an Airtable ticket, not a GitHub issue. No "Edit on GitHub" footer in either file.

---

## 2. AGENTS.md / CLAUDE.md

`AGENTS.md` is the **operating manual a coding agent reads before touching the repo**: how to build, test, and run; the conventions to follow; the traps to avoid. It is a how-to, not an essay — every line should change what the agent *does*. `CLAUDE.md` is the Claude-Code-specific equivalent; keep one canonical file and have the other re-export it (`CLAUDE.md` → `@AGENTS.md`) so the two never diverge.

What an agent actually needs, in priority order: **exact commands** (copy-pasteable, from repo root) → **conventions** (so its diffs match the house style) → **gotchas** (the non-obvious traps that waste a run) → **do/don't** (hard boundaries). Skip prose a human already knows from the README; this file earns its place by being *operational*.

### `AGENTS.md` template

```markdown
# AGENTS.md

Operating manual for AI coding agents in this repo. Read this before editing.
Human contributors: see `README.md` and `CONTRIBUTING.md`.

## Setup

- Install: `pnpm install` (Node 20+, pnpm 9+ — `.nvmrc` pins the version).
- Env: copy `.env.example` to `.env.local`; never commit secrets.

## Build / test / run

- Dev server: `pnpm dev` (http://localhost:3000).
- Typecheck: `pnpm typecheck` — must pass before any commit.
- Lint: `pnpm lint` (autofix: `pnpm lint --fix`).
- Test: `pnpm test`; one file: `pnpm test path/to/file.test.ts`.
- Build: `pnpm build`. The build must be green before opening a PR.

## Conventions

- TypeScript strict; no `any` (use `unknown` + a narrow).
- Components in `src/components/<Name>/`; co-locate tests as `*.test.tsx`.
- Imports: absolute from `@/`, sorted by the lint rule — don't reorder by hand.
- Commits: Conventional Commits (`feat:`, `fix:`, `chore:`).

## Gotchas

- `pnpm dev` needs Postgres on :5432 — run `pnpm db:up` (Docker) first.
- Generated files in `src/gen/` are overwritten by `pnpm codegen`; edit the
  `.graphql` source, not the output.
- Tests use a real DB; run `pnpm db:reset` if they fail with stale fixtures.

## Do / Don't

- DO run `pnpm typecheck && pnpm test` before declaring a task done.
- DO keep changes scoped to the task; surface unrelated issues, don't fix them.
- DON'T edit `pnpm-lock.yaml` by hand; let the package manager write it.
- DON'T add a dependency without checking it isn't already in the workspace.
```

### `CLAUDE.md` re-export

```markdown
# CLAUDE.md

@AGENTS.md

<!-- Claude-Code-specific notes below; keep build/test/conventions in AGENTS.md only. -->
```

Rules:
- **Every command is tested.** Run each one from a clean checkout; an `AGENTS.md` command that fails is the same defect class as an invented API signature (see `source-of-truth.md`). Paste the real command, real flags, real script names from `package.json`/`Makefile`/`justfile`.
- **Commands over prose.** "Run the tests with `pnpm test`" beats a paragraph about the testing philosophy.
- **Gotchas are the highest-value section.** They encode the tribal knowledge that turns a wasted agent run into a clean one — the port that must be free, the generated file not to edit, the order steps must run in.
- **Scope discipline belongs here.** A "Do/Don't" line telling the agent to stay in scope and surface (not fix) tangential issues is one of the most useful things this file can carry.
- **Keep it short and current.** This file is loaded into context on every run — bloat costs tokens on every task. Prune dead commands when the build changes; `last_reviewed` discipline applies even though this file lives at repo root, not in `docs/`.

---

## 3. RAG-ready page structure

A retrieval system splits your docs into **chunks**, embeds each, and feeds the top matches to a model that answers *from those chunks alone* — usually without the surrounding page. Author so a single retrieved chunk stands on its own.

- **Self-contained sections.** Each H2/H3 section answers one question without depending on a paragraph three sections up. Resolve pronouns and "as mentioned above" into explicit nouns — the model may never see "above."
- **Semantic headings.** The heading states the question or task in the reader's words ("Verify a webhook signature", not "Step 3"). Headings are strong retrieval signals and become the chunk's title.
- **Chunkable lengths.** Keep sections roughly 150–400 words — one coherent idea per chunk. A 2,000-word section under one heading retrieves as a blurry single chunk; split it. A one-line section retrieves as noise; merge it.
- **Front-loaded context.** Put the answer and the key facts in the first sentence of each section; lead with the conclusion, then elaborate. Retrieval and re-ranking weight the opening; a section that buries its point under three sentences of preamble scores worse and may be truncated.
- **Stable anchors.** Heading slugs become deep-link targets and citation anchors. Keep them stable across edits (don't rename "Verify a signature" to "Signature verification" casually) so citations and `related[]` links don't rot.
- **Self-describing code blocks.** Tag every fence with its language and keep the command/signature complete inside the block — a retrieved code chunk carries no surrounding prose to explain it.
- **No meaning trapped in images.** A model can't read a screenshot. State the fact in text; keep diagrams as text source (Mermaid/PlantUML) so they're parseable. Alt text carries the meaning (also WCAG 2.2 — see `quality-bar.md`).

### Structured metadata for retrieval

The **canonical frontmatter** (`content-model-and-frontmatter.md`) *is* the retrieval metadata — it does double duty for humans and machines:

- `summary` → the chunk header a model reads first and the snippet a retriever ranks; write it as the page's standalone abstract.
- `audience` + `diataxis` → metadata filters so a "how-to for developers" query never retrieves an "explanation for operators."
- `tags` → faceted retrieval and related-doc surfacing.
- `version` + `last_reviewed` → let a pipeline prefer current docs and drop stale ones.
- `slug` / `canonical_url` → the stable citation target the model cites back.

One emerging convention worth adding for high-value pages: a short **TL;DR / key-facts block** immediately under the H1 (or a `key_facts` list in frontmatter). It gives both a skimming human and a retriever a dense, quotable answer up front — the same GEO (generative-engine optimization) move as front-loading sections. See `web-metadata/references/geo-metadata` if the project uses it.

---

## 4. The cross-cutting principle

**Write once so both humans and models can consume it.** Do not maintain a secret machine-only fork of the truth — it drifts, and the drift is invisible until a model confidently answers from the stale copy. Instead:

- Generate `/llms.txt`, `/llms-full.txt`, and any retrieval index from the *same* published pages humans read.
- Make `AGENTS.md` the operating manual humans onboarding to the repo also benefit from.
- Let the canonical frontmatter serve people (nav, search, social) and machines (filters, chunk headers, citations) from one field set.

Structure that helps a model — front-loaded answers, semantic headings, self-contained sections, exact commands — is the same structure that helps a hurried human skim. There is no trade-off to manage; do the structured thing once.

## Verify before done

- [ ] `/llms.txt`: exactly one H1, one blockquote, H2 link sections, absolute URLs, every link has a description; `## Optional` used only for skippable links.
- [ ] `/llms-full.txt` (if present) is generated from source, not hand-edited, and not stale.
- [ ] `AGENTS.md`: every build/test/run command run from a clean checkout and passes; gotchas and do/don't present; `CLAUDE.md` re-exports rather than duplicates.
- [ ] RAG pages: sections self-contained and front-loaded; headings semantic; anchors stable; code fences language-tagged; no meaning trapped in images.
- [ ] Canonical frontmatter complete and accurate (`summary`, `audience`, `diataxis`, `tags`, `version`, `last_reviewed`, `owner`).
- [ ] No machine-only fork of facts — every machine artifact generated from or consistent with the human-readable source.
- [ ] (`--site volume`) machine files are build artifacts from `collection_items`; follow-ups ticketed in Airtable; no GitHub/PR/"Edit on GitHub" references.
