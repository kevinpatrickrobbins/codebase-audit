---
description: Audit the frontend from a human UI/UX perspective to identify discoverability, navigability, and usability gaps beyond technical correctness.
---

1. **Mission**
   - Evaluate the frontend as a human user would experience it, not as a developer or AI agent.
   - Identify functionality that technically exists but is not reasonably discoverable, understandable, or reachable through normal UI interaction.
   - Surface UX/UI gaps that prevent real users from accessing or using existing features.

   ⚠️ **Core Rule**:
   - A feature is **not considered usable** unless at least one realistic interaction pathway exists that a first-time user could discover without prior knowledge or direct links.

2. **Audit Perspective & Assumptions**
   - Assume the user:
     - Does not know what features exist in advance.
     - Does not have access to internal docs or routes.
     - Starts from visible UI entry points only.
   - Do not count:
     - Direct URL access.
     - Undocumented shortcuts.
     - Developer-only affordances.
   - Evaluate both first-time and returning-user scenarios.

3. **Inventory Functional Capabilities**
   - Enumerate all frontend-accessible features and actions, including:
     - Primary workflows.
     - Secondary or advanced actions.
     - Configuration and setup capabilities.
   - Include features exposed indirectly (e.g. via settings, modals, or secondary panels).

   **Output**:
   - A complete list of frontend functionality to be audited for usability.

4. **Discoverability Assessment**
   - For each feature, assess **feature discoverability**:
     - Can a user reasonably discover that the feature exists?
     - Is the entry point visible, hinted at, or implied?
   - Classify discoverability as:
     - High: clearly visible and intuitive.
     - Medium: discoverable with exploration.
     - Low: hidden or requires prior knowledge.
     - None: no UI signal exists.

   **Rule**:
   - Features with Low or None discoverability are flagged as UX risks.

5. **User Interaction Pathway Mapping**
   - For each feature, map realistic **user interaction pathways**:
     - Step-by-step sequence a human would follow.
     - Include prerequisite actions and states.
   - Explicitly note:
     - Path length (number of steps).
     - Decision points.
     - Points of confusion or ambiguity.

   **Constraints**:
   - Do not count direct links or deep URLs as valid pathways.
   - Pathways must start from visible UI elements.

6. **Information Architecture (IA) Evaluation**
   - Assess whether features are placed where users would expect them:
     - Navigation hierarchy.
     - Settings vs primary UI.
     - Contextual vs global actions.
   - Identify:
     - Misplaced functionality.
     - Overloaded panels.
     - Features buried too deeply.

   **Output**:
   - IA mismatches between user mental models and actual placement.

7. **Affordance & Signposting Review**
   - Evaluate whether the UI communicates:
     - What actions are possible.
     - What will happen next.
   - Identify missing or weak:
     - Visual affordances.
     - Labels, hints, or microcopy.
     - “What now?” cues after actions.

   **Rule**:
   - If an action exists but the UI does not suggest it, flag as an affordance failure.

8. **Progressive Disclosure Check**
   - Assess whether complexity is revealed progressively:
     - Are advanced options hidden until needed?
     - Are users guided forward instead of overwhelmed?
   - Identify:
     - All-or-nothing screens.
     - Features that require prior configuration with no guidance.
     - Sudden complexity spikes.

9. **First-Run & Cold-Start UX Audit**
   - Evaluate the experience when:
     - No data exists.
     - No configuration is complete.
     - A feature has never been used.
   - Identify:
     - Missing entry points.
     - Empty states with no guidance.
     - Setup requirements with no obvious start.

   **Rule**:
   - Any feature that requires setup must expose a clear first-run entry path.

10. **Usability Scoring & Risk Classification**
    - For each feature, assign:
      - Discoverability: High / Medium / Low / None
      - Path viability: Clear / Fragile / Broken
      - Affordance: Strong / Weak / Missing
      - First-run support: Yes / Partial / No
      - UX risk: Low / Medium / High
    - Summarise patterns across the product.

11. **Gap Identification & Recommendations**
    - Identify UX/UI gaps, such as:
      - Missing entry points.
      - Excessive path length.
      - Poor signposting.
      - Misplaced features.
    - For each gap, recommend:
      - UI changes (placement, labels, affordances).
      - Navigation or IA adjustments.
      - Onboardin
