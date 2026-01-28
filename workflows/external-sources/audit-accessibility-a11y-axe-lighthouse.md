---
description: Run automated accessibility audits using axe DevTools and Lighthouse to identify a subset of common WCAG violations.
---

## Mission

Perform an **automated accessibility audit** using industry-standard tools to surface common, machine-detectable accessibility issues.

This workflow is intended to:

- Quickly identify obvious accessibility violations
- Provide actionable findings for remediation
- Serve as an input into broader accessibility and UX evaluation

This workflow **does not guarantee WCAG compliance**.

---

## Scope & Limitations

Automated tools can detect only a subset of accessibility issues.

This workflow:

- ✅ Detects many structural, semantic, and contrast-related issues
- ❌ Cannot evaluate:
  - Keyboard navigation quality
  - Focus order intent
  - Screen reader coherence
  - Error message clarity
  - Cognitive load or content clarity

Passing this audit does **not** imply full accessibility compliance.

Manual testing and human review are still required.

---

## Tools Used

- **axe DevTools** (browser extension)
- **Lighthouse** (built into Chrome DevTools)

---

## 1. Run axe DevTools Audit

1. Open the application in a Chromium-based browser.
2. Open DevTools.
3. Navigate to the **axe DevTools** tab.
4. Run an accessibility scan on the current page.

Repeat this process for:

- Key user flows
- Forms and interactive components
- Modals, drawers, and dynamic UI states
- Error and empty states

---

## 2. Run Lighthouse Accessibility Audit

1. Open Chrome DevTools.
2. Navigate to the **Lighthouse** tab.
3. Select **Accessibility** (other categories optional).
4. Run the report.

Run Lighthouse on:

- Core application pages
- Representative states (logged in, logged out, empty data)
- Any page with complex UI or interactions

---

## 3. Interpreting Results

For each reported issue:

- Note the rule or check ID
- Identify affected elements
- Review suggested remediation
- Verify whether the issue is legitimate or a false positive

### Important Notes

- Lighthouse scores are heuristic.
- A score of 100 does **not** guarantee accessibility.
- Lower scores do not automatically indicate unusable interfaces.

Treat scores as signals, not goals.

---

## 4. Output Artifacts

Produce the following outputs:

- A list of detected issues including:
  - Tool name (axe or Lighthouse)
  - Rule or check identifier
  - Affected element(s)
  - Severity (if provided)
  - Remediation notes

Recommended format:

- `docs/a11y/AUTOMATED_A11Y_REPORT.md`

---

## 5. Follow-Up Actions

After completing this workflow:

- File tickets for confirmed issues
- Prioritize issues based on severity and user impact
- Reference this audit when performing:
  - Manual accessibility testing
  - UX audits
  - QA execution workflows

Do not treat this workflow as a substitute for human accessibility review.

---

## Completion Criteria

This workflow is complete when:

- axe and Lighthouse audits have been run on all relevant pages
- Findings are documented in a single report
- No false confidence is claimed based on automated results alone
