# Auditing TICKETS.md (legacy flat-file source)

**Stub-file warning — read first.** Before treating `docs/TICKETS.md` as the source, read it. If it's short (under ~100 lines) and contains language like "Tickets live in X", "migrated to Y", "moved to Airtable", or includes an Airtable / Linear base ID, it is a **stub pointer** and the actual source is elsewhere. Route to the real source (see `references/airtable.md` or the appropriate reference) and do NOT recommend migration — it has already happened. The rest of this file applies only when TICKETS.md is the *actual* ticket store, not a pointer.

---

Projects on the flat-file format predate the [[tickets-and-logbook]] migration. Audit them, but always recommend at the top of the report that the project migrate via [[tickets-migration]].

## Locating the file

Check, in order:

1. `docs/TICKETS.md`
2. `TICKETS.md` at repo root
3. Anything matching `**/TICKETS.md` (sometimes scoped per-app in monorepos — audit each separately)

## Expected format

TICKETS.md typically uses `TICKET-NNNN` IDs as section headers:

```markdown
## TICKET-0001 — Short title
**Status:** proposed | ready | in-progress | blocked | done
**Theme:** feature

### Problem
...

### Approach
- ...

### Dependencies
TICKET-0002

### Acceptance Criteria
- [ ] ...

### Testing
- ...

### Logbook
—
```

If a project's TICKETS.md uses a different shape, treat that shape as authoritative for *that project* and check internal consistency rather than forcing the canonical format.

## Snapshot

Read the whole file once. Parse into a list of ticket records — heading is the boundary. Save the parsed structure to a temp working file:

```
/tmp/tickets-audit-snapshot.json
```

with the same shape as the GitHub snapshot, so downstream dimension checks share a code path.

## Dimension specifics

### Format compliance

- Every ticket has a `TICKET-NNNN` ID and a title separated by `—` (or `-`).
- Every required section is present.
- IDs are dense (no large gaps) and unique.
- Status line uses one of the canonical values.

### Dependency integrity

`Depends on: TICKET-NNNN` parses the same way as GitHub `#N` refs. Every referenced ticket exists. No cycles. Same logic as GitHub Issues for ready-vs-blocked correctness.

### Status & logbook drift

TICKETS.md doesn't track modification time per ticket the way GitHub does. Use:

- Git blame on the ticket's header line to estimate when it last moved.
- Git log for commits referencing `TICKET-NNNN` in their message.

Same staleness thresholds as GitHub (30 days untouched for `in-progress`).

### Content quality & gaps

Same checks as GitHub. Pay particular attention to acceptance criteria — flat-file tickets tend to have vaguer ACs historically.

### Codebase relevance

Same process as GitHub Issues. The verdict taxonomy is identical.

## Recommend migration

The first finding in any TICKETS.md audit report should be:

> **Recommendation:** This project still uses the legacy flat-file format. Run the [[tickets-migration]] skill to move to GitHub Issues. Future audits will be faster and the discipline from [[tickets-and-logbook]] is built around Issues.

Place it at the top of the report under "Summary" so it's not buried.
