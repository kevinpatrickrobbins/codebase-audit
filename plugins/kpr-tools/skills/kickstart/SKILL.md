---
name: kickstart
description: Use at the start of any new software project to draft the full set of architecture contracts BEFORE writing code. Trigger automatically when the user describes a project they want to build, when working in an empty/near-empty repo (only README, package.json, or scaffold files), when the user mentions a PRD or product idea, or when they say things like "let's start a project", "new project", "kickoff", "spec out", "design doc", "RFC", "contract-first", "build me a [thing]", or "I want to build". Also trigger when invoked explicitly via /kickstart. For an existing project, this skill audits docs/architecture/ (or equivalent), finds the contract gaps across product/system/data/design/security/operations/compliance dimensions, and drafts the missing ones. The output is a fleshed-out docs/architecture/ tree plus the operational substrate (AGENTS.md, CLAUDE.md, docs/STACK.md, docs/TICKETS.md, docs/LOGBOOK.md). Do not skip this skill on the assumption that "we can just start coding" — writing the contracts first is the whole point.
---

# kickstart

A contract-first project bootstrapper. Drafts the design / system / data / security / operations contracts a project needs, plus the operational substrate (AGENTS.md, CLAUDE.md, STACK.md, TICKETS.md, LOGBOOK.md), so future-you (and future Claude sessions) inherit a durable spec instead of reconstructing intent from code.

## When to use

**Auto-trigger:**

- Empty or near-empty repo (only README, LICENSE, package.json, or boilerplate scaffolding) and the user is describing something to build.
- User attaches a PRD, product spec, or feature brief — even informal ("here's the idea") — and asks to start.
- User says they're starting a new project, kicking off a build, or wants to "spec out" something.
- An existing project lacks a `docs/architecture/` folder (or equivalent) and the user is asking for architectural work.

**Explicit invocation:** `/kickstart`, optionally with a PRD path or one-line description as the argument.

**Don't use when:** the user has a small concrete task in an existing well-documented project (e.g. "fix this bug", "add this endpoint"). The contracts already exist; respect them, don't replace them.

## The two modes

### Mode A — Greenfield

The project is new (or effectively so). You're drafting from scratch.

### Mode B — Brownfield gap-fill

The project exists. Some contracts may already be present. You audit, identify gaps, draft the missing ones, and leave the existing ones alone unless the user asks you to revise.

Detect which mode you're in by inspecting the repo:

- No `docs/architecture/` (or equivalent) AND no significant source code → **Mode A**.
- `docs/architecture/` exists with contracts inside, OR there's substantial source code with no contracts yet → **Mode B**.

If ambiguous, ask the user.

---

## The flow

### Step 1 — Understand intent (don't skip)

Before drafting anything, you need to know enough about the project to write contracts that are specific to it, not generic templates.

Read whatever the user attached (PRD, brief, README, existing code). Then identify what's still unclear. Ask focused questions — not a wall of them. The minimum set you usually need:

- **What is this product?** One sentence the user would put on a homepage.
- **Who is it for?** The primary user / customer type.
- **What's the core action?** The one thing the user does that makes the product worth using.
- **Single-tenant or multi-tenant?** (Decides whether `multi-tenancy.md` exists.)
- **Public web, admin tool, API only, native app, something else?** (Decides which surface-area contracts apply.)
- **What's the locked tech stack, if any?** (Stack decisions are inputs to several contracts; if the user is undecided, surface this as an early ADR to draft together.)
- **Anything that already implies regulatory scope?** (Healthcare → HIPAA, payment cards → PCI, EU users → GDPR/AI Act, children → COPPA, etc.)

Ask via `AskUserQuestion` if available. Don't ask everything at once — usually 3–4 highest-leverage questions in one batch is right.

If the user invoked `/kickstart` with `--autonomous` or said "just make your best guess," skip the question loop and proceed with explicit assumptions written into each contract's "Open questions" section.

### Step 2 — Propose the contract list before writing

Once you understand the project, **propose the list of contracts you intend to write** and let the user adjust it before any drafts get generated. This is the most important step — it prevents you from spending hours producing contracts the user doesn't want, and it gives them a chance to add ones you missed.

Read `references/contract-dimensions.md` for the full menu. Pull the contracts that match the project, group them by tier (foundational / conditional / domain-specific), and present them like:

```
Based on what you've described, here's the contract set I'd draft:

**Bootstrap files (always):**
- AGENTS.md, CLAUDE.md, README.md
- docs/STACK.md, docs/TICKETS.md, docs/LOGBOOK.md

**Foundational contracts (always):**
- docs/architecture/01-product/definition.md — what this product is
- docs/architecture/01-product/roadmap.md — phased plan
- docs/architecture/02-system/system-architecture.md — top-level wiring
- docs/architecture/02-system/security.md — threat model + mitigations
- docs/architecture/02-system/observability.md — logging, metrics, tracing
- docs/architecture/03-data/data-model.md — schema conventions
- docs/architecture/adr/0001-{stack-decision}.md — first ADR

**Conditional (matched to this project):**
- docs/architecture/02-system/multi-tenancy.md         ← multi-tenant SaaS
- docs/architecture/02-system/authentication.md        ← has user accounts
- docs/architecture/02-system/billing-and-subscriptions.md ← monetized
- docs/architecture/02-system/api-design-conventions.md ← has API surface
- docs/architecture/09-public-site/seo-metadata.md     ← public web
- docs/architecture/09-public-site/accessibility.md    ← public UI
- ... (etc.)

Anything I should add or drop?
```

Wait for the user's response. Adjust the list. Then proceed.

### Step 3 — Bootstrap the operational substrate

Create these files before the architecture contracts (so the contracts can reference them):

- `AGENTS.md` — instructions for AI coding agents working in this repo
- `CLAUDE.md` — Claude-specific quick-reference (often imports AGENTS.md)
- `README.md` — only if missing; minimal stub OK
- `docs/STACK.md` — the locked tech stack with rationale links to ADRs
- `docs/TICKETS.md` — work-tracking file with the ticket schema (or note that GitHub Issues is being used instead)
- `docs/LOGBOOK.md` — chronological development log with the first entry being "project kickoff"

Use `references/bootstrap-files.md` for starter templates. Customize them to the project — don't paste them verbatim.

### Step 4 — Draft contracts

For each contract on the approved list, follow `references/contract-template.md` exactly. The template is modeled on the Volume project's existing contracts: status header → purpose & scope → numbered sections → tables/diagrams → files index → open questions.

**Drafting protocol:**

- Write each contract self-contained. A reader should be able to understand the topic from the contract alone, with cross-references to other contracts where overlap is real.
- When a section needs information you don't have, write "**OPEN:** {the question}" inline. Don't make it up. Don't skip it silently. The contract is a draft; open questions are a feature, not a bug.
- Mark every contract `> **Status:** ⚠ Draft — Unreviewed` at the top. This signals to future readers that the contract has not been ratified yet.
- File a ticket in `docs/TICKETS.md` for each contract: `T-{NNN}: Review and ratify {contract-name}`. Reference the ticket from the status header.
- Cross-link contracts using relative paths (e.g. `[multi-tenancy.md §3](./multi-tenancy.md)`).

**Drafting order matters.** Foundation first, then layers that depend on it:

1. `01-product/definition.md` (everything else references this)
2. `01-product/roadmap.md`
3. ADRs for major locked tech decisions (`adr/0001-*` etc.) — these underpin the system contracts
4. `02-system/system-architecture.md` (top-level wiring)
5. Other `02-system/` contracts (multi-tenancy, security, auth, etc.)
6. `03-data/` contracts
7. Surface-area contracts (`08-admin/`, `09-public-site/`, `10-modules/`, etc.)
8. Compliance/operations contracts last (they reference everything else)

**Pacing.** Don't dump 20 files at once with no checkpoints. Draft 2–4 related contracts, then pause and surface them to the user for review:

> "Drafted: 01-product/definition.md, 01-product/roadmap.md, 02-system/system-architecture.md. Want to review these before I move on, or keep drafting?"

This gives the user a natural rhythm to redirect, and prevents the rest of the set from inheriting wrong assumptions baked into the early ones.

### Step 5 — Mode B specifics (existing project gap-fill)

For brownfield, replace step 1's open-ended interview with an audit:

1. **Inventory existing contracts.** List every file under `docs/architecture/` (or equivalent). Read them all. Build a mental map of what's covered.
2. **Inventory the codebase.** Skim the repo's top-level structure, package.json/Cargo.toml/pyproject.toml, primary frameworks, deployment config. Identify what the system *is* and what it *does* — the same questions as Step 1, answered from evidence instead of from the user.
3. **Compare against the menu** in `references/contract-dimensions.md`. For each dimension that applies to this project, ask: is there a contract for it? If yes, does it actually cover the dimension or is it stub-quality?
4. **Produce a gap report.** Present it as a table:

   ```
   | Contract                              | Status         | Priority |
   |---------------------------------------|----------------|----------|
   | 01-product/definition.md              | ✅ exists      | —        |
   | 02-system/security.md                 | ❌ missing     | high     |
   | 02-system/multi-tenancy.md            | ⚠ stub         | high     |
   | 02-system/observability.md            | ❌ missing     | medium   |
   | 09-public-site/accessibility.md       | ❌ missing     | medium   |
   ```

5. **Confirm scope with the user**, then draft the gaps (and revise stubs only if explicitly asked).

See `references/existing-project-audit.md` for the detailed gap-detection heuristics.

---

## Contract format (read this before drafting)

The full template is in `references/contract-template.md`. The shape, in brief:

```markdown
# {Title}

> **Status:** ⚠ Draft — Unreviewed  ·  **Review ticket:** [T-NNN](../../TICKETS.md)

{One-paragraph intro: what this contract covers, the cross-references to related contracts.}

---

## 1. Purpose & scope

### 1.1 In scope
- {bulleted list of what's covered}

### 1.2 Out of scope
- {bulleted list of what's deliberately not covered, with cross-references}

---

## 2. {The substantive content begins}

{Numbered sections. Use tables, code blocks, ASCII diagrams freely. Mark unresolved items as **OPEN:** {question}.}

---

## N. Files

| File | Role |
|---|---|
| {path} | {what it does} |

---

## N+1. Open questions

- **{Question}** — {context}. Defer / decide-by-{date} / blocked-on-{thing}.
```

Match this format exactly. The existing contracts in this user's reference project (Volume) follow it religiously — consistency across contracts is what makes them readable as a set.

---

## Contract dimensions (the menu)

The full menu with "when to include" guidance is in `references/contract-dimensions.md`. Brief overview of the categories you'll be pulling from:

- **01-product** — what the product is, who it serves, the roadmap
- **02-system** — top-level architecture, security, multi-tenancy, auth, API conventions, observability, caching, jobs, rate limits, migrations, billing, custom domains, tenant lifecycle
- **03-data** — data model, schema conventions, asset pipeline, content modeling
- **04-design-system** — design tokens, themes, grid, effects (skip if no UI)
- **05–08** — surface-area contracts: blocks/components, primitives, blueprints, admin UI
- **09-public-site** — SEO, accessibility, navigation, static rendering, forms
- **10-modules** / **11-integrations** — module system, third-party integrations
- **02-compliance** — privacy, security, accessibility, sector-specific (HIPAA/PCI/SOC2/etc.)
- **04-performance** — scalability, speed, cold-start risk
- **05-operations** — DevOps, cost, engineering practice
- **adr/** — Architecture Decision Records for locked stack choices

Not every category applies to every project. The point of step 2 (propose the list) is to prune the menu down to what's relevant.

---

## Anti-patterns

- ❌ **Drafting without proposing the list first.** You'll spend hours generating contracts the user doesn't want.
- ❌ **Filling in gaps with plausible fiction.** If you don't know how auth will work, write `**OPEN:** authentication provider not yet chosen` — don't invent a JWT flow.
- ❌ **Generic boilerplate.** A `security.md` that could apply to any web app is worthless. Specifics → threats *this* product faces → mitigations *this* stack offers.
- ❌ **Skipping the open questions section.** Every contract should have one. The absence of open questions usually means you made things up.
- ❌ **Drafting all contracts in silence then surfacing 20 files at once.** Pace it — 2–4 contracts then check in.
- ❌ **In Mode B, rewriting existing contracts unprompted.** Audit, identify gaps, draft *the gaps*. Existing contracts may have hidden context you'd erase.
- ❌ **Forgetting to file review tickets.** Each draft contract needs a `T-NNN: Review and ratify {name}` ticket in `docs/TICKETS.md` (or the project's equivalent tracker) so the contract doesn't stay "Draft — Unreviewed" forever.
- ❌ **Generating contracts when the project is single-developer and the user said "no GitHub Issues" / "no PRs."** Match the workflow rules in the project's AGENTS.md if one already exists — solo-dev projects don't want PR-gated review chains in their contracts.

---

## What "done" looks like

When you've finished a kickstart pass, the repo should have:

1. **Operational substrate** at the root and in `docs/`: AGENTS.md, CLAUDE.md, README.md (if it was missing), STACK.md, TICKETS.md, LOGBOOK.md.
2. **`docs/architecture/`** populated with the agreed contract set, each drafted, each with a Status header pointing to a review ticket.
3. **`docs/TICKETS.md`** populated with one review ticket per contract.
4. **`docs/LOGBOOK.md`** with a kickoff entry summarizing what was drafted and what's still open.
5. **A summary** delivered to the user: contracts drafted, contracts deferred, key open questions surfaced across the set, recommended next move.

The user's next session should be able to read `docs/architecture/` and know what the project is, how it's built, and what's been decided — without you in the room.

---

## Reference files

- `references/contract-template.md` — the exact template every contract should follow
- `references/contract-dimensions.md` — the full menu of contracts with "when to include" guidance, grouped by category
- `references/bootstrap-files.md` — starter templates for AGENTS.md, CLAUDE.md, STACK.md, TICKETS.md, LOGBOOK.md
- `references/existing-project-audit.md` — Mode B gap-detection procedure

Read each as needed; don't load all four upfront.
