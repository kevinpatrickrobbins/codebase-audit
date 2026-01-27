---
description: Translate analysis and requirements into a clear, execution-ready implementation plan with phased work and explicit acceptance criteria.
---

## Delegated Authority

This workflow operates under the following mandatory skills:

- `evidence-and-inference`
- `scope-and-direction-guardrails`
- `tickets-and-logbook`
- `execution-specificity`
- `shell-and-output` (only if execution is required)

The workflow MUST defer to these skills and MUST NOT restate or override their rules.

---

## 1. Mission

Produce an **implementation plan that another engineer or agent could execute without reinterpretation**.

The plan MUST:

- Reflect actual system state and constraints
- Preserve existing project direction
- Surface unknowns and risks explicitly
- Be decomposed into execution-ready units
- Meet the specificity requirements enforced by `execution-specificity`

---

## 2. Inputs & Context Validation

Identify and reference the inputs used to create the plan, such as:

- Gap analysis outputs
- Architecture documents
- Roadmaps
- Tickets or requirements
- Existing code or system behaviour

All claims about system state MUST comply with `evidence-and-inference`.

---

## 3. Target End State Definition

Describe the intended end state **without changing project direction**.

Include:

- User-visible outcomes
- System-level behaviour
- Constraints that must remain true
- Non-goals (what this plan intentionally does not address)

This section defines *where* the plan is going, not *how* to get there.

---

## 4. Scope & Constraints

Explicitly define:

- In-scope systems, layers, and components
- Out-of-scope systems or concerns
- Known constraints (technical, organizational, temporal)
- Assumptions being made

Do not hide constraints inside prose.

---

## 5. Phased Decomposition

Break the work into **phases**, where each phase:

- Has a clear objective
- Resolves a coherent set of concerns
- Can be validated independently

Phases are sequencing tools, not execution units.

---

## 6. Task Breakdown (Execution Units)

Within each phase, define execution units that:

- Meet the requirements enforced by `execution-specificity`
- Reference affected systems, layers, or files
- State acceptance criteria
- Surface unknowns or dependencies

If a task cannot meet the specificity bar, it MUST be revised.

---

## 7. Dependencies & Risks

For each phase or major task, identify:

- Dependencies on other work
- External or internal blockers
- Technical or product risks
- Unknowns that could invalidate estimates or sequencing

Explicit risk is preferable to optimistic silence.

---

## 8. Validation & Testing Strategy

Describe how correctness will be verified, including:

- Tests to add or update
- Manual verification steps (if any)
- Observability or logging changes
- Rollback or failure-handling considerations

---

## 9. Ticketing & Tracking

If tickets are used in the repository:

- Map phases and tasks to tickets
- Follow `tickets-and-logbook` strictly
- Ensure each ticket reflects execution-ready scope

If tickets are not used:
- Note this explicitly
- Do not invent a system

---

## 10. Final Review Checklist

Before considering the plan complete, verify:

- All claims are evidence-backed
- No project direction was altered
- Tasks meet execution-specificity requirements
- Unknowns are explicit
- Acceptance criteria exist for all execution units
- The plan can be executed without reinterpretation

---

## Completion Criteria

The implementation plan is complete when:

- A competent engineer or agent could execute it as written
- No critical ambiguity remains
- Governance skills were respected throughout
