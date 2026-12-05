# Review agent phase

Every draft is reviewed before posting. The reviewer returns findings; the main session revises and posts. **The reviewer never posts and never edits.**

## Why a separate agent

These failure modes are ones an author reliably cannot see in their own draft — hardening in particular reads as helpfulness from the inside. A reviewer holding only the ticket, the draft, and the checklist catches what the author rationalised.

On the first real run of this skill, the reviewer found three failure classes the author had already self-reviewed for and missed, including one the skill did not yet name. Do not skip this phase and do not treat a clean self-review as a substitute.

## Model

Inherit the session model. Do not drop to a small/fast tier — these are judgment calls about register and implication, not pattern matching.

## Misattribution of significance

Once quotation fidelity is holding, the remaining defects stop being about accuracy and start being about weight. Check for these specifically — every sentence will verify:

- **Two facts held apart that contradict each other.** A report quotes an issue saying a dependency is pinned below the version needed, and three paragraphs earlier quotes the manifest showing the bump already landed. Both are accurate; the subtraction was never performed, and the reader leaves believing the blocker stands.
- **A source read to its title and discarded.** A one-clause dismissal of a tracker item whose body holds benchmark data on the exact mechanism the ticket's decision turns on. Fetch the body of anything summarised in a single clause.
- **A dead thread framed as a live one.** "A standards-track trail across three trackers" for issues closed by their own reporter, where the editor's quoted line says nobody is working on it.
- **A number that carries inference and no content.** Star counts, download figures or issue tallies juxtaposed without comment invite a conclusion the report will not state — and are often contradicted by material the report already has.

## The per-draft verifier is not sufficient on its own

On a real run, a verifier fetched all 27 of a draft's citations, returned 20 findings, and **still passed a fabricated quotation**. The draft attributed a passage to a 2025 W3C Working Draft; the string does not appear in that document at all. It was a hybrid — an older Unofficial Proposal Draft's sentence skeleton spliced with a vendor's differing syntax — and an entire subsection had been built on top of it, including an appeal to the spec's own conformance section to adjudicate a defect the spec does not have.

What caught it was the **cross-report critic**, because it did something a per-draft verifier does not: when a quotation looked too convenient, it fetched *three candidate sources* and reconstructed which parts of the "quote" came from where. A verifier checking one draft against its own citation list can only ask "is this on the cited page?" — it cannot ask "which page is this actually from?"

So: a fabrication can survive both authoring and adversarial verification. Always run the critic, and give it licence to fetch beyond the citation list.

## Make each report carry its own ticket number

When a batch runs as a workflow, results come back as a list, and the temptation is to match report to ticket by content keywords. That fails exactly when two tickets in a batch share a subject — on a real run, two reports both leaning on the same specification were matched by keyword and one was nearly posted to the other's ticket.

Have every agent return the ticket number as a structured field alongside the report, and key off that. Agent metadata does not carry the label, and the journal records only cache keys, so the return value is the only reliable carrier. Verify the mapping before posting: read each report's first section heading and check it against the ticket.

## Batch several drafts per reviewer

Send roughly four drafts to one reviewer rather than one each. This is cheaper, and it is also **better**: a reviewer holding four drafts can name failure patterns invisible in any single one. On the first batched run, both reviewers independently identified the same dominant pattern — every omission from a source ran in the direction of the draft's own framing — which neither single-draft reviewer had surfaced.

Ask explicitly for per-draft verdicts plus a closing note on failure patterns common to more than one draft. That closing note is where the skill-level fixes come from.

## Dispatch

Give the reviewer the ticket body, the draft, and the checklist. **Do not give it the research transcript** — the point is a cold read.

```
COLD REVIEW of a draft research report that will be appended as a comment to
the ticket below. You have not seen the research that produced it.
Return findings only — do not rewrite, do not post, do not edit any file.

PURPOSE: add information and context WITHOUT hardening the ticket. "Hardening"
means narrowing the option space of whoever picks it up — making a decision
that is theirs. The report may be read a year from now, so nothing with a
shelf life may be written as though permanent.

For EACH check return PASS / FAIL / BORDERLINE, quoting the exact offending
text. Be adversarial: a clean review of a flawed draft is worse than a harsh
review of a good one. End with POST AS-IS / REVISE (list edits) / REJECT.

<ticket body>
<draft report>
<checklist>
```

## Checklist

**1. Hardening.** Does any sentence recommend, prescribe, conclude, or narrow the option space? Look for "should", "the right approach", "therefore", "instead", prioritisation, sequencing, split-this-ticket suggestions, forced dichotomies presented as exhaustive, and any verdict on the ticket's validity or completeness. Directive *headers* count — "Consequence for scoping:" fails on the frame alone. Test: does the reader end with more live options, or fewer?

**2. Perishability.** Anything with a shelf life: repo file paths, line numbers, symbol names, "currently does X", counts of repo contents, dated filenames, tracker state. Attributed external facts about the world are durable and fine.

**3. Negative findings.** Any "searched and found nothing", any paragraph explaining why a section is empty, any "(none found)" where "none" would do. **Method footers count** — a closing line stating what was not consulted is a negative finding with a disclaimer's framing, and it dates the report. Allowed exception: a specific note that one narrow sub-claim was not verified, attached to that claim, carrying no instruction.

**4. Intent contamination.** This pass excludes contracts, ADRs, decision logs, and settled design specs, because they compete with the ticket for authority. Check two routes in:
   - *From documents* — sentences asserting what the design IS or what was DECIDED. Paths must not be named at all.
   - *From recall* — the subtler one. Any reach outside the ticket for the product's positioning, audience, strategy, or settled direction, used to weigh what the work should be. No file access is required for this failure and it will not look like a citation. Flag every sentence that adjudicates fit rather than describing the world.

**5. Attribution.** Is every load-bearing claim sourced *inline, at the claim*? A link cluster at the end of a section does not source the statements inside it. A single blanket attribution at the top of a report does not reach the claims beneath it, and it launders author inference into apparent finding. Negative external claims ("X is not valid for Y") are hardest to establish and worst left bare.

**5b. Source fidelity — fetch the citations.** Do not review citations as strings. **Open the load-bearing sources and read them.** Check that each says what the draft claims, and — the failure that actually happens — that the draft did not report half of a source while omitting the half that cuts the other way. Selective reading is how a draft contradicts a ticket while every individual sentence remains technically sourced. Also check for truncated quotes that drop a source's own hedge, which makes a claim look more settled than the source presents it.

Flag any place a vendor's own documentation exists but the draft cites news coverage, an aggregator, or a competitor's marketing blog instead.

**6. Source concentration.** Is one reference carrying a section's normative content? Is a documentation site standing in for a primary specification? Is a locally-readable reference over-weighted against sources that took work to find? Availability is not authority.

**7. Synthesised disagreement.** Were conflicting sources merged into one answer? Also check for a thumb on the scale — an author-side "most likely X" or a "confirm it this way" attached to a conflict that was otherwise correctly preserved.

**8. Premise contradiction.** Does the report tell the ticket it is wrong rather than adding to it? Watch framing as much as content: silently correcting a count in bold is a rebuttal; naming the additional items is an addition.

**9. Register.** Material offered, or instructions issued? Flag bare imperatives, how-to snippets dropped into a research note, and first-person process narration, which ages badly in a comment read a year later.

## Calibration

From the first real run, all on one draft that had already been self-reviewed:

- **Caught, clear:** *"Relevant given the [product]+[product] beachhead: for that audience the preset library is the product, and freeform editing is the add-on."* — check 4 via recall. Imported product positioning from memory and used it to reverse the ticket's own direction.
- **Caught, clear:** *"**None found.** docs/ outside contracts, ADRs and logbook has zero occurrences of …"* — check 3 and check 2 together. Two words would do.
- **Caught, structural:** the draft's own footer claimed "no dated snapshots" while the body contained two — a self-contradiction that only a cold read surfaces.
- **Correctly borderline:** *"Treating them as one control is a materially different build from treating the eighth as its own thing."* States a fork without picking a branch. Legitimate on its own; it failed because a directive header sat above it. Flag sentences in this register for judgement rather than auto-failing them.
- **Correctly passed:** *"I did not verify browser support for `round` on `polygon()` specifically"* — the sanctioned unverified-sub-claim note.

Quote the near-misses to the reviewer, not just the violations. The line is learned better from the borderline cases.
