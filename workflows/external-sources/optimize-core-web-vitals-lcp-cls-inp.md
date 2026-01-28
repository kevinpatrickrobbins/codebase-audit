---
description: Diagnose and address Core Web Vitals issues (LCP, CLS, INP) using measurement-first, targeted optimizations.
---

## Mission

Improve **Core Web Vitals** by identifying the actual causes of LCP, CLS, and INP issues and applying **targeted fixes**, not generic optimizations.

This workflow prioritizes **measurement before intervention**.

---

## Scope & Caveats

- Core Web Vitals are **diagnostic metrics**, not checklists
- Improvements depend on identifying the *actual offending element or interaction*
- Blind optimizations can worsen performance

This workflow is framework-specific (Next.js).

---

## 1. Measure First (Required)

Before changing anything, establish a baseline.

### Tools

- Chrome DevTools → **Lighthouse** (Incognito)
- Chrome DevTools → **Performance** panel
- Chrome DevTools → **Web Vitals overlay** (optional)

Record:
- LCP element
- CLS contributors
- INP interactions
- Mobile vs desktop differences

### Output

- Baseline Lighthouse report
- Identified LCP element
- Noted CLS sources
- Interactions contributing to INP

---

## 2. Fix LCP (Large Contentful Paint)

### Diagnose

Identify the **actual LCP element** (image, video, text block).

Common causes:
- Slow server response
- Render-blocking CSS or JS
- Unoptimized images
- Incorrectly prioritized resources

### Targeted Fixes

If the LCP element is a Next.js `<Image>`:

```tsx
<Image
  src="/hero.png"
  alt="Hero"
  width={800}
  height={600}
  priority
/>
```

**Important constraints:**

- Use `priority` only for the true LCP element
- Do not mark multiple large images as priority
- Background images via CSS are not LCP candidates
- Verify improvement after change

---

## 3. Fix CLS (Cumulative Layout Shift)

### Diagnose

Identify elements that move after initial render.

Common CLS sources:
- Images without intrinsic size
- Ads or embeds without reserved space
- Late-loading fonts
- Conditional UI injected after load

### Targeted Fixes

- Always define `width` and `height` on images  
  (or use `fill` with a sized parent)
- Reserve space for dynamic content using CSS:
  ```css
  min-height: 250px;
  ```
- Avoid injecting layout-affecting elements after first paint

---

## 4. Optimize Fonts (CLS + INP Impact)

Late-loading fonts can cause both CLS and INP regressions.

### Recommended Approach

Use `next/font`:

```tsx
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });
```

Benefits:
- Automatic font optimization
- No layout shift from font swapping
- Reduced blocking behaviour

---

## 5. Address INP (Interaction to Next Paint)

INP measures **responsiveness to user interaction**, not load speed.

### Diagnose

Identify:
- Slow click or tap responses
- Long tasks on the main thread
- Heavy event handlers

Use:
- DevTools Performance panel
- Web Vitals overlay
- Real interaction testing

### Common Fixes

- Break up long-running JS tasks
- Defer non-critical work
- Avoid expensive synchronous handlers
- Use `requestIdleCallback` where appropriate

---

## 6. Third-Party Script Hygiene

Third-party scripts can affect all three vitals.

- Load scripts only where needed
- Defer analytics and tracking
- Use `@next/third-parties` when applicable

---

## 7. Re-Measure and Verify

After applying changes:

- Re-run Lighthouse
- Confirm the original issue improved
- Ensure no regression in other vitals

Do not assume success without measurement.

---

## Completion Criteria

This workflow is complete when:

- Root causes of LCP, CLS, and INP are identified
- Fixes are targeted to those causes
- Metrics improve measurably
- No regressions are introduced elsewhere
