---
description: Configure foundational SEO infrastructure in a Next.js App Router project, including metadata, sitemap, robots.txt, and JSON-LD.
---

## Mission

Establish **search-engine discoverability and correctness** for a Next.js application by configuring:

- Metadata base URLs
- Sitemap generation
- robots.txt rules
- Structured data (JSON-LD)

This workflow covers **technical SEO infrastructure**, not content strategy.

---

## Assumptions

- Next.js **App Router**
- Server-rendered pages
- A canonical production domain

---

## 1. Define Metadata Base (Required)

Set `metadataBase` so relative URLs resolve correctly in metadata.

```tsx
// src/app/layout.tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  metadataBase: new URL('https://acme.com'),
  title: {
    default: 'Acme Corp',
    template: '%s | Acme Corp',
  },
};
```

### Why this matters

Without `metadataBase`, generated URLs (Open Graph, canonical, sitemap) may be incorrect or incomplete.

---

## 2. Create a Dynamic Sitemap (`sitemap.ts`)

Create `src/app/sitemap.ts`:

```tsx
import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://acme.com',
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 1,
    },
    // Add dynamic routes here (e.g. blog posts, pages, products)
  ];
}
```

### Notes

- Treat this as a **data-driven generator**, not a static list
- For dynamic content:
  - Fetch slugs or IDs
  - Map them to URLs
  - Use real `lastModified` values when available
- Avoid including:
  - Auth-only routes
  - Staging URLs
  - Duplicate content

---

## 3. Configure Robots Rules (`robots.ts`)

Create `src/app/robots.ts`:

```tsx
import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/private/', '/api/'],
    },
    sitemap: 'https://acme.com/sitemap.xml',
  };
}
```

### Notes

- Be explicit about what should *not* be indexed
- Review rules carefully for dynamic routes
- Consider environment-based rules (e.g. block indexing on staging)

---

## 4. Add JSON-LD Structured Data

Inject JSON-LD using a `<script>` tag.

Example (Organization schema):

```tsx
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{
    __html: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Acme Corp',
      url: 'https://acme.com',
      logo: 'https://acme.com/logo.png',
    }),
  }}
/>
```

### Guidance

- Place JSON-LD in:
  - A root layout (site-wide entities)
  - Or a route layout/page (page-specific entities)
- Ensure structured data reflects **actual page content**
- Avoid duplicating unrelated schemas across pages

`dangerouslySetInnerHTML` is required for JSON-LD and is safe when used with static, server-generated data.

---

## 5. Optional Enhancements

- Open Graph images via `opengraph-image.tsx`
- Twitter card metadata
- Per-page structured data (Article, Product, FAQ)

Add these only when they reflect real content.

---

## 6. Verification & Validation

After deployment:

- Submit sitemap in **Google Search Console**
- Verify:
  - `/sitemap.xml` loads correctly
  - `/robots.txt` resolves as expected
- Use Rich Results Test to validate JSON-LD
- Monitor indexing and crawl errors

---

## Completion Criteria

This workflow is complete when:

- Metadata URLs resolve correctly
- Sitemap lists all intended indexable routes
- robots.txt blocks only what should not be indexed
- JSON-LD validates without errors
- Search Console successfully discovers the site
