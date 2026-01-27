---
name: tickets-and-logbook
description: Enforces disciplined work tracking through tickets and a development logbook across sustained or multi-step work.
---

# Tickets and Logbook

This skill enforces **work tracking discipline** via tickets and a development logbook.

It is **authoritative** and applies across all sustained or multi-step work.

---

## Scope

This skill applies whenever an agent:

- Makes non-trivial changes
- Touches multiple files
- Discovers deferred or follow-up work
- Performs investigation, refactor, or feature work
- Produces artifacts meant to guide future work

---

## Core Rules

### 1. No Drive-By Changes

Agents MUST NOT make untracked changes.

Every meaningful change MUST be associated with either:

- An existing ticket ID  
- Or a newly created ticket

---

### 2. Ticket Requirements

Tickets MUST include, at minimum:

- Identifier (e.g., `TICKET-###`)
- Clear problem statement
- Intended approach
- Acceptance criteria

Tickets represent **intent**, not just tasks.

---

### 3. Status Discipline

Tickets MUST follow a clear lifecycle, such as:

- Proposed
- Ready
- In Progress
- Blocked
- Done

Agents MUST update ticket status as work progresses.

---

### 4. Logbook Entries (MANDATORY)

A logbook entry MUST be created or updated:

- At the end of every meaningful work session
- When a ticket changes state
- When a decision or trade-off is made

Each entry MUST record:

- What changed
- Why it changed
- Which ticket(s) it relates to
- Follow-ups or risks discovered

---

### 5. Roadmap Coupling (If Applicable)

If a roadmap exists:

- Roadmap edits MUST be reflected in tickets
- Ticket completion MUST map back to roadmap objectives

---

## Enforcement

- Work performed without a ticket is invalid.
- Completed tickets without logbook entries are incomplete.
- This skill overrides workflows that attempt to bypass tracking discipline.

---

## Intent

This skill exists to ensure:

- Traceability
- Accountability
- Durable decision memory
- Smooth handoffs between humans and agents
