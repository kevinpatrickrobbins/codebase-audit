---
description: Perform a comprehensive, evidence-based gap analysis across frontend, backend, wiring, persistence, and state-of-the-art expectations, and generate a phased, ticketable roadmap.
---

## Delegated Authority

This workflow operates under the following mandatory skills:

- `evidence-and-inference`
- `scope-and-direction-guardrails`
- `tickets-and-logbook`
- `shell-and-output` (for execution mechanics)

The workflow MUST defer to these skills and MUST NOT restate or override their rules.

---

## 1. Mission

Perform a **full-system gap analysis** of the repository, treating it as a working product rather than a collection of files.

The analysis MUST:

- Identify what exists, what is wired, and what is operationally real
- Detect missing UI, setup, configuration, and admin surfaces
- Explicitly analyze **persistence and state lifecycle**
- Compare the system against **state-of-the-art (SOTA)** expectations for its inferred category
- Produce durable artifacts and a phased implementation roadmap

All claims MUST comply with the `evidence-and-inference` skill.

---

## 2. Repository Discovery & Orientation

Identify and document:

- Backend root(s), frameworks, and routing style
- Frontend root(s), frameworks, and routing style
- Persistence layer(s):
  - Database type(s)
  - ORMs or query layers
  - Migration systems
- API client patterns and data-fetching layers
- Auth and authorization mechanisms
- Background workers, queues, or schedulers
- Existing documentation (`docs/`, `README`, ADRs, prior roadmaps)

### Output

At the top of each inventory file, include a **Repository Orientation** section summarizing:

- Backend stack and structure
- Frontend stack and structure
- Persistence approach
- Auth model
- High-level system boundaries

---

## 3. Backend Capability Inventory

Enumerate **all backend capabilities**, not just endpoints.

### HTTP APIs

For each endpoint:

- Method
- Path
- Handler
- File location
- Authentication / authorization
- Input schema
- Output schema
- Side effects (including persistence)

### Non-HTTP Capabilities

- Background jobs and workers
- Schedulers and queues
- File uploads and processing pipelines
- Permissions and feature flags
- Domain services and internal modules

If OpenAPI or schema definitions exist:
- Compare them against implementation
- Note any drift explicitly

### Output

- `docs/gap-analysis/INVENTORY_BACKEND.md`

---

## 4. Frontend Capability Inventory

Enumerate **all user-facing capabilities**.

### Routes and Pages

For each route:

- Route path
- Page or layout component
- Key child components
- Data dependencies
- State management approach

### Feature Modules

- Forms and workflows
- Dashboards and views
- Setup, configuration, and admin surfaces
- Empty, loading, and error states

### API Usage

- Which component or hook calls which backend capability
- How responses are cached, transformed, or discarded

### Auth & Permissions

- Frontend visibility and enforcement rules

### Output

- `docs/gap-analysis/INVENTORY_FRONTEND.md`

---

## 5. Backend ↔ Frontend Wiring Matrix

Create a matrix mapping backend capabilities to frontend usage.

For each backend capability:

- Backend path, handler, and auth
- Frontend calling files and routes (if any)
- Wiring status:
  - `Wired`
  - `Partially Wired`
  - `Not Wired`
  - `Dead / Unused`
- Operational status:
  - `Usable`
  - `Fragile`
  - `Incomplete`
  - `Theoretical`
- Evidence:
  - File paths and symbols
- Notes:
  - Schema mismatches
  - Missing UI
  - Missing validation
  - Error handling gaps

Also record:
- Frontend-only features with no backend support

### Output

- `docs/gap-analysis/WIRING_MATRIX.md`

---

## 6. Persistence & State Analysis (REQUIRED)

Perform a **first-class persistence analysis**.

You MUST identify:

- All persisted entities (tables, collections, models)
- Fields that are:
  - Written but never read
  - Read but never written
- Persistence operations:
  - Create
  - Update
  - Delete
- Transactional guarantees
- Orphaned or legacy persistence structures

Map persistence to:

- Backend write paths
- Backend read paths
- Frontend create/edit/view surfaces

Explicitly note:
- UI that implies persistence where none exists
- Persistence that exists without UI affordances
- State that resets unexpectedly

### Output

- `docs/gap-analysis/PERSISTENCE_ANALYSIS.md`

---

## 7. Gap Classification

Derive concrete gaps from all prior artifacts.

Group gaps into:

1. Missing UI or UX surfaces
2. Missing setup or configuration flows
3. Wiring or contract mismatches
4. Persistence and state lifecycle gaps
5. SOTA deficits
6. Quality gaps (tests, accessibility, observability)

For each gap, include:

- User impact
- Evidence (file paths)
- Recommended fix (brief)
- Dependencies
- Complexity estimate: S / M / L
- Priority:
  - `Fix Now`
  - `Fix Later`
  - `Do Not Fix (Intentional)`

### Output

- `docs/gap-analysis/GAPS.md`

---

## 8. SOTA Feature Check

Infer the system’s category from evidence.

State the inferred category explicitly and justify it.

Create a checklist of modern expectations appropriate to that category, such as:

- Onboarding and first-run setup
- Centralised settings or admin area
- Role-based access control and audit logs
- Search, filtering, and saved views
- Bulk actions and background task visibility
- Notifications and error boundaries
- Accessibility and performance hygiene

Mark each item as:

- `Present`
- `Partial`
- `Missing`

Provide file evidence for each assessment.

### Output

- `docs/gap-analysis/SOTA_CHECKLIST.md`

---

## 9. Phased Implementation Plan

Translate gaps into a staged, incremental roadmap.

Each phase MUST include:

- Objective
- Scope (which gaps it resolves)
- Backend tasks
- Frontend tasks
- Persistence tasks
- Acceptance criteria
- Tests to add or update

Suggested structure:

- Phase 1: Wire and stabilise existing capabilities
- Phase 2: Setup, configuration, and admin UX
- Phase 3: Persistence correctness and reliability
- Phase 4: SOTA enhancements

---

## 10. Create or Update `docs/ROADMAP.md`

If the file exists, update it; otherwise create it.

Required sections:

- North star / vision
- Current state summary
- Ranked top gaps
- Phases with deliverables and acceptance criteria
- Risks and dependencies
- Guidance for keeping the roadmap current

---

## 11. Ticket Generation (Conditional)

If the repository uses tickets:

- Generate ticket stubs per gap cluster
- Follow the `tickets-and-logbook` skill strictly

If the repository does not yet use tickets:
- Do NOT invent a system
- Note the absence explicitly

---

## 12. Final Verification

Confirm that:

- All required artifacts exist
- Every “wired” claim has backend, frontend, and persistence evidence
- Persistence gaps are explicitly addressed
- Roadmap phases map directly to identified gaps
- No direction change or refactor drift occurred
- All uncertainty is recorded in `docs/gap-analysis/ASSUMPTIONS.md`
