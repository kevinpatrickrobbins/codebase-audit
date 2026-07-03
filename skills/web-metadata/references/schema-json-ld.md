# Schema.org & JSON-LD Reference

## Overview

JSON-LD is the recommended format by Google for implementing Schema.org structured data. It should be placed in a `<script type="application/ld+json">` tag in the `<head>` or `<body>`.

## Core Principles

1. **Be Specific**: Use the most specific type available (e.g., `NewsArticle` instead of `Article`).
2. **Nesting**: Nest related objects rather than flat structures where possible.
3. **Completeness**: Provide as many recommended properties as possible to qualify for "Rich Results".

## Common Types

- **WebSite**: For the homepage to provide search box information.
- **Organization**: For contact, logo, and social profiles.
- **BreadcrumbList**: For site navigation structure.
- **Article / NewsArticle / BlogPosting**: For editorial content.
- **Product**: For e-commerce pages (includes Price, Availability, Reviews).
- **FAQPage**: For collapsible FAQ sections in search.
- **HowTo**: For step-by-step instructions.

## Example: Article

```json
{
  "@context": "https://schema.org",
  "@type": "NewsArticle",
  "headline": "Title of the Article",
  "image": ["https://example.com/photos/1x1/photo.jpg"],
  "datePublished": "2024-02-20T08:00:00+08:00",
  "dateModified": "2024-02-20T09:20:00+08:00",
  "author": [{
    "@type": "Person",
    "name": "Jane Doe",
    "url": "https://example.com/profile/jdoe"
  }]
}
```

## Tools

- [Schema Markup Validator](https://validator.schema.org/)
- [Google Rich Results Test](https://search.google.com/test/rich-results)
