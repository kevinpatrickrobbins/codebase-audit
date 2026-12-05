# Runbooks and incident response

You are writing for an operator at 3 a.m. with a pager going off. They are not studying; they are restoring service. Every word that is not an action, a check, or a decision is friction between them and a green dashboard. Read this before emitting any runbook, incident doc, or postmortem.

## Contents

- [Mode discipline for operational docs](#mode-discipline-for-operational-docs)
- [The reader and the writing rules](#the-reader-and-the-writing-rules)
- [Runbook anatomy (the required sections)](#runbook-anatomy-the-required-sections)
- [Runbook template (copy-ready)](#runbook-template-copy-ready)
- [Severity definitions](#severity-definitions)
- [Incident response (How-to)](#incident-response-how-to)
- [Blameless postmortem](#blameless-postmortem)
- [Postmortem template (copy-ready)](#postmortem-template-copy-ready)
- [On-call handbook patterns](#on-call-handbook-patterns)
- [Solo vs team, and Volume targets](#solo-vs-team-and-volume-targets)
- [Verify before shipping](#verify-before-shipping)

## Mode discipline for operational docs

One mode per document — the purity rule still binds under operational pressure.

| Artifact | Diátaxis mode | Why |
|---|---|---|
| **Runbook** | **How-to** | A recipe for one operational goal ("restore the queue"). Steps, not theory. |
| **Incident-response procedure** | **How-to** | The recipe for *running an incident* (declare → coordinate → resolve). |
| **Severity definitions** | **Reference** | A lookup table of facts; no narrative, no steps. |
| **Postmortem** | **Explanation** | The *why* of one past incident: causes, trade-offs, what we learned. |
| **On-call handbook** | **How-to** (mostly) | "How to take the pager, escalate, hand off." Reference tables embed by link. |

Do not fold rationale into a runbook ("we restart because the connection pool leaks…") — that is Explanation; link it. Do not turn a postmortem into a remediation checklist — the action items link *out* to tickets and runbooks. When a runbook accumulates "why" prose, split it per `diataxis.md`.

## The reader and the writing rules

- **Imperative, terse, grade ≈ 8.** "Restart the worker." not "The worker should then be restarted." Read under stress, every clause is a command.
- **One action per numbered step.** A step that does two things hides the one that failed.
- **State the expected result after each consequential step** so the operator knows whether to continue or branch: `Expect: HTTP 200 within 5s.`
- **Commands are tested and pasted verbatim** — real flags, real service names, real output. A guessed flag in a runbook is a defect that bites mid-incident (`quality-bar.md` point 3).
- **Never bury a destructive action.** Flag it loudly *before* the command: irreversible deletes, data migrations, traffic cutovers.
- **Cross-link, never duplicate** thresholds, env vars, dashboard URLs, on-call rotation — they drift. Point at the single source (`config-and-deployment.md`, the alerting config).
- **Time-to-act is the metric.** If a step needs a paragraph of context to perform, the runbook is wrong — move the context to an Explanation and link it.

## Runbook anatomy (the required sections)

A runbook is keyed to **one alert or one task**. Required sections, in order:

1. **Trigger / alert** — the exact alert name, metric, or symptom that opens this runbook. One runbook per trigger; link from the alert definition.
2. **Severity & impact** — what is broken for whom; the severity this maps to by default.
3. **Preconditions** — access, tools, on-call role, and any safety check ("confirm you are on the prod context: `kubectl config current-context`") needed before acting.
4. **Diagnose** — numbered, branching checks that localize the fault. Each yields a decision.
5. **Remediate** — numbered fix steps, each with its expected result; branch by what diagnosis found.
6. **Verify recovery** — the concrete signal that service is restored (metric back under threshold, synthetic check green).
7. **Rollback / undo** — how to reverse the remediation if it makes things worse.
8. **Escalate** — when to stop and page the next tier; who that is (by role, link to rotation — not a hard-coded name).
9. **After** — declare resolved, note whether a postmortem is required (link the severity policy).

## Runbook template (copy-ready)

```markdown
---
title: "Recover the payments worker (queue backlog alert)"
slug: recover-payments-worker
summary: Diagnose and clear a payments-worker backlog when the QueueDepthHigh alert fires, and restore processing.
audience: operator
diataxis: how-to
section: runbooks
order: 20
status: published
tags: [runbook, payments, queue, sev2]
related: [payments-architecture, config-and-deployment, postmortem-2026-05-payments]
version: "3.1"
last_reviewed: 2026-06-07
owner: payments-on-call
---

# Recover the payments worker (queue backlog alert)

## Trigger
Alert `QueueDepthHigh` on `payments-jobs` (queue depth > 5,000 for > 5 min).
Source: alerting config — do not retype the threshold here.

## Severity & impact
Default **SEV2** — payments delayed, not lost. Customer charges queue but do not
settle. Escalate to SEV1 if the backlog is growing *and* depth > 50,000.

## Preconditions
- `kubectl` access to the `prod` cluster and the `payments` namespace.
- Confirm context before any action:
  `kubectl config current-context`   → must print `prod-payments`.
- Dashboard: [Payments — Queue & Workers](https://grafana.example.com/d/pay-queue).

## Diagnose
1. Check worker liveness:
   `kubectl -n payments get pods -l app=payments-worker`
   Expect: all pods `Running`. If any are `CrashLoopBackOff`, go to step 3.
2. Check consumer lag vs producer rate on the dashboard.
   - Lag rising, workers healthy → throughput problem, go to **Remediate A**.
   - Workers crashing → go to **Remediate B**.
3. Pull the last crash logs:
   `kubectl -n payments logs -l app=payments-worker --previous --tail=100`

## Remediate
**A — scale out (workers healthy, lag rising)**
1. Scale workers up:
   `kubectl -n payments scale deploy/payments-worker --replicas=12`
   Expect: new pods `Running` within 60s.
2. Watch lag on the dashboard for 5 min. It should trend down.

**B — restart crashed workers**
1. Identify the failing release from the crash logs (step 3 above).
2. Restart the deployment:
   `kubectl -n payments rollout restart deploy/payments-worker`
   Expect: `rollout status` reports complete within 2 min.
3. If pods crash again on the same error → this is a bad deploy. Go to **Rollback**.

## Verify recovery
- Queue depth on `payments-jobs` trending toward 0 (under 500 within 15 min).
- Alert `QueueDepthHigh` clears (no manual silence).
- Synthetic charge succeeds: `./scripts/synthetic-charge.sh --env prod`
  Expect: `settled` within 10s.

## Rollback
> DESTRUCTIVE-ADJACENT: this reverts the running release. Confirm the target revision first.
1. List revisions: `kubectl -n payments rollout history deploy/payments-worker`
2. Roll back one revision:
   `kubectl -n payments rollout undo deploy/payments-worker`
3. Re-run **Verify recovery**.

## Escalate
- Cannot restore within **30 min**, or depth > 50,000 and rising → raise to **SEV1**
  and page the next tier (payments engineering on-call — see the rotation, do not
  hard-code a name).
- Suspected data loss (charges missing, not just delayed) → page the
  incident commander immediately; treat as SEV1.

## After
- Declare resolved in the incident channel; clear any manual silences.
- SEV2+ requires a postmortem within 3 business days — open it from the
  postmortem template and link it in `related`.
```

## Severity definitions

A **Reference** doc, not a runbook — austere lookup the on-call reads to classify fast. Define each level by **customer impact**, not internal cause, and give a response expectation. Keep it as one shared table everyone links to.

```markdown
| Sev | Meaning (customer impact) | Examples | Response | Postmortem? |
|---|---|---|---|---|
| SEV1 | Critical — core function down or data at risk for many users | Checkout fully down; data loss; security breach | Page immediately, 24/7; all-hands; status page updated | Required |
| SEV2 | Major — significant degradation, no clean workaround | Logins failing for a region; payments delayed | Page during on-call hours; dedicated responder | Required |
| SEV3 | Minor — degraded or broken non-critical path; workaround exists | One report export failing; elevated latency | Next business day; normal ticket | Optional |
| SEV4 | Cosmetic / low — no functional impact | UI glitch; noisy non-actionable alert | Backlog | No |
```

Anchor the words: SEV1 means *the business is bleeding now*; SEV3 means *it can wait until morning*. Severity drives response speed and whether a postmortem is mandatory — keep that link explicit.

## Incident response (How-to)

The procedure for *running* an incident, distinct from any one runbook. Operators follow this when something is wrong and no single runbook covers it.

1. **Declare.** Anyone can declare. Open the incident channel/record; set an initial severity (over-classify if unsure — downgrade later).
2. **Assign roles.** **Incident Commander (IC)** coordinates and decides; **Operations/Responder** investigates and acts; **Communications** owns status-page and stakeholder updates. *Solo operator:* you hold all three — write the timeline as you go so the postmortem isn't from memory.
3. **Stabilize before diagnosing root cause.** Restore service first (failover, roll back, scale, shed load). Understanding *why* is the postmortem's job, not the incident's.
4. **Communicate on a cadence.** Post status updates at a fixed interval (e.g. every 30 min for SEV1) even when the update is "still investigating." Silence reads as a worse outage.
5. **Resolve.** Confirm recovery against the runbook's verify step. Announce resolution; lower severity; stop the clock.
6. **Schedule the postmortem** if severity requires one. Capture rough timestamps now, while fresh.

## Blameless postmortem

An **Explanation** doc about one past incident. Its purpose is **learning, never attribution**. The rules that make it blameless:

- **Systems and conditions fail, not people.** "The deploy lacked a migration gate," not "Alex forgot the gate." Name the missing guardrail, not the human.
- **Assume competence.** Everyone acted reasonably given what they knew and saw at the time. Write to *why it made sense then*, not *what they should have known*.
- **Root cause is plural and systemic.** Use the "5 whys" or a contributing-factors list; stop at a fixable systemic cause, not a person.
- **Action items are owned and tracked.** Each is specific, assigned, dated, and linked to a ticket — vague "be more careful" items are not action items.
- **What went well is mandatory.** Naming what worked (fast detection, a runbook that held) tells you what to protect.

## Postmortem template (copy-ready)

```markdown
---
title: "Postmortem: payments backlog, 2026-05-14"
slug: postmortem-2026-05-payments
summary: A bad worker deploy stalled payment settlement for 47 minutes; charges queued, none lost. Root cause and action items.
audience: operator
diataxis: explanation
section: postmortems
order: 14
status: published
tags: [postmortem, payments, sev2, queue]
related: [recover-payments-worker, payments-architecture]
version: "3.1"
last_reviewed: 2026-05-16
owner: payments-on-call
---

# Postmortem: payments backlog, 2026-05-14

> Blameless. The goal is to learn and fix systems, not to assign fault.

## Summary
A worker release shipped a config change that crashed on startup. The
`payments-jobs` queue backed up to ~38,000 jobs over 47 minutes. Charges were
delayed, none lost; settlement caught up within 20 minutes of the rollback.

## Impact
- **Severity:** SEV2.
- **Duration:** 14:02–14:49 UTC (47 min) from first alert to recovery.
- **Customer impact:** ~12,000 charges delayed; 0 lost. ~30 support tickets.
- **Detection:** automatic — `QueueDepthHigh` fired at 14:07, 5 min after onset.

## Timeline (UTC)
| Time | Event |
|---|---|
| 14:02 | Release `payments-worker:v3.0.9` rolls out. Pods enter CrashLoopBackOff. |
| 14:07 | `QueueDepthHigh` alert pages on-call. |
| 14:11 | Responder confirms crash via `--previous` logs; declares SEV2. |
| 14:25 | Restart attempted (runbook Remediate B); pods crash on same error. |
| 14:32 | Identified as bad deploy; rollback to `v3.0.8` started. |
| 14:38 | Rollback complete; workers healthy; lag begins draining. |
| 14:49 | Queue under 500; alert clears. Incident resolved. |

## Root cause
The release read a renamed env var (`PAY_DB_URL` → `PAYMENTS_DB_URL`) that was
not set in the prod deployment, so workers crashed at startup. Five whys:
1. Workers crashed → missing `PAYMENTS_DB_URL`.
2. Var was missing → renamed in code, not in the prod manifest.
3. Mismatch shipped → no check that required env vars are present pre-rollout.
4. No check existed → startup validation was deferred and never built.
5. Deferred indefinitely → no owner for deploy-time config validation.

## What went well
- Automatic detection inside 5 minutes; no customer reported it first.
- The recovery runbook's rollback path worked exactly as written.
- No data loss — the queue buffered correctly under backpressure.

## What went poorly
- A renamed required var reached prod with no guardrail.
- The first remediation (restart) wasted ~7 min on a non-restart-fixable fault;
  the runbook didn't branch to "bad deploy" fast enough.

## Action items
| # | Action | Owner | Due | Ticket |
|---|---|---|---|---|
| 1 | Add startup check that fails fast on missing required env vars | payments | 2026-05-23 | PAY-1042 |
| 2 | Add a deploy-time config-diff gate to CI | platform | 2026-05-30 | PLT-318 |
| 3 | Add "crashes again after restart → go to Rollback" branch to the runbook | payments-on-call | 2026-05-19 | PAY-1043 |
```

## On-call handbook patterns

A short, durable How-to for whoever holds the pager. Keep it stable; link the volatile parts.

- **How to take and hand off the pager.** The exact acknowledge/handoff actions; confirm alert routing works at shift start; a handoff note covering open incidents and watch items.
- **What "respond" means per severity.** Acknowledge within N minutes; link the severity Reference — do not restate the SLAs.
- **The runbook index.** A table mapping each alert name → its runbook. The on-call's first move on any page is "find the runbook." Keep this index generated from or cross-linked to the alerting config, not hand-curated.
- **Escalation paths by role, not name.** "Escalate to database on-call" with a link to the live rotation. Names and phone numbers live in one system; never paste them into docs that drift.
- **When to declare an incident vs. handle solo.** A bright line (e.g. "customer-facing impact, or you'll need a second person → declare").
- **Communication channels and the status page.** Where to post, how to update the status page, who to notify at each severity.

## Solo vs team, and Volume targets

Keep actors **generic**: write "the on-call", "the responder", "the incident commander" — a role one person or several may fill.

- **Solo operator:** the IC/responder/comms roles collapse into one person. Lean harder on the timeline (you have no scribe), on automated detection, and on runbooks being executable without a second pair of hands. Keep escalation realistic — "escalate" may mean a vendor's support line, not a teammate.
- **Team:** assign distinct roles; the handbook defines who fills each at declaration time.
- **Standard projects:** action items become tickets/issues per the repo's tracker; runbooks live in `docs/`; "Edit on GitHub" and PR review of doc changes are fine defaults.
- **`--site volume`:** honor Volume's solo-dev rules (`content-model-and-frontmatter.md` §7) — **no** PR review, **no** GitHub Issues, **no** "Edit on GitHub" footer. Postmortem action items are **Airtable** tickets; the `Ticket` column links to Airtable, never an Issue. Docs serialize as `volume:doc-page` `collection_items`, not flat files.

## Verify before shipping

Run alongside `quality-bar.md`. An operational doc fails if any of these fail:

- [ ] Runbook is keyed to one trigger; one Diátaxis mode held throughout.
- [ ] Every command was run and pasted verbatim — real service names, flags, output. No guessed flag.
- [ ] Each consequential step states its expected result; branches are explicit.
- [ ] Destructive/irreversible actions are flagged loudly *before* the command.
- [ ] Rollback path exists and was tested (or is explicitly marked untested with the reason).
- [ ] Escalation is by role with a link to the live rotation — no hard-coded names or numbers.
- [ ] Thresholds, env vars, dashboards, rotation are cross-linked, not duplicated (single source of truth).
- [ ] Severity doc is a neutral Reference table; postmortem is blameless (systems, not people) with owned, dated, ticketed action items.
- [ ] Frontmatter complete; `owner` is the accountable on-call role; `last_reviewed` = today.
- [ ] `--site volume`: action items point to Airtable; no PR/Issue/"Edit on GitHub" references.
