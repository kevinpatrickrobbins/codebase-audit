---
description: Quickly scaffold a new React component with a minimal, extensible structure.
---

## Mission

Create a new React component directory and starter file with **clean defaults** that are easy to extend or adapt.

This workflow prioritizes speed and clarity over strict conventions.

---

## 1. Create Component Directory

Create a directory for the new component.

```sh
mkdir -p src/components/NewComponent
```

Adjust the base path as needed for your project structure.

---

## 2. Create Component File

Create a minimal component file using a heredoc for readability and safety.

```sh
cat << 'EOF' > src/components/NewComponent/index.tsx
export interface NewComponentProps {
  // define props here
}

export function NewComponent(props: NewComponentProps) {
  return (
    <div className="p-4">
      <h1>NewComponent</h1>
    </div>
  );
}
EOF
```

### Notes

- Uses a named export (easy to refactor and tree-shake)
- Includes a props interface as a placeholder
- Does not assume client/server usage — add `"use client"` if required

---

## 3. Optional Variations (Project-Dependent)

Depending on your conventions, you may also add:

- `NewComponent.test.tsx`
- `NewComponent.module.css` or `.scss`
- `NewComponent.stories.tsx`
- `NewComponent.tsx` instead of `index.tsx`

Choose one structure and be consistent within the project.

---

## 4. Automation Options (Optional)

For repeated use, consider:

- Editor snippets (VS Code, Neovim, etc.)
- Scaffolding tools such as:
  - `plop`
  - `hygen`
  - `nx generators`

These are productivity aids, not requirements.

---

## Completion Criteria

This workflow is complete when:

- A new component directory exists
- A compilable React component file is created
- The structure matches project conventions
- No unnecessary boilerplate was introduced
