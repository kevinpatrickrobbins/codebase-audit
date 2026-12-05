# Architecture docs: system and component explanations

Architecture docs are **Explanation mode** (`diataxis: explanation`): they illuminate *why the system is shaped this way* and *how its parts fit*, for a contributor, operator, API consumer, or evaluator deciding whether to trust, extend, or operate it. They are read away from the keyboard. The instant a numbered "now run this" sequence appears, you have written a tutorial or runbook — extract it and link out.

## Contents

- [What this is for, and the purity rule](#what-this-is-for-and-the-purity-rule)
- [System overview: what / why / constraints](#system-overview-what--why--constraints)
- [The C4 levels as a doc structure](#the-c4-levels-as-a-doc-structure)
- [Component / module docs](#component--module-docs)
- [How-it-works narratives](#how-it-works-narratives)
- [Failure modes and invariants](#failure-modes-and-invariants)
- [Component-doc template (copy-ready)](#component-doc-template-copy-ready)
- [Verify before shipping](#verify-before-shipping)

## What this is for, and the purity rule

Hold Explanation discipline throughout (see `diataxis.md`):

- **Do:** discuss context, trade-offs, history, alternatives considered and rejected, and *why* the boundaries fall where they do. Connect parts. Admit what is imperfect. Ground every claim in the real code (`source-of-truth.md`).
- **Don't:** give numbered install/deploy steps (→ a how-to or `runbooks-and-incident.md`), enumerate every parameter and field (→ `api-reference.md` / `config-and-deployment.md`), or teach a concept from first principles with a guided exercise (→ a tutorial).

Smell test — if any of these appear, you are mixing modes and must split:

- A step that says "run `terraform apply`" → how-to/runbook.
- An exhaustive table of every env var or every endpoint → reference.
- "Let's build this together, step 1…" → tutorial.

Write to the reader's job, not the system's package layout. Headings name decisions and behaviors ("Why writes go through the queue", "What happens when the cache is cold"), not folders ("`src/services/`").

## System overview: what / why / constraints

The top-level architecture doc. One per system. Answer four questions, in this order, before any diagram:

1. **What it is** — one paragraph a new contributor or evaluator understands without prior context. The system's purpose in the reader's vocabulary, not "a Next.js monorepo with tRPC."
2. **Why it exists** — the problem it solves and the forces that shaped it. What was unacceptable about the alternative (no system, the old system, the obvious naive design)?
3. **Key constraints** — the non-negotiables that explain every downstream choice. Be specific and sourced: regulatory (data residency, retention), scale (p99 latency target, request volume), team (solo-maintained, no on-call), cost (must run on the free tier), or technical (single-region, eventual consistency tolerated). Constraints are the spine of an architecture explanation — most "why is it like this?" answers trace back to one.
4. **Shape, in one diagram** — a C4 Context diagram (below). Keep the diagram as Mermaid text in the doc; do not retype its contents in prose (`diagrams.md`, single source of truth).

State what is **out of scope / explicitly not solved** — the boundary is itself a decision worth recording. For decisions weighty enough to need their own rationale and a status lifecycle, write an ADR and link it (`adr-and-rfc.md`); the overview summarizes and points, it does not relitigate.

## The C4 levels as a doc structure

C4 gives you a zoom ladder. **Each level is a different doc (or clearly separated section) for a different reader at a different distance** — never one diagram trying to show all four. Write a level only when a reader needs it; most systems need Context and Container, fewer need Component, almost none need Code.

| C4 level | Question it answers | Reader | Write it when | Diagram (see `diagrams.md`) |
|---|---|---|---|---|
| **1 · Context** | What is the system and who/what does it talk to? | Everyone — evaluator, new contributor, operator | Always. This is the system overview's diagram. | `flowchart` / `C4Context` — system as one box; users + external systems around it |
| **2 · Container** | What deployable/runnable units make it up (apps, services, DBs, queues) and how do they communicate? | Contributor, operator | Almost always, once there is more than one process or datastore | `flowchart` with subgraphs per container; label protocols on edges (HTTPS, gRPC, SQL) |
| **3 · Component** | What are the major parts *inside* one container and their responsibilities? | Contributor working in that container | Only for containers complex enough that the internal structure isn't obvious from the code | `flowchart` of components within one container boundary |
| **4 · Code** | How is one component implemented (classes, functions)? | Rarely documented | Almost never — the code and `docstrings`/`api-reference` are the source of truth; documenting it guarantees drift | Usually omit; generate a class diagram on demand instead |

Discipline: do not skip a level the reader needs (a Container diagram with no Context leaves them lost), and do not flatten levels into one over-dense diagram. Drill down only where complexity earns it. **Level 4 is a trap** — it drifts the moment code changes; prefer generated reference (`source-of-truth.md`).

## Component / module docs

A component doc explains **one** component, service, or module: why it exists, what it is responsible for, and how it relates to its neighbors. Use the template below. Each section has a job:

- **Responsibility** — one or two sentences: what this component owns. The sharp test is the *single-responsibility* phrasing: "owns X" / "is the source of truth for Y." If you need "and" three times, the component (or the doc) is doing too much — note the smell, don't silently redraw the boundary (scope discipline).
- **Interfaces (contracts)** — *what it exposes and what it requires*, by contract, not by listing every method. Inbound: the API/events/messages others call. Outbound: what it depends on. Link to the real signatures in `api-reference.md`/`docstrings` rather than copying them (they drift).
- **Dependencies** — what it needs to function (other components, datastores, third-party services) and the *nature* of each coupling (synchronous call, async event, shared DB — flag shared DBs, they couple deployment). Note direction so the reader can reason about blast radius and deploy order.
- **Data flow** — how data enters, is transformed, and leaves. A short narrative plus a sequence diagram for non-obvious flows (`diagrams.md`). Name the *shape* of the data and where it is persisted, not every field.
- **Invariants & failure modes** — see the next two sections; every non-trivial component doc carries both.

Keep it about *this* component's reason-for-being and relationships. Method-by-method detail is Reference; "how to add a new handler" is a How-to.

## How-it-works narratives

A how-it-works narrative traces **one important path through the system end to end** — "what happens when a user submits an order", "how a webhook becomes a database write". It is the most valuable architecture artifact because it crosses component boundaries the way the *system* does, not the way the *folders* do.

Write it as prose + a sequence diagram (keep the diagram as Mermaid text; `diagrams.md`):

- **Trigger** — what starts the flow (a request, a cron tick, an inbound event).
- **The path** — each hop, in order, naming the component and *what it decides or transforms*, not its line numbers. "The gateway authenticates, then enqueues; the worker dequeues and writes; a projection updates the read model."
- **The why at each fork** — this is the Explanation payload. Why async here? Why does this step validate again? Why two writes? Each fork is a trade-off worth one sentence.
- **Where it can diverge** — the unhappy paths (auth fails, queue is full, downstream times out) — narrated, then detailed in the failure-modes section.

Pick the two or three paths that carry the system's essential complexity. You are explaining the design, not transcribing the call stack.

## Failure modes and invariants

This is what separates a real architecture doc from a box-and-line picture. It is also the highest-value content for operators and for any contributor about to change the component.

**Invariants** — statements that must *always* hold, that the design depends on. Make each one falsifiable and sourced:

- "An order is never charged twice — the payment step is idempotent on `orderId` (enforced at `payments/charge.ts:42` via a unique constraint)."
- "The read model is eventually consistent; a write is visible within ~2s, never instantly."
- "Every queue message is processed at-least-once — consumers MUST be idempotent."

State *what enforces* each invariant (a DB constraint, a lock, a single-writer rule). An invariant nobody enforces is a wish; say so if that's the truth.

**Failure modes** — for each plausible failure, what happens and what the design does about it. A table keeps it scannable and honest:

```markdown
| Failure | Trigger | Effect | Mitigation / behavior | Operator action |
|---|---|---|---|---|
| Queue backpressure | Downstream slower than inbound | Latency climbs; messages buffer | Bounded queue; sheds load at 10k depth (returns 503) | Scale workers; see runbook |
| Cache cold start | Process restart / deploy | First requests hit the DB; p99 spikes ~1s | Lazy warm; no thundering-herd guard yet | Pre-warm on deploy; ticket open |
| Partial write | Crash between the two writes | Read model lags the write model | Reconciler reruns projection on restart | Usually self-heals; verify lag metric |
```

Be honest about gaps ("no thundering-herd guard yet"). Naming an unmitigated failure is information, not a confession — it is exactly what a reader extending the system needs. Link operator actions to the runbook (`runbooks-and-incident.md`); the architecture doc explains the failure, the runbook gives the steps.

## Component-doc template (copy-ready)

Frontmatter is the canonical schema (`content-model-and-frontmatter.md`); `diataxis: explanation`, `audience` is usually `contributor` or `operator`. Replace every bracketed slot; **delete any section that isn't true of the component** rather than leaving an empty heading.

```markdown
---
title: "Payments service: architecture"
slug: payments-service-architecture
summary: "Why the payments service is a standalone, idempotent component and how a charge flows through it."
audience: contributor
diataxis: explanation
section: architecture
order: 40
status: published
tags: [architecture, component, payments]
related: [order-flow-how-it-works, adr-0007-idempotent-payments]
version: "2.4"
last_reviewed: 2026-06-07
owner: payments-team
---

## Responsibility
The payments service owns all interaction with the payment processor and is the
source of truth for a charge's lifecycle. It does **not** own orders or refunds
policy — it executes charges and reports their state.

## Context
[One C4 Container-level Mermaid diagram showing this component among its
neighbors. Keep the diagram as text; see diagrams.md. Do not narrate its edges.]

## Interfaces
**Inbound** — `POST /charges` (REST) and the `order.confirmed` event.
Full request/response contract: see [API reference: Charges](/api/charges).
**Outbound** — calls the processor's `Charge.create`; emits `charge.succeeded` /
`charge.failed` events. Signatures: see [SDK reference](/sdk/payments).

## Dependencies
- **Postgres `payments` schema** — owned exclusively by this service (no shared writes).
- **Processor API** (third-party, synchronous) — the one hard external dependency;
  an outage here fails charges fast rather than queuing them. See failure modes.
- **Event bus** (async, outbound only) — downstream consumers are decoupled.

## Data flow
A charge enters via `order.confirmed`, is validated against the order amount,
persisted as `pending`, sent to the processor, then transitioned to
`succeeded`/`failed` on the processor's response. The read side projects state to
the order timeline. See [How a charge flows](/architecture/order-flow-how-it-works).

## Invariants
- A given `orderId` is charged **at most once** — unique constraint on
  `charges.order_id` (`payments/charge.ts:42`); retries are idempotent.
- A charge never sits in `pending` indefinitely — a reconciler sweeps stale
  `pending` rows after 5 minutes and queries the processor for true state.

## Failure modes
| Failure | Trigger | Effect | Mitigation | Operator action |
|---|---|---|---|---|
| Processor timeout | Processor slow/down | Charge stays `pending` | Reconciler resolves within 5 min | Check processor status page; runbook §3 |
| Duplicate event | Bus redelivers `order.confirmed` | None — idempotent | Unique constraint rejects 2nd write | None |

## Why it's a separate service
[The Explanation core: the trade-off. e.g. PCI scope isolation and an
independent deploy cadence justified the operational cost of a separate service;
the rejected alternative — a module in the monolith — kept the whole app in PCI
scope. Link the ADR: adr-0007-idempotent-payments.]
```

## Verify before shipping

Against the quality bar (`quality-bar.md`), an architecture doc passes when:

- **One mode.** Pure Explanation — zero numbered procedures, zero exhaustive parameter tables. Those live in how-tos and reference; cross-link them.
- **Sourced, not invented.** Every invariant, component name, file path, and `file:line` citation read from the real code (`source-of-truth.md`). No fabricated component, no guessed data flow. A diagram's contents match the code it describes.
- **Diagrams are text, not duplicated prose.** Mermaid/PlantUML kept as text in the doc (diffable, accessible, in-site); never rasterize unless the target can't render it; never retype the diagram's edges in a paragraph (`diagrams.md`). Every diagram has a text alt/lead so it is not the sole carrier of meaning (WCAG 2.2).
- **Boundaries respected.** If you noticed the *real* component boundary is wrong while documenting it, that is a finding to surface (an ADR proposal or a ticket) — not a license to silently redraw it in the doc.
- **Honest about gaps.** Unmitigated failure modes and unenforced "invariants" are named as such, not hidden.
- **Wired.** `related[]` links to its ADRs, its how-it-works narrative, and the runbooks for its failure modes all resolve.

> **`--site volume`:** no "Edit on GitHub", no PR/Issue links. Cross-links use internal slugs; follow-ups (a wrong boundary, a missing reconciler) become **Airtable** tickets, not GitHub Issues. Each component doc is one `volume:doc-page` `collection_item` (`content-model-and-frontmatter.md`); encode `diataxis:explanation` in tags until the landed schema carries the field.
