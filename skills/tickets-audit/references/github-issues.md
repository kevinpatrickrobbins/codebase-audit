# Auditing GitHub Issues

Use `gh` CLI for everything. The repo must have a GitHub remote and `gh` must be authenticated (`gh auth status`).

## Snapshot the backlog

Pull everything once to a temp file so dimension checks don't refetch:

```bash
gh issue list \
  --state all \
  --limit 500 \
  --json number,title,body,state,labels,createdAt,updatedAt,closedAt,author,assignees,comments \
  > /tmp/tickets-audit-snapshot.json
```

Notes:
- `--state all` is required — closed issues are needed for dependency cross-references and to detect silently-completed work that *was* closed but with no logbook entry.
- If the repo has more than 500 issues, increase `--limit` or page. Tell the user how many were audited.
- `comments` is a count, not the content. Fetch comments only for issues you're investigating deeply:
  ```bash
  gh issue view N --comments --json comments
  ```

## Dimension 1 — format compliance

Required body sections per [[tickets-and-logbook]]:

- `## Problem`
- `## Approach`
- `## Dependencies`
- `## Acceptance Criteria` (must be checkbox list)
- `## Testing`
- `## Logbook`

Required labels: exactly one thematic label (`feature` / `planning` / `quality` / `contacts` / `infrastructure` / project-specific) AND exactly one status label (`proposed` / `ready` / `in-progress` / `blocked`).

Title style: short imperative, no `#N:` prefix, no trailing period.

## Dimension 2 — dependency integrity

Parse `Depends on: #N` lines (and `#N, #M` lists, and inline `#N` in the Dependencies section).

Build a directed graph. Then check:

- Every referenced `#N` exists in the snapshot.
- No cycles.
- An issue labeled `ready` has no open dependencies. If a dependency is `proposed` or `in-progress`, the issue should be `blocked` instead.
- An issue labeled `blocked` has at least one open dependency. If all dependencies are closed, it should move to `ready`.

## Dimension 3 — status & logbook drift

For each issue:

- If labeled `in-progress`, check `updatedAt` and whether any commit in the default branch references `#N` in the last 30 days:
  ```bash
  git log --since="30 days ago" --grep="#N" --oneline
  ```
  Stale `in-progress` is a warning.
- If `state == closed`, check that the **Logbook** field in the body references a date AND that a matching entry exists in `LOGBOOK.md`. Closed without a logbook entry is a warning.
- For every commit that references `#N` in its message, check the issue is at least `in-progress` (not `proposed`). A `proposed` issue with committed code against it is a finding.

## Dimension 4 — content quality & gaps

- Acceptance criteria with vague language (regex hints: `\b(works|good|nice|fast|robust|clean|proper)\b` without further qualification) — flag for human review.
- Testing section that's empty (`—`) or one line for issues labeled `feature` — flag.
- Near-duplicate detection: compute title similarity (case-folded, stop-words stripped) between open issues. Flag pairs above a high threshold for the human to merge.
- Body references to file paths or symbols: extract anything matching `[a-z]+/[a-z/_-]+\.(ts|tsx|js|jsx|py|rs|go|md)` or `\b[A-Z][a-zA-Z]+\b` (likely symbol) and check existence with Glob / Grep. Stale references are notices.

## Dimension 5 — codebase relevance

Run per-ticket. See SKILL.md for the verdict taxonomy. For each issue:

1. Read Problem + Approach + Acceptance Criteria from the snapshot.
2. Extract artifacts (paths, symbols, features).
3. Verify artifact existence with Glob / Grep / Read.
4. Read git log scoped to relevant paths since `createdAt`:
   ```bash
   git log --since="$CREATED_AT" --oneline -- path/to/area
   ```
5. For each acceptance criterion, decide whether the current code satisfies it.
6. Assign a verdict; record evidence (file:line, commit hash) in the report.

Prioritize: `in-progress` → `blocked` → `ready` → `proposed`. Closed issues normally don't need this check, but spot-check a sample to catch logbook-drift issues.

## Useful gh queries while auditing

```bash
# Issues with no label at all (likely format violations)
gh issue list --search "no:label" --state open

# Issues labeled both in-progress and blocked (illegal combo)
gh issue list --label "in-progress" --label "blocked"

# Open issues older than 90 days untouched
gh issue list --state open --search "updated:<2026-02-28"
```
