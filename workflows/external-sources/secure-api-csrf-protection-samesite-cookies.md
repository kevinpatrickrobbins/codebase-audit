---
description: Prevent CSRF attacks by combining SameSite cookies, CSRF tokens, and origin validation for state-changing requests.
---

## Mission

Protect server-side endpoints from **Cross-Site Request Forgery (CSRF)** attacks by enforcing multiple, layered defenses.

This workflow applies to applications that rely on **cookie-based authentication**.

---

## Core Principle

CSRF attacks exploit the fact that browsers automatically attach cookies to cross-site requests.

Protection requires ensuring that **only intentional, same-site requests can cause state changes**.

No single technique is sufficient on its own.

---

## 1. Use SameSite Cookies (Baseline Defense)

Set authentication cookies with an appropriate `SameSite` attribute.

```ts
response.headers.set(
  'Set-Cookie',
  'token=abc; HttpOnly; Secure; SameSite=Lax'
);
```

### Guidance

- `SameSite=Lax`  
  - Recommended default
  - Allows top-level navigations (e.g. OAuth redirects)
  - Blocks most CSRF attacks

- `SameSite=Strict`  
  - Strongest protection
  - Can break legitimate cross-site flows
  - Use only when you fully control navigation patterns

Always use:
- `HttpOnly`
- `Secure` (in production)

---

## 2. Generate and Store CSRF Tokens

Generate a cryptographically strong token on the server:

```ts
import { randomBytes } from 'crypto';

export function generateCSRFToken() {
  return randomBytes(32).toString('hex');
}
```

### Token Storage

Store the token:
- In the user session
- Or in a signed, HttpOnly cookie

Do **not** store CSRF tokens in localStorage.

---

## 3. Send CSRF Token with State-Changing Requests

For requests that modify state (`POST`, `PUT`, `PATCH`, `DELETE`):

- Include the CSRF token in:
  - A custom header (e.g. `X-CSRF-Token`)
  - Or the request body

Example (client-side):

```ts
fetch('/api/update', {
  method: 'POST',
  headers: {
    'X-CSRF-Token': csrfToken,
  },
  body: JSON.stringify(data),
});
```

---

## 4. Validate CSRF Token Server-Side

On the server:

- Retrieve the expected token (session or cookie)
- Compare it to the token sent with the request
- Reject the request if missing or mismatched

Token validation MUST occur **before** any state change.

---

## 5. Validate Origin for State-Changing Requests

For additional protection, validate the `Origin` header.

```ts
const origin = request.headers.get('origin');

if (!origin || !allowedOrigins.includes(origin)) {
  return Response.json({ error: 'Invalid origin' }, { status: 403 });
}
```

### Important Notes

- Apply origin checks **only** to state-changing requests
- Do not use `*` in production
- Origin validation supplements — it does not replace — CSRF tokens

---

## 6. Defense-in-Depth Summary

Use **all applicable layers**:

- SameSite cookies (baseline)
- CSRF tokens (explicit intent)
- Origin validation (context verification)

Each layer compensates for the limitations of the others.

---

## Completion Criteria

This workflow is complete when:

- Auth cookies use appropriate SameSite settings
- CSRF tokens are generated, stored, and validated correctly
- Origin checks are enforced for state-changing requests
- State changes are impossible without explicit user intent
