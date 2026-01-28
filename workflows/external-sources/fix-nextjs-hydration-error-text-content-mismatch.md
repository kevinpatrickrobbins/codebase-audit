---
description: Systematically debug and fix “Text content does not match server-rendered HTML” hydration errors in Next.js and React.
---

## Mission

Resolve hydration errors by ensuring that **the server and client render the same content on the initial render**.

Hydration errors occur when the first client render does not exactly match the HTML produced on the server.

---

## Core Principle (Important)

For hydration to succeed:

> The server-rendered markup and the client’s first render **must be deterministic and identical**.

Most fixes reduce sources of non-determinism.

---

## 1. Check for Invalid HTML Nesting (Most Common)

Invalid HTML structure is the most frequent cause.

Examples:

**Bad**
```html
<p><div>Content</div></p>
```

**Good**
```html
<p><span>Content</span></p>
```

or

```html
<div><div>Content</div></div>
```

### React 19 Note
React 19 provides much clearer hydration error diffs.  
Check the console to identify the exact node where the mismatch occurs.

---

## 2. Eliminate Non-Deterministic Values

Values that change between server and client renders will cause mismatches.

Common offenders:
- `new Date()`
- `Math.random()`
- Locale-dependent formatting
- Time-based or environment-dependent values

### Client-Only Rendering Pattern

```tsx
const [mounted, setMounted] = useState(false);

useEffect(() => {
  setMounted(true);
}, []);

if (!mounted) return null; // or a skeleton placeholder
```

⚠️ Use this pattern **sparingly**:
- It removes content from SSR
- Overuse can hurt SEO and perceived performance

Prefer deterministic rendering where possible.

---

## 3. Guard Browser-Only APIs

Accessing browser-only APIs during server render will break hydration.

Problematic APIs:
- `window`
- `document`
- `localStorage`
- `navigator`

### Correct Usage

- Access them only inside `useEffect`
- Or inside event handlers
- Or behind explicit environment checks

Never read them during the initial render.

---

## 4. Suppress Hydration Warnings (Last Resort Only)

If a mismatch is unavoidable (e.g. live timestamps), suppress the warning **locally**:

```tsx
<div suppressHydrationWarning>
  {new Date().toLocaleTimeString()}
</div>
```

Rules:
- Use sparingly
- Scope to the smallest possible element
- Do not suppress entire pages

This hides the warning — it does not fix the mismatch.

---

## 5. Diagnostic Checks (Not Code Fixes)

If the issue persists:

- Test in Incognito mode  
  (browser extensions sometimes inject DOM nodes)
- Compare server HTML vs hydrated DOM
- Use React DevTools to inspect prop changes

These steps help confirm the cause but usually don’t require code changes.

---

## Completion Criteria

This workflow is complete when:

- Hydration warnings no longer appear
- Server and client renders are deterministic
- Any remaining dynamic content is intentionally client-only
- Suppression is used only where strictly necessary
