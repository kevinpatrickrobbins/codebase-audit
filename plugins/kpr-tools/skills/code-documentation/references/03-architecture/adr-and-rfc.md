# Decision records & design docs: ADRs and RFCs

ADRs and RFCs are **Explanation** mode (`diataxis: explanation`) — they record *why*, not *how-to*. An ADR captures one decision already made; an RFC proposes a change still under discussion. Neither gives numbered operational steps; if you find yourself writing "run `kubectl apply`," that belongs in a runbook (`04-operations/runbooks-and-incident.md`), not here.

## Contents

- [When to write an ADR vs an RFC](#when-to-write-an-adr-vs-an-rfc)
- [ADR: the MADR template](#adr-the-madr-template)
- [Status lifecycle and superseding](#status-lifecycle-and-superseding)
- [Filing convention](#filing-convention)
- [RFC / design-doc structure](#rfc--design-doc-structure)
- [Workflow: team vs solo (Volume)](#workflow-team-vs-solo-volume)
- [Quality checks specific to decision records](#quality-checks-specific-to-decision-records)

## When to write an ADR vs an RFC

Write an **ADR** for any decision that is **non-obvious and hard to reverse** — the future reader will ask "why is it like this?" and the code alone won't answer. Triggers:

- A choice between credible alternatives where the loser was reasonable (Postgres vs DynamoDB; REST vs gRPC).
- Anything that shapes interfaces, data models, build/deploy, or security posture.
- A constraint accepted under pressure (vendor lock-in, a deadline shortcut) that someone will later question.

Do **not** ADR the obvious (using the project's existing language) or the trivially reversible (a variable name). One decision per ADR — if it has an "and," split it.

Write an **RFC / design doc** when the change is **large enough to need review before building**: a new subsystem, a cross-cutting migration, an API others depend on. The RFC is the discussion forum; it often *concludes* in one or more ADRs that record what was decided. Rule of thumb: if you can state the decision in a paragraph, write an ADR; if you need to argue a design across pages and invite feedback, write an RFC, then distill its outcome into ADR(s).

## ADR: the MADR template

[MADR](https://adr.github.io/madr/) (Markdown Any Decision Record). Copy verbatim; delete the `Considered Options` block only if there genuinely was one path. Keep it short — an ADR is a page, not a thesis.

```markdown
---
title: "Use Postgres for the primary datastore"
slug: 0007-use-postgres-for-primary-datastore
summary: Records the choice of Postgres over DynamoDB for the primary datastore and the trade-offs accepted.
audience: contributor
diataxis: explanation
section: adr
order: 7
status: published          # doc lifecycle (publish-readiness); the ADR's own state lives in the body
tags: [adr, datastore, postgres]
related: [0009-event-sourcing-rejected]
version: "1.0"
last_reviewed: 2026-06-07
owner: platform-team
---

# ADR 0007 — Use Postgres for the primary datastore

- **Status:** Accepted
- **Date:** 2026-06-07
- **Deciders:** platform-team
- **Supersedes:** —
- **Superseded by:** —

## Context

What forces are at play? State the problem, the constraints (load, team
skill, budget, compliance), and the assumptions. Neutral and factual — no
solution yet. Cite real numbers and link source-of-truth, don't invent them.

## Decision

We will use Postgres (managed, via the cloud provider's RDS-equivalent) as the
primary datastore for transactional data.

State the decision in active voice, one sentence, then any essential scope
("…for transactional data; analytics stays in the warehouse").

## Consequences

Both directions — this is what makes an ADR honest.

- **Positive:** strong consistency and transactions; team already fluent in SQL;
  rich ecosystem (migrations, pooling, backups).
- **Negative:** vertical-scaling ceiling we must plan around; managed-service
  cost at our projected volume; no built-in global multi-region writes.
- **Neutral / follow-up:** revisit if write throughput exceeds ~5k tx/s
  (tracked in ticket BACK-142).

## Considered options

| Option | Pros | Cons |
|---|---|---|
| **Postgres** (chosen) | Transactions, team fluency, mature tooling | Single-region writes, scaling ceiling |
| DynamoDB | Serverless scaling, low ops | Eventual consistency, access-pattern lock-in, team ramp-up |
| MySQL | Familiar, mature | Weaker JSON/indexing for our query shapes |

## Links

- Related: ADR 0009 (event sourcing rejected)
- Source of truth: `infra/db/schema.sql`, `docs/architecture/system-and-component.md`
```

Authoring rules:
- **Context is neutral** — describe forces, not the answer. The reader should be able to reach a *different* decision from the same context if their constraints differ.
- **Consequences are bidirectional** — an ADR with only upsides is propaganda. Name the cost you accepted.
- **Immutable once Accepted.** Don't rewrite history; if the decision changes, write a *new* ADR that supersedes this one (below).
- **Cross-link, never duplicate** facts that live in code or other docs (point 5, `quality-bar.md`). Reference the schema file; don't paste the schema.

## Status lifecycle and superseding

The ADR's decision status lives **in the body** (the `Status:` line), distinct from the doc-publishing `status` in frontmatter. Allowed values and transitions:

```
Proposed ──accept──▶ Accepted ──supersede──▶ Superseded
    │                                              ▲
    └────────────────── reject ───────────────────┘ (Rejected, kept for the record)
```

- **Proposed** — drafted, under discussion (often the ADR distilled from an open RFC). Frontmatter `status: draft`.
- **Accepted** — decided and in force. Frontmatter `status: published`. The body is now immutable.
- **Superseded** — replaced by a newer ADR. Do **not** delete it. Set body `Status: Superseded by ADR 0023` and add `Superseded by: 0023-…` to the header; in the new ADR set `Supersedes: 0007-…`. Keep frontmatter `status: published` (the record still matters) or `archived` if your nav hides retired records — link both ways either way.
- **Rejected** — considered and declined; retained so the same idea isn't re-litigated. Body `Status: Rejected`.
- **Deprecated** — optional, for a decision aging out without a direct replacement.

Superseding is append-only: the old ADR keeps its number forever and points forward; the new one points back. A reader landing on the old one is never stranded.

## Filing convention

```
docs/
  adr/
    0001-record-architecture-decisions.md   # the meta-ADR: "we will keep ADRs"
    0007-use-postgres-for-primary-datastore.md
    0009-reject-event-sourcing.md
  rfc/
    0003-multi-tenant-isolation.md
```

- **Path:** `docs/adr/NNNN-kebab-title.md`. Zero-padded sequential `NNNN` (start at `0001`), assigned at creation, never reused, never renumbered.
- **Filename = `slug`** (minus `.md`). Keep them identical so URLs and the `related[]` graph stay stable.
- **Seed with ADR 0001** — the meta-decision "we will record architecture decisions in ADRs." It bootstraps the practice and dates it.
- RFCs file the same way under `docs/rfc/NNNN-…`. An accepted RFC links to the ADR(s) it produced; those ADRs link back.

## RFC / design-doc structure

For a change too big for a single ADR. Copy-ready skeleton — same canonical frontmatter (`diataxis: explanation`, `section: rfc`), body below:

```markdown
# RFC 0003 — Multi-tenant data isolation

- **Status:** Draft        # Draft → In review → Accepted | Rejected | Withdrawn
- **Author(s):** @aileen
- **Reviewers:** platform-team, security
- **Created:** 2026-06-07
- **Tracking:** BACK-201

## Summary
One paragraph a reader can skim: what changes, for whom, and the headline
trade-off. If they read nothing else, they get the gist.

## Motivation
Why now? The problem, who feels it, the cost of doing nothing. The success
criteria this design must meet. Link evidence; don't assert pain you can't show.

## Detailed design
The proposal in full: components, data model, interfaces, sequence of behavior,
failure modes, migration/rollout path, security and privacy impact. Use
diagrams (keep Mermaid as text — see `diagrams.md`). Reference real signatures
and files; never invent an API. This is the bulk of the doc.

## Alternatives
The other credible designs and why this one wins. "Do nothing" is always a
listed alternative. Be fair to the losers — a strawman weakens your own case.

## Drawbacks
The honest costs of *this* proposal: complexity added, perf hit, migration risk,
new operational burden. Every real design has them.

## Open questions
What's genuinely unresolved and needs reviewer input. Convert each to a tracked
item before the RFC reaches Accepted; an Accepted RFC has no dangling questions.

## Resolution
(Filled at decision time.) Outcome + the ADR(s) this RFC produced, e.g.
"Accepted; recorded as ADR 0011 and ADR 0012."
```

RFC status lifecycle: **Draft → In review → Accepted / Rejected / Withdrawn**. Like an ADR, an accepted RFC is a historical record — later changes get a new RFC or an ADR, not an edit.

## Workflow: team vs solo (Volume)

Keep actors generic; adapt to the team's reality.

- **Team / normal projects (default):** RFCs are proposed and reviewed via **pull request** against `docs/rfc/`; reviewers comment inline; merge = "In review" → "Accepted." Open questions and follow-ups become **GitHub Issues**. "Edit on GitHub" footer is fine. The reviewer set is the `Reviewers:` line.
- **Solo dev / `--site volume`:** **no pull-request, no GitHub Issues, no "Edit on GitHub."** The author *is* the decider — `Deciders:`/`Reviewers:` is one person or omitted. Follow-ups and open questions become **Airtable** tickets (cite the record id in `Tracking:` / `Links`), never Issues. Each ADR/RFC is a `collection_items` row on `volume:doc-page` with `diataxis: explanation` (encode in `tags` as `diataxis:explanation` until the landed schema carries the field — see `content-model-and-frontmatter.md` §4). There is no `edit_link`; cross-links use internal slugs.

The decision content is identical across both — only the *review mechanism* and *follow-up tracking* change.

## Quality checks specific to decision records

Beyond the 10-point bar (`quality-bar.md`), an ADR/RFC ships only when:

- **Pure Explanation** — no numbered operational steps, no parameter dump. Steps → runbook; exhaustive options → reference.
- **Consequences/Drawbacks are bidirectional** — at least one real negative is named.
- **Context lets a different reader decide differently** — it states forces, not a foregone conclusion.
- **Superseding is wired both ways** — old → new and new → old links resolve; no orphaned or silently-deleted record.
- **Every fact is grounded** — versions, limits, signatures cross-linked to `file:line` or another doc, not retyped (and never invented).
- **Number is unique and immutable** — `NNNN` never reused or renumbered; filename matches `slug`.
