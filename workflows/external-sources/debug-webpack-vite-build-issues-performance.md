---
description: Troubleshoot common build failures and performance issues in Webpack-, Vite-, and Next.js-based projects.
---

## Mission

Diagnose and resolve **build failures, slow builds, and bundler misconfigurations** with minimal guesswork.

This workflow is for **debugging**, not initial configuration.

---

## Scope Clarification (Important)

- **Next.js** abstracts Webpack — you usually should *not* add loaders manually
- **Vite** uses esbuild/Rollup — loaders are not configured like Webpack
- **Raw Webpack** requires explicit loaders and plugins

Apply steps only if they match your stack.

---

## 1. Build Fails with “Module Parse Error”

### Symptoms
- Errors about unknown file types (`.css`, `.svg`, images)
- “You may need an appropriate loader”

### Guidance

- **Next.js**  
  - Do *not* install loaders manually
  - Ensure you are importing supported assets
  - Check `next.config.js` only if doing something non-standard

- **Vite**  
  - Most asset types work out of the box
  - Check plugin configuration (`vite.config.ts`) instead of loaders

- **Raw Webpack**  
  - Then (and only then) verify required loaders are installed and configured

Avoid blindly installing loaders unless you are explicitly using Webpack.

---

## 2. Build Is Extremely Slow

### Webpack / Next.js

Generate a stats file:

```sh
npm run build -- --profile --json > stats.json
```

Analyze using:
- https://webpack.github.io/analyse/
- or `webpack-bundle-analyzer`

For Next.js, you can also enable the built-in analyzer.

---

### Vite

- Check for very large dependencies
- Inspect plugin overhead
- Use `vite build --debug` for detailed output

---

## 3. Memory Issues (“JavaScript heap out of memory”)

Increase Node’s memory limit for large builds:

```json
{
  "scripts": {
    "build": "NODE_OPTIONS='--max-old-space-size=4096' next build"
  }
}
```

### Notes

- Common in monorepos and large Next.js apps
- Increase only as needed
- Memory issues often correlate with bundle size problems

---

## 4. Circular Dependency Warnings

### Symptoms
- Warnings about import cycles
- Unexpected runtime behaviour

### Resolution

- Follow the cycle described in the error output
- Move shared logic into a neutral module
- Avoid deep cross-imports between feature folders

Circular dependencies are design smells, not tooling bugs.

---

## 5. Environment Variables Not Working

### Check Prefix Rules

- **Vite (client)**: `VITE_`
- **Next.js (client)**: `NEXT_PUBLIC_`
- **Server-only**: no prefix

After editing `.env` files:
- Restart the dev server
- Confirm values via logging or build output

---

## 6. Vite-Specific: Dependency Pre-Bundling Issues

Clear Vite’s cache:

```sh
rm -rf node_modules/.vite
npm run dev
```

Useful when:
- Dependencies change unexpectedly
- Dev server behaves inconsistently

---

## 7. Webpack / Next.js: Source Maps

Disable production browser source maps if size is a concern:

```js
// next.config.js
module.exports = {
  productionBrowserSourceMaps: false,
};
```

This reduces bundle size but removes client-side stack traces.

---

## 8. General Performance Hygiene

- Remove unused dependencies
- Prefer framework defaults (SWC in Next.js)
- Avoid unnecessary transpilation of `node_modules`
- Watch for large JSON, image, or locale imports

Build speed issues are often **dependency issues**, not bundler bugs.

---

## Completion Criteria

This workflow is complete when:

- The build completes successfully
- Build time is within acceptable bounds
- Bundle size issues are understood or resolved
- No unnecessary loaders or configs were added
- Changes can be safely committed
