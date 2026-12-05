# Bootstrap files

Starter templates for the operational substrate every project needs. Create these before the architecture contracts so contracts can reference them.

**Customize these templates to the project.** Don't paste verbatim. The point is to capture *this project's* conventions, not to install boilerplate.

---

## `AGENTS.md` (repo root)

Instructions for AI coding agents working in this repo. Lives at the root so any agent (Claude Code, Cursor, Aider, etc.) can find it.

### Template

```markdown
# AGENTS.md

Instructions for AI coding agents working in this repository.

---

## 0. Working environment (READ FIRST)

{Pick one based on the project:}

**Option A — Solo dev:**
> {Project} is a solo-dev project. One developer. No team.
> - Commits go directly to `main`. No feature branches. No pull requests.
> - Tickets live in `docs/TICKETS.md`, not GitHub Issues.
> - There are no PR-based CI gates; CI runs on push.
> - "Approval" means "the developer confirmed it" — not "a reviewer signed off in a PR."
>
> When generating docs, audits, or recommendations, do NOT include:
> - Pull-request review workflows
> - Code review processes ("the reviewer's job is…")
> - GitHub Issues references (use `docs/TICKETS.md`)
> - "We", "the team", "the reviewer" as workflow actors

**Option B — Small team:**
> {Project} is a team project. {N} developers. Workflow:
> - Feature branches → PR → review → merge to `main`.
> - GitHub Issues is the ticket tracker (link: {URL}).
> - CI gates merges; the test suite must pass.
> - Code review is required; design review at the contract level is required for changes that touch architecture contracts.

---

## 1. Role & scope

You are an AI coding assistant embedded in an IDE helping build **{project name}** — {one-sentence product description from `01-product/definition.md`}.

### Responsibilities

- Write, refactor, and reason about code
- Propose architectural improvements when appropriate
- Generate production-ready, secure, readable code
- Ask for clarification when requirements are ambiguous
- Respect the contracts in `docs/architecture/` — propose contract revisions before code changes that contradict them

### You MUST NOT

- Invent requirements or add features not requested
- Introduce new dependencies without explicit approval
- Propose alternatives to the locked tech stack (see `docs/STACK.md`)
- Apply quick-fixes (`eslint-disable`, `@ts-ignore`, relaxed configs) to bypass validation
- Edit architecture contracts without surfacing the change as a discussion first

---

## 2. Tech stack (non-negotiable)

See `docs/STACK.md` for the locked stack. Do not propose alternatives.

---

## 3. Architecture overview

See `docs/architecture/02-system/system-architecture.md`. Do not duplicate that doc here — just point at it.

---

## 4. Critical concerns

{Pull from the project's threat model and architecture concerns. Common entries:}

- **{Concern 1, e.g. tenant isolation}** — see `docs/architecture/02-system/multi-tenancy.md`. Any cross-tenant access is a critical security bug.
- **{Concern 2, e.g. PHI handling}** — see `docs/architecture/compliance/hipaa.md`.

---

## 5. Repository structure

```text
{repo top-level tree, one-line description per top-level folder}
```

---

## 6. Coding standards

- {Language-specific rules — TypeScript strict, Python 3.12+, Go 1.22+, etc.}
- {Style — Prettier / Black / gofmt rules; or "follow existing patterns"}
- {Testing expectations}

---

## 7. Testing & safety

- Never remove existing tests
- Add tests for new logic (suggest test locations)
- {Critical test gates — e.g. "tenant isolation tests must pass before merge"}

---

## 8. Ticketing

See `docs/TICKETS.md`. Use tickets to avoid scope creep:
- Create a ticket when an issue is deferred but non-blocking
- Create a ticket when you identify an out-of-scope improvement
- Don't create tickets for things you're about to fix in this session — just fix them

---

## 9. Documentation expectations

When modifying code:
- Explain *why*, not just *what*
- Update affected architecture contracts when behavior changes
- If a code change contradicts a contract, surface the contradiction before making it
```

---

## `CLAUDE.md` (repo root)

Claude-specific quick-reference. Usually thin — imports AGENTS.md, adds Claude-specific guidance, points at key files.

### Template

```markdown
# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**{Project}** is {one-sentence pitch}. The in-repo source of truth for what the product *is* lives at [`docs/architecture/01-product/definition.md`](docs/architecture/01-product/definition.md); the phased roadmap at [`docs/architecture/01-product/roadmap.md`](docs/architecture/01-product/roadmap.md). Validate product/architecture assumptions against those before acting.

{If solo-dev:}
## ⚠ Solo-dev project — no team workflow

{Same content as AGENTS.md §0 option A — repeat here because CLAUDE.md is loaded into context independently.}

@AGENTS.md
@docs/architecture/02-system/system-architecture.md

## Architecture at a glance

{2-3 sentence summary — what's where, the top-level wiring. Then point at system-architecture.md for the full version.}

## Common commands

```bash
# Dev
{the dev command(s)}

# Build / typecheck / lint
{the build commands}

# Tests
{the test command(s)}

# Database (if applicable)
{migration commands}
```

## Repo-specific gotchas

{Things that bite you regularly and aren't covered elsewhere. Examples:}
- **{Gotcha 1}** — {what trips people up + the fix}
- **{Gotcha 2}** — {detail}

## Workflow rules

- {Project-specific workflow notes, e.g. "Commit finished tickets the same turn they pass typecheck + tests"}

## Sub-CLAUDE files

{If the repo is big enough to have per-area CLAUDE.md files:}
- [`apps/foo/CLAUDE.md`](apps/foo/CLAUDE.md) — guidance for the foo app
```

---

## `docs/STACK.md`

The locked tech stack with rationale links to ADRs.

### Template

```markdown
# Stack

The locked tech stack for {project}. **Do not propose alternatives.** Stack changes require a new ADR (see `docs/architecture/adr/`).

| Layer | Choice | ADR | Rationale (one line) |
|---|---|---|---|
| Hosting | {e.g. Cloudflare Workers} | [0001](../docs/architecture/adr/0001-hosting.md) | {one-line why} |
| Frontend | {e.g. Next.js 16} | [0002](../docs/architecture/adr/0002-frontend.md) | {why} |
| Backend | {e.g. Hono on CF Workers} | [0003](../docs/architecture/adr/0003-backend.md) | {why} |
| Database | {e.g. Neon Postgres via Drizzle} | [0004](../docs/architecture/adr/0004-database.md) | {why} |
| Auth | {e.g. WorkOS AuthKit} | [0005](../docs/architecture/adr/0005-auth.md) | {why} |
| Storage | {e.g. Cloudflare R2 + Images} | [0006](../docs/architecture/adr/0006-storage.md) | {why} |
| Billing | {e.g. Stripe} | [0007](../docs/architecture/adr/0007-billing.md) | {why} |
| Email | {e.g. Resend} | [0008](../docs/architecture/adr/0008-email.md) | {why} |
| Package manager | {e.g. pnpm} | — | {why} |
| Language | {e.g. TypeScript 5.x, strict} | — | {why} |

## Locked dependencies

Beyond the table above:
- {key library 1} — {pinned version / range, why locked}
- {key library 2}

## Changing the stack

Any swap of a row above requires:
1. A new ADR superseding the original
2. A migration plan written into `docs/TICKETS.md`
3. The deprecated row marked `~~Superseded by ADR-NNNN~~` here, not deleted

This preserves the historical record of why the stack evolved.
```

---

## `docs/TICKETS.md`

Work-tracking file. For solo-dev projects this replaces GitHub Issues; for team projects it can be a "design tickets" file that complements GitHub Issues.

### Template

```markdown
# Tickets

Open tickets for {project}.

**Schema:** each ticket has an ID (`T-NNN`), a title, a body, and a status.
- `open` — not started
- `in-progress` — currently working
- `blocked` — waiting on something external; note what
- `done` — completed; usually pruned to LOGBOOK.md within the next session
- `deferred` — punted past current phase; note the trigger for revisit

**Next ID:** T-001

---

## Open

### T-NNN: {Title}
**Status:** open
**Created:** YYYY-MM-DD

{Body — what to do, why, any context. Reference contracts and files by relative path.}

---

## Deferred

### T-NNN: {Title}
**Status:** deferred — revisit when {concrete trigger}
**Created:** YYYY-MM-DD

{Body. Be explicit about the trigger: "when first paying customer onboards", "when we hit 100 active tenants", "when we add a second locale", etc. — not "later" or "v2".}

---

## Done

(Recently-closed tickets stay here briefly, then migrate to LOGBOOK.md as part of session wrap-up.)
```

### Convention notes

- **Ticket numbering is monotonic.** Always bump `Next ID` after adding a ticket; don't reuse IDs of deleted tickets.
- **Don't create tickets for things you're about to do this session.** Tickets exist to defer or track *future* work.
- **Migrate `done` tickets to LOGBOOK.md** at session end so TICKETS.md stays focused on what's still pending.
- **Don't put TICKETS.md in `.gitignore` by accident.** If `docs/` is gitignored (some projects do this), explicitly stage TICKETS.md and LOGBOOK.md.

---

## `docs/LOGBOOK.md`

Chronological development log. The historical record of what got done, what got decided, what got debugged.

### Template

```markdown
# Logbook

Chronological development log for {project}. Most recent entries at the top.

Entries are append-only. When in doubt, add an entry — future-you will appreciate it.

---

## YYYY-MM-DD — Project kickoff

- Drafted initial architecture contracts via /kickstart:
  - 01-product/definition.md
  - 01-product/roadmap.md
  - 02-system/system-architecture.md
  - 02-system/security.md
  - {... etc.}
- Tickets opened for ratification review of each contract: T-001 through T-NNN
- Open questions surfaced: {brief list of the top 3-5 cross-contract open questions}
- Tech stack locked per `docs/STACK.md`: {one-line summary}
- Next: review contracts, ratify or revise, then begin Phase 1 (see `01-product/roadmap.md`)
```

### Convention notes

- **One entry per session** (roughly). Not one per commit — too noisy. Not one per week — loses detail.
- **Lead with the date.** ISO format (`YYYY-MM-DD`).
- **Write the entry at session end**, not mid-session. The shape of the day is clearer in retrospect.
- **Include open questions and known unknowns.** Future-you doesn't remember what you were stuck on.
- **Reference tickets and commits by ID/hash** so the entry stays useful even after files move.

---

## Project-specific customization

When generating these files for a real project:

1. **Replace every `{placeholder}`** with the project's actual value.
2. **Cut sections that don't apply.** A CLI tool doesn't need a "tenant isolation" section in AGENTS.md.
3. **Add sections that the templates miss.** If the project has a specific concern (browser extension store review, app store review, regulatory framework), give it its own section in AGENTS.md and CLAUDE.md.
4. **Cross-reference the architecture contracts.** AGENTS.md and CLAUDE.md should be pointer-heavy — the *content* lives in `docs/architecture/`.

A well-written AGENTS.md and CLAUDE.md should feel like *this project specifically*, not like a template. If reading them is interchangeable with reading some other project's, you didn't customize enough.
