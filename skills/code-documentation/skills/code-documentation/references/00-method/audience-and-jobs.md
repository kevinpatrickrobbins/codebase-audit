# Audience and jobs-to-be-done

Workflow step 1. **Before drafting a single line, resolve three things: WHO reads this, WHAT job they came to finish, and WHAT they already know.** Audience plus job determines the Diátaxis mode, the vocabulary, the depth, and the artifact type. Skip this and you write to the system's structure instead of the reader's task — the single most common documentation failure.

This file owns: the six-audience taxonomy, the triage that extracts audience + job from a vague request, the full Audience × Mode matrix routing each cell to its owning reference, and the rule that splits one topic across audiences into separate docs.

## Contents
- [The six audiences](#the-six-audiences)
- [JTBD triage — from vague request to audience + job](#jtbd-triage)
- [Audience × Diátaxis-Mode matrix](#audience--diátaxis-mode-matrix)
- [One topic, many audiences → separate docs](#one-topic-many-audiences--separate-docs)
- [Triage checklist (run at step 1)](#triage-checklist)

---

## The six audiences

For each: who they are · what they already know · the job they are doing · what "done" looks like.

### 1. End user
- **Who:** a person using the product's UI to get an outcome. Non-technical to semi-technical. May never see code.
- **Knows:** their own goal and domain; the product's surface vocabulary at best. **Does not** know your internal model names, DB columns, or CRUD verbs.
- **Job:** accomplish a real-world task — "export my invoices to CSV", "invite a teammate", "recover a deleted file".
- **Done:** the reader completes the task on the first read without leaving the doc, using the same labels they see on screen.

### 2. API consumer (developer integrating your product)
- **Who:** an external or downstream developer calling your API, SDK, or webhooks from *their* codebase.
- **Knows:** HTTP, auth, JSON, their language. **Does not** know your endpoints, your error taxonomy, your rate limits, your idempotency rules.
- **Job:** make a specific call succeed and handle its responses — "authenticate", "create a charge and handle the 402", "paginate the list endpoint".
- **Done:** a copy-paste request runs against the real API and returns the documented response; every field, status code, and error is looked-up-able.

### 3. Contributor (developer changing this codebase)
- **Who:** a teammate or open-source contributor editing *your* source.
- **Knows:** general engineering; **not** your build, conventions, module boundaries, or *why* a thing is built the way it is.
- **Job:** set up the repo, make a change that passes review, understand a design decision before touching it.
- **Done:** they go from clone to green local build to merged PR following documented setup, conventions, and rationale.

### 4. Operator (runs the system in production)
- **Who:** SRE, on-call engineer, DevOps, or the solo dev wearing that hat.
- **Knows:** infra, shells, observability. **Not** your specific deploy steps, config keys, alert→cause mappings, or rollback procedure.
- **Job:** deploy, configure, monitor, and recover — "roll back the last release", "rotate the signing key", "diagnose the 5xx spike".
- **Done:** they execute the procedure under time pressure with zero ambiguity; every command is real and copy-runnable; failure branches are covered.

### 5. Evaluator (deciding whether to adopt)
- **Who:** a developer, architect, or buyer assessing fit *before* committing. Reads for minutes, not hours.
- **Knows:** the problem space and competing options; **nothing** product-specific yet.
- **Job:** answer "what is this, what does it cost me, does it fit my stack, what are its limits?" fast.
- **Done:** within one page they grasp purpose, capabilities, compatibility/requirements, licensing, and constraints — enough to say yes/no.

### 6. AI agent (machine consumer)
- **Who:** an LLM or autonomous agent ingesting docs as context to act on the system.
- **Knows:** only what the text carries; no UI, no implicit convention, no out-of-band tribal knowledge.
- **Job:** locate the right capability and invoke it correctly — discover endpoints/commands, follow the contract, avoid forbidden actions.
- **Done:** machine-parseable, unambiguous, self-contained: stable structure, explicit constraints, canonical links, no marketing prose, no screenshots-as-information.

---

## JTBD triage

Vague requests ("document the export feature", "write some docs for the API") under-specify audience and job. Ask only the questions still unresolved; infer the rest from the artifact named and the repo.

1. **Who is stuck without this doc?** → audience. If "a user" vs "a developer calling us" is unclear, ask. End-user task language ("how do I…") ≠ integrator language ("how do I call…").
2. **What are they trying to *finish*?** → the job. Force a verb phrase with an outcome ("rotate an API key"), not a noun ("API keys").
3. **Are they *learning the product* or *getting one task done*?** → Tutorial (learning) vs How-to (task). Different modes; never the same doc.
4. **Do they need to *do* something or *look something up*?** → procedure (How-to/Tutorial) vs Reference.
5. **Are they asking *why*, not *how*?** → Explanation. "Why does X work this way" is never a how-to.
6. **What do they already know — and what must they NOT be assumed to know?** → starting knowledge; sets vocabulary and the first prerequisite line.
7. **Where are they when they start, and what does success look like?** → entry point + done-condition; these become the doc's first and last sections.

Outputs of triage: `audience`, `job` (verb + outcome), `diataxis mode`, `starting knowledge`, `done-condition`. Carry these into the frontmatter (`audience`, `diataxis`) and the [matrix](#audience--diátaxis-mode-matrix) to pick the artifact + owning reference.

---

## Audience × Diátaxis-Mode matrix

One mode per document (see `diataxis.md`). Each cell → the artifact type and the reference file that owns its template. `—` = not a primary need for that audience; do not manufacture the doc.

| Audience | Tutorial (learn) | How-to (a task) | Reference (look up) | Explanation (why) |
|---|---|---|---|---|
| **End user** | Onboarding tutorial → `02-user/onboarding-and-tutorials.md` | Task help / troubleshooting → `02-user/help-and-troubleshooting.md` | Feature reference → `01-developer/readme.md` + help | Concept page → `02-user/help-and-troubleshooting.md` |
| **API consumer** | Integration tutorial → `01-developer/sdk-and-integration.md` | Integration how-to → `01-developer/sdk-and-integration.md` | API reference / docstrings → `01-developer/api-reference.md`, `01-developer/docstrings.md` | API model / behavior → `03-architecture/system-and-component.md` |
| **Contributor** | Dev-onboarding tutorial → `02-user/onboarding-and-tutorials.md` | Contribute / build how-to → `01-developer/readme.md`, `01-developer/code-comments.md` | Code reference → `01-developer/docstrings.md`, `01-developer/api-reference.md` | ADR / RFC → `03-architecture/adr-and-rfc.md` |
| **Operator** | Runbook walkthrough → `04-operations/runbooks-and-incident.md` | Incident / ops runbook → `04-operations/runbooks-and-incident.md` | Config & deploy reference → `04-operations/config-and-deployment.md` | Architecture rationale → `03-architecture/system-and-component.md` |
| **Evaluator** | — | — | README (capability/compat matrix) → `01-developer/readme.md` | Overview / positioning → `01-developer/readme.md`, `03-architecture/system-and-component.md` |
| **AI agent** | — | Agent task contract → `05-ai-and-machine/llms-txt-and-agents.md` | llms.txt / endpoint index → `05-ai-and-machine/llms-txt-and-agents.md` | Capability/constraint model → `05-ai-and-machine/llms-txt-and-agents.md` |

Cross-cutting: changelog/release → `04-operations/changelog-and-release.md`; diagrams → `03-architecture/diagrams.md`; voice/accessibility → `02-user/voice-and-accessibility.md` (applies to every cell).

---

## One topic, many audiences → separate docs

When a topic serves more than one audience, write **one doc per audience**, not a single blended page. Blending forces every reader to skim past the parts written for someone else — and silently violates "one mode per document," because audiences want different modes of the same topic.

**Worked example — "API keys":**

| Audience | Mode | Doc | Done-condition |
|---|---|---|---|
| End user | How-to | "Create and revoke an API key" (UI steps) | Key created from Settings UI |
| API consumer | Reference | "Authentication" (header format, scopes, 401 body) | Knows exactly what to send and what errors mean |
| Operator | How-to | "Rotate the signing key" (runbook) | Key rotated in prod, zero downtime |
| Contributor | Explanation | ADR: "Why we chose HMAC over JWT" | Understands the constraint before changing it |

Each is a separate file with its own audience, mode, and frontmatter. **Do not duplicate the drift-prone fact** (the key format, the scopes) across all four — state it once in the canonical Reference and `cross-link` from the others via the `related[]` frontmatter field. Single source of truth; cross-link, never copy.

**Heuristic:** if you catch yourself writing "if you're a developer, …; if you're an admin, …" in one doc, stop and split. The branch is the signal.

---

## Triage checklist

Run this before drafting. All seven must resolve; ask via `AskUserQuestion` for any that the request and repo leave ambiguous.

```text
[ ] 1. AUDIENCE picked from the six — end user | API consumer | contributor | operator | evaluator | ai-agent
[ ] 2. JOB stated as a verb + outcome ("rotate an API key"), not a noun ("API keys")
[ ] 3. MODE chosen — tutorial | how-to | reference | explanation (exactly one; see diataxis.md)
[ ] 4. STARTING KNOWLEDGE named — what the reader has, and what must NOT be assumed
[ ] 5. DONE-CONDITION named — the observable success state that ends the doc
[ ] 6. SPLIT CHECK — if >1 audience needs this topic, one doc per audience (cross-link, don't blend)
[ ] 7. ROUTED — matrix cell → artifact type + owning reference file identified
```

When all seven resolve, record `audience` and `diataxis` in the canonical frontmatter and proceed to `diataxis.md` (step 2) then `source-of-truth.md` (step 3).
