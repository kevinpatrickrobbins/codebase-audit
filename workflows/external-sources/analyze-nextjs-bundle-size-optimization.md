---
description: Analyze and understand Next.js production bundle composition using the bundle analyzer.
---

## Mission

Visualize the **composition of your production bundle** to identify unusually large dependencies, duplication, or unexpected inclusions.

This workflow is diagnostic, not prescriptive.

Reducing bundle size does **not automatically improve performance** — analysis must precede any optimization.

---

## Scope & Caveats

- Bundle size primarily affects **initial load and parse cost**
- Runtime performance issues often originate elsewhere (INP, long tasks, data fetching)
- This workflow shows *what is bundled*, not *what is slow*

Use this workflow to **inform decisions**, not to chase arbitrary size targets.

---

## 1. Install Bundle Analyzer

Install the official Next.js bundle analyzer:

```sh
npm install @next/bundle-analyzer
```

---

## 2. Configure `next.config.js`

Wrap your existing Next.js config:

```js
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

module.exports = withBundleAnalyzer({
  // existing config
})
```

This ensures analysis runs only when explicitly enabled.

---

## 3. Run Production Analysis

Build with analysis enabled:

```sh
ANALYZE=true npm run build
```

This opens interactive visualizations of:

- Client bundles
- Server bundles
- Shared chunks

---

## 4. How to Read the Output

Focus on **outliers**, not totals.

Look for:

- Large third-party libraries
- Libraries duplicated across chunks
- Code pulled into the client bundle unnecessarily
- Features or routes importing more than expected

Questions to ask:

- Does this dependency need to be on the client?
- Is it imported eagerly instead of lazily?
- Is there duplication that suggests inconsistent imports?

---

## 5. Common Findings (Non-Prescriptive)

These are **investigation prompts**, not rules:

- Heavy utility libraries (`moment`, full `lodash`, etc.)
- UI libraries pulled into pages that don’t need them
- Shared code that could be split by route or feature
- Server-only logic accidentally bundled for the client

Verify impact before changing anything.

---

## 6. Import Hygiene (Verify, Don’t Assume)

In some cases, named imports enable better tree-shaking:

```ts
import { debounce } from 'lodash'
```

But this depends on:

- Package export structure
- Whether the library is ESM-native
- Your bundler configuration

**Always confirm changes via re-analysis**.  
Do not apply this mechanically.

---

## 7. Re-Analyze After Changes

If you modify imports or dependencies:

- Re-run the analyzer
- Confirm the bundle actually changed
- Watch for regressions or duplication

Do not assume intent equals outcome.

---

## Completion Criteria

This workflow is complete when:

- Bundle composition is understood
- Unexpected or oversized dependencies are identified
- Any changes are verified through re-analysis
- No optimization is applied blindly
