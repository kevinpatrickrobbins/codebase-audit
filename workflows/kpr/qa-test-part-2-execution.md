---
description: Execute an approved QA test plan and produce evidence-backed pass/fail results without reinterpretation.
---

## Delegated Authority

This workflow operates under the following mandatory skills:

- `evidence-and-inference`
- `shell-and-output` (when executing commands)
- `tickets-and-logbook`
- `execution-specificity`

The workflow MUST defer to these skills and MUST NOT restate or override their rules.

---

## 1. Mission

Execute the approved QA test plan **exactly as written**.

This workflow is responsible for:

- Following test cases verbatim
- Collecting evidence
- Reporting pass/fail outcomes
- Recording defects and blockers

This workflow **does not redesign tests**.

---

## 2. Preconditions

Before execution begins, confirm:

- A complete test plan exists
- Test cases are unambiguous
- Preconditions are satisfiable in the current environment

If any test case is unclear or incomplete:

- STOP
- Record a blocker
- Do not infer intent

---

## 3. Plan Trust Boundary

The execution workflow MUST:

- Treat the test plan as authoritative
- Follow steps exactly as written
- Refuse to reinterpret intent or acceptance criteria

Execution MUST NOT:

- “Fill in” missing steps
- Adjust expectations mid-test
- Fix plan deficiencies silently

Plan deficiencies are execution blockers, not execution problems.

---

## 4. Test Environment Setup

Prepare the environment as specified in the plan.

If environment setup requires commands:

- Follow `shell-and-output` strictly
- Capture all output
- Verify exit codes and logs

Record deviations explicitly.

---

## 5. Test Case Execution

For each test case:

- Execute steps in order
- Observe system behaviour
- Collect specified evidence

Evidence may include:

- UI state
- Screenshots
- Logs
- Data changes
- Error messages

Do not infer success from absence of errors.

---

## 6. Pass / Fail Determination

A test case PASSES only if:

- All expected outcomes are observed
- Evidence supports the result

A test case FAILS if:

- Expected outcomes do not occur
- Behaviour deviates from the plan
- Evidence contradicts expectations

Unclear outcomes are FAILURES, not passes.

---

## 7. Defect & Blocker Recording

For each failure or blocker:

- Create or update a ticket
- Reference the test case ID
- Attach collected evidence
- Describe observed behaviour, not interpretation

Follow `tickets-and-logbook` strictly.

---

## 8. Execution Logbook

At the end of execution, update the logbook with:

- Tests executed
- Pass/fail summary
- Blockers encountered
- Environment notes
- Follow-up actions

---

## 9. Execution Report

Produce:

- `docs/qa/EXECUTION_REPORT.md`
  - Test case results
  - Evidence references
  - Defects and blockers
- Update tickets as required

---

## Completion Criteria

Execution is complete when:

- All runnable test cases have been executed
- All failures and blockers are recorded
- Evidence exists for every pass/fail claim
- No reinterpretation of the plan occurred
