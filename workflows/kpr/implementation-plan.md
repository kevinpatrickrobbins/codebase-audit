---
description: Create a highly detailed, end-to-end implementation plan that is execution-ready, phased, dependency-aware, and directly mappable to code changes.
---

1. **Mission & Scope**
   - Produce a comprehensive implementation plan that translates strategy, gaps, or requirements into concrete engineering work.
   - The plan must be sufficiently detailed that a different engineer (or agent) could execute it without additional clarification.
   - The plan must be structured, phased, dependency-aware, and testable.

   ⚠️ **Rules**:
   - Do not write vague tasks (“implement feature X” is not acceptable).
   - Every task must reference affected systems, files, or layers.
   - Avoid timelines unless explicitly requested; prefer sequencing and dependencies.
   - Surface unknowns and risks explicitly.

2. **Inputs & Context Gathering**
   - Identify and summarise the inputs used to generate the plan:
     - Existing roadmap(s).
     - Gap analysis documents.
     - Product requirements, PRDs, or ADRs.
     - Existing backend and frontend inventories.
   - State explicitly if any expected inputs are missing.

   **Output**:
   - Short “Context & Assumptions” section at the top of the plan.
   - List all assumptions made due to missing or ambiguous inputs.

3. **Define the Implementation North Star**
   - Clearly articulate:
     - What the system should be capable of when the plan is complete.
     - Which users or roles benefit and how.
     - What “done” looks like at a system level (not feature-by-feature yet).

   **Output**:
   - A concise “Target End State” section.

4. **System Decomposition**
   - Break the work into major domains:
     - Backend (APIs, services, data models, jobs).
     - Frontend (routes, components, state, UX flows).
     - Shared contracts (schemas, types, validation).
     - Infrastructure (auth, storage, queues, config).
     - Quality & safety (tests, logging, error handling, accessibility).
   - For each domain, list the relevant subsystems and boundaries.

   **Output**:
   - A clear decomposition section that frames the rest of the plan.

5. **Phase Definition**
   - Divide the implementation into logical phases.
   - Each phase must:
     - Deliver user-visible or developer-visible value.
     - Be safe to ship independently.
     - Reduce risk for later phases.

   **Recommended phase pattern**:
   - Phase 1: Foundations & contracts.
   - Phase 2: Core flows & wiring.
   - Phase 3: Configuration, edge cases, and admin surfaces.
   - Phase 4: Quality, hardening, and SOTA upgrades.

6. **Detailed Phase Breakdown**
   For **each phase**, include the following subsections:

   **a. Objective**
   - One paragraph describing the purpose of the phase.

   **b. Scope**
   - Explicitly list what is included and what is out of scope.

   **c. Backend Tasks**
   - Enumerate concrete backend changes:
     - New or modified endpoints.
     - Service or domain logic changes.
     - Data model or migration work.
     - Auth or permission changes.
   - Reference likely files, modules, or directories.

   **d. Frontend Tasks**
   - Enumerate concrete frontend changes:
     - Routes or pages to add or modify.
     - Components and hooks to create or refactor.
     - State management implications.
     - UX states (loading, error, empty).

   **e. Contracts & Integration**
   - Specify:
     - API contracts to define or update.
     - Validation rules.
     - Typed interfaces shared between layers.
     - Backward-compatibility considerations.

   **f. Tests & Verification**
   - Specify:
     - Unit tests to add.
     - Integration or E2E flows to cover.
     - Manual verification steps if required.

   **g. Acceptance Criteria**
   - Bullet-point, objective criteria that determine completion.

   **h. Dependencies & Risks**
   - Explicitly list:
     - Dependencies on other phases or external systems.
     - Known risks and mitigation strategies.

7. **Cross-Cutting Concerns**
   - Identify work that spans multiple phases, such as:
     - Authentication and authorisation.
     - Feature flags and rollout strategy.
     - Observability (logs, metrics, tracing).
     - Accessibility and internationalisation.
   - Specify where these concerns are addressed in the plan.

8. **Implementation Order & Dependency Graph**
   - Describe the recommended execution order:
     - What must be done first.
     - What can be parallelised.
     - What must not start until prerequisites are complete.

   **Output**:
   - A clear dependency narrative (or bullet list) that prevents deadlocks or rework.

9. **Risks, Unknowns, and Decision Points**
   - List:
     - Open questions requiring product or technical decisions.
     - Areas of high uncertainty.
     - Potential scope creep risks.
   - For each, suggest a decision-making or discovery approach.

10. **Deliverables & Artefacts**
    - Enumerate all artefacts produced by executing the plan:
      - Code changes.
      - New or updated documentation.
      - Migration scripts.
      - Test suites.
    - Specify where documentation should live (paths, filenames).

11. **Final Output Requirements**
    - Produce the implementation plan as a single, structured document.
    - The document must be suitable for:
      - Direct execution by engineers.
      - Conversion into tickets without reinterpretation.
      - Long-term reference and maintenance.

12. **Self-Verification Checklist**
    Before finishing, confirm:
    - Every phase is independently shippable.
    - Tasks are concrete, not abstract.
    - Dependencies are explicit.
    - Acceptance criteria are testable.
    - Assumptions and unknowns are clearly documented.

