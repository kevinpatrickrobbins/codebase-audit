# Report template

Use this exact structure. Write to `docs/audits/tickets-audit-YYYY-MM-DD.md`.

```markdown
# Tickets Audit — YYYY-MM-DD

## Summary

- **Source(s):** GitHub Issues | TICKETS.md | Airtable (and which, if multiple)
- **Tickets audited:** N open, M closed (total T)
- **Time window for activity checks:** last 30 days
- **Findings:** X critical, Y warning, Z notice
- **Codebase-relevance coverage:** all in-progress and blocked; sampled K of L proposed/ready
- **Top recommendations** (ranked by confidence × impact):
  1. ...
  2. ...
  3. ...

## Findings by severity

### Critical

- **#123 — Implement export pipeline** (silently-completed, codebase-relevance)
  - Acceptance criteria all satisfied by [src/export/pipeline.ts:1-180](src/export/pipeline.ts) shipped in commit `abc1234` (2026-03-12).
  - Ticket still labeled `in-progress`. Recommend close with logbook entry.

- **#145 — Migrate auth middleware** (stale, codebase-relevance)
  - The `auth/legacy.ts` module the ticket targets was removed in commit `def5678`. Replaced by `auth/v2/`.
  - Recommend close as obsolete; if the v2 migration has its own follow-up work, file a fresh ticket.

### Warning

- **#67 — Refactor settings panel** (status-drift)
  - Labeled `in-progress` since 2026-01-10; no commits referencing `#67` since then.
  - Recommend either resume, demote to `proposed`, or close.

- **#89 — Add bulk import** (content-quality)
  - Acceptance criteria read "works well for large files." Not testable.
  - Recommend tightening to specific row counts / time budgets before pickup.

### Notice

- Pairs of likely duplicates: #102 and #117 (both describe profile export).
- #54's body references `lib/profile.ts` which no longer exists at that path (moved to `src/profile/index.ts` in commit `ghi9012`). Update body.

## Findings by ticket

For every ticket with at least one finding, one block:

### #123 — Implement export pipeline

- **Source:** GitHub Issues
- **Current status:** in-progress
- **Dimensions flagged:** codebase-relevance (silently-completed)
- **Evidence:**
  - Acceptance criterion "CSV export downloads from /export route" satisfied by [src/routes/export.ts:42](src/routes/export.ts:42).
  - Criterion "Background worker handles >10MB exports" satisfied by [src/workers/exportWorker.ts:1-95](src/workers/exportWorker.ts).
  - Both shipped in PR #234, merged commit `abc1234` on 2026-03-12.
  - No logbook entry exists for the work.
- **Recommended action:** Close ticket with logbook entry covering commit `abc1234` and PR #234.
- **Confidence:** high.

### #145 — Migrate auth middleware

[same shape]

## Non-discriminating dimensions

Dimensions that passed for every ticket — noted to show what was checked and reassure the reader:

- All tickets had exactly one thematic label.
- No dependency cycles found.
- All referenced `#N` resolve to existing issues.

## Out-of-scope observations

Things noticed during the audit that aren't ticket findings but the human may want to act on:

- The `LOGBOOK.md` file is missing a 2026-04 section header — entries from that month are filed under March.
- `src/profile/` contains a `.bak` file that looks like a leftover from a refactor. Not ticket-related; flagging only.
- Recommend running [[contracts-audit]] separately — three tickets referenced contract decisions that may have drifted.

## Remediation — YYYY-MM-DD

<!-- Only present if the user asked for remediation, and appended to this same file after the fact — see SKILL.md's "Remediation (opt-in)" section. Omit this whole section if remediation wasn't run. -->

- **Closed:** #123 (silently-completed — commit `abc1234`), #145 (stale — module deleted in `def5678`)
- **Reopened:** #167 (closed on a false premise — see comment for contradicting evidence)
- **Commented (no status change):** #89 (stale path citation corrected), #55 (closing comment contradicted by live evidence)
- **Relabeled:** #454–457 (removed duplicate `type:design` label)
- **Retitled:** #124 (dropped a hardcoded price from the title)
- **Flagged, not fixed:** #458 (real fix exists but sits unmerged on a branch — that's a code action, not a ticket edit; left for the developer)

```

## Conventions

- **File and commit cites are markdown links.** A reader should be one click from the evidence.
- **One verdict per ticket per dimension.** If a ticket fails dimensions 1 and 5, it appears once under "Findings by ticket" with both flagged.
- **Confidence is explicit.** `high`, `medium`, `low`. Critical findings should be `high` confidence — if you're not sure, downgrade severity.
- **Recommendations are concrete actions, not feelings.** "Close ticket with logbook entry covering commit X" beats "this looks done."
- **Out-of-scope observations get a section, not silence.** If you noticed something worth flagging, say so. Don't act on it.
- **Remediation only ever touches the tracker.** Closing/reopening/relabeling/commenting on tickets is in scope; editing code, contracts, or other docs is not — flag those instead (see SKILL.md's "What to flag instead of fixing").
