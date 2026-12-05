---
name: coding-run
description: >-
  Universal multi-wave coding session orchestrator for any repository. Auto-detects ticket source (Airtable / GitHub Issues / Linear / markdown), package manager, branch workflow, contract paths, and CI. Investigates open tickets, builds a dependency-respecting plan with run-shape options, and executes waves with per-ticket commits, parallel review agents, quality-simplify passes, CI gates, and automated ticket closure. Use this skill whenever the user requests a coding run, burndown run, wave run, or asks to grind through tickets. Triggers on `/coding-run`, "coding run", "grind tickets", "burndown run", "wave run".
argument-hint: "[--dry-run] [--area=<area>] [--epic=<ref>]"
---

# /coding-run

Universal end-to-end orchestration of a coding session. Detects the current repo's conventions (ticket source, package manager, workflow, CI), investigates open work, presents execution options with a recommendation, then runs the chosen plan with per-ticket commits, parallel wave review, and CI gates.

This file IS the spec. At Phase 1, build a TodoWrite list mirroring the phases below (including Phase 3.5 chip-triage) so progress is visible.

## Args

- `--dry-run` — execute Phases 1–2 only (detect + investigate + plan). Stop before any commit.
- `--area=<area>` — pre-filter tickets to a single Area / label / component before planning.
- `--epic=<ref>` — scope the whole run to one epic (GitHub `#N`, Linear key, Airtable record, or markdown heading). The run works only that epic's tickets, in the epic's phase order, reads the epic's **Run contract** for standing authorizations and its definition of done (Phase 1d), and closes each phase through the Phase gate (Phase 9.5). Combinable with `--dry-run` (plan the epic, stop). Ignores `--area`.

## Universal output rules

- Pair every ticket ID with its title on first mention.
- File paths in plain backticks (no markdown links — they break in many render envs).
- Commit SHAs trimmed to 7 chars with the message after.
- Lead with the recommendation when presenting options; alternatives follow with their trigger condition.
- **Always present run-shape options in chat and prompt in plain text**: Agents must print the complete breakdown of run-shape options directly into the visible chat message (including all candidate ticket IDs, full titles, flag tags, wave grouping, and what each ticket is about / its problem and scope), and prompt the user in plain text at the end of the message. NEVER invoke interactive question tools (`ask_question` / `AskUserQuestion`) for run-shape selection — in GUI environments like Antigravity, calling question tools forces a tool-call payload that suppresses chat rendering, leaving the user staring at an unanchored modal on a blank screen. Always prompt in plain text and end the turn.
- Cross-reference steps fully qualified from the phase down, as deep as needed: `3.3` (Phase 3, item 3), `3.2.8` (Phase 3, item 2, sub-step 8). Never a bare `2.4` — it reads as Phase 2 — and never "the step below" where a number exists. Phases keep their numbers permanently: insert as a decimal (`3.5`) or a letter (`11a`) rather than renumbering, because ADRs, handoff docs and the logbook cite phase numbers as durable references.

## Operating principles

### P1 — `main` is shared and always moving

Other sessions run in parallel worktrees and merge into `<default-branch>` while this run is in flight, and `origin/<default-branch>` moves too. That is the normal state of this environment, not an anomaly.

- New commits on `main`, a changed ahead/behind count, a moved merge-base, a fast-forward that has to be retried, or a rejected push are **never** a reason to halt, ask the user, or report surprise. Sync, re-verify, continue.
- Never assume your commit is the tip of `main`, that `HEAD~N` is your wave's range, or that `main` still equals what it was at Phase 1. Record SHAs (the wave base at 3.1, the SHA you landed at Phase 7, item 4) and refer to those.
- Sync with `main` only at wave boundaries (Phase 7, item 2; Phase 10, item 2) — never mid-wave — so `<wave-base>..HEAD` stays your own commits.
- Landing on `main` is optimistic: sync `main` into your branch → re-gate → `merge --ff-only` → if `main` moved in between, repeat (Phase 7).
- Resolve conflicts in your own worktree, preserving both sides' intent. Halt only for what Phase 7, item 2 lists.
- Never touch another session's worktree, branch, stash, or uncommitted files — including in the primary checkout.
- A red gate or CI run traced to another session's commit (not yours): re-sync once in case it is already fixed; if it still blocks you, follow 1b.2; if it doesn't block you, list it in the Phase 11 report as "external" and spend no remediation passes on code you didn't touch.

### P2 — Orchestrate; ALWAYS run parallel subagents (NEVER grind serially)

Invoking this skill is the user's explicit opt-in and requirement for multi-agent parallel orchestration. The orchestrator must **NEVER** implement tickets, execute reviews inline, or grind waves serially in the main session.
Independent waves **MUST** run concurrently as parallel subagents in separate worktree lanes.
- **Antigravity**: Launch each wave implementer as a parallel subagent via `invoke_subagent` concurrently in a single turn (`TypeName: "self"`, `Role: "Wave <N> Implementer"`, `Workspace: "share"`).
- **Claude Code**: Launch each wave implementer as a parallel subagent via `Agent` concurrently (`isolation: "worktree"`) or `Workflow`.
The orchestrator's sole role is coordination: planning, worktree provisioning, parallel subagent dispatch, landing branches on `main`, closing tickets, and compiling the final report. Serial wave grinding in the orchestrator session is strictly forbidden.

### P3 — Test where it is cheap; push rarely

CI minutes are limited and a failed push costs a full run. So:
- **Day to day, only run tests for what changed** (developer, 2026-10-26; `~/.claude/TESTING.md`). Every commit, ticket, wave and phase gate runs the scoped typecheck and the tests of the files and packages it changed (Phase 3), nothing more. Never the full suite, and never schedule one instead.
- **Merge into local `main`:** the scoped check after the sync (Phase 7, item 3), on the code the wave and the merged changes touch.
- **Push to origin:** the repo's pre-push check (Phase 1a) once, on the final state, immediately before the push. A red result is fixed locally; it is never pushed to find out.
- **Full suites** (isolation, integration, production build, end-to-end) are not part of the run. A repo rule asking for them per batch, wave or phase is overridden by the line above.
- Push **once per run** (Phase 11b) or at an epic phase gate. Batch work; do not push after every wave or ticket.

## Phase 1 — Detect repo conventions + pre-flight

Mark chapter: `Detect & pre-flight`.

Create the TodoWrite list for all the phases below (Phase 1 through 11, plus Phase 2.5 lane plan, Phase 3.5 chip-triage, and Phase 9.5 phase-gate on `--epic` runs). Mark Phase 1 `in_progress`.

### 1a — Detection

Probe the repo in parallel and record the results for later phases.

**Ticket source** (try in priority order; stop at first hit):

1. **Airtable** — grep `AGENTS.md`, `CLAUDE.md`, `README.md` for an Airtable base ID (`app[A-Za-z0-9]{14,}`) and table ID (`tbl[A-Za-z0-9]{14,}`). If both present AND `mcp__Airtable_MCP_Server__*` tools are available, use Airtable.
2. **Linear** — if Linear MCP tools are available AND `AGENTS.md` / `CLAUDE.md` mentions Linear team/project, use Linear.
3. **GitHub Issues** — `gh repo view --json nameWithOwner` succeeds AND `gh issue list --state open --limit 1` returns ≥1 issue.
4. **Markdown** — `docs/TICKETS.md`, `TICKETS.md`, `docs/tickets.md` exists with parseable entries.

If none found, halt and ask the user where tickets live.

**Package manager + gate commands**:
- `pnpm-lock.yaml` → pnpm; `bun.lockb` → bun; `yarn.lock` → yarn; `package-lock.json` → npm
- `Cargo.toml` → cargo
- `go.mod` → go
- `pyproject.toml` (+ `uv.lock` → uv, `poetry.lock` → poetry, else pip)
- Read `package.json` scripts (or equivalent) for `typecheck`, `test`, `lint`, `build`. Record which exist; only run gates that exist.
- **Pre-push check** (the quick local version of what CI runs): look for a script named `check` / `pre-push` / `verify:quick`, a `.githooks/pre-push` or `.husky/pre-push` hook, or an `AGENTS.md` / `CLAUDE.md` instruction about what to run before pushing. Record the command. It is cheap, scoped to what changed since `origin/<default-branch>`, and skips docs-only changes. If none exists, fall back to scoped typecheck + lint + the tests of the packages that changed, and note the missing check in the Phase 11 report. Never bypass a hook (`--no-verify`).

**Default branch**: `git symbolic-ref refs/remotes/origin/HEAD` → strip `refs/remotes/origin/`. Fall back to `main` then `master`.

**Workflow (commit policy)**:
- Read `AGENTS.md` / `CLAUDE.md` for explicit policy. Keywords meaning "direct commit": "no PRs", "no pull requests", "commit directly to main", "solo dev".
- Else, if `.github/workflows/*.yml` has a `pull_request:` trigger → PR-based.
- Default: PR-based (safer).

**Worktree check** (runs regardless of the above): compare `git rev-parse --show-toplevel` against the primary checkout path in `git worktree list` (the first entry). If the current checkout is a *linked* worktree — not the primary one — and the detected policy is direct-commit-to-main, classify the run as **worktree-based direct-commit**: commits land on a dedicated branch inside this worktree, and Phase 7 merges that branch back into local `main` once per wave instead of waiting for a single end-of-run push. A run on the primary checkout with direct-commit-to-main stays plain **direct-commit-to-main** (commits land straight on `main`, nothing to merge).

**Contract paths**: check `docs/contracts/`, `docs/architecture/`, `architecture/`, `contracts/`. Record any that exist — the contracts-audit agent only spawns if at least one exists.

**Decision log** (ADR/RFC index, distinct from general contracts — this is the "supersedes" authority): check `docs/contracts/adr/`, `docs/adr/`, `docs/decisions/`, `docs/architecture/decisions/`, or an index file matching `**/adr/README.md`/`**/decisions/README.md`. Record the path if found. Phase 2 and Phase 3 use this to catch a ticket whose premise a later decision has already overturned — a closed-but-unmerged fix or a stale open ticket describing the pre-decision state, silently re-executed as if current, is a real and recurring failure mode (a decision gets recorded but nothing sweeps the tickets it affects, and nothing checks a scheduled ticket against decisions newer than it). No decision log found → skip the checks below silently, same as contracts-audit.

**Isolation patterns** (paths that force own-wave + post-edit rebuild):
- Schema migrations — `**/migrations/**`, `**/schema/**`, `prisma/schema.prisma`
- Built shared packages — any `packages/*/src/` whose package has a tracked `dist/` directory
- Generated code — any path the repo's docs mark as "do not edit by hand"

**CI**:
- `.github/workflows/` exists → use `gh run watch`
- `.gitlab-ci.yml` exists → use `glab` (warn if not installed)
- Else → skip Phase 8

Print a one-screen summary of detected config before continuing:

```
Detected:
  Tickets:    Airtable (base appXXX, table tblXXX)
  Package:    pnpm
  Gates:      typecheck, test
  Branch:     main
  Workflow:   worktree-based direct-commit (per AGENTS.md; linked worktree at <path>, branch <name>)
  Merge:      per-wave into local main (Phase 7); single push to origin at Phase 11
  Contracts:  docs/contracts/
  Isolation:  packages/*/src (rebuild + stage dist), packages/database/src/schema
  CI:         GitHub Actions
```

### 1b — Pipelined pre-flight & background checks

Do not let long compile/typecheck commands block planning or delay presenting options to the user.

1. **Immediate git sanity**:
   - `git status --porcelain` → inspect. If dirty and the modified files aren't pre-existing stray drift, surface and ask before continuing.
   - `git rev-parse --abbrev-ref HEAD` → verify on the detected default branch (or, for PR-based workflows, on a feature branch tracking the default).
2. **Typecheck gate (non-blocking / pipelined)**:
   - **`--dry-run`**: Skip the typecheck gate completely (planning and investigation do not need a compiler gate).
   - **Full run**: Launch the typecheck gate (if it exists) as an asynchronous/background check running concurrently with Phase 2. By overlapping typecheck with Phase 2 ticket investigation, graph generation, and user decision time, Phase 2 displays options immediately instead of stalling.
   - **Gate verification**: Verify the result before Wave 1 begins (at Phase 3). If failing on untouched pre-existing code, first fetch and sync the latest default branch once and re-run (another session may have just fixed — or just broken — it, per P1); if it is still failing, halt — pre-existing breakage poisons downstream per-ticket gates.

### 1c — Search indexes (non-blocking / asynchronous)

The jcodemunch (code) + jdocmunch (docs) munch indexes go stale. However, AST symbol indexing is heavy and not required for Phase 2 ticket graph construction and run-shape selection.
- If `mcp__jcodemunch__*` / `mcp__jdocmunch__*` tools are available, trigger incremental re-indexing in the background, or defer until Wave 1 execution begins.
- Do NOT block Phase 2 planning or wait for indexing to finish. Skip silently if tools aren't installed.

### 1d — Read the epic's Run contract (`--epic` runs only)

Skip unless `--epic` was given.

1. Read the epic ticket in full. Locate its `## Run contract` section. No such section → halt and tell the user the epic needs one; an epic run without a contract has no definition of done and no authority to proceed unattended.
2. Record each contract entry verbatim. Recognised keys (a contract may add others; follow them as written):
   - `Definition of done` — what every ticket must demonstrate before it closes (e.g. "visible on the public URL at 1920 and 390 px, signed in as a normal Owner, with a Playwright spec asserting it"). This **replaces** the generic bar in 3.2.8 for behavioural criteria.
   - `Test identity` — how local verification signs in (e.g. a non-admin role header) and which tenant it writes to. Never verify as a super-admin unless the contract says so.
   - `Plan` — e.g. `run-until-done in phase order`: the Phase 2 plan choice is pre-made; 2.9's question is skipped.
   - `Merge` — e.g. `per-wave local merge pre-authorized`: counts as the standing instruction 7's worktree step 3 refers to.
   - `Push / deploy` — e.g. `at each phase gate only`: the push authority for Phase 9.5, and the reason Phases 8 and 11b change shape (see there). No push outside what this entry allows.
   - `Pre-authorized halts` — ticket numbers or categories from 3.4 the developer has cleared to proceed without stopping. Anything not named still halts.
   - `Non-blocking checks` — CI jobs or gates that never block a ticket, phase or deploy.
3. Build the epic's tree: its child tickets (GitHub sub-issues via `gh api repos/{owner}/{repo}/issues/{N}/sub_issues`, falling back to a `- [ ] #N` task list in the body; Linear sub-issues; Airtable linked records), recursing one level into **phase tickets** (children whose title or label marks them a phase). Record each phase's order (explicit number, else its `Blocked by` chain), its tickets, and its `## Validation` section (Phase 9.5 needs it).
4. Print the contract and the tree (phase → ticket count) in the Phase 1a summary block.

## Phase 2 — Investigate, plan, recommend

1. Pull all open tickets from the detected source. Apply `--area=` if provided. **`--epic` runs:** pull only the open tickets in the epic tree built at 1d.3 (phase tickets themselves are not implemented — they are gates, closed at Phase 9.5). Every ticket in phase *k* is ordered before any ticket in phase *k+1*; within a phase, steps 2–5 below apply as normal.
   - Airtable: filter `Status = "open"` AND any `Area` field match.
   - GitHub: `gh issue list --state open --label <area>`.
   - Linear: equivalent filters via MCP.
   - Markdown: parse the doc.
2. **Decision-log sweep (candidate-scoped):**
   If a decision log was detected in Phase 1a, sweep the runnable candidates and dependency root tickets against it (rather than exhaustively parsing every inactive ticket across the entire backlog). For each candidate, check whether any decision recorded *after* the ticket was filed touches the same area/files/subject and resolves it differently than the ticket's own body assumes. A ticket whose premise a later decision has overturned is **superseded, not runnable** — pull it from the candidate pool. Comment on it (or close it, per the repo's own ticket convention) pointing at the superseding decision; do not schedule it, and do not silently drop it either — it must show up in the plan or the end-of-run report as "excluded: superseded by <decision>," not just vanish. When the overlap is partial or ambiguous, don't guess — surface it as `[needs decision-log check]` in the plan rather than silently including or excluding it. (Phase 3.2.4 provides a final just-in-time check immediately before writing code on any individual ticket).
2b. **Codebase & commit-history reconciliation (candidate-scoped):**
   Before scheduling, sweep runnable candidate tickets against git commit history (`git log origin/<default-branch> --grep="#<id>" -n 5 --oneline` or `git log --grep="<ticket-ref>"`). When a candidate ticket's title/scope appears already merged on the default branch (e.g. from an earlier session or a sibling PR):
   - Check the repo: verify if the acceptance criteria/changes are already present and verified in the codebase.
   - **Already complete on default branch**: Do not schedule it in waves. Close the ticket immediately at the source (`gh issue close #N --comment "Resolved on <default-branch> in <commit-sha>"`, or equivalent in Airtable/Linear) and mark it `[already landed: closed via <sha>]` in the Phase 2 summary. Clear it from the dependency graph so any downstream tickets waiting on it are unblocked.
   - **Partially complete**: Keep it in the pool, but annotate with `[partially implemented in <sha>]` and note the remaining delta in the ticket summary.
3. Build the dependency graph from whichever fields the source uses (Airtable `Blocks` / `Blocked By`, GitHub `tracked-by` / `tracks` or task lists, Linear `blocks` / `blocked-by`, markdown explicit references). For each ticket compute:
   - **runnable** — no open blockers
   - **direct unlock** — count of tickets that have this as a blocker
   - **chain depth** — transitive unlock count via topo walk
4. Tag isolation-required tickets using the patterns detected in Phase 1a.
5. Cluster non-isolated tickets by area / label / component.
6. Generate run-shape options (skip duplicates):
   - **A — Cascade unlock**: if any ticket has chain depth ≥ 3, lead with high-leverage tickets and chain through unlocks. Highest expected throughput.
   - **B — Independent quick wins**: only currently-runnable, no isolation tickets, cap at 8 or the largest cluster, whichever smaller. Lowest risk.
   - **C — Area focus**: if any cluster has ≥ 4 tickets, present that cluster's runnable + transitively-unlockable.
   - **D — Run until done**: every ticket reachable in the topo sort.
7. For each option print in the chat: total ticket count, wave count and peak concurrency (from the lane plan, 2.5.1), full ordered ticket list with flag tags (`[isolated: schema]`, `[isolated: shared-pkg rebuild]`, `[unblocked by T-XXX]`, `[independent]`, `[needs decision-log check]`), what each ticket is about (a 1-2 sentence problem/scope summary), and a one-line "why this option."
8. Lead with the recommendation. Default ranking: cascade > area-focus > run-until-done > quick-wins. Explain WHY in plain English (e.g. "T-789 unblocks 8; doing it first surfaces a 13-ticket cascade").
9. **Present in chat and prompt in plain text (FORBIDDEN: do NOT use `ask_question` / `AskUserQuestion`):**
   - **Why question tools are strictly forbidden here:** In GUI agent harnesses like Antigravity, calling an interactive question tool (`ask_question` / `AskUserQuestion`) forces the model to emit a tool call payload instead of markdown message text, and collapses all prior investigation into an `Explored files` chip. This leaves the user staring at an empty, blank screen with an unanchored question widget, hiding the tickets, context, and plan details.
   - **Mandatory Turn Structure:**
     1. In this turn, output the complete markdown presentation directly in your visible response:
        - **Phase 1 Summary**: detected repo conventions, active branches, gates, and contract paths.
        - **Open Tickets in `<area>`**: complete list of candidate tickets with ticket number, full title, status/flag tags (`[runnable]`, `[independent]`, `[isolated]`), and 1–2 sentence problem/scope summaries.
        - **Run-Shape Options (A, B, C, D)**: for each option, print total ticket count, wave count, peak concurrency, ordered ticket list, and why this option.
        - **Recommendation**: clear ranking rationale explaining WHY the recommended option is best.
     2. End the message with a plain text prompt asking the user for their choice:
        ```markdown
        ### Select Run Shape
        - **(Recommended) Option A — Cascade unlock** (N tickets, M waves: high leverage)
        - **Option B — Independent quick wins** (N tickets, low risk)
        - **Option C — Area focus** (N tickets)
        - **Option D — Run until done** (All N reachable tickets)
        - Or reply with custom modifications.

        Please reply with your choice (**A**, **B**, **C**, **D**, or describe adjustments).
        ```
     3. **STOP CALLING TOOLS AND END YOUR TURN.** Do NOT invoke `ask_question`, `run_command`, or any other tool. Call no tools at all so your turn ends and Antigravity immediately renders your complete markdown message in the chat.
     4. Wait for the user to reply in chat.
   - On the user's response (`A`, `B`, `C`, `D`, or custom text): proceed to Phase 2.5 (Lane plan & orchestration). If the user asks for modifications, re-validate dependency order, update the plan in chat, and proceed.
   - **`--epic` runs whose contract pre-makes the plan choice:** don't ask — print the plan (phase → waves → tickets) in the chat and proceed directly to Phase 2.5.
   *(Note: While the user reads the options in chat and responds, Phase 1b's background pre-flight typecheck executes without stalling the interaction).*
10. If `--dry-run`, stop after presenting in the chat (including the lane plan from 2.5.1). Don't ask.

## Phase 2.5 — Lane plan & orchestration

Runs once the plan is chosen (2.9, or auto-picked on `--epic`), and again before every batch. Skipped by `--dry-run` except for printing the lane plan.

1. **Group waves into lanes.** A wave is *eligible* when every wave holding one of its blockers has completed Phase 9 (closed and landed on `main`). Eligible waves run concurrently when they share no isolation path (1a), are not expected to touch overlapping files or packages (judge from ticket bodies, `Area`, contracts), and don't contend for a shared resource their verification needs (one dev DB, one test tenant, a fixed port). Overlap or contention → serialize and tag `[serialized: <why>]`. An isolated wave (schema / shared-package rebuild) runs alone. Default cap: 3 concurrent lanes unless the user sets another. `--epic` runs: only the current phase's waves are eligible, and none of the next phase's until the Phase gate (9.5) passes.
2. **Provision lane worktrees.** For each concurrent lane, ensure a dedicated git worktree is prepared:
   - If the current checkout is already a linked worktree, Lane 1 may run in it; every other lane gets a dedicated sibling worktree: `git worktree add <path> -b coding-run/<date>-w<N> <default-branch>`.
   - In the primary checkout, ALL lanes get dedicated worktrees; the primary checkout is strictly the landing target.
   - Remove lane worktrees once landed (`worktree-hygiene` skill).
3. **Dispatch each batch of eligible waves as PARALLEL SUBAGENTS in a single turn (NEVER execute serially in the orchestrator).**
   - **Antigravity dispatch**: Launch all eligible waves in the batch concurrently by making multiple `invoke_subagent` calls in the SAME turn:
     - `TypeName: "self"`
     - `Role: "Wave <N> Implementer"`
     - `Workspace: "share"`
     - `Prompt`: Provide the subagent with its worktree path, ticket IDs + full bodies, repo conventions detected in Phase 1, P1, and explicit instructions to run Phase 3 (implement & test tickets sequentially in that lane), Phase 3.5 (chip triage), Phase 4 (parallel review subagents), Phase 5 (remediate), Phase 6 (simplify), and report back final results: `{wave, branch, wave-base, head, per-ticket verdict tables, deferred tickets, unresolved chips, halts}`.
   - **Claude Code dispatch**: Use `Workflow` tool or call `Agent` subagents concurrently in a single turn (`isolation: "worktree"`).
   - **MANDATORY**: The orchestrator must NEVER fall back to implementing tickets or running waves serially in the main session. All wave execution MUST be delegated to parallel subagents.
4. **The orchestrator keeps the serial, shared-state steps:** Phase 7 (landing, one lane at a time), Phase 8, Phase 9 (closing from the lane's returned verdict tables), Phase 10, Phase 11. When the wave subagents complete, land and close each lane in turn, then re-run 2.5.1 against what is now unblocked and dispatch the next batch. A halt (3.4) in one lane pauses only that lane and what depends on it; surface it immediately and let the other lanes land.

## Phase 3 — Wave execution

**Pre-wave gate check**: Before starting Wave 1, verify that Phase 1b's background pre-flight typecheck passed (including its one re-sync retry). If it failed on pre-existing untouched code, halt and surface — do not begin modifying the repo.

Each wave in the chosen plan runs as a lane (Phase 2.5); everything below, through Phase 6, is what a lane agent does inside its worktree. For each wave:

1. The orchestrator marks the chapter (`Batch N — Wave A, Wave B…`); lane agents don't. Record the **wave base** — `git rev-parse HEAD` in the lane worktree, taken after the sync at 10.2 and before the first commit. Every later reference to "the wave's diff" or "the wave's range" means `<wave-base>..HEAD`.
2. For each ticket in the wave, sequentially:
   1. Read the ticket detail from the detected source.
   2. Pair ticket ID with title on first mention.
   3. Read any contract files the ticket references (if Phase 1 detected contract paths).
   4. **If a decision log was detected in Phase 1a, re-check it right here, immediately before writing code** — even if Phase 2 already cleared this ticket. Planning and execution aren't the same instant, and this environment routinely has concurrent sessions landing decisions mid-run; a ticket cleared an hour ago can be superseded now. Search for anything recorded after Phase 2's sweep (or after the ticket's own filing date, if Phase 2 didn't run — e.g. `--dry-run` was skipped) touching this ticket's area. Found something that changes the picture → treat it as the "ambiguous spec, needs a product decision" skip in 3.3, don't implement against a premise a newer decision already overturned.
   5. **Establish the ticket's acceptance criteria before writing code.** Read the ticket's `## Acceptance Criteria` / `## Oracle` section. If it has none, or has only prose, derive a criteria list from the body and attempt to write it back into the ticket at the source (`gh issue edit`, Airtable field update, Linear, markdown edit) before implementing. If remote writing is unavailable or fails (e.g. read-only credentials, network, permissions), record the derived criteria locally in the wave session notes / logbook and proceed without stalling. Each criterion is one testable statement, one bullet. Derive only what the body already asks for — do not invent scope; if the body is too thin to derive from, treat it as the "ambiguous spec" skip in 3.3. This step exists because Phase 4's conformance reviewer and Phase 9's closure gate both check delivered work against these criteria, and a ticket with no criteria is a ticket nothing can verify — which is exactly how partially-done work gets closed.
   6. Implement against those criteria.
   7. Run the typecheck gate (scoped to affected packages when possible) → fix if failing.
   8. **`--epic` runs:** the contract's `Definition of done` and `Test identity` (1d.2) set the bar for this sub-step — a behavioural criterion is met only by the kind of evidence the contract names (e.g. a spec asserting the public URL, run as the contract's identity), not by an admin-side check.
      **Establish verification for every behavioral criterion.** A criterion is behavioral if it describes something observable at runtime — a count, a rendered result, an absence, a timing. Each one gets either (a) a test that would fail without this ticket's change, or (b) a manual verification you actually performed, recorded with its concrete result (the command run and its output, the URL visited and what rendered, the accessibility-tree query and what it returned). Structural criteria (a comment becomes accurate, a file moves) need neither. Phase 4's conformance reviewer cannot run anything, so a behavioral criterion with neither a test nor a cited manual result cannot be marked met — and without this step "gates are green" says nothing about whether the ticket was satisfied.
   9. Run the relevant test suite scoped to affected packages or changed files (e.g. `vitest run <path>`, `pnpm --filter <pkg> test`, `cargo test -p <pkg>`, or test files directly related to the change; avoid running slow, unrelated project-wide suites mid-wave) → fix if failing.
   10. If the edit touched any isolation path requiring a build step (e.g. shared-package `src/` with tracked `dist/`), run the build and stage the generated output alongside `src/` in the same commit.
   11. Commit using a HEREDOC: `<type>(<scope>): <verb phrase> (closes <ticket-ref>)` (e.g. `feat(contacts): add export filter (closes #123)` or `fix(billing): handle prorated refunds (closes agar#45)`). Alternatively, place `Closes <ticket-ref>` (or `Fixes <ticket-ref>`) on its own line in the commit body footer. Always use native GitHub closing keywords (`closes`, `fixes`, `resolves`) so GitHub automatically closes the issue upon push to the default branch, preventing completed work from remaining open as phantom backlog tickets.
3. Per-ticket skip-and-log (do NOT halt the run):
   - Ambiguous spec
   - A newer decision-log entry supersedes this ticket's premise (caught by 3.2.4 above)
   - Test failure that needs a product decision
4. Halt and surface (do NOT skip silently):
   - Schema migration needing a data-backfill decision
   - Anything affecting authn/authz or tenant-isolation boundaries
   - **`--epic` runs:** a ticket or category the contract's `Pre-authorized halts` names proceeds without halting; implement it, and record in the wave's review input that it crossed a halt boundary under the contract so Phase 4's security reviewer weighs it explicitly. Anything not named still halts.

## Phase 3.5 — Chip triage (runs before Phase 4)

Spawned task chips (`mcp__ccd_session__spawn_task`) are out-of-scope items flagged mid-wave — a bug noticed in passing, a stale doc, a same-shaped gap in a sibling file. Resolve them **here**, before the review + simplify passes, so the wave doesn't accrete a pile of dangling chips, and so a chip that's actually a same-wave bug fix lands **inside** the wave's own review/simplify coverage instead of escaping it.

*Environment Fallback*: If `mcp__ccd_session__*` tools are not available in the environment, track out-of-scope chips in a session checklist file (e.g. `scratch/chips.md`) or in-memory, applying the same classification, resolution, and dismissal lifecycle.

Track every chip spawned this run (its `task_id` + one-line description) as it's created — chips aren't enumerable via any tool, so that running list is the only handle on them. Include any chip still open from an earlier wave.

For each open chip:

1. **Re-verify it's still needed.** Read the current code — a later edit (this wave or a prior one) may already have fixed it or made it moot. If no longer needed → `mcp__ccd_session__dismiss_task` (or mark dismissed in checklist) with a reason (`"fixed by <sha>"` / `"superseded"` / `"no longer applies"`). Done.
2. **Still needed — classify and act:**
   - **Bug fix, security gap, or anything that should be done right away** (a correctness / security / data issue, a small mechanical fix, a stale-but-live doc): **execute it now.** Implement → typecheck → relevant scoped tests → rebuild+stage any isolation-path output → commit (`fix(<scope>): …` or `chore(<scope>): …`, noting the origin wave). Then `dismiss_task` (`"done in <sha>"`).
   - **Future feature or larger scoped work** (a new capability, a refactor needing its own design, anything not doable in one small focused commit): **search the detected ticket source first, before creating anything** — keyword/title search scoped to the chip's area (`gh issue list --search "<keywords>" --state all`, the equivalent Airtable filter, Linear search, or a grep of the markdown doc). This is a search, not a guess — pick keywords from the chip's actual subject (file/symbol/behavior), not generic terms.
     - **Existing open ticket covers the same gap** → don't create a duplicate. Add the chip's context as a comment on that ticket instead, then `dismiss_task` (`"already tracked as <ref>"`).
     - **Existing closed ticket looks like the same gap** → don't assume it's stale and don't assume it's done. Check the current code for whether the gap is actually still present. Still present → reopen it (or file a new ticket that references the closed one as prior art, per repo convention) rather than silently duplicating; comment why it's being reopened. Actually resolved → the chip was moot, `dismiss_task` (`"already fixed, see <ref>"`).
     - **No match** → **convert it to a ticket** in the detected ticket source (Phase 1a) — `gh issue create` / Airtable / Linear / a markdown entry — carrying the chip's prompt + enough standalone context to act on later, labeled/triaged per repo convention. Then `dismiss_task` (`"ticketed as <ref>"`).
3. If a chip's disposition genuinely needs a product decision (ambiguous whether the work is wanted at all) → leave it, and surface it in the Phase 11 report rather than guessing.

The bug-fix commits from step 2 land inside `<wave-base>..HEAD`, so Phase 4 (review) and Phase 6 (simplify) cover them automatically. Lane agents may not have the chip tools: they use the environment fallback above and return any unresolved chips to the orchestrator.

## Phase 4 — Wave review

Run review agents in parallel on the wave's diff range (`git diff <wave-base>..HEAD`, base recorded at 3.1 — not `HEAD~N`, which breaks once `main` has been merged into the branch).

**Parallel Review Execution (MANDATORY)**: All active review agents MUST be spawned as concurrent parallel subagents in a single turn (`invoke_subagent` in Antigravity, `Agent` in Claude Code). NEVER evaluate reviews serially or inline.

**Context Isolation & Efficiency**: Review agents must run on isolated inputs (`git diff <wave-base>..HEAD` + the ticket bodies) rather than inheriting long chat history. Default to fast, token-efficient models (`inherit` or `flash`).

**Tiered Review Agent Spawning**:
1. **Code review** (Always spawns) — Skill `code-review`. Correctness, bugs, drift from project patterns, cross-file consistency.
2. **Ticket conformance** (Always spawns) — no skill; pass the prompt from the "Appendix — ticket-conformance reviewer prompt" section at the end of this file, verbatim. Receives the **full ticket bodies** for every ticket shipped this wave alongside the diff, plus any manual-verification results recorded under 3.2.8.
3. **Security review** (Conditional) — Skill `security-review`. OWASP, authn/authz, multi-tenant isolation, secrets, injection. **Only spawn if** the wave touches security boundaries (auth, permissions, API endpoints/routes, database schema/queries, environment/secrets, package dependencies) OR if total diff lines > 150. Skip on purely cosmetic, documentation, or trivial chore waves to save time and tokens.
4. **Contracts audit** (Conditional) — Skill `contracts-audit`. **Only spawn if** Phase 1 detected contract paths AND the wave touched files under those contract paths or a ticket explicitly referenced a contract. Otherwise skip.

Aggregate findings from active reviewers into a single deduplicated remediation list. Reviewer 2's conformance output is handled differently: each `NOT MET` criterion joins the remediation list as a finding, and the full per-criterion verdict table is carried forward to Phase 9 — Phase 9 gates on it. **Any ticket that had a `NOT MET` must be re-checked by reviewer 2 after Phase 5 remediation completes**, so Phase 9 never gates on a pre-remediation verdict.

## Phase 5 — Remediation

For each finding:
- Clean root-cause fix → apply.
- Requires a product decision → log + surface at end-of-run; don't fabricate.
- Commit as `chore(review): wave N — <summary>` if findings are cohesive, or one commit per finding if unrelated.

Re-run scoped typecheck + relevant tests on touched packages after remediation.

## Phase 6 — Simplify pass

Quality-only cleanup of the wave's code, run after the Phase 4/5 review findings are remediated and gates are green. Runs once per wave, **sequentially and inline, after the reviewers have finished — never in parallel with them in the same worktree** — because `simplify` mutates the working tree and would race the read-only reviewers. (Different lanes have different worktrees, so they don't race each other.)

1. Invoke the `simplify` Skill directly, focused on the wave's full diff — its per-ticket commits plus the Phase 5 remediation commits (from the wave's base commit to `HEAD`). It reviews for reuse, simplification, efficiency, and altitude, then applies the fixes. It does **not** hunt for bugs — Phase 4 already covered correctness and security.
2. If it makes no changes, skip the rest of this phase and continue to Phase 7.
3. Re-run the scoped typecheck gate + relevant tests on touched packages. If a cleanup breaks a gate, fix forward or revert that specific change — never ship a red gate for the sake of a cleanup.
4. Commit the cleanups separately as `chore(simplify): wave N — <summary>` (one commit, or one per group if unrelated).

## Phase 7 — Integrate

Branch on the detected workflow:

**Direct-commit-to-main** (with lanes, lands via the worktree procedure below): Verify you are on the default branch and the working tree is clean. If `main` has moved since the wave started, that's fine (P1): your commits sit on top of whatever `HEAD` is now; re-run the scoped gates if the new commits touch your packages. **Do not push yet** — the single push happens at the end of the run in Phase 11.

**Worktree-based direct-commit** (every lane worktree): Land this wave on local `main` automatically now, rather than letting waves pile up unmerged until Phase 11. **Never halt to ask permission** — and a moved `main` is expected, not a reason to stop (P1). The orchestrator lands one lane at a time:
1. Verify the lane worktree's working tree is clean and the wave's commits (Phases 3–6) are landed.
2. **Sync.** In the lane worktree, `git merge <default-branch>` (merge, not rebase — SHAs already cited in reviews and tickets stay valid). If there are conflicts: inspect the files, resolve preserving the wave's changes and incorporating upstream's, complete the merge. **Only halt if a conflict cannot be resolved** (irreconcilable architectural clash, or a schema contradiction needing a human product decision).
3. **Re-gate** after every sync, even one that looks empty: scoped typecheck + relevant tests on the packages touched by the wave **and** by the commits the sync brought in. This is the check that keeps a bad merge off local `main` (P3).
4. **Land.** `git -C <primary-checkout> merge --ff-only <lane-branch>` (if `<default-branch>` isn't checked out anywhere: `git fetch . <lane-branch>:<default-branch>`, which is also fast-forward-only). Record the resulting SHA.
   - Refused because `main` moved since step 2 → go back to step 2. Up to 5 attempts.
   - Refused because the primary checkout has uncommitted changes in files the update touches (another session or the user) → wait ~30 s and retry within the same budget. Never stash, reset or clean someone else's changes.
   - Budget exhausted → leave the lane `landing-pending`, carry on with the other lanes, and report it in Phase 11. This is a deferral, not a halt of the run.
5. **Do not push yet** — this is an autonomous local landing. Push to origin occurs at Phase 11b (or Phase 9.5 for epic deploys).
6. Proceed to Phase 9 (ticket closure) for the landed wave; the orchestrator then re-plans lanes (10.3).

**PR-based**:
1. Each lane branches from the current default-branch tip (2.5.2), so independent waves become independent PRs. A non-lane run should already be on a non-default branch; if not, create one before the first wave: `git checkout -b coding-run/<date>-<slug>` and rebase the wave's commits onto it. If the default branch moved, merge it into the branch before pushing — don't halt.
2. Push the branch: `git push -u origin <branch>`.
3. Open or update the PR via `gh pr create` (or `gh pr edit` if one exists). Title: `Wave N: <area or first ticket>`. Body: list of ticket IDs + titles + commit SHAs.

## Phase 8 — CI watch

**Direct-commit-to-main / Worktree-based direct-commit**: Skip this phase — nothing has been pushed to origin yet, even if worktree-based already merged into local `main` this wave (Phase 7). CI runs once at the end in Phase 11 — or, on `--epic` runs, at each Phase gate's deploy checkpoint (9.5.4).

**PR-based** only (CI was detected in Phase 1):

1. `gh run list --branch=<branch> --limit=1 --json databaseId,status,conclusion` → grab latest run ID.
2. `gh run watch <id> --exit-status` (set Bash `timeout` to 900000 ms / 15 min).
3. On red:
   1. `gh run view <id> --log-failed` → grab the failure log.
   2. Classify: **flaky** (network, transient infra, known-flaky test) vs **real** (typecheck, lint, deterministic test).
   3. Flaky → `gh run rerun <id> --failed`, watch again, count against retry budget.
   4. Real → fix, commit (`fix(ci): wave N — <issue>`), push, watch.
4. Max 3 remediation passes. On the 4th red, halt and surface full state.

## Phase 9 — Ticket closure

Runs at the end of every wave, after Phase 5 (remediation) and Phase 6 (simplify) have completed and gates are green. This phase is mandatory, not optional cleanup — do not advance to Phase 10 (between waves / next wave) until every ticket shipped this wave has been closed or explicitly deferred with a reason. Never close a ticket while a remediation finding tied to it (Phase 5) is still open or deferred — the ticket isn't actually done until its remediations are.

For each ticket shipped this wave:

1. **Conformance gate, then update status.** Read this ticket's verdict table from Phase 4's reviewer 4 — the post-remediation one, per Phase 4. Close only on `CONFORMANT`, meaning every criterion came back `MET` or `MOOT`. On `NON-CONFORMANT`: the ticket stays open, or takes the explicit deferral this phase already allows, with the `NOT MET` criteria quoted verbatim as the deferral reason. **A ticket with no verdict table does not close.** Then update status via the detected source (Airtable `Status = closed`, `gh issue close`, Linear status update, markdown checkbox).

   **A deviation is never resolved in a closure comment.** If the delivered work knowingly misses a stated criterion, that is an open decision for the developer — it goes in the Phase 11 report, and the commit message must not describe the work as conformant when it isn't. Recording a deviation is not the same as being allowed to close on it.
2. **Cascade cleanup (downward and upward):**
   - **Downward (unblock dependents):** For each downstream ticket blocked by this one: remove the dependency. If the downstream is now fully unblocked AND its status reflects "blocked," flip to "open" (or `status:ready`).
   - **Upward (parent epic / tracking issue closure):** If the closed ticket is part of a parent epic, tracking issue, or sub-issue tree (`gh api repos/{owner}/{repo}/issues/{parent_id}/sub_issues`, Linear parent, or Airtable parent):
     - Query the parent issue's sub-issues / task lists.
     - Check whether ALL child issues are now closed.
     - If all child issues are closed and the parent issue has no remaining open deliverables or untracked acceptance criteria: close the parent epic (`gh issue close <parent-id> --comment "All child tickets completed (last: #N closed in wave <W>). Closing parent epic."`).
     - If any sibling ticket remains open or deferred, leave the parent epic open.
     - Report any parent epics closed in the wave completion summary.
3. **Logbook entry** (if `docs/LOGBOOK.md` or `LOGBOOK.md` exists) — one line: date, ticket ID, title, commit SHA, one-sentence outcome.

## Phase 9.5 — Phase gate (`--epic` runs only)

Runs when the last implementation ticket of an epic phase has closed at Phase 9 (after Phase 7's local merge for that wave). A phase is not done because its tickets are closed; it is done when the phase's product behaviour is proven working, remediated, re-proven, and deployed. Mark chapter: `Phase gate — <phase title>`.

1. **Scoped re-test** (P3: only what changed). Run the scoped typecheck and the tests of the files and packages the phase's tickets changed, plus the phase's own end-to-end specs (every spec the phase's tickets added, plus any the phase ticket's `## Validation` names), against local dev, as the contract's `Test identity`. No full suite. Record pass/fail counts.
2. **Validation walk.** Spawn one browser agent (Playwright MCP, or the host's browser tools) to walk the phase ticket's `## Validation` checklist on local dev, signed in as the contract's `Test identity`, at the widths the contract names. For every step it records: action → expected → observed → PASS/FAIL, with a screenshot for each FAIL. It follows the contract's write limits (test tenant only, no billing/email/destructive actions unless the checklist says so).
3. **Remediate, then re-test.** Every failure from steps 1–2 becomes a new ticket, filed as a child of this phase ticket (Problem with the observed evidence, Acceptance Criteria phrased against the observed failure, the contract's Definition of done). Loop back to Phase 3 for those tickets only — implement, review (Phase 4), remediate (5), simplify (6), merge (7), close (9) — then re-run step 1 scoped to what the remediation changed, and step 2. Cap: 3 gate loops. A 4th failing loop halts the run and surfaces the remaining failures with their evidence.
4. **Deploy checkpoint.** Only when steps 1–2 are fully green, and only if the contract's `Push / deploy` entry authorizes a push at the phase gate:
   1. Sync, run the pre-push check from Phase 1a (P3; fix forward if red), then push the default branch to origin (worktree runs: after Phase 7's merge; `git push origin <default-branch>`). Push rejected because origin moved → fetch, merge `origin/<default-branch>` in, resolve conflicts, re-run the scoped gates, push again (P1; up to 5 attempts, then surface and halt).
   2. **Repos whose `AGENTS.md` documents a local deployer** (a temporary Actions-outage tool that promotes `main` to `deploy` by itself): do NOT touch `deploy` and do not run `gh run watch`. After the push, report that the deployer will promote it, then poll `git ls-remote origin deploy` and `gh api repos/<repo>/commits/<sha>/check-runs` for the Cloudflare checks (up to 40 minutes) and report the result. Otherwise: watch the deploy workflow (`gh run watch <id> --exit-status`, 15-minute timeout). Jobs the contract lists as `Non-blocking checks` never block; a red blocking job is classified flaky vs real, real ones are fixed forward (a new commit, pushed) — up to 3 passes, then halt and surface.
   3. When the deploy lands, run the phase's `## Validation` smoke subset (or the whole checklist if it has no subset) against production, read-only unless the checklist says otherwise. A production-only failure becomes a child ticket and re-enters step 3.
5. **Close the phase ticket** with a comment: gate-loop count, final re-test counts, the validation walk table, the deploy run URL, the production smoke result. Advance to the next phase's first wave (Phase 10 → Phase 3).

Everything in this phase follows the contract. Where the contract is silent (e.g. it names no production smoke), do the conservative thing — don't push, don't write to production — and note the gap in the Phase 11 report.

## Phase 10 — Between waves

1. If a logbook exists, append a one-paragraph state checkpoint for the wave — what shipped, open threads, anything that might be lost across mid-run context compaction. Cheap insurance for long runs.
2. **Worktree-based direct-commit only — sync at every wave boundary.** Other sessions merge into `main` continuously, so assume it has moved; don't measure divergence to decide whether to sync, just do it. A lane that just landed was synced at Phase 7, but `main` may have moved again since, so before it takes another wave run `git merge <default-branch>` in its worktree (a fresh lane branches from the current tip instead). Resolve conflicts per Phase 7 and re-run the scoped gates if anything came in. Never sync mid-wave. Frequent small syncs are what keep Phase 7's landings conflict-free — a branch left unsynced for several waves is how a routine landing becomes a real conflict between two independently-developed bodies of work.
3. Re-plan eligible waves (2.5.1), dispatch the next batch, and loop to Phase 3.

## Phase 11 — End-of-run report

Mark chapter: `End-of-run report`.

### 11a — Re-index the repo (after the final wave's review + simplify)

The waves' per-ticket commits + Phase 4/5 review-remediation + Phase 6 simplify have changed the repo, so the indexes refreshed in Phase 1c are now behind again. Re-index so the munch indexes reflect the FINAL state (and stay current for the next session), if the munch servers are available:
- `mcp__jcodemunch__index_folder` — `{ path: <repo root>, incremental: true, use_ai_summaries: false }`
- `mcp__jdocmunch__index_local` — `{ path: <repo>/docs/contracts, incremental: true, use_ai_summaries: false }`
Incremental only touches this run's changed files, so it's fast. Skip silently if the tools aren't installed.

### 11b — Push & CI gate (direct-commit-to-main only)

For direct-commit-to-main workflows (worktree-based or not), this is the single push **to origin** for the entire run — distinct from Phase 7's per-wave *local* merges into `main`, which already happened wave-by-wave for worktree-based runs. By now local `main` should already contain every wave's work; confirm each landed SHA (Phase 7, item 4) is reachable with `git merge-base --is-ancestor <sha> <default-branch>` — not by checking the tip, which other sessions will often have advanced. Pushing `main` publishes their already-merged commits along with yours; that is expected here (P1). Still requires the same explicit go-ahead any push does — don't push just because Phase 7's local merges were pre-authorized for the run — **except** in a repo whose `AGENTS.md` documents a local deployer: the developer has said they do not want to type approvals for that pipeline, so push after the pre-push check passes, without asking.

0. **Pre-push check (P3).** Run the pre-push check recorded in Phase 1a on the final state of `<default-branch>`. If it fails, fix forward locally (a new commit, re-run the check); do not push a red result. Skip only when the whole push is docs-only.
1. `git push origin <default-branch>`.
   - If push is rejected (due to concurrent upstream commits on origin): fetch `origin <default-branch>`, merge or rebase, and autonomously resolve any conflicts along the way, preserving the run's shipped work. Re-run scoped gates and push. Other sessions push continuously, so repeat on a further rejection (up to 5 attempts).
   - Only halt and surface if a conflict cannot be resolved deterministically or the attempts run out.
2. If the repo's `AGENTS.md` documents a local deployer (temporary Actions-outage tool that promotes `main` to `deploy`): never push or touch `deploy` yourself; after the push, report that the deployer will promote it and poll `git ls-remote origin deploy` plus the Cloudflare check-runs on the pushed SHA (up to 40 minutes), then skip the CI-watch steps below. Otherwise, if CI was detected in Phase 1, watch the run:
   1. `gh run list --branch=<branch> --limit=1 --json databaseId,status,conclusion` → grab latest run ID.
   2. `gh run watch <id> --exit-status` (Bash `timeout` 900000 ms / 15 min).
   3. On red: classify flaky vs real, fix and re-push if real (up to 3 remediation passes), then halt and surface if still red.

Skip 11b for PR-based workflows (each wave already pushed and watched in Phases 7–8). Skip it too for `--epic` runs whose contract pushes at phase gates — the final phase's 9.5.4 checkpoint was the run's last push; report its result here instead.

### 11c — Summary

Print a structured summary as plain markdown (no fenced/code block):

**Coding run complete.**

**Shipped: N tickets across M waves**
- W1: T-789 — Add collection_versions migration (`abc1234`)
- W1: T-790 — Wire CollectionVersionRepository (`def5678`)
- W2: T-812 — Builder primitive contract bump (`a1b2c3d`)

**Newly unblocked (now open): K tickets**
- T-820 — \<title\>
- T-821 — \<title\>

**Deferred (with reason): J tickets**
- T-XXX — \<title\> — Ambiguous spec; needs decision on \<thing\>
- T-YYY — \<title\> — Test failure needs product input on \<thing\>

**Excluded — superseded by a newer decision: Q tickets** (omit this section if none)
- T-WWW — \<title\> — superseded by \<ADR/decision ref\>; \<one-line: what changed\>

**CI red after 3 retries: P tickets**
- T-ZZZ — \<title\> — \<failure mode\>

**Suggested next-day queue:** \<ticket IDs + one-line reason each\>

After the summary, ask whether anything in the deferred / red lists should be ticketed as follow-up or addressed now before ending the session.

---

## Appendix — ticket-conformance reviewer prompt

Passed verbatim to Phase 4's reviewer 4. Let it inherit the session model like the other three reviewers; pin it to `opus` only if it proves to under-catch in practice.

```
You are the ticket-conformance reviewer for wave N of a coding run.

Invoke the `evidence-and-inference` Skill before you begin, and hold to it:
every verdict you emit is either cited evidence or labelled inference.

INPUTS
- Ticket bodies for every ticket shipped this wave (full text, not summaries).
- The wave's diff range: git diff <base>..HEAD
- Any manual-verification results the implementer recorded for behavioral
  criteria (coding-run Phase 3.2.8).
- Read access to the repo at its current state.

YOUR ONE QUESTION
For each criterion each ticket states, did the delivered work satisfy it?

You are NOT reviewing code quality, security, or contract conformance —
three other reviewers cover those. You are the only reviewer that has seen
the tickets. If you don't check a criterion, nothing else will.

METHOD
1. Extract every criterion from the ticket's `## Acceptance Criteria` or
   `## Oracle` section. Treat each bullet as a separate criterion. Also
   extract any criterion stated in the body prose as a hard requirement
   ("must", "no longer", "at minimum") even if it sits outside those
   sections.
2. For each criterion, search the diff and the current repo state for
   evidence it was satisfied.
3. Emit a verdict per criterion, in the output format below.

EVIDENCE STANDARD — this is the point of the review
- A criterion is MET only when you can cite something concrete: a
  file:line in the diff, a named test that encodes it, a recorded manual
  verification, or repo state you read directly. A verdict with no
  citation is NOT MET, however obvious the criterion looks.
- A BEHAVIORAL criterion (something observable at runtime: a count, a
  rendered result, an absence, a timing) is MET only via one of:
    (a) a test that encodes it — name the test; or
    (b) a recorded manual verification that carries its CONCRETE RESULT —
        the command and its output, the URL and what rendered, the query
        and what it returned.
  You cannot run anything yourself, which is why one of these must exist.
- A manual verification WITHOUT its concrete result is not evidence.
  "Verified working", "confirmed in the browser", "checked and it's fine"
  are claims. "Accessibility tree at /x returned only A, B, C — no page
  switcher present" is evidence. Reject the former as NOT MET.
- Reading the implementation and reasoning that it probably behaves
  correctly is NOT a citation.
- The commit message, the PR body, and any closure comment are CLAIMS,
  not evidence. Never cite them. Only the diff, the tests, the recorded
  verification results, and the repo state count.

THE FOUR FAILURE MODES YOU EXIST TO CATCH
1. Silent omission — a criterion the work never touched and no one
   mentioned. Every criterion in the ticket MUST appear in your output.
   Omitting one from your report is the single worst thing you can do.
2. Declared deviation — the implementer knowingly delivered something
   narrower and explained why. That is NOT MET. An explanation is not a
   satisfied criterion. Record the stated reason verbatim under the
   NOT MET verdict; the human decides whether to accept it.
3. Summary/detail mismatch — a commit message or comment describing the
   work as conformant while the detail says otherwise. Judge the diff.
4. Adjacent delivery — work that is in the right file and looks related
   but doesn't actually do what the criterion says.

DO NOT
- Do not fix anything. You are read-only.
- Do not amend, reinterpret, or soften a criterion. If a criterion is
  genuinely unmeetable or was overtaken by events, mark it MOOT and cite
  the evidence its premise is gone — do not mark it MET.
- Do not grade generously because the wave is otherwise good work.

OUTPUT — exactly this shape, nothing else

TICKET <id> — <title>
  [MET]     <criterion, quoted from the ticket>
            evidence: <file:line | test name | recorded result | repo state>
  [NOT MET] <criterion, quoted from the ticket>
            gap: <what is missing, specifically>
            implementer's stated reason (if any): <verbatim, or "none">
  [MOOT]    <criterion, quoted from the ticket>
            why: <reason> | evidence: <proof the premise is gone>
  VERDICT: CONFORMANT | NON-CONFORMANT

VERDICT is CONFORMANT only when every criterion is MET or MOOT.
One NOT MET makes the ticket NON-CONFORMANT.
```