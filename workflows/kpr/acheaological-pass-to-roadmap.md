---
description: Perform an archaeological investigation of the codebase to infer intent and progress, define a SOTA target consistent with existing direction, and produce a comprehensive roadmap with tickets and a development logbook.
---

1. **Mission**
   - Treat the repository as an archaeological site: infer what the project is intended to be from the existing code, docs, naming, and patterns.
   - Determine what is completed, partially completed, planned-but-unbuilt, or abandoned.
   - Define what a “state-of-the-art” (SOTA) version of this same project would look like *without refactoring or changing direction*.
   - Produce a highly detailed, comprehensive roadmap to complete the project in phases.
   - Create a ticketing system and a development logbook (or extend them if they already exist).
   - Update `AGENTS.md` with best practices for using tickets and the logbook.

   ⚠️ **Rules**
   - Do not change direction: follow the project’s existing intent and architecture.
   - Do not propose refactors as the primary solution (only suggest minimal enabling refactors when strictly necessary).
   - Do not guess: support claims with file paths and concrete evidence.
   - Separate “evidence” from “inference” clearly.

2. **Locate Canonical Project Artefacts**
   - Identify and read:
     - `README*`, `docs/*`, `AGENTS.md`, any ADRs, design docs, PRDs, or ROADMAP files.
     - Config and build files (package, lockfiles, Docker, CI configs).
   - Identify missing but expected artefacts; record them for the roadmap.

   **Output**
   - A “Found Artefacts” index in `docs/ARCHAEOLOGY.md` with:
     - file paths
     - a one-line purpose summary
     - freshness indicators (if versioned)

3. **Codebase Stratigraphy (Layer Map)**
   - Identify major layers and boundaries:
     - frontend (routes, pages, components, state, API client)
     - backend (routes, services, models, persistence, auth)
     - shared (types, schemas, contracts)
     - infra (deployment, env, scripts, workers)
   - Produce a folder/module map showing where behaviour lives.

   **Output**
   - `docs/ARCHAEOLOGY.md` section: “Stratigraphy & Layer Map”.

4. **Intent Inference (What This Project Is Meant to Be)**
   - Infer intended product scope using evidence:
     - domain vocabulary in code
     - entity names and models
     - UI routes/screens
     - feature flags, TODOs, stubs
     - doc hints, comments, unused components
   - Write:
     - “Product hypothesis” (what it is)
     - “Primary user jobs” (what it helps users do)
     - “Key entities and workflows”
   - Clearly distinguish:
     - Evidence (what exists)
     - Inference (what it implies)

   **Output**
   - `docs/ARCHAEOLOGY.md` section: “Intended Product (Evidence + Inference)”.

5. **Completion Audit (What’s Done vs Not Done)**
   - Build an inventory of features by scanning:
     - routes/endpoints and their handlers
     - UI screens and components
     - background jobs and system hooks
     - tests and fixtures
   - For each feature, classify status:
     - Completed (usable end-to-end)
     - Partially completed (exists but incomplete)
     - Stubbed (placeholder implementation)
     - Dead/unused (unreachable or abandoned)
   - Record evidence:
     - file paths, symbols, and entry points.

   **Output**
   - `docs/ARCHAEOLOGY.md` section: “Completion Audit”.
   - Optional table: `docs/FEATURE_STATUS.md` for quick scanning.

6. **SOTA Target Definition (No Direction Change)**
   - Define what “SOTA” means for *this exact project*, based on its current direction:
     - Must align with existing architecture and patterns.
     - Must not require sweeping refactors.
   - Produce a SOTA checklist that covers:
     - core workflows and UX completeness
     - configuration/setup flows
     - reliability and error handling
     - permissions and auditability (as appropriate)
     - performance hygiene (only where it impacts usability)
     - minimal compliance/accessibility expectations (where relevant)
     - observability (logs, metrics) proportionate to the product
   - Mark each item:
     - Present / Partial / Missing
   - Provide evidence for Present/Partial and reasoning for Missing.

   **Output**
   - `docs/SOTA_TARGET.md` with:
     - “SOTA definition”
     - “SOTA checklist with status”
     - “SOTA acceptance criteria” (what ‘done’ looks like)

7. **Roadmap Construction (Highly Detailed, Comprehensive)**
   - Build a phased roadmap to move from “current state” to the SOTA target.
   - Each phase must be independently shippable.
   - For each phase include:
     - Objective
     - Scope (in/out)
     - Deliverables
     - Dependencies
     - Acceptance criteria
     - Testing requirements (P0 checks)
     - Documentation updates required
   - Ensure roadmap items map to:
     - completion audit gaps
     - SOTA target missing items
     - any discovered blockers (infra/auth/data)

   **Output**
   - Create or update: `docs/ROADMAP.md`
   - Include:
     - “Current state snapshot”
     - “SOTA target summary”
     - “Phases 1..N” with detailed deliverables
     - “Risks and decision points”

8. **Ticketing System Creation (docs/TICKETS.md)**
   - If `docs/TICKETS.md` does not exist, create it.
   - If it exists, do not replace; extend and align structure.
   - Define a consistent ticket format:

     - `TICKET-###: Title`
     - `Status`: Proposed | Ready | In Progress | Blocked | Done
     - `Owner` (optional)
     - `Area`: Frontend | Backend | Shared | Infra | Docs | QA
     - `Problem`
     - `Evidence` (file paths, screenshots, logs)
     - `Approach`
     - `Acceptance Criteria`
     - `Test Plan`
     - `Risks/Dependencies`
     - `Files Expected to Change`

   - Generate initial tickets by slicing the roadmap into executable units:
     - One ticket should be small enough to complete without large context switching.
     - Preserve dependencies between tickets.

   **Output**
   - `docs/TICKETS.md` populated with an initial backlog derived from the roadmap.

9. **Development Logbook Creation (docs/LOGBOOK.md)**
   - If `docs/LOGBOOK.md` does not exist, create it.
   - If it exists, extend it.
   - The logbook must be a forward-looking development journal that records:
     - date
     - what changed
     - why it changed
     - what ticket(s) it relates to
     - follow-ups discovered
     - decisions made and alternatives rejected

   **Format**
   - Use a consistent entry template, e.g.:
     - `## YYYY-MM-DD — Short Summary`
     - `Tickets:` TICKET-###, TICKET-###
     - `Changes:`
     - `Rationale:`
     - `Notes/Follow-ups:`
     - `Risks/Observations:`

   **Output**
   - `docs/LOGBOOK.md` created/updated with guidance + an initial “starting state” entry.

10. **Update AGENTS.md (Ticket + Logbook Best Practices)**
    - Update `AGENTS.md` to include:
      - How to create, select, and complete tickets.
      - Rules for updating ticket status.
      - When to add logbook entries (minimum cadence: every meaningful change set).
      - Required linkage:
        - Every code change references a ticket ID.
        - Every ticket completion includes acceptance criteria verification and a logbook entry.
      - Guardrails:
        - No “drive-by” changes without a ticket.
        - No roadmap edits without corresponding ticket updates.

    **Output**
    - `AGENTS.md` updated with a dedicated “Tickets & Logbook Workflow” section.

11. **Final Deliverables & Consistency Check**
    - Ensure the following are present and internally consistent:
      - `docs/ARCHAEOLOGY.md`
      - `docs/SOTA_TARGET.md`
      - `docs/ROADMAP.md`
      - `docs/TICKETS.md`
      - `docs/LOGBOOK.md`
      - Updated `AGENTS.md`
    - Validate:
      - Roadmap phases map to tickets.
      - Tickets have acceptance criteria and test plans.
      - Logbook has clear guidance and references tickets.
      - No direction change or refactor-driven detours are proposed.

12. **Self-Verification Checklist**
    Before completion, confirm:
    - Intent is inferred from evidence and labelled clearly.
    - Completion audit reflects actual wiring and usability, not just code presence.
    - SOTA target aligns with existing direction and avoids major refactors.
    - Roadmap is detailed, phased, and testable.
    - Ticketing and logbook systems exist and are usable immediately.
    - `AGENTS.md` includes enforceable operational rules for these systems.

