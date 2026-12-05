# Auditing Airtable tickets

Use the Airtable MCP tools (`mcp__Airtable_MCP_Server__*`). The user must have an Airtable token configured.

## Discovering the base and table

Try in order — only ask the user as a last resort:

1. **Grep the repo's top-level docs** for an Airtable base ID — pattern `app[A-Za-z0-9]{14}`. Search at least `README.md`, `CLAUDE.md`, `AGENTS.md`, and `docs/TICKETS.md`. Most projects state the base ID prominently in their ticket-related doc. Also grep for table IDs (`tbl[A-Za-z0-9]{14}`).
2. **Check `.airtablerc` and env files** for `AIRTABLE_BASE_ID`.
3. **Ask the user once** only if both above fail:

   > Which Airtable base and table holds the tickets for this project?

Save the discovery method and the resulting IDs to the report so future audits don't re-derive them.

List bases and tables to confirm:

```
mcp__Airtable_MCP_Server__list_bases
mcp__Airtable_MCP_Server__list_tables { baseId }
mcp__Airtable_MCP_Server__describe_table { baseId, tableId }
```

`describe_table` returns the schema — use it to map Airtable fields to the conceptual ticket fields used in [[tickets-and-logbook]]. Field names vary by project; expect to map something like:

| Conceptual field | Likely Airtable field |
|---|---|
| Title | `Name` / `Title` / `Summary` |
| Problem | `Problem` / `Description` |
| Approach | `Approach` / `Plan` |
| Acceptance Criteria | `Acceptance Criteria` / `AC` |
| Status | `Status` (single-select) |
| Thematic label | `Theme` / `Area` / `Category` |
| Dependencies | `Depends On` (linked record) |
| Logbook | `Logbook` / `Notes` |

If the schema is missing fields the audit checks (e.g., no Testing section at all), that's itself a format finding — note in the report that the schema doesn't support the standard and recommend adding the field.

## Snapshot the backlog

```
mcp__Airtable_MCP_Server__list_records { baseId, tableId, maxRecords: 500 }
```

For richer filtering, use `filterByFormula`. To exclude archived/done:

```
filterByFormula: "NOT({Status} = 'done')"
```

Save the full list (including done) to a working file the same way as GitHub Issues — closed/done records are needed for cross-references.

## Dimension mapping for Airtable

Most dimensions translate directly. Differences worth noting:

### Dependency integrity

Airtable typically uses linked records, not text refs. Resolve linked record IDs to titles in the snapshot so the report is readable. Cycle and stale-link checks work the same.

**Dangling refs are the most common Airtable failure mode.** Airtable's UI lets you delete records that other records link to without scrubbing the inverse — so `Blocked By` / `Dependencies` arrays can contain `rec*` IDs that don't appear anywhere in the current snapshot. Check that every `rec*` referenced by a linked-record field is present in the snapshot. Dangling refs are common after a TICKETS.md → Airtable migration and after manual cleanups. Report the count, the orphaned IDs, and which tickets still reference them.

### Primary-field hygiene

Airtable's primary field (often `ID` or `Name`) is a single-line-text field — it does **not** enforce uniqueness or non-emptiness. Two records can share the same `ID`, and a record can have an empty `ID`. Neither is caught by Airtable itself.

Check explicitly:
- Every record has a non-empty primary-field value.
- No two records share the same primary-field value.

Both are common after bulk imports and after agents create records without setting the ID field. Surface as warnings; list every missing-ID record and every duplicate-ID pair.

### Status & logbook drift

Airtable doesn't have a built-in commit log. Use:

- Last-modified time (`Last Modified Time` field or record's `createdTime` / Airtable's automatic modification tracking, if exposed).
- The repo's git log for commits referencing the Airtable record ID or ticket title.
- If a `Logbook` field exists on the record, check that closed/done records have content there.

### Format compliance

Map the body sections to fields. A missing section becomes "field is empty." The same content-quality checks (vague acceptance criteria, empty Testing) apply.

### Codebase relevance

Same process as GitHub Issues — read the ticket, identify artifacts, check the codebase, assign a verdict. Cite Airtable record IDs and field values in the evidence.

## Updating Airtable records is OUT of scope

This skill produces a report. Do not call `update_records` or `delete_records` — those are decisions the human makes after reading the audit.

## Multi-source projects

Some projects use Airtable for product/PM-facing tickets and GitHub Issues for engineering tickets. If both exist, audit both and produce a single combined report. Flag duplicates across the two systems as content-quality findings.
