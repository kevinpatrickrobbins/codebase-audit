# Source classification and ticket-source detection

## Classifying the repo's docs

**The discriminant is what a document does, not which directory it sits in.** Directory names lie — a `specs/` folder routinely holds both settled-design documents and observational surveys.

Ask of each document or directory: **does this record a decision, or an observation?**

| Records a DECISION → excluded | Records an OBSERVATION → readable |
|---|---|
| Architecture contracts | Audits and assessments |
| ADRs / decision logs / RFCs | Research notes and surveys |
| Design specs that settle a surface | Capability and inventory catalogues |
| Chronological decision journals | Benchmark and comparison reports |
| Anything phrased as "we will" / "the design is" | Anything phrased as "we found" / "this measured" |

The excluded set is neither **read into** a report nor **named by path** in one. Naming a path is repo state (it moves, it gets renamed, dated filenames advertise their own staleness) and it smuggles in a pointer inviting the next reader to make the comparison this pass exists to prevent. Classify silently; write nothing about it.

Why the asymmetry: a decision record is a statement of intent. Placed beside a ticket it competes with the ticket for authority, and older intent routinely wins that comparison even when the ticket is newer and therefore the more recent statement. Observational material makes no claim on intent, so it can only add.

### Procedure

1. List the doc tree two levels deep.
2. Read the repo's own conventions file (`CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md`) — these usually name which docs are authoritative, which is exactly the excluded set.
3. Sample one file from any directory whose function is unclear. Check its register: prescriptive or descriptive.
4. **Present the proposed split to the user and confirm it before researching any ticket.** Getting this wrong propagates the hijacking failure across the whole backlog.

### Trap: mixed directories

A directory can be mixed. Where it is, classify per file rather than per directory, and default an unclear file to *excluded* — an unread observational doc costs a little value; a read decision record costs the integrity of the pass.

### Trap: observational documents that end in a recommendation

Audit and review documents are frequently hybrids — an observed finding followed by an "Actionable Recommendation" field. The observation is usable; the recommendation is a decision record in miniature, and it often cuts against the very ticket being enriched.

Cite such a document by its **observation only**. Do not quote the recommendation, do not summarise it, and do not flag its presence as a notable feature of the document — pointing a reader at it, marked as actionable, imports it by reference just as effectively as quoting it. Describe what the finding *recorded*, and stop.

Same care applies to a benchmark comparison inside an audit: it is usually the premise of that document's recommendation rather than a neutral observation, and repeating it carries the argument along with it.

## Detecting the ticket source

Check in order, stopping at the first hit:

1. **GitHub Issues** — `gh` CLI present and a GitHub remote configured. Read: `gh issue list --state open --json number,title,body,labels,milestone,createdAt`. Post: `gh issue comment <n> --body-file <path>`.
2. **Linear / Jira / Asana / Airtable** — an MCP server or CLI configured for one of them. Confirm write scope before drafting; several are read-only in practice.
3. **Markdown** — `TICKETS.md`, `docs/TICKETS.md`, `TODO.md`, `BACKLOG.md`. Reports append to the ticket's own section. Warn the user that this mutates a tracked file rather than adding a comment, and confirm before the first write.

Always read the repo's ticket-conventions doc if one exists — label schemes, ID prefixes, and dependency notation vary, and reports should match local convention.

## Writing reports through a heredoc

Report bodies contain backticks, pipes, and quotes that break shell heredocs. Write the file with a file-writing tool, then pass it by path (`--body-file`). Do not pipe report text through a shell.

## Ordering

Ask the user; do not assume. Two defensible orders:

- **Newest first** — maximises relevance, since recent tickets are likeliest to be picked up.
- **By pickup likelihood** (milestone, priority, or a named next-up set) — better when the backlog is large, because it front-loads the tickets whose research will be consumed soonest.

These coincide at the top of most backlogs and diverge quickly below it.
