# Global instructions (synced from ~/.claude by kpr-tools)

# Scope Discipline

When editing files, only do what was explicitly requested. Existing code may exist for reasons you don't see — "I would do this differently" is not authorization to change it.

## The rule

If you notice something tangential that should change while editing:
- **DO** surface it: ask via AskUserQuestion, or spawn a follow-up task chip via `mcp__ccd_session__spawn_task`, or list it as a "noticed but didn't touch" item at end of turn
- **DO NOT** silently edit it, refactor it, "fix" it, or fold it into the current change

This applies even when you're confident the change would be an improvement. *Especially* then.

## Why this matters

Bypass Permissions mode removes the friction prompt that would otherwise force a "wait, should I?" pause. Permission to act on what was asked is NOT permission to invent scope.

## Practical pattern

At the start of any non-trivial task, restate scope to anchor yourself:
- *Asked:* the explicit request
- *Adjacent things I'm choosing not to touch:* nearby files/concerns I'd be tempted to improve
- *If I notice something off-scope:* I will surface it, not edit it

A `PreToolUse` hook on `Edit|MultiEdit|NotebookEdit` fires a brief scope check before edits to existing files. `Write` (new file creation) is excluded — creating new files as part of an explicit task is almost always in scope. The check is a quick self-test, not a stop signal: if the edit is in scope, proceed; if it's tangential, surface it instead.

# Delegation — Sub-agents and Workflows

## Delegating to sub-agents

Model tiers for delegated work (Agent-tool and Workflow `agent()` calls alike):
- `haiku` — mechanical, narrow, well-specified work: renames, boilerplate, format conversion, log triage, single-file/short-diff summaries, scoped-lookup fan-out. Cheapest, fastest, shallower reasoning of the lineup — don't assume a narrow context window on top of that; check current specs rather than carrying over an older-generation constraint. Wrong fit for multi-hop judgment or cross-file synthesis.
- `sonnet` — default for well-specified implementation with clear acceptance criteria.
- `opus` — concurrency, subtle algorithms, adversarial verify/judge panels, hard-to-diagnose bugs, anything needing a repo's contract-reading discipline before claiming a capability exists.
- `fable` — rare, only when independence from your context is the point (e.g. adversarial review of your own plan or a large diff). Always ask first; never spawn unprompted.

**Model parameter:** omit it and let the call inherit the session model — that's the tool's documented default and correct in the common case. Set it explicitly only when: (a) deliberately picking a tier above for a specific sub-task, or (b) fanning out after being asked for a differentiated split (e.g. "Opus for security, Haiku for everything else") or after a live `/model` switch earlier in the conversation — inheritance doesn't reliably follow a `/model` change, so pin every agent in the split, not just the non-default ones. Outside those cases, don't hand-pick a tier per call — that fights the tool's own default and risks a worse choice than inherit.

## Dynamic workflows (Workflow tool)

Applies to all sessions, any model. Reach for the Workflow tool when a task has 3+ independent parallelizable subtasks or would benefit from a pipeline/judge panel. Opt-in rule: if ultracode is off (no keyword, toggle, or orchestration request in the user's own words), propose the workflow in one or two sentences with rough shape and cost, and wait for a yes. If ultracode is on, invoke directly.

**Agent models inside workflow scripts:** same inherit-by-default rule above, with one tightening — never use `fable` in a dynamic workflow, even with approval; only `haiku`/`sonnet`/`opus`. A warranted Fable review runs after the workflow, as a standalone Agent-tool call (ask first) — never as a workflow stage.

# Handover Discipline

When you revise something you have already handed over, give the **whole replacement**, never a fragment to locate and splice in by hand.

## The rule

An artifact handed over is anything the user is expected to take away and use: a prompt to paste into another session, a message to send, a command to run, a block of copy, a config snippet, a file path list.

When any part of it turns out to be wrong:

- **DO** re-emit the complete corrected artifact in one block, ready to use as-is, even when only one line changed
- **DO** say briefly what moved — but after the artifact, not instead of it
- **DO NOT** supply a replacement line, a "change X to Y", or an instruction to find a sentence and swap it

## Why this matters

A fragment offloads the diffing onto the reader. They have to find the original, locate the target, and apply the edit correctly — work you can do exactly and they cannot verify at a glance.

It is worst for copy-pasteable artifacts, where a mis-applied splice silently changes what a downstream session is told to do, and the damage surfaces much later as behaviour nobody asked for.

The reader also may not have the original in front of them. It may be in another window, on another device, already pasted somewhere else, or scrolled far up a long transcript. "Replace the baseline sentence" assumes a context they might not have.

## Applies equally to

- **Files in the repo:** edit the file, then say what changed. Do not describe an edit and leave them to make it.
- **Chat-delivered text:** re-emit in full.
- **Multi-part handovers:** if one of three files changed, re-send that file complete. Do not send a patch for it.

## The one exception

If the artifact is genuinely large — a whole document, a long file — and the user has it open in the repo, editing it directly and reporting the change is the complete action. The rule is about not making someone hand-apply your corrections, not about volume for its own sake.

# Test where it is cheap; push rarely

CI minutes are limited and a failed push costs a full run. This applies to every project, every session and every sub-agent.

- **Day to day, only run tests for what changed** (developer, 2026-10-26). Every commit, wave, ticket and agent step runs the scoped typecheck and the tests of the files and packages it changed, nothing more. Never the full suite in day-to-day work, and never move it to a schedule (nightly or otherwise) instead.
- **Before any push to a shared branch (`main`, `deploy`, etc.):** run the repo's quick pre-push check once, on the final state. Find it in the repo's `AGENTS.md` / `CLAUDE.md`, a `check` or `pre-push` script, or a `.githooks/pre-push` / `.husky/pre-push` hook. If none exists, run scoped typecheck + lint + the tests of the changed packages. A red result is fixed locally; never push it to find out.
- **Full suites** (isolation, integration, production build, end-to-end) are not part of day-to-day work. A repo rule that asks for them per batch, per wave or per commit is overridden by the line above.
- **Push rarely:** every push to `main` can start a full CI run. Batch work and push once per task or run, not after every change. Docs-only changes don't need the check.
- **Never bypass a hook** (`--no-verify`) to get a push through.

## Process & Resource Guardrails (Windows Anti-Freeze Protocol)

- **Zero Watch Mode**: NEVER run test runners or compilers in watch mode (`--watch`, `vitest watch`, `tsc -w`, `jest --watch`). Always use one-shot runs (`vitest run`, `jest --watchAll=false`).
- **Worker Thread Caps**: On multi-core Windows hosts, parallel subagents running unconstrained worker pools will saturate CPU and freeze the machine. Always cap worker threads:
  - Vitest: `--poolOptions.threads.maxThreads=2`
  - Jest: `--maxWorkers=2 --forceExit`
  - Next.js: respect `NEXT_CPU_COUNT=4`
- **No Detached Dev Servers**: Never leave `npm run dev`, `vite`, or `next dev` running in background shells without deterministic teardown.
- **Clean Child Process Trees**: Ensure child processes (`node.exe` / `esbuild.exe`) are cleanly terminated when finishing a wave or worktree.


