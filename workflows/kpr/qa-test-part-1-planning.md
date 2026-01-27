---
description: Produce a comprehensive, project-specific functional testing plan (QA plan) that validates end-to-end user journeys, negative paths, state transitions, and regression risks.
---

1. **Mission**
   - Create a rigorous testing plan that validates functionality from a human user perspective.
   - The plan must cover:
     - end-to-end user journeys
     - acceptance criteria
     - negative paths and recovery
     - state transitions
     - regression risks
   - The plan must be suitable for execution by:
     - a human tester
     - a developer
     - an AI agent running tests incrementally

   ⚠️ **Rules**
   - Do not assume direct links or developer-only access.
   - Do not assume seeded data exists unless specified.
   - Every test must specify preconditions and verification steps.
   - If requirements are unclear, record open questions instead of guessing.

2. **Inputs & Discovery**
   - Identify and summarise relevant sources:
     - product requirements (if available)
     - existing UI routes/screens
     - backend endpoints and capabilities
     - current documentation or known issues
   - If any source is missing:
     - proceed with best-effort inventory
     - record assumptions and unknowns

   **Output**
   - “Inputs, Assumptions, Unknowns” section.

3. **System Under Test (SUT) Inventory**
   - Produce a structured inventory of:
     - primary user roles (even if only “user” exists)
     - key workflows and features
     - critical data entities and their states
     - integrations and external dependencies
   - Identify “high-risk” areas:
     - payments, auth, permissions, destructive actions, data import/export, background jobs

   **Output**
   - A SUT overview used to drive test coverage.

4. **User Journey Map**
   - Define the core user journeys:
     - onboarding / first-run (cold-start)
     - primary workflow(s)
     - configuration / settings journeys
     - advanced workflows
   - For each journey:
     - define the success outcome
     - list the screens/steps involved (high level)

   **Output**
   - A journey map that becomes the backbone of the test plan.

5. **Acceptance Criteria Extraction**
   - For each feature/journey, define acceptance criteria in testable language:
     - “Given X, when Y, then Z”
   - Acceptance criteria must include:
     - expected UI outcome
     - expected backend/state outcome
     - expected persistence outcome (if applicable)

   **Rule**
   - If acceptance criteria cannot be derived, record an open question.

6. **Test Case Design (Core)**
   - For each journey/feature, create test cases in a standard template:

     - `Test ID`
     - `Title`
     - `Intent` (what this test proves)
     - `Preconditions`
     - `Test Data Setup`
     - `Steps`
     - `Expected Results`
     - `State Changes Verified`
     - `Failure Modes / What to Watch For`
     - `Observability` (logs, UI messages, status indicators)
     - `Priority` (P0 / P1 / P2)

   - Include test coverage for:
     - happy path
     - negative path (invalid input, missing permissions, missing config)
     - recovery (retry, undo, safe failure)
     - concurrency or multi-step timing issues (where relevant)

7. **State-Based Coverage**
   - Identify critical entity states and transitions (examples):
     - empty → created → updated → deleted
     - pending → processing → complete → failed
     - unauthenticated → authenticated → expired session
   - Ensure at least one test case validates each critical transition.

8. **Cold-Start & First-Run Coverage**
   - Create a dedicated section for:
     - brand-new user / empty database
     - missing configuration
     - no integrations set up
     - no content yet created
   - Ensure the plan tests:
     - discoverability of “what to do next”
     - empty states that guide action
     - setup pathways that a human can find

9. **Non-Functional Essentials (Only what affects functionality)**
   - Define checks that directly impact usability and correctness:
     - accessibility baseline (keyboard navigation, focus, labels)
     - performance sanity checks for critical flows
     - error handling and user-safe messaging
   - Keep this focused on “does it work for humans,” not exhaustive compliance.

10. **Regression Risk Analysis**
    - Identify what is most likely to break when changes land:
      - auth flows
      - routing/navigation
      - shared components
      - schema/contract changes
      - background processing
    - Define a regression suite:
      - minimal set of P0 tests that must pass for any release

11. **Test Execution Strategy**
    - Define how these tests will be executed over time:
      - manual test passes for early stages
      - automated E2E candidates (later)
      - what to run per PR vs per release
    - Explicitly list:
      - “PR Gate” tests (fast, minimal)
      - “Release Gate” tests (broader)

12. **Deliverables**
    - Produce:
      - `docs/qa/TEST_PLAN.md` (single source of truth)
      - `docs/qa/TEST_CASES.md` (or a directory of cases)
      - `docs/qa/REGRESSION_SUITE.md`
      - `docs/qa/OPEN_QUESTIONS.md`
    - Ensure all documents are structured and copy-paste runnable.

13. **Self-Verification Checklist**
    Before completion, confirm:
    - Every core journey has tests for happy, negative, and recovery paths.
    - Preconditions and verification are specified for every test.
    - Cold-start scenarios are covered.
    - Regression suite is defined and minimal.
    - Open questions are recorded, not guessed.

