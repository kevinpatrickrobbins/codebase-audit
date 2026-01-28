---
description: Configure next-intl for multi-language support in a Next.js App Router project.
---

## Mission

Add internationalization (i18n) to a Next.js application using `next-intl`, including:

- Locale-aware routing via middleware
- Message loading on the server
- Translation usage in client and server components

---

## Assumptions

- This workflow assumes **Next.js App Router**.
- Locale routing is handled via **middleware**.

If the project uses the Pages Router, the setup differs.

---

## 1. Install next-intl

Install the library:

```sh
npm install next-intl
```

---

## 2. Create Message Files

Create message JSON files per locale:

- `messages/en.json`
- `messages/es.json`
- (add others as needed)

Example:

```json
{
  "Index": {
    "title": "Hello world!"
  }
}
```

### Notes

- Keep keys organized by route or component namespace.
- Avoid duplicating identical strings across unrelated namespaces unless intentional.

---

## 3. Configure Middleware (Locale Routing)

Create `src/middleware.ts`:

```ts
import createMiddleware from 'next-intl/middleware';

export default createMiddleware({
  locales: ['en', 'es', 'fr'],
  defaultLocale: 'en'
});

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
```

### Notes

- The `matcher` excludes API routes, Next internals, and static files.
- Add or remove locales carefully; every locale should have a message file.

---

## 4. Create i18n Request Config (Message Loading)

Create `src/i18n.ts`:

```ts
import { getRequestConfig } from 'next-intl/server';

const SUPPORTED_LOCALES = new Set(['en', 'es', 'fr']);

export default getRequestConfig(async ({ locale }) => {
  const safeLocale = SUPPORTED_LOCALES.has(locale) ? locale : 'en';

  return {
    messages: (await import(`../messages/${safeLocale}.json`)).default
  };
});
```

### Notes

- This guards against unexpected locale values.
- If you prefer hard failure in development, you can throw for unsupported locales instead of falling back.

---

## 5. Use Translations in Components

### Client Components

Use `useTranslations`:

- Keep client translation usage in components that truly need to be client-side.
- Avoid pushing server-renderable UI into client mode just for i18n.

### Server Components

Use `getTranslations`:

- Prefer server translations for static content and route shells.
- This reduces client JS and avoids hydration complexity.

---

## Completion Criteria

This workflow is complete when:

- Visiting locale routes resolves correct message files (e.g. `/en`, `/es`, `/fr`)
- Middleware correctly redirects or resolves the default locale
- Both server and client components can render translated strings
- Unsupported locale values do not crash the app
