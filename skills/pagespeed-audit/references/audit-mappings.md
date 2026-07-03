# PageSpeed Audit ID Mappings

Maps Lighthouse audit IDs to root causes, codebase investigation patterns, and fix approaches for Next.js/React projects.

## Table of Contents
- [Core Web Vitals](#core-web-vitals)
- [Opportunities](#opportunities)
- [Diagnostics](#diagnostics)
- [Fix Classification](#fix-classification)

---

## Core Web Vitals

### LCP — Largest Contentful Paint (target: <2.5s)
**What it measures**: Time to render the largest visible content element (hero image, H1, etc.)

Root causes to investigate:
- Hero image not preloaded: grep `priority` in `next/image` hero usage; missing `priority` prop delays LCP
- Hero served without CDN or from slow origin
- Render-blocking CSS/JS above the fold
- Slow server response (TTFB >0.6s bleeds into LCP)

```bash
# Find hero images missing priority prop
grep -rn "next/image" --include="*.tsx" .
grep -rn "<Image" --include="*.tsx" . | head -20
```

**Quick fix**: Add `priority` to the first above-fold `<Image>`.
**Ticket if**: Requires CDN setup, server-side caching, or image pipeline changes.

---

### CLS — Cumulative Layout Shift (target: <0.1)
**What it measures**: Unexpected layout movement during page load

Root causes to investigate:
- Images without explicit `width`/`height` (or `fill` with container)
- Fonts causing FOUT/FOIT that shift text
- Dynamic content injected above existing content
- Ads/embeds without reserved space

```bash
# Images without dimensions
grep -rn "<Image" --include="*.tsx" . | grep -v "width\|fill"
# Font loading config
grep -rn "font-display\|FontFace\|next/font" --include="*.tsx" --include="*.ts" --include="*.css" .
```

**Quick fix**: Add `width`/`height` to `<Image>` or use `fill` with sized container; use `next/font` with `display: 'swap'`.
**Ticket if**: Layout requires architectural changes (skeleton screens, reserved slots for dynamic content).

---

### INP — Interaction to Next Paint (target: <200ms)
**What it measures**: Responsiveness of user interactions

Root causes to investigate:
- Long tasks on main thread during interaction
- Heavy event handlers (synchronous, not debounced)
- Large component re-renders on interaction

```bash
grep -rn "onClick\|onChange\|onKeyDown" --include="*.tsx" . | grep -v "node_modules" | head -30
```

**Ticket**: Almost always requires profiling in DevTools; not a quick fix.

---

### FCP — First Contentful Paint (target: <1.8s)
**What it measures**: Time until first content is painted

Root causes: render-blocking resources, slow TTFB, large above-fold CSS.

---

### TBT — Total Blocking Time (target: <200ms)
**What it measures**: Main thread blocking from long tasks (>50ms)

Root causes to investigate:
- Large JS bundles parsed synchronously
- Third-party scripts (analytics, chat widgets, ad scripts)
- Unoptimized `useEffect` chains

```bash
# Check for synchronous heavy imports
grep -rn "import " src/pages/_document.tsx src/app/layout.tsx 2>/dev/null | head -20
# next/script usage
grep -rn "next/script\|Script" --include="*.tsx" . | head -20
```

---

## Opportunities

### `render-blocking-resources`
Stylesheets or scripts blocking the parser.

**Investigate**:
```bash
grep -rn "<link\|<script" src/app/layout.tsx src/pages/_document.tsx 2>/dev/null
grep -rn "strategy=" --include="*.tsx" . | grep -v "node_modules"  # next/script strategies
```
**Fix**: Use `<Script strategy="lazyOnload">` or `strategy="afterInteractive"` for non-critical scripts. Move non-critical CSS to dynamic imports.

---

### `uses-optimized-images`
Images not using modern formats (WebP/AVIF) or over-sized.

**Investigate**:
```bash
find . -name "*.png" -o -name "*.jpg" -o -name "*.jpeg" | grep -v node_modules | head -20
grep -rn "<img " --include="*.tsx" . | grep -v "node_modules"  # native img vs next/image
```
**Quick fix**: Replace `<img>` with `next/image` (auto-converts to WebP).
**Ticket if**: Large static assets in `/public` need conversion or CDN delivery.

---

### `unused-javascript`
JS bundles shipped but not executed on this page.

**Investigate**:
```bash
# Check for large imports that could be dynamic
grep -rn "^import " src/app/layout.tsx src/app/page.tsx 2>/dev/null
# Look for client components that could be lazy-loaded
grep -rn "'use client'" --include="*.tsx" . | grep -v node_modules
```
**Ticket**: Bundle analysis required (`next build --analyze` or `@next/bundle-analyzer`). Involves dynamic imports and code splitting strategy.

---

### `unused-css-rules`
CSS loaded but unused on the page.

**Investigate**:
```bash
# Tailwind config — check content array covers all files
cat tailwind.config.ts 2>/dev/null || cat tailwind.config.js 2>/dev/null
# Global CSS imports
grep -rn "globals.css\|global.css" --include="*.tsx" --include="*.ts" .
```
**Quick fix**: Ensure Tailwind `content` array includes all template paths.
**Ticket if**: Non-Tailwind CSS with large unused blocks; requires CSS audit.

---

### `uses-text-compression`
Responses not gzip/brotli compressed.

**Investigate**:
```bash
cat next.config.ts 2>/dev/null || cat next.config.js 2>/dev/null
# Check for compress: false
grep -rn "compress" next.config.* 2>/dev/null
```
**Quick fix**: Next.js enables compression by default; check if `compress: false` is set and remove it.
**Ticket if**: Hosted on custom server/reverse proxy that needs compression configured.

---

### `uses-long-cache-ttl`
Static assets not cached efficiently.

**Investigate**:
```bash
grep -rn "Cache-Control\|headers" next.config.* 2>/dev/null
cat next.config.ts 2>/dev/null | grep -A 20 "headers"
```
**Quick fix**: Add `Cache-Control` headers in `next.config.ts` for `/static` and `/_next` paths.

---

### `efficient-animated-content`
GIF images used where video would be smaller.

**Investigate**:
```bash
find . -name "*.gif" | grep -v node_modules
```
**Quick fix**: Convert GIF to WebM/MP4 with `<video autoPlay loop muted playsInline>`.

---

### `offscreen-images`
Images below the fold loaded eagerly.

**Investigate**:
```bash
grep -rn "<Image" --include="*.tsx" . | grep -v "priority" | head -20
grep -rn "loading=" --include="*.tsx" .
```
**Quick fix**: Remove `priority` from below-fold images (Next.js lazy-loads by default). Add `loading="lazy"` to plain `<img>` tags.

---

### `uses-responsive-images`
Images not sized appropriately for the viewport.

**Investigate**:
```bash
grep -rn "<Image" --include="*.tsx" . | grep -v "sizes=" | head -20
```
**Quick fix**: Add `sizes` prop to `next/image` components.
Example: `sizes="(max-width: 768px) 100vw, 50vw"`

---

### `uses-rel-preconnect`
Missing `<link rel="preconnect">` for critical third-party origins.

**Investigate**:
```bash
grep -rn "fonts.googleapis\|fonts.gstatic\|cdn\." --include="*.tsx" --include="*.ts" .
grep -rn "preconnect" src/app/layout.tsx src/pages/_document.tsx 2>/dev/null
```
**Quick fix**: Add `<link rel="preconnect" href="https://fonts.googleapis.com" />` in layout head.

---

### `font-display`
Web fonts blocking render.

**Investigate**:
```bash
grep -rn "font-display\|fontDisplay\|next/font" --include="*.ts" --include="*.tsx" --include="*.css" .
grep -rn "@font-face" --include="*.css" .
```
**Quick fix**: Use `next/font` (handles `font-display: swap` automatically) or add `font-display: optional` to `@font-face` rules.

---

### `third-party-facades`
Third-party embeds (YouTube, Intercom, etc.) loaded eagerly.

**Investigate**:
```bash
grep -rn "youtube\|intercom\|hubspot\|drift\|zendesk\|tawk\|crisp" --include="*.tsx" --include="*.ts" . | grep -v node_modules
```
**Quick fix**: Use a facade component (lite-youtube-embed, react-lite-youtube-embed) or load with `next/script strategy="lazyOnload"`.

---

### `server-response-time` (TTFB)
Slow server response (target: <0.6s).

**Investigate**:
```bash
grep -rn "getServerSideProps\|generateMetadata\|fetch(" src/app --include="*.ts" --include="*.tsx" 2>/dev/null | head -20
# Check for missing cache on fetch calls
grep -rn "fetch(" --include="*.ts" --include="*.tsx" . | grep -v "cache:\|next:" | grep -v node_modules | head -20
```
**Ticket**: Requires server-side caching strategy, ISR configuration, or database query optimization.

---

## Diagnostics

### `dom-size`
DOM has too many nodes (target: <1500 total).

**Investigate**: Look for virtualization candidates in list rendering.
```bash
grep -rn "\.map(" --include="*.tsx" . | grep -v node_modules | head -30
```
**Ticket**: Requires implementing virtualization (react-window, TanStack Virtual).

---

### `bootup-time`
JS parse/evaluate time too high.

**Investigate**: Check bundle sizes with `next build` output.
**Ticket**: Requires bundle analysis and code-splitting strategy.

---

### `mainthread-work-breakdown`
Excessive main thread work.

**Ticket**: Requires profiling; likely involves moving work to Web Workers or reducing hydration scope.

---

### `network-requests`
Too many network requests.

**Investigate**:
```bash
grep -rn "fetch(\|axios\.\|useQuery\|useSWR" --include="*.tsx" --include="*.ts" . | grep -v node_modules | head -30
```
**Ticket**: Requires request batching or GraphQL consolidation.

---

## Fix Classification

### Immediate (< 2 hours, safe to apply now)
| Audit | Fix |
|-------|-----|
| `offscreen-images` | Remove `priority` from below-fold images |
| `uses-rel-preconnect` | Add `<link rel="preconnect">` to layout |
| `font-display` | Migrate to `next/font` or add `font-display: optional` |
| `efficient-animated-content` | Convert GIF to `<video>` |
| `uses-text-compression` | Remove `compress: false` from next.config |
| `uses-optimized-images` (plain img) | Replace `<img>` with `next/image` |
| `uses-responsive-images` | Add `sizes` prop to `<Image>` |
| LCP (missing priority) | Add `priority` to hero `<Image>` |
| CLS (images) | Add `width`/`height` to `<Image>` |

### Ticket (needs planning/testing)
| Audit | Why ticket |
|-------|-----------|
| `unused-javascript` | Bundle analysis required; risk of breaking changes |
| `unused-css-rules` | May require Tailwind config audit or CSS refactor |
| `render-blocking-resources` | Need to audit script load order carefully |
| `uses-long-cache-ttl` | Requires CDN/hosting config changes |
| `server-response-time` | Database/caching architecture changes |
| `dom-size` | Virtualization is a feature-level change |
| INP | Requires profiling session in DevTools |
| `third-party-facades` | May affect functionality (chat widgets, etc.) |
| TBT / `bootup-time` | Code splitting strategy; higher regression risk |
