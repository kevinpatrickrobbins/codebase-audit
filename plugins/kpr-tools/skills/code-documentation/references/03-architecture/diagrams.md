# Diagrams as code

A diagram is documentation — so it obeys the same rules: **source is text, versioned beside the doc, diffable in review, regenerable on demand.** A binary `.png` of an architecture is a drift trap; the moment the code changes, the image lies and no diff catches it. Author the *source*, render the *artifact*, embed with *alt text*. Never paste a screenshot of a diagram you cannot regenerate.

## Contents

- [Decision guide: which generator for which job](#decision-guide-which-generator-for-which-job)
- [What renders natively where](#what-renders-natively-where)
- [The render-and-embed pipeline](#the-render-and-embed-pipeline)
- [Mermaid (the default)](#mermaid-the-default)
- [D2 (complex architecture)](#d2-complex-architecture)
- [C4 (the method, not a tool)](#c4-the-method-not-a-tool)
- [PlantUML, Graphviz, Excalidraw, Kroki](#plantuml-graphviz-excalidraw-kroki)
- [Alt text and accessibility (mandatory)](#alt-text-and-accessibility-mandatory)
- [Placement, frontmatter, and Volume](#placement-frontmatter-and-volume)

## Decision guide: which generator for which job

Resolve the diagram's *job* first, then read the row. Default to Mermaid; reach past it only when the job demands it.

| The job | Use | Why |
|---|---|---|
| Flowchart, sequence, state, ER, class, Gantt, **default for anything** | **Mermaid** | Renders natively in GitHub, GitLab, Docusaurus, MkDocs-Material, Starlight, Mintlify — zero build step. Diffable, ubiquitous. |
| Architecture with many nodes where Mermaid's layout turns to spaghetti | **D2** | Superior auto-layout (TALA/ELK/dagre), containers, SQL-table shapes, themes. Best when boxes-and-arrows get dense. |
| System context / containers / components — *the architecture method itself* | **C4** | A modeling method, not a renderer. Render it via Mermaid C4, PlantUML-C4 (C4-PlantUML stdlib), D2, or Structurizr DSL. |
| Formal, spec-correct UML (full class, component, deployment, activity) | **PlantUML** | The most complete UML grammar. Use when UML correctness matters, not just a sketch. |
| Hand-drawn EXPLANATION sketch — a whiteboard idea, deliberately informal | **Excalidraw** | Sketchy aesthetic signals "concept, not contract." Export SVG and embed. Bridge a generated Mermaid diagram into an editable scene with `mermaid-to-excalidraw`. |
| A graph your code/tooling *generates* (deps, call graph, state machine, schema) | **Graphviz/DOT** | The lingua franca emitted by `dot`, `cargo-depgraph`, `madge`, `terraform graph`, dbml, etc. |
| Any of ~30 formats when the target site cannot render the source | **Kroki** | One HTTP endpoint renders Mermaid, PlantUML, D2, Graphviz, Excalidraw, BPMN, … to SVG/PNG. The rasterizer of last resort. |

**Rule of thumb:** Mermaid until it hurts → D2 when layout hurts → PlantUML when you need UML rigor → Excalidraw only for explicitly informal explanation. C4 is *what you model*; the others are *how you render it*.

## What renders natively where

"Native" = renders from source with no rasterization step. If the target is not native for your chosen syntax, you **must** run the render-and-embed pipeline below.

| Target | Mermaid | D2 | PlantUML | Graphviz | Excalidraw |
|---|---|---|---|---|---|
| GitHub / GitLab Markdown | native | no | no | no | no |
| Docusaurus (`@docusaurus/theme-mermaid`) | native | plugin | plugin | plugin | embed SVG |
| MkDocs-Material (`pymdownx.superfences`) | native | no | plugin | no | embed SVG |
| Starlight / Astro (`rehype-mermaid`) | native | plugin | plugin | plugin | embed SVG |
| Mintlify | native | no | no | no | embed SVG |
| Volume (`--site volume`) | not yet native — rasterize | rasterize | rasterize | rasterize | embed SVG |

For any "no"/"rasterize" cell, render to SVG (preferred — crisp, themeable, accessible) and embed the image with alt text. SVG over PNG unless the target strips inline SVG.

## The render-and-embed pipeline

A diagram is **finished** only when it renders on its target. Three steps, every time the source is not natively rendered:

1. **Author the source as text**, committed beside the doc (`docs/diagrams/<slug>.mmd`, `.d2`, `.puml`, `.dot`). This is the single source of truth — never edit the rendered output by hand.
2. **Render to SVG (or PNG)** with the matching CLI, into a tracked asset path:

   ```bash
   # Mermaid
   npx -y @mermaid-js/mermaid-cli -i auth-flow.mmd -o auth-flow.svg
   # D2
   d2 --theme=0 architecture.d2 architecture.svg
   # PlantUML
   plantuml -tsvg deployment.puml          # → deployment.svg
   # Graphviz
   dot -Tsvg deps.dot -o deps.svg
   # Kroki — render ANY of the above when no local CLI exists
   curl -X POST https://kroki.io/mermaid/svg \
     --data-binary @auth-flow.mmd -o auth-flow.svg
   ```

3. **Embed with alt text** so the rendered page is complete and accessible:

   ```markdown
   ![Sequence: browser → API gateway → auth service → token issued, then gateway returns 200 to browser](./diagrams/auth-flow.svg)
   ```

If you cannot render right now (no CLI, app not running), emit an **explicit, actionable placeholder** — never a silent gap, never an invented image — per the Output Contract in `quality-bar.md`:

```markdown
<!-- TODO(render): auth-flow.mmd → auth-flow.svg.
     Run: npx @mermaid-js/mermaid-cli -i ./diagrams/auth-flow.mmd -o ./diagrams/auth-flow.svg
     owner: @docs -->
![TODO render diagrams/auth-flow.mmd to SVG — sequence of browser→gateway→auth token issuance](./diagrams/auth-flow.svg "pending render")
```

On a target that renders the source natively (most Markdown sites + Mermaid), skip steps 2–3: keep the source inline in a fenced ```mermaid block and add the alt-text line below it (see the accessibility section).

## Mermaid (the default)

Keep the source inline for native targets. Always include node text that doubles as accessible labels, and add `accTitle`/`accDescr` for screen readers.

Sequence — an auth round-trip:

````markdown
```mermaid
sequenceDiagram
    accTitle: Login token exchange
    accDescr: Browser posts credentials to the gateway, which calls the auth service and returns a signed token.
    autonumber
    actor U as User
    participant G as API Gateway
    participant A as Auth Service
    U->>G: POST /login (email, password)
    G->>A: verifyCredentials()
    A-->>G: 200 + signed JWT
    G-->>U: 200 Set-Cookie: session
```
````

Entity-relationship — a schema slice (cross-link the field-level facts to the reference doc; do not retype column types here):

````markdown
```mermaid
erDiagram
    USER ||--o{ ORDER : places
    ORDER ||--|{ LINE_ITEM : contains
    USER { string id PK }
    ORDER { string id PK string userId FK }
```
````

State — a job lifecycle:

````markdown
```mermaid
stateDiagram-v2
    [*] --> queued
    queued --> running : worker picks up
    running --> succeeded
    running --> failed : throws
    failed --> queued : retry < 3
    succeeded --> [*]
```
````

Mermaid limits: complex flowcharts beyond ~20 nodes lay out poorly — that is the cue to switch to D2. Theme with a `%%{init: {'theme':'neutral'}}%%` directive on the first line, never with screenshots.

## D2 (complex architecture)

Reach for D2 when Mermaid's layout becomes unreadable. D2 has first-class containers, SQL-table shapes, and a stronger layout engine.

```d2
# system-architecture.d2  — render: d2 system-architecture.d2 out.svg
web: Web App {shape: rectangle}
api: API Gateway
auth: Auth Service
db: Postgres {shape: cylinder}

web -> api: HTTPS
api -> auth: gRPC
api -> db: SQL
auth -> db: SQL

users: Users DB {
  shape: sql_table
  id: uuid {constraint: primary_key}
  email: text
}
```

D2 is not native on most doc sites — run the render-and-embed pipeline and embed the SVG with alt text.

## C4 (the method, not a tool)

C4 is a *modeling method* — Context → Containers → Components → Code — that you render through any of the tools above. Pick one level per diagram (one Diátaxis-style purity rule for architecture: don't cram four C4 levels into one picture).

Level 1 (System Context) rendered with **Mermaid C4** — native on Mermaid targets:

````markdown
```mermaid
C4Context
    title System Context — Acme Billing
    Person(customer, "Customer", "Pays invoices")
    System(billing, "Billing Platform", "Issues and settles invoices")
    System_Ext(stripe, "Stripe", "Card processing")
    Rel(customer, billing, "Views and pays invoices", "HTTPS")
    Rel(billing, stripe, "Charges cards", "REST")
```
````

For richer C4 you have four renderers, in rough order of fidelity: **Structurizr DSL** (a real C4 model with auto-generated views — best for a living architecture), **C4-PlantUML** (the `!include` stdlib, full control), **D2** (clean containers), **Mermaid C4** (zero-build, stable since Mermaid v9). Choose by whether you need one picture (Mermaid/D2) or a model that emits many consistent views (Structurizr). See `system-and-component.md` for how C4 levels map to architecture docs.

## PlantUML, Graphviz, Excalidraw, Kroki

**PlantUML** — formal UML. Render with `plantuml -tsvg`, embed the SVG.

```plantuml
@startuml
' deployment.puml — render: plantuml -tsvg deployment.puml
node "Edge (Cloudflare)" {
  [Worker]
}
node "Origin (Fly.io)" {
  [API] --> [Postgres]
}
[Worker] --> [API] : HTTPS
@enduml
```

**Graphviz/DOT** — the format your tooling *emits*; commit the generated `.dot`, render with `dot -Tsvg`, and note the generating command so it regenerates:

```dot
/* deps.dot — generated by `madge --dot src/ > deps.dot`; do not hand-edit */
digraph deps { rankdir=LR; "api" -> "auth"; "api" -> "db"; "auth" -> "db"; }
```

**Excalidraw** — for *explanation* sketches only, where the hand-drawn look correctly signals "concept, not contract." Author the `.excalidraw` scene, **export to SVG**, embed with alt text. To start from a generated diagram, run a Mermaid diagram through the **mermaid-to-excalidraw** bridge (the same converter Excalidraw's "Mermaid to Excalidraw" uses) to get an editable scene, then refine:

```js
// npm i @excalidraw/mermaid-to-excalidraw
import { parseMermaidToExcalidraw } from "@excalidraw/mermaid-to-excalidraw";
const { elements } = await parseMermaidToExcalidraw(
  "flowchart LR\n A[Idea] --> B[Draft] --> C[Review]"
);
// load `elements` into an Excalidraw scene, edit, then
// main menu (hamburger, top-left) → "Export image…" → toggle SVG → "Export to SVG"
```

**Kroki** — the universal rasterizer. When the target cannot render the source and you have no local CLI, POST the source to Kroki and embed the returned SVG (shown in the pipeline above). It speaks ~30 formats including Mermaid, PlantUML, D2, Graphviz, BlockDiag, BPMN, and Excalidraw. Prefer a local CLI in CI for reproducibility; Kroki is ideal for one-offs and for sites without a diagram plugin.

## Alt text and accessibility (mandatory)

WCAG 2.2 — every diagram is a non-text element that conveys meaning, so it needs a text alternative. No exceptions; this is an auto-fail in `quality-bar.md` if missing.

- **Inline Mermaid (native render):** add `accTitle:` and `accDescr:` directives inside the diagram (shown above) — Mermaid emits them as `<title>`/`<desc>` in the SVG. Follow the fenced block with a one-line prose summary for readers whose viewer doesn't expose the SVG metadata.
- **Embedded SVG/PNG:** the `![alt](path)` text must *describe what the diagram shows*, not name the file. Bad: `![diagram](arch.svg)`. Good: `![Three-tier flow: web app calls API gateway over HTTPS; gateway calls auth service and Postgres]`.
- **Describe the relationships, not just the boxes.** A reader who cannot see the image needs the *edges* — "A calls B, which writes to C" — not a list of node names.
- **Don't bake translatable text into a raster.** SVG keeps labels as selectable, translatable, indexable text; PNG traps them. Prefer SVG (point 7, i18n, in the quality bar).
- **Color is never the only signal.** If the diagram uses color to distinguish (e.g., sync vs async edges), also differ by line style or label — colorblind-safe and prints in mono.

## Placement, frontmatter, and Volume

- **Where it lives:** diagram source under `docs/diagrams/` (or beside the doc that owns it); rendered SVG/PNG in the site's asset dir. A diagram is rarely a standalone doc — it is embedded in a `system-and-component.md`, an ADR, or a README, which carries the canonical frontmatter. When a diagram *is* its own page, give it the standard frontmatter with `diataxis: explanation` (architecture pictures explain) or `reference` (an exhaustive schema/state map).
- **Regenerable, not decorative:** note the generating command in a source comment (Graphviz example above) so the diagram is reproducible in CI, and so a reviewer can tell hand-authored from generated.
- **`--site volume`:** Volume does not yet render diagram source natively, so **always rasterize to SVG** and embed via an `EmbedImageBlock`/`TextBlock` in the body (see `content-model-and-frontmatter.md` §6). A diagram TODO points to an **Airtable ticket**, never a GitHub Issue or PR; no "Edit on GitHub" affordance. For standard (non-Volume) projects, PR-based review of the diagram *source* diff and an "Edit on GitHub" link on the rendered page are the correct defaults — reviewing the text diff is exactly why diagrams-as-code wins.
