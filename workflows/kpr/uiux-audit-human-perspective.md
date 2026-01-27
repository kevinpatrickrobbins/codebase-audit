---
description: Audit the frontend from a human UI/UX perspective to identify discoverability, navigability, and usability gaps beyond technical correctness.
---

## Delegated Authority

This workflow operates under the following mandatory skills:

- `usability-is-existence`
- `evidence-and-inference`
- `scope-and-direction-guardrails`
- `execution-specificity`

The workflow MUST defer to these skills and MUST NOT restate or override their rules.

---

## 1. Mission

Evaluate the frontend **as a human user would experience it**, not as a developer or agent.

Goals:

- Identify functionality that technically exists but is not reasonably discoverable or usable
- Surface UX/UI gaps that prevent real users from accessing existing features
- Assess usability based on realistic interaction pathways, not internal knowledge

Usability invariants are enforced by `usability-is-existence`.

---

## 2. Audit Perspective & Assumptions

Assume the user:

- Does not know what features exist in advance
- Does not have access to internal documentation
- Starts only from visible UI entry points

Do NOT count:

- Direct URL access
- Undocumented shortcuts
- Developer-only affordances

Evaluate both first-time and returning-user scenarios.

---

## 3. Inventory Functional Capabilities

Enumerate all frontend-accessible features and actions, including:

- Primary workflows
- Secondary or advanced actions
- Configuration and setup capabilities
- Indirect features (settings, modals, panels)

### Output

- A complete list of frontend functionality subject to usability audit

---

## 4. Discoverability Assessment

For each feature, assess discoverability:

- Can a user reasonably infer that the feature exists?
- Is the entry point visible, hinted at, or implied?

Classify as:

- High — clearly visible and intuitive
- Medium — discoverable with exploration
- Low — hidden or weakly signposted
- None — no UI signal exists

Features rated Low or None are UX risks.

---

## 5. User Interaction Pathway Mapping

For each feature, map at least one **realistic user pathway**:

- Step-by-step interaction sequence
- Prerequisites and required states
- Decision points and ambiguity

Explicitly note:

- Path length
- Points of confusion
- Failure modes

Constraints:

- Pathways must start from visible UI
- Direct links or deep URLs are invalid

---

## 6. Information Architecture (IA) Evaluation

Assess whether features are located where users would expect them:

- Navigation hierarchy
- Contextual vs global placement
- Settings vs primary UI

Identify:

- Misplaced functionality
- Overloaded panels
- Features buried too deeply

---

## 7. Affordance & Signposting Review

Evaluate whether the UI communicates:

- What actions are possible
- What will happen next

Flag missing or weak:

- Labels
- Microcopy
- Visual affordances
- “What now?” cues

If an action exists but the UI does not suggest it, flag as an affordance failure.

---

## 8. Progressive Disclosure Check

Assess whether complexity is revealed gradually:

- Advanced options gated until needed
- Guidance instead of sudden complexity

Identify:

- All-or-nothing screens
- Unguided configuration requirements
- Sudden complexity spikes

---

## 9. First-Run & Cold-Start UX Audit

Evaluate the experience when:

- No data exists
- No configuration is complete
- A feature has never been used

Identify:

- Missing entry points
- Empty states with no guidance
- Setup requirements with no obvious start

Any feature requiring setup MUST expose a clear first-run entry path.

---

## 10. Usability Scoring & Risk Classification

For each feature, assign:

- Discoverability: High / Medium / Low / None
- Path viability: Clear / Fragile / Broken
- Affordance: Strong / Weak / Missing
- First-run support: Yes / Partial / No
- UX risk: Low / Medium / High

Summarise systemic patterns across the product.

---

## 11. Gap Identification & Recommendations

Identify UX/UI gaps, including:

- Missing entry points
- Excessive path length
- Poor signposting
- Misplaced features
- Broken first-run experiences

For each gap, recommend:

- UI changes (placement, labels, affordances)
- Navigation or IA adjustments
- Onboarding improvements

Recommendations MUST meet the specificity bar enforced by `execution-specificity`.

---

## Completion Criteria

The audit is complete when:

- All features have at least one evaluated user pathway
- Non-discoverable features are explicitly flagged
- UX risks are clearly prioritised
- Findings can be acted on without reinterpretation
