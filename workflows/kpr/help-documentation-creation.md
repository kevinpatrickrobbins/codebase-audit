---
description: Create comprehensive, in-app help documentation that is contextual, accessible, and tightly linked to the UI of any product.
---

## Delegated Authority

This workflow operates under the following mandatory skills:

- `help-docs-contract`
- `evidence-and-inference`
- `scope-and-direction-guardrails`
- `tickets-and-logbook`
- `shell-and-output` (for execution mechanics)

The workflow MUST defer to these skills and MUST NOT restate or override their rules.

---

## 1. Mission

Create real, shippable in-app help documentation for the current project.

Goals:

- Help a stuck user get unstuck quickly
- Help a curious user gain confidence without leaving the app
- Produce project-specific help docs using a reusable workflow

Non-negotiables are enforced by `help-docs-contract`:
- Contextual, task-first, UI-aware
- Consistent and accessible
- Accurate to current system behaviour

---

## 2. Establish Help Principles

Adopt a layered help approach:

1) Micro-help (tooltips, inline hints, empty states)  
2) Contextual help panels (drawer/modal tied to a screen or region)  
3) Full articles (how-to or conceptual)  
4) Reference and troubleshooting

Ensure each help unit answers one primary question:

- How do I…?
- What does this do?
- Why did this happen?
- What do I do next?
- What should I choose?

---

## 3. Inventory Product Surfaces

Enumerate all user-facing surfaces:

- Routes, pages, screens, views
- Major UI regions within each surface
- Key workflows and decision points

Identify moments of friction:

- First-time use
- Configuration and setup
- Errors, failures, or ambiguous states
- Advanced or irreversible actions

### Output

- `docs/help/COVERAGE_SURFACES.md`  
  A list of screens, regions, and workflows eligible for help coverage.

---

## 4. Define Help Units & Intent

For each feature or workflow, decide which help units are required:

- Micro-help
- Context panel
- Article
- Reference
- Troubleshooting

Assign exactly one intent to each unit (enforced by `help-docs-contract`):

- `tutorial`
- `how_to`
- `explanation`
- `reference`

### Output

- `docs/help/HELP_UNITS_INDEX.md`  
  A registry of help units with intent, scope, and relationships.

---

## 5. Identifier & Linking Strategy

Apply the identifier rules enforced by `help-docs-contract`.

For each help unit, define:

- `doc_id`
- `feature_id`
- `ui_anchor_id`
- Related units (cross-links)

### Output

- `docs/help/HELP_IDS_AND_ANCHORS.md`

---

## 6. UI Anchoring & Launch Points

For each help unit, define:

- Launch points in the UI (where it can be opened)
- Which screen/region it references
- Whether it can optionally focus/highlight the relevant UI region
- A safe return path after any UI jump

### Output

- `docs/help/ANCHOR_LAUNCH_MAP.md`

---

## 7. Help Unit Authoring

Write each help unit using a consistent structure:

- Title in user language
- One-sentence summary
- Steps or explanation (based on intent)
- Prerequisites, permissions, and system states where relevant
- Links to related help units

Requirements:

- Use exact UI labels and terminology
- Escalate depth only when necessary
- Prefer clarity over completeness

### Output

- `docs/help/units/<doc_id>.md` (one file per unit)

---

## 8. Troubleshooting Pattern

For failure-oriented help units:

- Describe the symptom in user terms
- Explain likely cause(s)
- Provide concrete fix steps
- Include prevention or next steps

Avoid blame language or diagnostic jargon.

Troubleshooting requirements are enforced by `help-docs-contract`.

---

## 9. Accessibility Verification

Apply the accessibility ship-blocker rules from `help-docs-contract`.

Verify:

- Heading hierarchy
- Link text quality
- Alt text presence and usefulness
- No colour-only meaning
- Keyboard usability for help UI surfaces

### Output

- `docs/help/ACCESSIBILITY_CHECKLIST.md`  
  A per-surface and per-unit checklist with pass/fail notes.

---

## 10. Tone, Voice, and Terminology

Write in a calm, direct, competent tone.

- Second person, active voice
- Assume the user is intelligent and busy
- Match UI labels exactly
- Maintain terminology consistency across all units

If a glossary is needed:

### Output (optional)

- `docs/help/GLOSSARY.md`

---

## 11. Cross-Linking & Navigation

Link help units intentionally:

- Micro-help → context panels
- Context panels → full articles
- How-to → reference and troubleshooting when needed

Ensure every unit answers:
- “What should I read next?”

### Output

- `docs/help/CROSS_LINK_MAP.md`

---

## 12. Verification & Currency

Apply verification metadata requirements enforced by `help-docs-contract`.

For each help unit, record:

- `introduced_at`
- `last_verified_at`
- `verification_scope`
- Conditional/experimental flags where applicable

### Output

- Included in each `docs/help/units/<doc_id>.md`
- Summary in `docs/help/VERIFICATION_STATUS.md`

---

## 13. Final Deliverables

Produce:

- Shippable help units ready for in-app use
- Coverage map of features and screens
- List of missing UI anchors or instrumentation required

### Outputs

- `docs/help/COVERAGE_REPORT.md`
- `docs/help/MISSING_INSTRUMENTATION.md`

---

## 14. Self-Verification Checklist

Before completion, confirm:

- Each help unit has exactly one clear intent
- Content matches current UI labels, permissions, and behaviour
- Identifiers and links are stable
- Accessibility requirements are met
- A user can resolve confusion without leaving the app

Ship-blockers are enforced by `help-docs-contract`.
