# Legacy & Academic Metadata (Dublin Core, COinS)

## Dublin Core (DC)

A basic set of metadata elements for describing digital resources. Widely used in libraries and government sites.

### Example

```html
<link rel="schema.DC" href="http://purl.org/dc/elements/1.1/" />
<meta name="DC.title" content="Web Metadata Implementation Guide" />
<meta name="DC.creator" content="Jane Doe" />
<meta name="DC.subject" content="SEO, Metadata, Web Standards" />
<meta name="DC.description" content="A comprehensive guide to modern web metadata." />
<meta name="DC.publisher" content="Example Library" />
<meta name="DC.date" content="2024-02-20" />
<meta name="DC.format" content="text/html" />
<meta name="DC.language" content="en" />
```

## COinS (ContextObjects in Spans)

Enables OpenURL-aware software (like Zotero or library proxies) to extract bibliographic metadata from the HTML.

### Implementation

COinS uses a `<span>` with specific classes and a URL-encoded metadata string in the `title` attribute.

### Example (Book)

```html
<span class="Z3988" 
      title="ctx_ver=Z39.88-2004&rft_val_fmt=info%3Aofi%2Ffmt%3Akev%3Amtx%3Abook&rft.btitle=The+Metadata+Handbook&rft.au=Doe%2C+Jane&rft.date=2024&rft.pub=Web+Standard+Press">
</span>
```

## Usage

While less critical for general SEO, these are essential for:

- Repository systems.
- Academic sites.
- Government/Official documentation.
- Ensuring citation software correctly identifies the document.
