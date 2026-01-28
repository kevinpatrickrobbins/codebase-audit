---
description: Add dark mode support in a Next.js app using next-themes and Tailwind CSS, with proper hydration handling.
---

## Mission

Enable **light, dark, and system-based theming** in a Next.js application while avoiding hydration mismatches and preserving user preference.

This workflow focuses on correctness and UX, not visual design.

---

## Core Principle

Because theme selection depends on client state (system settings, localStorage), **the server and client may initially disagree**.

Hydration safety must be handled explicitly.

---

## 1. Install `next-themes`

Install the dependency:

```sh
npm install next-themes
```

---

## 2. Add the Theme Provider (Root Layout)

Wrap your application with `ThemeProvider`.

```tsx
import { ThemeProvider } from 'next-themes';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

### Notes

- `attribute="class"` enables Tailwind’s `dark:` variants
- `defaultTheme="system"` respects OS preference
- `suppressHydrationWarning` is required here because the theme class is applied client-side

Do **not** use `suppressHydrationWarning` broadly — it is intentionally scoped to `<html>`.

---

## 3. Configure Tailwind for Dark Mode

Ensure Tailwind is configured to use class-based dark mode:

```ts
export default {
  darkMode: 'class',
  // rest of config
}
```

Dark mode styles must be explicitly defined using `dark:` variants.

---

## 4. Create a Theme Toggle (Client Component)

Create a toggle component that handles hydration and system theme correctly.

```tsx
'use client'

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme, systemTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const currentTheme = theme === 'system' ? systemTheme : theme;

  return (
    <button
      onClick={() =>
        setTheme(currentTheme === 'dark' ? 'light' : 'dark')
      }
    >
      {currentTheme === 'dark' ? '🌞' : '🌙'}
    </button>
  );
}
```

### Why this matters

- Prevents hydration mismatch
- Handles `"system"` explicitly
- Produces predictable toggle behaviour

---

## 5. Persistence & Expectations

`next-themes` automatically:

- Persists user preference in localStorage
- Falls back to system preference when appropriate

Be aware:

- Third-party components may not respect dark mode automatically
- Custom CSS must define dark variants explicitly
- Images, charts, and icons may need theme-aware handling

---

## Completion Criteria

This workflow is complete when:

- Light and dark themes render correctly
- System preference is respected by default
- Theme changes do not cause hydration warnings
- User preference persists across reloads
