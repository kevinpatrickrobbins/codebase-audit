---
description: Set up authentication in a Next.js App Router project using NextAuth v5 with Google and GitHub OAuth providers.
---

## Mission

Add secure authentication to a Next.js application using **NextAuth v5 (Auth.js)** with OAuth providers.

This workflow establishes:
- OAuth sign-in
- Session handling
- Route protection via middleware

It does **not** implement authorization or role-based access.

---

## Assumptions

- Next.js **App Router**
- Server components by default
- OAuth-based authentication
- No database adapter (JWT sessions by default)

---

## 1. Install Dependencies

Install the NextAuth v5 beta:

```sh
npm install next-auth@beta
```

---

## 2. Configure Environment Variables

Add the following to `.env.local`:

```bash
AUTH_SECRET="your-secret-here"
AUTH_GOOGLE_ID="your-google-client-id"
AUTH_GOOGLE_SECRET="your-google-client-secret"
AUTH_GITHUB_ID="your-github-client-id"
AUTH_GITHUB_SECRET="your-github-client-secret"

NEXTAUTH_URL="http://localhost:3000"
```

Generate a secure secret:

```sh
openssl rand -base64 32
```

### Notes

- Never commit `.env.local`
- Use different credentials per environment
- `NEXTAUTH_URL` must match your OAuth provider config

---

## 3. Create Auth Configuration (`src/auth.ts`)

Define your providers and export helpers.

```ts
import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import GitHub from 'next-auth/providers/github';

export const {
  handlers,
  auth,
  signIn,
  signOut
} = NextAuth({
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID!,
      clientSecret: process.env.AUTH_GITHUB_SECRET!,
    }),
  ],
});
```

### Notes

- This uses JWT-based sessions by default
- No database adapter is required for basic auth
- Add callbacks later if you need custom session data

---

## 4. Create Route Handler

Expose NextAuth handlers via the App Router:

```ts
// src/app/api/auth/[...nextauth]/route.ts
import { handlers } from '@/auth';

export const { GET, POST } = handlers;
```

---

## 5. Protect Routes with Middleware

Apply authentication checks using middleware.

```ts
// src/middleware.ts
export { auth as middleware } from '@/auth';

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)'
  ],
};
```

### Important

- This matcher protects **all routes by default**
- Adjust if you need public pages (e.g. landing pages)
- Middleware enforces authentication, not authorization

---

## 6. Use Session Data in the App

### Server Components

```ts
import { auth } from '@/auth';

const session = await auth();
```

### Client Components

Use `useSession` when client-side access is required.

Avoid making components client-only just to read session data if server access suffices.

---

## Completion Criteria

This workflow is complete when:

- Users can sign in with Google and GitHub
- Sessions persist across requests
- Protected routes redirect unauthenticated users
- No secrets are exposed client-side
- Public vs protected routes are clearly defined
