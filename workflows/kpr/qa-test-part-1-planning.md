---
description: Design a comprehensive QA test plan that translates product intent into explicit, executable test cases.
---

## Delegated Authority

This workflow operates under the following mandatory skills:

- `evidence-and-inference`
- `execution-specificity`
- `usability-is-existence`
- `tickets-and-logbook`

The workflow MUST defer to these skills and MUST NOT restate or override their rules.

---

## 1. Mission

Design a QA test plan that converts product intent, requirements, and system behaviour into **explicit, execution-ready test cases**.

This workflow is responsible for:

- Deciding what must be tested
- Defining how correctness is determined
- Surfacing ambiguity before execution begins

This workflow **does not execute tests**.

---

## 2. Inputs & Context Gathering

Identify and reference all relevant inputs, including:

- Product requirements or specs
- Design documents
- Acceptance criteria
- Known constraints or assumptions
- Existing bug reports or regressions

All claims about system behaviour MUST comply with `evidence-and-inference`.

---

## 3. Feature & Capability Inventory

Enumerate all features and behaviours within scope, including:

- Primary user workflows
- Secondary or edge-case behaviours
- Configuration paths
- Error and failure states
- First-run or cold-start scenarios

Features without a discoverable user pathway MUST be flagged per `usability-is-existence`.

---

## 4. Test Surface Definition

For each feature, define the test surface:

- Inputs (user actions, system state, configuration)
- Outputs (UI changes, data mutations, side effects)
- Observable signals of success or failure

Explicitly note what is **not** observable and why.

---

## 5. Test Case Design

For each test case, define:

- Test objective
- Preconditions
- Step-by-step actions
- Expected outcomes
- Evidence to collect (UI state, logs, data)

Test cases MUST meet the specificity requirements enforced by `execution-specificity`.

Vague or interpretive test cases are invalid.

---

## 6. Edge Cases & Failure Modes

Identify:

- Boundary conditions
- Invalid inputs
- Interrupted workflows
- Permission or role-based differences
- Partial or degraded system states

Each identified risk MUST map to at least one test case or be explicitly deferred.

---

## 7. Acceptance Criteria Mapping

Ensure every test case maps to:

- A requirement
- An acceptance criterion
- Or a clearly stated product intent

Unmapped test cases must be justified.

---

## 8. Known Unknowns & Open Questions

Explicitly record:

- Ambiguous requirements
- Missing information
- Behaviour that cannot yet be verified

Do NOT resolve these implicitly.

### Output

- `docs/qa/OPEN_QUESTIONS.md`

---

## 9. Test Plan Artifacts

Produce the following artifacts:

- `docs/qa/TEST_PLAN.md` — structured list of test cases
- `docs/qa/TEST_MATRIX.md` — features × test coverage
- `docs/qa/OPEN_QUESTIONS.md` — unresolved ambiguities

---

## 10. Execution Contract (Handoff Boundary)

This section defines the **trust boundary** between planning and execution.

The test plan MUST:

- Be runnable without reinterpretation
- Contain explicit steps and expected outcomes
- Define how evidence will be collected
- Surface ambiguities explicitly

Execution is **not permitted** to silently fix, reinterpret, or fill gaps in the plan.

If the plan is insufficient, execution MUST stop and record a blocker.

---

## Completion Criteria

The planning phase is complete when:

- All in-scope features are covered by test cases
- Test cases meet execution-specificity requirements
- Unknowns are explicitly documented
- The plan can be executed verbatim by a separate agent or human
