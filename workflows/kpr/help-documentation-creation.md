---
description: Create comprehensive, in-app help documentation that is contextual, accessible, and tightly linked to the UI of any product.
---

1. **Mission**
   - Create real, shippable help documentation for the current project.
   - Help content must make a stuck user unstuck quickly and help a curious user build confidence without leaving the app.
   - The workflow is reusable across projects; the resulting help docs are always project-specific.

   ⚠️ **Non-negotiables**:
   - Help must be contextual, task-first, and UI-aware.
   - Consistency and accessibility take precedence over cleverness.
   - Help content must reflect actual system behaviour, not intent or roadmap.

2. **Establish Help Principles**
   - Adopt a layered help approach:
     1) Micro-help (tooltips, inline hints, empty states)
     2) Contextual help panels (drawer or modal tied to a screen or region)
     3) Full articles (how-to or conceptual)
     4) Reference and troubleshooting
   - Ensure every help unit answers one primary user question:
     - How do I…?
     - What does this do?
     - Why did this happen?
     - What do I do next?
     - What should I choose?

3. **Inventory Product Surfaces**
   - Enumerate all user-facing surfaces:
     - Routes, pages, screens, views.
     - Major UI regions within each surface.
     - Key workflows and decision points.
   - Identify moments of friction:
     - First-time use.
     - Configuration and setup.
     - Errors, failures, or ambiguous states.
     - Advanced or irreversible actions.

   **Output**:
   - A list of screens, regions, and workflows eligible for help coverage.

4. **Define Help Units & Intent**
   - For each feature or workflow, determine which help units are required:
     - Micro-help
     - Context panel
     - Article
     - Reference
     - Troubleshooting
   - Assign exactly one primary intent to each unit:
     - tutorial (guided learning)
     - how_to (goal-oriented steps)
     - explanation (conceptual understanding)
     - reference (lookup)
   - Do not mix intents within a single help unit.

5. **Identifier & Linking Strategy**
   - Assign stable identifiers to every help unit:
     - A unique document ID.
     - A feature identifier shared with release notes or coverage tracking.
     - A UI anchor identifier tied to a specific screen or region.
   - Identifiers must be:
     - Human-readable.
     - Stable once published.
     - Independent of implementation details.

6. **UI Anchoring & Launch Points**
   - For each help unit, define:
     - Where it can be opened from within the UI.
     - The screen or region it references.
   - Ensure help can:
     - Open without leaving the app.
     - Optionally focus or highlight the relevant UI region.
     - Provide a safe path back to help content after jumping to the UI.

7. **Help Unit Authoring**
   - Write each help unit using a consistent structure that includes:
     - Clear title in user language.
     - One-sentence summary.
     - Step-by-step guidance or explanation (based on intent).
     - Prerequisites, permissions, and system states where relevant.
     - Links to related help units.
   - Use exact UI labels and terminology.
   - Escalate depth only when necessary; prefer clarity over completeness.

8. **Troubleshooting Pattern**
   - For error- or failure-oriented help:
     - Describe the symptom in user terms.
     - Explain the most likely cause(s).
     - Provide concrete fix steps.
     - Include prevention or next steps.
   - Avoid blame language or diagnostic jargon.

9. **Accessibility Requirements**
   - Ensure all help content and help UI:
     - Uses proper heading hierarchy.
     - Has descriptive link text.
     - Includes meaningful alt text for images or diagrams.
     - Does not rely on colour alone to convey meaning.
     - Is fully usable via keyboard.
   - Treat accessibility failures as ship blockers.

10. **Tone, Voice, and Terminology**
    - Write in a calm, direct, competent tone.
    - Use second person and active voice.
    - Assume the user is intelligent and busy.
    - Maintain a single source of truth for terminology:
      - Match UI labels exactly.
      - Define technical terms once and reuse consistently.

11. **Cross-Linking & Navigation**
    - Link help units intentionally:
      - From micro-help to context panels.
      - From context panels to full articles.
      - From how-to to reference where needed.
    - Ensure users always know what to read next.

12. **Verification & Currency**
    - For each help unit, record:
      - When it was introduced.
      - When it was last verified against the product.
    - Confirm content matches current behaviour, permissions, and states.
    - Flag help that depends on experimental or conditional features.

13. **Final Deliverables**
    - Completed help documentation ready for in-app use.
    - A coverage map showing which features and screens have help.
    - A list of missing UI anchors or instrumentation required.

14. **Self-Verification Checklist**
    Before completion, confirm:
    - Every help unit has one clear intent.
    - Content is accurate to the current UI and behaviour.
    - Identifiers and links are stable.
    - Accessibility requirements are met.
    - A user can resolve confusion without leaving the app.

