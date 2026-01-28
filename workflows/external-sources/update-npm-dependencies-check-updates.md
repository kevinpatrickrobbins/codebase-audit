---
description: Intentionally check, review, and update npm dependencies using npm-check-updates with minimal risk.
---

## Mission

Keep project dependencies **reasonably up to date** while avoiding accidental breaking changes or noisy update churn.

This workflow prioritizes **controlled updates**, not maximum freshness.

---

## Scope & Intent

- Dependency updates are inherently risky
- Major version bumps require deliberate review
- This workflow supports both routine maintenance and targeted upgrades

Do not update dependencies blindly.

---

## 1. Check for Available Updates

Inspect available updates without modifying files.

```sh
npx npm-check-updates
```

This shows:
- Current version
- Latest available version
- Major/minor/patch differences

---

## 2. Review Changes Before Updating

Before making changes:

- Identify **major version bumps** (e.g. `1.x → 2.x`)
- Review changelogs or release notes for:
  - Breaking changes
  - Migration steps
  - Deprecated APIs
- Decide whether updates are:
  - Routine (minor/patch)
  - Intentional (major)

Do not treat all updates as equal.

---

## 3. Update `package.json` Intentionally

### Option A: Interactive Updates (Recommended)

```sh
npx ncu -i
```

Use this to:
- Select specific packages
- Skip risky upgrades
- Stage changes incrementally

---

### Option B: Constrained Updates (Safer Defaults)

Update only minor and patch versions:

```sh
npx ncu -u --target minor
```

This avoids most breaking changes.

---

### Option C: Full Update (Use Sparingly)

```sh
npx npm-check-updates -u
```

Use only when:
- You explicitly intend to upgrade everything
- You are prepared to fix breakage

---

## 4. Install Updated Dependencies

Apply changes and update the lockfile.

```sh
npm install
```

### Important

- Always commit `package.json` **and** the lockfile together
- Never update versions without updating the lockfile
- Avoid partial or mixed dependency states

---

## 5. Verify and Test Immediately

After installation:

```sh
npm test
```

Also consider:
- Running the app locally
- Checking build output
- Watching for runtime warnings

Dependency updates that are not tested are incomplete.

---

## 6. Post-Update Checks (Optional but Wise)

- Check peer dependency warnings:
  ```sh
  npm ls
  ```
- Scan for deprecated packages:
  ```sh
  npm outdated
  ```
- Note any follow-up work required (migrations, refactors)

---

## Completion Criteria

This workflow is complete when:

- `package.json` and lockfile are updated consistently
- Tests pass
- The app runs as expected
- Any breaking changes are either resolved or explicitly deferred
- The update can be safely merged
