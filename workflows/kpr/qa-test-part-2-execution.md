---
description: Execute the project’s functional QA plan rigorously: run the P0 regression suite, validate end-to-end user journeys, capture evidence, and produce actionable failure reports.
---

1. **Mission**
   - Execute the existing QA plan and regression suite as written.
   - Validate functionality from a human user perspective:
     - end-to-end user journeys
     - negative paths and recovery
     - state transitions
     - regression risks
   - Produce a clear, evidence-backed report that identifies:
     - what passed
     - what failed
     - what is blocked by environment gaps
     - what is untestable (and why)

   ⚠️ **Rules**
   - Do not declare success without evidence.
   - Do not skip tests silently; explicitly mark them as blocked with reasons.
   - Do not treat “route exists” or “API returns 200” as a pass unless the test case defines that as sufficient.
   - If a test case is ambiguous, log it as an open question and proceed with what is testable.

2. **Locate QA Artefacts**
   - Locate and open:
     - `docs/qa/TEST_PLAN.md`
     - `docs/qa/TEST_CASES.md` (or test case directory)
     - `docs/qa/REGRESSION_SUITE.md`
     - `docs/qa/OPEN_QUESTIONS.md`
   - If any are missing:
     - create a short `docs/qa/EXECUTION_BLOCKERS.md` describing what’s missing
     - proceed with best-effort execution using the “Core Journeys” section if present

   **Output**
   - A short “Inputs Used” section in the final report.

3. **Prepare the Test Environment**
   - Identify required runtime components:
     - frontend dev server / build
     - backend server / API
     - database and migrations
     - background workers/queues (if applicable)
     - environment variables and secrets (use placeholders where needed)
   - Bring the project to a runnable state:
     - install deps
     - migrate database
     - seed minimal data if required by tests (do not invent business data; use test fixtures)
   - If environment setup fails:
     - record exact error output and root cause candidates
     - mark impacted tests as blocked

   **Output**
   - `docs/qa/EXECUTION_ENVIRONMENT.md` containing:
     - commands run
     - versions
     - env assumptions
     - known limitations

4. **Select the Execution Scope**
   - Default scope:
     - run all P0 tests from the regression suite first
   - Secondary scope (if time/resources allow):
     - run P1 tests for changed areas
   - Determine changed areas by:
     - recent commits / modified files (if available)
     - or by comparing planned scope to current work

   **Output**
   - An execution list:
     - P0 required
     - P1 optional (targeted)

5. **Execute P0 Regression Suite**
   - For each P0 test case:
     - follow preconditions exactly
     - execute steps exactly
     - verify expected results using the specified verification method
   - Capture evidence for each case:
     - logs (relevant excerpts)
     - screenshots or UI state notes (if applicable)
     - network traces / API responses when relevant
     - database state validation where required

   **Rule**
   - If verification requires instrumentation not present, record a blocker and propose the minimum instrumentation needed.

6. **Execute Journey-Based E2E Validations**
   - For each core user journey:
     - perform the full journey without shortcuts
     - validate intermediate states, not only final success
     - confirm discoverability constraints:
       - do not use direct URLs unless the test case explicitly allows it
   - Include:
     - cold-start scenario (empty state / first run)
     - configuration/setup scenario
     - “returning user” scenario if specified

7. **Negative Path & Recovery Testing**
   - For each feature/journey with negative tests:
     - validate failure behaviour is user-safe:
       - clear error messages
       - no silent failure
       - no corrupted state
     - validate recovery:
       - retry works
       - undo/rollback where expected
       - user can proceed after failure

8. **State Transition Verification**
   - Validate critical entity transitions defined in the plan, such as:
     - empty → created → updated → deleted
     - pending → processing → complete → failed
     - unauthenticated → authenticated → expired
   - Where possible, verify state in:
     - UI (user-visible)
     - API responses
     - persistence layer (DB or storage)

9. **Record Results in a Standard Report**
   - Create:
     - `docs/qa/EXECUTION_REPORT.md`
   - For every test case, record:
     - `Test ID`
     - `Status`: Pass / Fail / Blocked / Skipped (with reason)
     - `Evidence`:
       - file/line references for logs where possible
       - error messages
       - reproduction steps
     - `Root cause hypothesis` (only if supported by evidence)
     - `Fix recommendation` (minimal and specific)
     - `Severity`: P0/P1/P2
   - Include a summary section:
     - total pass/fail/blocked
     - top blockers
     - highest-risk failures

10. **Convert Failures Into Actionable Work**
    - For each failure, create a “Fix Card” section containing:
      - Problem statement
      - Exact reproduction steps
      - Expected vs actual behaviour
      - Suspected component(s) (frontend, backend, contract, infra)
      - Proposed minimal fix
      - Tests to add to prevent regression
    - Group fixes by theme:
      - auth/permissions
      - routing/navigation
      - data validation
      - state management
      - background jobs
      - UX messaging and recovery

11. **Update QA Artefacts Based on Findings**
    - If the plan is missing coverage uncovered during execution:
      - add new test cases
      - update regression suite to include newly critical tests
    - If tests are ambiguous:
      - add clarifications to `OPEN_QUESTIONS.md`
      - propose concrete acceptance criteria language

12. **Ship Gate Recommendation**
    - Provide a clear release recommendation:
      - ✅ Ship (all P0 pass, no critical regressions)
      - ⚠️ Conditional ship (explicitly listed risk accepted)
      - ❌ Do not ship (P0 failures or critical blockers)
    - Justify strictly based on the executed evidence.

13. **Self-Verification Checklist**
    Before completion, confirm:
    - All P0 tests were executed or explicitly marked blocked with reasons.
    - Evidence is provided for every fail/blocked decision.
    - No test was marked pass without verification.
    - Discoverability constraints were respected (no direct-link cheating).
    - Failures are translated into actionable fixes and regression prevention.

