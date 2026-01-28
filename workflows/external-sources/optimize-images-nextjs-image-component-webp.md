---
description: Optimize image delivery in Next.js using the Image component, modern formats, and layout-safe practices.
---

## Mission

Improve image loading performance and layout stability by using **Next.js’s Image component correctly**, with modern formats and explicit layout constraints.

This workflow optimizes **image delivery**, not overall application performance.

---

## Scope & Caveats

- Image optimization affects **transfer size and layout stability**
- It does **not** fix slow servers, blocking scripts, or poor LCP selection
- Misuse of `priority` or `fill` can *worsen* performance

Apply changes deliberately and verify results.

---

## 1. Use the Next.js Image Component

Use `next/image` for automatic optimization, responsive sizing, and lazy loading.

```tsx
import Image from 'next/image';

<Image
  src="/hero.jpg"
  alt="Hero"
  width={1200}
  height={600}
  priority
  placeholder="blur"
/>
```

### Important Constraints

- `priority` should be used **only for the single, true LCP image**
- Do not mark multiple large images as priority
- Verify the actual LCP element using DevTools

---

## 2. Configure Remote Images Securely (Next.js 14+)

Use `remotePatterns` instead of deprecated `domains`.

```js
module.exports = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.example.com',
        pathname: '/images/**',
      },
    ],
    formats: ['image/avif', 'image/webp'],
  },
};
```

Notes:
- Restrict patterns tightly
- Avoid wildcard hosts unless absolutely necessary

---

## 3. Enable Modern Formats (WebP & AVIF)

Next.js automatically negotiates supported formats.

- AVIF often yields smaller files than WebP
- WebP remains a strong default for broad compatibility
- Decode cost can vary by device

Let Next.js choose the best format per browser — do not hard-code formats manually.

---

## 4. Prevent Layout Shift (CLS)

Always reserve space for images.

### Fixed Dimensions (Preferred)

```tsx
<Image src="/img.jpg" width={400} height={300} alt="Example" />
```

### Responsive Containers (`fill`)

Use `fill` **only** when the parent has a stable size:

```tsx
<div className="relative w-full h-[300px]">
  <Image src="/img.jpg" fill alt="Example" />
</div>
```

Never use `fill` inside containers with dynamic or content-driven height.

---

## 5. Use `sizes` for Responsive Images

Provide a `sizes` attribute so the browser downloads the correct resolution.

```tsx
<Image
  src="/img.jpg"
  width={800}
  height={600}
  sizes="(max-width: 768px) 100vw, 50vw"
  alt="Responsive"
/>
```

This reduces over-fetching on small screens.

---

## 6. Verify Impact

After changes:

- Check CLS in DevTools
- Confirm LCP image is correct
- Ensure priority images load first
- Re-measure Lighthouse / Web Vitals

Do not assume improvement without measurement.

---

## Completion Criteria

This workflow is complete when:

- Images are served via `next/image`
- Layout shift is eliminated
- Only the true LCP image uses `priority`
- Modern formats are negotiated automatically
- Performance gains are verified
