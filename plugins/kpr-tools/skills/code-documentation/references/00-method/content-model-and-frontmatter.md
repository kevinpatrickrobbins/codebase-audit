# Content model & frontmatter

Every doc this skill emits is **structured content: data + prose**. The data is canonical YAML frontmatter; the prose is the body. Author once in this shape, then publish anywhere — Markdown site, RAG index, or Volume `collection_items` rows. This is COPE (Create Once, Publish Everywhere). This file is the contract for that shape and for the Volume serialization.

## Contents

- [1. Canonical frontmatter schema](#1-canonical-frontmatter-schema) — field-by-field, types, required
- [2. Why structured frontmatter](#2-why-structured-frontmatter)
- [3. The Volume mapping](#3-the-volume-mapping) — doc → `collection_items`
- [4. Validate against the landed schema, not the spec](#4-validate-against-the-landed-schema-not-the-spec)
- [5. Doc TYPE → Volume schemaId](#5-doc-type--volume-schemaid)
- [6. Body serialization: rich-text vs block tree](#6-body-serialization-rich-text-vs-block-tree)
- [7. Assembling a doc set via the docs-site template](#7-assembling-a-doc-set-via-the-docs-site-template)
- [8. Worked example: a how-to, frontmatter + body → `collection_items` JSON](#8-worked-example)

---

## 1. Canonical frontmatter schema

Author **every** doc with these fields. `R` = required, `O` = optional.

```yaml
---
title: "Verify a webhook signature"          # R  string — sentence case, the reader's task or topic
slug: "verify-webhook-signature"             # R  string — kebab-case, unique within section, URL-stable
summary: "Confirm an incoming webhook..."    # R  string — 1–2 sentences; powers search snippets, RAG, social
audience: developer                          # R  enum  user|developer|contributor|operator|evaluator|ai-agent
diataxis: how-to                             # R  enum  tutorial|how-to|reference|explanation (exactly one)
section: "webhooks"                           # R  string — section slug this doc belongs under (nav grouping)
order: 30                                     # R  number — sort position within the section
status: published                            # R  enum  draft|published|archived
tags: [webhooks, security, hmac]             # O  string[] — faceted filtering / related-doc surfacing
related: [handle-webhook-retries, webhook-event-types]  # O  string[] — slugs of sibling docs (cross-link, don't duplicate)
version: "2.4"                               # O  string — product/API version this doc applies to
last_reviewed: 2026-06-07                    # R  ISO date (YYYY-MM-DD) — drift/staleness gate reads this
owner: "platform-team"                       # R  string — accountable owner (person/team/handle)
cover_image: "/img/webhooks-hero.png"        # O  string — asset path/URL; omit rather than invent
seo:                                          # O  object
  title: "Verify webhook signatures | Acme Docs"   # O  string ≤60 chars
  description: "Step-by-step HMAC verification..."  # O  string ≤160 chars
  canonical_url: "https://docs.acme.dev/webhooks/verify-webhook-signature"  # O  absolute URL
---
```

Rules:

- `diataxis` carries exactly one mode — the purity rule from `diataxis.md`. Never two.
- `slug` is identity. It feeds the URL, the `related[]` graph, and the Volume `slug` column. Changing it is a breaking move; redirect if you must.
- `last_reviewed` is not decorative — `07-maintenance/drift-and-staleness.md` compares it against code mtime. A doc with no `last_reviewed` cannot be staleness-checked.
- Omit optional fields you cannot fill truthfully. An absent `cover_image` is correct; a fabricated path is a defect.
- `seo` defaults: if absent, the renderer derives `title` from `title` + site name and `description` from `summary`. Set it explicitly only when you want override control.

---

## 2. Why structured frontmatter

- **Machine-readable.** Nav, breadcrumbs, "related" rails, and filtered indexes are generated from `section`/`order`/`tags`/`related` — not hand-maintained. One source, many surfaces.
- **RAG-ready.** `summary`, `audience`, `diataxis`, and `tags` are the retrieval filters and the chunk header an agent reads first. A doc with a real `summary` retrieves accurately; one without is noise.
- **Deterministic CMS conversion.** A typed, closed field set maps mechanically to any CMS. The Volume mapping below is a pure function of these fields — no human judgment per doc, so a doc set converts identically every time.
- **Drift detection.** `last_reviewed` + `version` + `owner` make staleness and accountability queryable across the whole set.

---

## 3. The Volume mapping

Volume stores content as **`collection_items`** rows, not flat files. Each row has **first-class columns** plus a **sparse `metadata` map** keyed by the schema's `field.id`. (DB column is named `metadata`; template authors write into it under the key `values` — see §7.)

Doc-page row, per the actual `collection_items` table (`packages/database/src/schema/postgres/collections.ts`):

| collection_items column | Source | Notes |
|---|---|---|
| `id` | generated (cuid2) | Do not author; DB `$defaultFn`. |
| `collectionId` | the doc collection's page id | FK → `pages.id`. |
| `organizationId` | tenant id | Required; tenant isolation. |
| `slug` | frontmatter `slug` | First-class column, **not** in the values map. |
| `title` | frontmatter `title` | First-class column, **not** in the values map. |
| `status` | frontmatter `status` | First-class column. Enum `draft\|published\|archived` (no `scheduled` for items). Map frontmatter `published`/`draft`/`archived` 1:1. |
| `metadata` | the **sparse values map** | Keyed by schema `field.id`. Holds every other frontmatter field *that the schema declares* (`summary`, `body`, `version`, `tags`, …). Keys absent from the schema are ignored at render. |
| `content` | the **block tree** `{ sections: Section[] }` | Same shape as `pages.content`. Use this OR a rich-text field in `metadata` for the body — see §6. |
| `seo` | frontmatter `seo` | jsonb. |
| `featured` | frontmatter (template `featured`) | boolean, default false. |
| `sortOrder` / `manualSortOrder` | frontmatter `order` | integer ordering. |
| `publishedAt` | set on publish | timestamp. |

The schema definition lives in **`collection_schemas`** (`fields` jsonb = `FieldConfig[]`, each `{ type, id, label, required, options? }`). The `values`/`metadata` keys MUST be `field.id` values from the referenced schema.

**Callouts** (note/tip/warning/danger/info) serialize as a rich-text node inside the body: `{ "type": "callout", "attrs": { "variant": "warning" }, "content": [ …inline/paragraph nodes… ] }`. RTP (`packages/shared-types/src/rtp.ts`) is deliberately loose (`RtpNode.type: string`), so a `callout` node is structurally valid — but it is **not** a confirmed live editor extension. Emit callouts as this node *and flag* that the doc-site renderer/editor must register a `callout` node before publish; do not claim it ships today.

---

## 4. Validate against the landed schema, not the spec

**CRITICAL.** Before emitting any `metadata`/`values` key, validate against the **actual landed `collection_schemas` row / migration**, not the contract §29 spec. Never emit a field id the schema does not declare — Volume ignores unknown keys at render, so a "valid-looking" doc silently loses content.

Ground truth = migration `packages/database/migrations/0093_volume_doc_system_schemas.sql`. As landed, `volume:doc-page` declares exactly **four** fields:

```jsonc
// volume:doc-page  fields[]  (migration 0093 — the ONLY fields that exist)
[
  { "type": "text",      "id": "title",   "label": "Title",   "required": true  },
  { "type": "rich-text", "id": "body",    "label": "Body",    "required": true  },
  { "type": "text",      "id": "version", "label": "Version", "required": false },
  { "type": "tags",      "id": "tags",    "label": "Tags",    "required": false }
]
```

So today, only `body`, `version`, `tags` go into the values map (and `title` is the first-class column). `summary`, `audience`, `diataxis`, `section`, `order`, `cover_image`, `related`, `last_reviewed`, `seo_title`, `seo_description`, `canonical_url` are **NOT** columns in the landed schema — do not put them in `metadata` expecting them to render.

**Naming note:** The landed field is `version` (as declared in migration 0093). The SOTA target spec names the same concept `applies_to_version`. If a future migration renames or replaces this field, re-read the migration and update your frontmatter key accordingly — do not use `applies_to_version` until a migration declares it.

**The agreed SOTA target field set** for `volume:doc-page` (what a migration *should* grow to) is:

```
title, slug, status, summary, body, audience, diataxis,
section (ref → volume:doc-section), order, cover_image, tags,
related (ref → volume:doc-page), applies_to_version, last_reviewed,
seo_title, seo_description, canonical_url
```

When the project's migration has extended `volume:doc-page` to this set, emit those keys. **Until then, emit only the fields the landed migration declares**, and surface the gap (e.g. an Airtable ticket on Volume) rather than writing keys that vanish. Re-read the current migration every run — do not trust this list over the file.

---

## 5. Doc TYPE → Volume schemaId

Map the Diátaxis/artifact type to the landed `collection_schemas.id`:

| Doc type | Volume `schemaId` |
|---|---|
| Tutorial (multi-step) | `volume:tutorial` (+ `volume:tutorial-step` per step) |
| Reference page | `volume:doc-page` |
| How-to page | `volume:doc-page` |
| Explanation page | `volume:doc-page` |
| Standalone code sample | `volume:code-example` |
| Changelog entry | `volume:changelog-entry` |
| Section (nav group) | `volume:doc-section` |

All six are `source: 'system'`, `locked: true`, `organizationId: NULL`. Reference, how-to, and explanation all land on `volume:doc-page` — the `diataxis` value distinguishes them (a values key once the schema carries it; until then, encode it in `tags` and the chosen body structure).

---

## 6. Body serialization: rich-text vs block tree

Two valid bodies; pick one per doc:

1. **Rich-text field** (`type: 'rich-text'` or `'markdown'` in the schema) — store the body as an RTP ProseMirror document in the `metadata` map under that field id (`body` for `volume:doc-page`, `code` for `volume:code-example`). Best for prose-dominant docs.
2. **Content block tree** — store `{ sections: Section[] }` in the first-class `content` column. Use when the doc needs layout (multi-column, embeds, galleries). Prose → `TextBlock` (`type: 'text'`, `data.content` = RTP doc). Code → `EmbedCodeBlock` (`type: 'embed-code'`, `data.mode: 'code'`, `data.language`, `data.source` = raw code string). Never use `mode: 'render'` for documentation code — that sandboxes and executes it; `mode: 'code'` renders syntax-highlighted text.

RTP body skeleton (ProseMirror JSON):

```json
{
  "type": "doc",
  "content": [
    { "type": "heading", "attrs": { "level": 2 }, "content": [{ "type": "text", "text": "Before you start" }] },
    { "type": "paragraph", "content": [{ "type": "text", "text": "You need an API key with webhooks:read." }] },
    { "type": "callout", "attrs": { "variant": "warning" },
      "content": [{ "type": "paragraph", "content": [{ "type": "text", "text": "Signatures expire after 5 minutes." }] }] }
    // ⚠ callout is structurally valid RTP but NOT a confirmed live editor extension — see §3 note.
    // Flag for the renderer/editor to register a callout node before publishing.
  ]
}
```

Code as an `EmbedCodeBlock` inside a `content` block tree:

```json
{
  "id": "blk_verify_snippet",
  "type": "embed-code",
  "data": {
    "mode": "code",
    "language": "bash",
    "source": "curl -X POST https://api.acme.dev/webhooks/verify \\\n  -H \"X-Signature: $SIG\""
  }
}
```

---

## 7. Assembling a doc set via the docs-site template

A whole doc set is assembled through the **`docs-site`** Volume template (`packages/shared-types/src/templates.ts`). It declares `requiredSchemas` (all six `volume:*` doc schemas) and accepts `sampleContent` as `TemplateSampleContent[]`:

```ts
interface TemplateSampleContent {
  schemaId: string;
  items: Array<{
    title: string;                       // → collection_items.title (first-class column)
    slug: string;                        // → collection_items.slug  (first-class column)
    values: Record<string, unknown>;     // → collection_items.metadata (keyed by schema field.id)
    tags?: string[];
    featured?: boolean;                  // → collection_items.featured
  }>;
}
```

`title` and `slug` are first-class columns; everything else rides in `values` (which lands in the DB `metadata` column). Only put schema-declared `field.id` keys in `values` (§4).

**No PR/Issues affordances.** When the target is Volume (`--site volume`), respect Volume's solo-dev rules (`AGENTS.md §0`): no pull-request review, no GitHub Issues, no "Edit on GitHub" footer. There is no `edit_link` field, and changelog entries carry no `pr_link` — both are intentionally absent. Out-of-scope follow-ups become **Airtable** tickets, not Issues.

---

## 8. Worked example

A how-to doc as authored (frontmatter + body):

```markdown
---
title: "Verify a webhook signature"
slug: "verify-webhook-signature"
summary: "Confirm an incoming webhook came from Acme by checking its HMAC signature."
audience: developer
diataxis: how-to
section: "webhooks"
order: 30
status: published
tags: [webhooks, security, hmac]
related: [handle-webhook-retries]
version: "2.4"
last_reviewed: 2026-06-07
owner: "platform-team"
---

## Before you start
You need an API key with the `webhooks:read` scope and your endpoint's signing secret.

## Verify the signature
Compute the HMAC-SHA256 of the raw request body using your signing secret, then
compare it to the `X-Acme-Signature` header in constant time.
```

Serialized to a `volume:doc-page` `collection_items` row **against the landed 0093 schema** (only declared field ids in `metadata`; `summary`/`audience`/`diataxis`/etc. omitted because the landed schema lacks them — encode `diataxis` in `tags` meanwhile, and ticket the schema gap):

```json
{
  "collectionId": "page_docs_webhooks",
  "organizationId": "org_acme",
  "slug": "verify-webhook-signature",
  "title": "Verify a webhook signature",
  "status": "published",
  "featured": false,
  "sortOrder": 30,
  "seo": null,
  "metadata": {
    "version": "2.4",
    "tags": ["webhooks", "security", "hmac", "diataxis:how-to"],
    "body": {
      "type": "doc",
      "content": [
        { "type": "heading", "attrs": { "level": 2 },
          "content": [{ "type": "text", "text": "Before you start" }] },
        { "type": "paragraph",
          "content": [{ "type": "text", "text": "You need an API key with the webhooks:read scope and your endpoint's signing secret." }] },
        { "type": "heading", "attrs": { "level": 2 },
          "content": [{ "type": "text", "text": "Verify the signature" }] },
        { "type": "paragraph",
          "content": [{ "type": "text", "text": "Compute the HMAC-SHA256 of the raw request body using your signing secret, then compare it to the X-Acme-Signature header in constant time." }] }
      ]
    }
  }
}
```

The same doc expressed for the `docs-site` template's `sampleContent` (`title`/`slug` hoisted to first-class; the rest in `values`):

```jsonc
{
  "schemaId": "volume:doc-page",
  "items": [
    {
      "title": "Verify a webhook signature",
      "slug": "verify-webhook-signature",
      "tags": ["webhooks", "security", "hmac", "diataxis:how-to"],
      "featured": false,
      "values": {
        "version": "2.4",
        "body": { "type": "doc", "content": [ /* …RTP nodes as above… */ ] }
      }
    }
  ]
}
```

When the migration grows `volume:doc-page` to the SOTA field set (§4), move `summary`, `audience`, `diataxis`, `order`, `related`, `last_reviewed`, and the `seo_*` fields out of `tags`/columns and into `values` under their real field ids — and only then.
