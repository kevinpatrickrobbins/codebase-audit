---
name: tickets-research
description: Research-enriches open tickets so future sessions don't have to. Per ticket, decides whether it needs external research or has in-repo exemplars, conducts it, has a review agent check the draft, and appends a report as a comment. Adds information WITHOUT hardening the ticket — no verdicts, no recommendations, and deliberately no decision records (contracts, ADRs, decision logs, design specs) or current code state, because the first hijacks a ticket's intent and the second expires. Auto-detects ticket source (GitHub Issues, Linear, Jira, Airtable, markdown) and classifies the repo's doc tree. Use when asked to research or enrich a backlog, flesh out sparse tickets, pre-research issues ahead of a coding session, prepare tickets for handoff, or when tickets are too thin to act on. Also use when someone says work stalls because tickets need research before they can start. Not for auditing ticket hygiene or finding stale tickets — that is a different job. Invoke via /tickets-research.
---

# Tickets Research

Turn a backlog of thin tickets into a backlog of researched ones, so the research cost is paid once by a dedicated session instead of repeatedly by every session that opens the ticket.

## The two governing rules

**1. Bank only what does not expire.** A research report may be read a year from now. Anything with a shelf life must not be written down as though it were permanent.

**2. Widen the option space; never narrow it.** Enrichment and hardening both add words. Only enrichment adds options. Hardening forecloses a decision that belongs to whoever picks the ticket up.

## Three things this pass never does

Each corresponds to a real, repeatedly-observed failure. Do not reintroduce them.

**Never compare the ticket against decision records.** No contracts, ADRs, decision logs, RFCs, or design specs. Placing one beside a ticket creates a competition for authority that resolves toward whichever source the reader trusts — which is how a decision record written months ago ends up overruling a ticket written last week. A newer ticket is the more recent statement of intent. Excluding these means nothing in the report can outrank the ticket.

> **Intent leaks through recall, not just through files.** The failure does not require opening a document. Stating a product's positioning, strategy, target audience, or settled direction from memory — and using it to weigh what the ticket should build — is the identical hijacking with no file access involved. Watch for any sentence that reaches outside the ticket for what the product *is about*. Observed in the wild on the first real run of this skill.

Do not name excluded documents by path either. A path is repo state: it moves, gets renamed, and dated filenames advertise their own staleness. Naming one also smuggles in a pointer that invites the next reader to do the comparison this pass exists to prevent.

**Never record current code state.** File paths, line numbers, symbol contents, "this function currently does X", counts of things in the repo. All of it expires, and in a fast-moving repo it expires quickly. A confident stale citation is worse than no citation, because it gets trusted.

**Never record negative findings.** No "searched, found nothing." Absence of evidence expires while evidence does not — "Framer ships X" stays true because it happened; "nobody ships X" is true only until someone does. Worse, a negative is *suppressive*: it discourages the very re-search that would refresh it. If research came up thin, the report is simply short. An empty section invites filling; a paragraph explaining the emptiness invites skipping.

> This includes **method footers**. A closing line stating what the pass did not consult is a negative finding wearing a disclaimer's clothes, and it dates the report. Omit it. The report's own contents are the only statement of method it needs.

## What this is not

Distinct from ticket-hygiene audits (stale/duplicate/silently-completed detection) and from drift audits that reconcile code against contracts. Those render verdicts. This one never does. If asked for verdicts, that is a different job — say so.

## Phase 0 — Discovery (once per repo)

Before touching any ticket:

1. **Detect the ticket source.** Check in order: `gh` CLI plus a GitHub remote (GitHub Issues), Linear/Jira/Airtable MCP tools or CLI config, then markdown files (`TICKETS.md`, `docs/TICKETS.md`, `TODO.md`). Read the repo's own conventions doc if one exists.
2. **Classify the doc tree.** See `references/source-classification.md`. Produce the excluded list (decision records) and the readable list (observational material), and confirm the classification with the user once before proceeding. Directory names lie; classify by what a document *does*.
3. **Identify the repo's external reference set.** Some repos name benchmark products or reference implementations. Treat every one as **one reading among several, never load-bearing** — including any reference codebase checked out locally. A locally-readable reference is the most citable and therefore the most likely to dominate by pure availability bias. Being greppable is not evidence of being right.
4. **Confirm ordering and batch size** with the user. Newest-first maximises relevance; ordering by milestone or by likelihood of being picked up next is often better.

## Phase 1 — Research pass

For each ticket, in the agreed order:

### Step 1 — Re-check the ticket is still open, then read the whole body

**Confirm open state immediately before researching, not when the batch was planned.** On a real run, two tickets closed between being queued and being researched, and a full research-verify-revise cycle was spent on each. In a fast-moving backlog the ticket itself is perishable — a queue assembled an hour ago is already a stale artifact. Re-check at the moment of work, and drop anything closed.

Never triage from a title. A title in a list is not a ticket. Judging sparseness from a list view is a known and repeated error.

### Step 1b — Name what the ticket is actually deciding

Before researching, state the decision the ticket turns on, in one sentence, from its body. Then check the research direction against it.

The failure this prevents is **thorough research into an adjacent question**. On a real run, a ticket about component API design — whether to extract a shared control, what its prop surface should be — mentioned accessibility in one four-word clause, and came back with an exhaustive WCAG conformance report and nothing on props, composition, or the extract-or-don't call. Another, deciding how to present a single navigation row, came back with a treatise on disabling form controls; it even established early that the relevant element does not accept the `disabled` attribute, and continued anyway.

Where a batch was planned from summaries, treat the summary as a hint and the body as the authority. A topic written from a title routinely targets the wrong axis, and a research agent handed one will follow it.

### Step 2 — Triage

**Does the ticket's subject exist outside this codebase?** If a spec, standard, another product, or an established practice bears on it, it belongs in this pass. If it is only about how this codebase's own internals are wired, it belongs to Phase 2.

**Borderline goes in.** A thin report costs almost nothing. Wrongly excluding a ticket costs the thing this pass exists to fix.

**Sparse tickets get the most work, not the least.** They are the primary target. Never hand a sparse ticket back to the developer to flesh out — its sparseness is the skill's problem to solve, not theirs.

### Step 3 — Research

Two buckets:

- **External** — specs and standards, how several comparable products solve it, library or platform documentation, baseline/support status, established interaction patterns. Prefer primary sources.
- **In-repo exemplars** — only from the observational list built in Phase 0. Also check sibling tickets, which frequently carry prior research.

Rules while researching:

**Draft only from sources you actually opened. Never from search-result summaries.** This is the rule that matters most, and violating it produced fabricated attributions on the first batched run. A search summary blends several pages into one voice, strips hedges, drops dates, and omits status — so a claim from page B gets attributed to page A, a 2017 snapshot becomes present tense, and a closed issue reads as live. Search to *find* sources; fetch to *quote* them.

**Read the whole source, not the supportive half.** The dominant failure across real runs, named independently by two reviewers: every omission ran in the direction of the draft's own framing. The caution beside the benefit, the constraint beside the guarantee, the caveat that breaks the ticket's premise — all sat in the same document, often the same section. Before writing a section, ask what in this source cuts *against* the frame, and put it in.

**Read to the bottom of issue threads.** A thread's opening statement is not its resolution. Check what it concluded, who replied, and whether a later comment supersedes the part being quoted.

**Check status and currency before citing:**
- Tracker items — open or closed, answered or unanswered, and what closed them
- Documentation — archival and "not updated for" banners, superseded-section notices
- Specifications — whether a newer level or a snapshot supersedes the one being read
- Never write "the current version is X". It dates instantly and is usually already wrong.

**Before characterising a specification's status, check whether a published or final edition exists alongside the draft.** A rolling draft and a finished edition often live at different URLs under the same name, and the draft usually carries language like "do not implement this version" or "do not reference this version as authoritative." A report that finds only the draft concludes the spec is unimplementable — which is the opposite of true, and is a claim the whole ticket may rest on. This has recurred across separate runs on the same specification, so treat it as the default hazard rather than an unlucky one.

**Recompute any arithmetic a source lets you check.** A report that states a total and a breakdown should have the breakdown sum to the total. A self-contradicting count reached a draft on a real run, alongside a category framing ("split across four groups") that was structurally wrong because the groups were overlapping vocabularies rather than a partition — which silently erased the items belonging to none of them.

**Prefer the primary specification over a documentation site, and check whether they diverge.** Where a spec defines a term normatively, a docs site restating it is a secondary source that may differ in substance. Where they disagree, that disagreement is itself a finding.

**When you find a discrepancy, go one source upstream rather than stopping at it.** "Neither document's change log accounts for the difference" is where the research should start, not end — the drafts repository's commit history, an issue search on the standards tracker, or the docs project's own issue tracker will usually say why. A recorded discrepancy with no attempt to resolve it hands the next reader the same dead end.

**Follow the interop and status trails a source names.** If a page cites conformance-test results, per-engine standards positions, a bug tracker, or a working-group resolution, those are the discriminating sources for "does this actually work" and "why was it designed this way" — and they are routinely named and then not opened. A tracker that returns a sign-in page has public alternatives; route around it rather than abandoning the question.

**Attribute every external claim, inline at the claim.** An unsourced assertion is model recall, the least reliable input available. A blanket attribution at the top of a report does not reach the claims beneath it, and it launders author inference into apparent finding.

**Where sources disagree, the disagreement is the finding.** Reconciling them into one answer forecloses the decision — the same hijacking, arriving through the research door.

**Do not concentrate on one source**, especially a conveniently readable one. If a single source is carrying a section, the research is thin.

**Go to the vendor's own documentation first.** Tutorial blogs, news aggregators, agency marketing and competitor comparisons standing in for available first-party docs was flagged on every real run.

**If a string is emitted by a tool, get it from the tool.** A validator message, a compiler diagnostic or a CLI error has a first-party emitter that is usually one request away. Citing a third-party service that reproduces the output hands the next reader a citation to an intermediary for a fact with a permanent home. The same applies to a claim about what a file declares: quote the file's own header rather than inferring a version from strings that appear elsewhere in its body.

**Do not strengthen a tracker item's disposition.** "Closed as a duplicate of X" and "closed with a maintainer noting the same root cause as X" are different dispositions, and only one of them was written down. This class of drift is individually trivial and compounds across a hundred citations.

**Corroborate anything load-bearing that comes from a page blocking automated fetch.** Some vendor help centres return 403 to programmatic requests. A claim sourced only there cannot be re-checked by a reviewer, a critic, or any later session — it is unfalsifiable in practice, which is exactly the property a fabrication has. Find a second, fetchable first-party source for the structural claims, or carry less weight on that section. Do not write about the 403 in the report; that is a method statement.

**Never read a decision record**, even to "check context" — and never name its path in the report either.

### Step 4 — Draft, then review

Draft the report per `references/report-format.md`.

Then dispatch a review agent per `references/review-agent.md` — **always, before posting.** The reviewer checks the draft against the failure modes above and returns findings. Revise, then post. The reviewer never posts.

### Running a batch as a workflow

Past a handful of tickets, run the pass as a three-stage pipeline — research → verify → revise — one chain per ticket, with no barrier between stages so each ticket's review starts the moment its own research lands. Give the research agent the full rule set verbatim; give the verifier the checklist and the instruction to **fetch every citation**; give the reviser the verifier's findings plus a standing instruction that a fabricated or misattributed claim must be re-sourced or deleted, never softened and kept.

Two things worth building in:

- **Pass known prior defects into the research prompt** when re-doing a retracted report, and tell the agent to verify those claims rather than trust the summary. A defect list stops the same error recurring; "verify it yourself" stops the list becoming a new unchecked source.
- **Close with a completeness critic** over the whole set, asked what failure patterns repeat, which reports still argue rather than supply, which citations look too convenient to be true, and what source class nobody opened. Cross-report patterns are invisible from inside any single chain.

### Step 5 — Post

Append as a **comment**, never a body edit. The body is the developer's own words and intent; a comment is visibly dated and attributable.

Do not close, relabel, retitle, or otherwise mutate the ticket. If research suggests the work looks already done or duplicated, that observation does not belong in the report at all — it is a verdict. Raise it with the user separately.

## Phase 2 — Investigative direction (separate pass)

Covers every ticket, including the internals-only ones Phase 1 skips.

The insight: the durable half of a code investigation is not the answer, it is **knowing where to look and what question to ask.** That survives refactors. The answer does not.

So Phase 2 banks **investigative direction, not investigative findings** — the questions worth asking about the ticket's surface, and the searches that answer them, with nothing filled in. Nothing in it can rot, and therefore nothing in it can harden.

Design the specifics with the user before running it; it is deliberately not a mechanical extension of Phase 1.

## References

- `references/report-format.md` — the output contract and a full worked example
- `references/review-agent.md` — reviewer checklist and dispatch
- `references/source-classification.md` — classifying a repo's docs and detecting the ticket source
