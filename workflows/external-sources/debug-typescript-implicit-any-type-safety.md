---
description: Incrementally identify and eliminate unsafe implicit and explicit `any` types to improve TypeScript type safety.
---

## Mission

Improve TypeScript type safety by **reducing implicit and unnecessary `any` usage** in a controlled, incremental way.

This workflow is designed for **real-world codebases**, including partially typed or legacy projects.

---

## Scope & Caveats

- Eliminating `any` is a process, not a switch
- Strict compiler settings can surface large numbers of issues
- The goal is **safer types**, not theoretical purity

This workflow supports gradual adoption.

---

## 1. Enable Type Safety Incrementally

Instead of enabling all strict flags at once, start with targeted settings.

### Recommended starting point

```json
{
  "compilerOptions": {
    "noImplicitAny": true,
    "strictNullChecks": true
  }
}
```

Once the codebase stabilizes, consider enabling full `strict` mode.

---

## 2. Locate Unsafe `any` Usage

### ESLint (Gradual Adoption)

Start with a warning, not an error:

```json
{
  "rules": {
    "@typescript-eslint/no-explicit-any": "warn"
  }
}
```

Escalate to `"error"` only after usage is reduced.

---

## 3. Common Fix Patterns

### Event Handlers

```tsx
// ❌ Unsafe
const handleClick = (e: any) => {};

// ✅ Safer
const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {};
```

---

### API Responses

```tsx
// ❌ Unsafe
const data: any = await fetch('/api/user').then(r => r.json());

// ✅ Safer
interface User {
  id: string;
  name: string;
}

const data: User = await fetch('/api/user').then(r => r.json());
```

Prefer runtime validation if the API is not fully trusted.

---

### Third-Party Libraries Without Types

```ts
// ❌ Unsafe
import someLib from 'some-lib';
```

Preferred options:

1. Install community types:
   ```sh
   npm install --save-dev @types/some-lib
   ```
2. Add a minimal local declaration:
   ```ts
   declare module 'some-lib';
   ```

Avoid blanket `any` imports when possible.

---

## 4. Prefer `unknown` Over `any`

`unknown` forces safe narrowing before use.

```ts
function handleData(data: unknown) {
  if (typeof data === 'string') {
    console.log(data.toUpperCase());
  }
}
```

Use this when input shape is uncertain.

---

## 5. Strengthen Index Safety (Optional)

Once comfortable, consider:

```json
{
  "compilerOptions": {
    "noUncheckedIndexedAccess": true
  }
}
```

This surfaces common array/object access bugs.

---

## 6. Type Assertions: Use Sparingly

Type assertions (`as Type`) should be:

- Justified
- Localized
- Accompanied by comments if non-obvious

Assertions silence the compiler; they do not make code safer.

---

## 7. Re-Evaluate and Iterate

After fixes:

- Re-run TypeScript
- Re-run linting
- Track remaining `any` usage
- Address hotspots first (API boundaries, shared utilities)

Type safety improves through iteration, not perfection.

---

## Completion Criteria

This workflow is complete when:

- New implicit `any` usage is prevented
- Existing `any` usage is reduced or justified
- Type errors are manageable and understood
- The codebase is safer than before
