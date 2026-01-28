---
description: Automatically fix formatting and fixable lint issues using ESLint and Prettier in a controlled, reviewable way.
---

## Mission

Reduce linting noise and formatting inconsistency by applying **safe, automated fixes** where appropriate.

This workflow improves consistency, not correctness.

---

## Scope & Caveats

- Autofix tools can change large numbers of files
- Some fixes may be stylistic or subjective
- This workflow should be used **intentionally**, not blindly

Always review diffs after running.

---

## 1. Run ESLint Autofix

Attempt to fix all ESLint issues that are marked as fixable.

```sh
npm run lint -- --fix
```

Notes:
- ESLint only fixes rules that are explicitly marked as safe
- Unfixed issues still require manual attention
- Review changes before committing

---

## 2. Run Prettier (Scoped)

Format files using Prettier.

Prefer **scoped formatting** when possible:

```sh
npx prettier --write .
```

### Recommended refinement

In larger repos, consider limiting scope to:

- Source directories only (e.g. `src/`, `app/`, `components/`)
- Files changed in the current branch

Avoid formatting:
- Generated files
- Vendored code
- Build outputs

---

## 3. Review Changes

Before committing:

- Inspect the diff
- Ensure no unintended logic changes occurred
- Confirm formatting aligns with project expectations

Do not assume autofix equals correctness.

---

## 4. When to Run This Workflow

Recommended usage:

- Before committing stylistic or refactor changes
- After resolving lint warnings manually
- Before opening a pull request

Use discretion for:
- Large exploratory branches
- Emergency fixes
- Partial work-in-progress commits

---

## Optional Editor Integration

For convenience (not enforcement):

- Enable “Format on Save” in your editor
- Run ESLint fixes on save where supported

Editor automation should complement, not replace, deliberate review.

---

## Completion Criteria

This workflow is complete when:

- Fixable lint issues are resolved
- Code formatting is consistent
- Changes have been reviewed intentionally
