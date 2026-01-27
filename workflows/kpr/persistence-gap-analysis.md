---
description: Perform a dedicated analysis of persistence, state lifecycle, and data integrity across backend, frontend, and background systems.
---

## Delegated Authority

This workflow operates under the following mandatory skills:

- `evidence-and-inference`
- `scope-and-direction-guardrails`
- `tickets-and-logbook`
- `shell-and-output`

The workflow MUST defer to these skills and MUST NOT restate or override their rules.

---

## 1. Mission

Analyze **persistence as a first-class system**.

This workflow exists to answer:

- What state is real?
- What state is implied but not persisted?
- What persistence exists without product value?
- Where does data drift, leak, or silently fail?

All claims MUST comply with the `evidence-and-inference` skill.

---

## 2. Persistence Surface Inventory

Enumerate all persistence layers:

- Databases
- Tables / collections
- ORMs or query abstractions
- Migration systems
- Cache layers
- File storage systems

For each, record:

- Location
- Ownership (module/service)
- Intended purpose

### Output

- `docs/persistence/INVENTORY_PERSISTENCE.md`

---

## 3. Entity Lifecycle Mapping

For each persisted entity:

- Identify create paths
- Identify update paths
- Identify delete paths
- Identify read paths
- Identify background mutations

Explicitly note:

- Missing lifecycle operations
- Soft vs hard delete behaviour
- Orphaned relationships
- Cascading effects

### Output

- `docs/persistence/ENTITY_LIFECYCLES.md`

---

## 4. Persistence ↔ Frontend Reality Check

Map persisted entities to frontend affordances:

- Creation UI
- Editing UI
- Viewing UI
- Deletion UI
- Bulk operations

Flag:

- UI that implies persistence where none exists
- Persisted data that cannot be viewed or edited
- Settings that reset on reload
- Background writes invisible to users

### Output

- `docs/persistence/UI_PERSISTENCE_MISMATCHES.md`

---

## 5. Consistency, Safety, and Guarantees

Analyze:

- Transaction boundaries
- Idempotency
- Retry behaviour
- Partial write risks
- Concurrency assumptions

Document where:

- Writes can partially succeed
- State can diverge
- Recovery is unclear

### Output

- `docs/persistence/CONSISTENCY_RISKS.md`

---

## 6. Persistence Drift & Dead State

Identify:

- Tables or fields no longer read
- Legacy schemas still written
- Migrations that imply abandoned intent
- Temporary data that became permanent

Classify each as:

- Actively used
- Legacy but required
- Legacy and removable
- Dangerous or misleading

### Output

- `docs/persistence/DRIFT_AND_DEAD_STATE.md`

---

## 7. Gap Synthesis

Derive persistence-specific gaps:

- Missing lifecycle operations
- Data integrity risks
- UX mismatches
- Performance or scale risks
- Multi-tenant isolation risks (if applicable)

For each gap, include:

- Impact
- Evidence
- Recommended fix
- Dependencies
- Complexity (S / M / L)

### Output

- `docs/persistence/GAPS.md`

---

## 8. Roadmap & Tickets (Optional)

If persistence gaps require coordinated work:

- Feed them into `docs/ROADMAP.md`
- Generate tickets per the `tickets-and-logbook` skill

If persistence analysis is exploratory:
- Record findings without forcing execution

---

## 9. Final Verification

Confirm that:

- All persistence claims are evidence-backed
- Entity lifecycles are complete or intentionally incomplete
- No silent state loss remains undocumented
- Findings are understandable without prior context
