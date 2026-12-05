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
