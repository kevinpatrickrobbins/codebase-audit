# Social Metadata Reference (Open Graph & Twitter Cards)

## Open Graph (OG)

Open Graph protocol enables any web page to become a rich object in a social graph (used by Facebook, LinkedIn, Slack, etc.).

### Required Properties

- `og:title`: Title of the page.
- `og:type`: Type of object (e.g., `website`, `article`, `product`).
- `og:image`: Image URL for the shared post (recommend 1200x630px).
- `og:url`: Canonical URL of the page.

### Example

```html
<meta property="og:title" content="Expert Web Metadata Skill" />
<meta property="og:type" content="article" />
<meta property="og:url" content="https://example.com/skills/metadata" />
<meta property="og:image" content="https://example.com/images/og-main.jpg" />
<meta property="og:description" content="Master the art of web metadata for SEO excellence." />
```

## Twitter Cards

Twitter-specific metadata to control how tweets look when containing links to the site.

### Common Types

- `summary`: Default card with small thumbnail.
- `summary_large_image`: Card with a large featured image.
- `app`: To promote a mobile app.
- `player`: For video/audio content.

### Example

```html
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:site" content="@editor_account" />
<meta name="twitter:title" content="Expert Web Metadata Skill" />
<meta name="twitter:description" content="Master the art of web metadata for SEO excellence." />
<meta name="twitter:image" content="https://example.com/images/twitter-main.jpg" />
```

## Design Tips

- **Image Safety**: Centralize the main focus of images as platforms may crop them differently.
- **Title Length**: Keep under 60-90 characters to avoid truncation.
