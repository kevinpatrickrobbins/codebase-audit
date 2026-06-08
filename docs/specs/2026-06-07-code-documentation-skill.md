# Spec: `code-documentation` skill (rebuild) — v2

- **Date:** 2026-06-07 (v2 supersedes v1 same-day)
- **Status:** Draft — design approved; building
- **Replaces:** the deleted `wshobson/agents` reference-card skill
- **Invocation:** slash command only (`/code-documentation`). No auto-trigger.
- **External dependency:** Volume's `volume:doc-*` schema enrichment + `callout` rich-text node are being implemented by a separate agent in `C:\dev\SaaS\volume`. This skill is authored against the **agreed SOTA schema** (below); the `--site volume` field mapping is finalized/reconciled against the landed migration — NOT against §29 as-written.

---

## 1. Purpose

A single, self-contained skill that produces **first-class documentation for any audience across the full doc lifecycle** — authoring, generating from a codebase, auditing, and maintaining. A **decision engine, not a template dump**: it teaches *how to think* about a doc (audience → job → Diátaxis mode → source of truth) before applying a format. Templates live in `references/`, loaded on demand.

### Non-goals

- **No site scaffolding** — authors/places pages into an existing site (or emits portable Markdown / Volume content); does not bootstrap a new doc-site project or Volume tenant.
- **Not a CI/infra generator** — emits doc-lint/CI config *snippets* as guidance, not pipelines.
- **Does not modify legacy sibling skills** (`readme-file-creation`, `changelog-generator`, `help-docs-contract`) — left as-is, unused.

---

## 2. Organizing model — three backbones

1. **Diátaxis** — each doc serves exactly one mode (Tutorial / How-to / Reference / Explanation); mixing is the primary failure to prevent.
2. **Audience × Mode matrix** — the artifact = the cell where an audience meets a mode (audiences: end user, API consumer, contributor, operator, evaluator, AI agent).
3. **Structured content (COPE — Create Once, Publish Everywhere)** — every doc carries typed, structured frontmatter so it is machine-readable, RAG-ready, and **deterministically convertible** to any CMS — Volume natively. Docs are authored as *data + prose*, not prose alone.

| Audience | Tutorial | How-to | Reference | Explanation |
|---|---|---|---|---|
| **End user** | Onboarding | Help-center how-tos, troubleshooting, FAQ | Feature/settings reference, glossary | "How X works" |
| **API consumer** | Quickstart | Integration/auth guides | API/SDK reference, OpenAPI, error codes | Data-model & architecture |
| **Contributor** | Dev-env setup | CONTRIBUTING, "how to add X" | Code reference, docstrings | ADRs, RFCs, design docs |
| **Operator** | First-deploy | Runbooks, incident response | Config/env/CLI reference | Failure-mode explainers |
| **Evaluator** | — | — | Feature/compat matrix | README intro, comparisons |
| **AI agent** | — | `AGENTS.md` recipes | `llms.txt`, machine-readable API | Structured context |

---

## 3. Command interface

```
/code-documentation [action] [--options] [target]

ACTION   author (default) | generate | audit | maintain
OPTIONS
  --type      readme | api | reference | tutorial | howto | explanation |
              adr | rfc | changelog | runbook | docstrings | comments |
              help | troubleshooting | llms-txt | agents-md | diagram
  --audience  user | developer | contributor | operator | evaluator | ai-agent
  --target    path or glob
  --out       output path
  --lang      ts | py | go | rust | java | csharp | ruby | ...   (auto-detected)
  --site      docusaurus | mkdocs | sphinx | starlight | mintlify | volume   (auto-detected)
```

- **Hybrid behavior:** options passed are taken as given; omitted dimensions trigger interactive triage. Bare command = fully guided.
- `--type` primary selector; `--audience` refines. `audit` reports; `maintain` edits.
- **`--site volume` is special:** unlike the file-emitting generators, it emits **structured Volume collection-item data** (not flat files) — see §6.

---

## 4. File layout (26 references + SKILL.md + command)

```
skills/code-documentation/
  SKILL.md
  references/
    00-method/
      audience-and-jobs.md            # audience taxonomy + JTBD triage; the matrix
      diataxis.md                     # 4 modes, how to pick, purity rule, anti-patterns
      content-model-and-frontmatter.md# NEW: the universal structured-frontmatter schema; COPE
      source-of-truth.md              # extracting truth from code; example-testing; no hallucination
      quality-bar.md                  # the scoring rubric / definition of "first-class" + output contract
      information-architecture.md     # doc-set planning, navigation, cross-linking, terminology
    01-developer/
      readme.md                       # README front door (Standard-Readme)
      api-reference.md                # REST/OpenAPI 3.1, GraphQL SDL, gRPC, AsyncAPI
      docstrings.md                   # TS/JSDoc, Python, Go, Rust, Java, C#, Ruby
      sdk-and-integration.md          # SDK docs, quickstarts, auth/integration
      code-comments.md                # inline comments: why-not-what
    02-user/
      onboarding-and-tutorials.md     # learning-oriented, first-run
      help-and-troubleshooting.md     # task recipes, FAQ, error-message docs
      voice-and-accessibility.md      # Google + Microsoft style guides; ISO 24495-1 plain language; WCAG 2.2; i18n
      visual-assets.md                # NEW: screenshots (Playwright capture), annotation, alt text, refresh-on-drift
    03-architecture/
      adr-and-rfc.md                  # ADR (MADR), RFC / design docs
      system-and-component.md         # architecture overviews, component docs
      diagrams.md                     # Mermaid (default) · D2 (architecture) · C4 (method) · Excalidraw + mermaid->excalidraw · Kroki · render-and-embed pipeline
    04-operations/
      runbooks-and-incident.md        # runbooks, on-call, incident response, postmortems
      changelog-and-release.md        # Keep a Changelog + SemVer + Conventional Commits; release notes; migration guides
      config-and-deployment.md        # config/env reference, deployment guides
    05-ai-and-machine/
      llms-txt-and-agents.md          # llms.txt, AGENTS.md/CLAUDE.md, RAG-ready docs, structured metadata
    06-tooling/
      generators-and-sites.md         # Docusaurus/MkDocs/Sphinx/Starlight/Mintlify + Volume target; placement, frontmatter, dialect, nav wiring, autodoc
      linting-and-ci.md               # Vale (+Google/MS styles), markdownlint, link-check, doc tests, doc-coverage, CI snippets
    07-maintenance/
      drift-and-staleness.md          # doc<->code drift, ownership, last-reviewed, doc debt
      audit-and-coverage.md           # auditing a doc set; gap analysis; coverage metric
  commands/
    code-documentation.md             # thin router: parse options, invoke the skill
```

> `06-tooling/generators-and-sites.md` may split (`generators-and-sites.md` + `autodoc-and-api-tooling.md`) during build without changing this spec.

---

## 5. SKILL.md anatomy

1. Frontmatter (clear description for the human invoking it).
2. What "first-class" means (the bar) + **the output contract** (§7).
3. The workflow (§6 below).
4. Audience × Mode matrix routing table → references.
5. Universal quality bar.
6. Decision aids — "which doc?" flow + "this doc does too much" smell.
7. Reference index + top anti-patterns.

### Workflow
1. **Triage** — parse options; ask only what's missing (audience, job, prior knowledge).
2. **Choose mode + artifact** — one Diátaxis mode; never mix.
3. **Source of truth** — read the code/system; extract real signatures/behavior; never invent.
4. **Draft** to the artifact's reference + the structured frontmatter.
5. **Verify** — examples run, signatures match, links resolve, terms consistent, reading level fits.
6. **Place & wire** — location, nav, cross-links; honor `--site`.
7. **Maintain** — staleness signals, ownership, CI gates (audit/maintain actions).

---

## 6. `--site volume` — the structured-content target

Volume (`C:\dev\SaaS\volume`, getvolume.co) is a multi-tenant CMS with a documentation content model built to dogfood this exact use case. The skill serializes each doc to the **`collection_items`** shape, assembled via the **`docs-site` template** ([templates.ts](../../../C:/dev/SaaS/volume/packages/shared-types/src/templates.ts)) using the `TemplateSampleContent` item shape `{ schemaId, items: [{ title, slug, values, tags?, featured? }] }`:

- `title` / `slug` / `status` → first-class columns.
- frontmatter scalars + body → sparse `values` map **keyed by the schema's `field.id`s**.
- doc type → `schemaId`: `tutorial`→`volume:tutorial`, reference/howto/explanation page→`volume:doc-page`, code sample→`volume:code-example`, changelog→`volume:changelog-entry`, section→`volume:doc-section`.
- Markdown body → a `rich-text`/`markdown` field, or a `content` block tree (`TextBlock` prose + `EmbedCodeBlock{mode:'code'}` code). Callouts → the new `callout` rich-text node (note/tip/warning/danger/info) once landed; styled blockquote fallback until then.

**Agreed SOTA `volume:doc-page` field set the serializer targets** (being landed by the migration agent; validate against the actual `collection_schemas` row, not §29; `edit_link` and changelog `pr_link` are intentionally absent per Volume AGENTS.md):
`title, slug, status, summary, body, audience, diataxis, section(→doc-section), order, cover_image, tags, related(→doc-page), applies_to_version, last_reviewed, seo_title, seo_description, canonical_url`.

The universal frontmatter (`00-method/content-model-and-frontmatter.md`) maps 1:1 onto these, so conversion is mechanical.

---

## 7. Universal quality bar + output contract

1. One Diátaxis mode per document.
2. Written to the reader's job, not the system's structure.
3. Every example real and runnable — verified against actual code, never invented.
4. Progressive disclosure — common path first.
5. Single source of truth — generate from code; never duplicate drift-prone facts.
6. Accessible & inclusive — Google/Microsoft style + ISO plain language + WCAG 2.2.
7. i18n-ready.
8. Navigable — placement, working cross-links, appears in nav.
9. Maintainable — owner + `last_reviewed`; stale-detectable.
10. Scannable — meaningful headings, short paragraphs, tables/lists.
11. **Output contract (definition of "finished"):** default output is publish-ready (complete prose + tested code + wired nav + complete frontmatter). For artifacts that can't be generated as text — screenshots, real API-response captures, rendered diagrams — **capture** them via tooling when the app is runnable (Playwright), else emit an **explicit, actionable placeholder**. Never invent a screenshot; never leave a silent gap.

### Standards anchored
Diátaxis · The Good Docs Project (templates) · Google Developer Documentation Style Guide · Microsoft Writing Style Guide · ISO 24495-1:2023 (plain language) · WCAG 2.2 · Keep a Changelog + SemVer + Conventional Commits · MADR (ADRs) · CommonMark/GFM · OpenAPI 3.1 / AsyncAPI / GraphQL SDL · Standard-Readme · llms.txt.

---

## 8. Definition of done (v1)

- `commands/code-documentation.md` parses the full option set (incl. `--site volume`).
- `SKILL.md` brain complete: workflow, matrix, quality bar + output contract, reference index, anti-patterns.
- All 26 `references/` files populated with real guidance + tested, copy-ready templates (templates based on The Good Docs Project where applicable).
- `docstrings.md`: TS/JS, Python, Go, Rust, Java, C#, Ruby. Generators in `06-tooling`: Docusaurus, MkDocs, Sphinx, Starlight, Mintlify, **Volume**.
- Smoke-tested across ≥5 scenarios: (1) `author --type tutorial --audience user`, (2) `generate --type api --target <code>`, (3) `audit --target docs/`, (4) `author --type changelog`, (5) `author --type howto --site volume` (structured-content output).

---

## 9. Open items

- **Volume serializer reconciliation:** finalize `--site volume` field mapping against the landed migration (separate agent) before marking done. Until then, target the §6 agreed field set.
- **Spec location:** `S:\agents\docs\specs\` (move to `~/.claude/plans` if preferred).
- **Uncommitted:** not committed to git yet.
