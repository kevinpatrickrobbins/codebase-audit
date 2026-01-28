---
description: Set up minimal role-based access control (RBAC) with server-side enforcement and UI gating.
---

## Mission

Implement RBAC so that **authorization is enforced on the server** and optionally reflected in the UI.

### Trust Boundaries (Critical)

- **Server-side checks are authoritative.** Every protected action or route MUST enforce authorization server-side.
- **UI checks are non-authoritative.** Conditional UI is for usability, not security.

---

## 1. Define Roles (Schema)

Use an enum for type safety and a stable set of roles.

```prisma
enum Role {
  USER
  ADMIN
  MODERATOR
}
```

If your user model includes role:

```prisma
model User {
  id    String @id @default(cuid())
  role  Role   @default(USER)
}
```

---

## 2. Ensure Role Is Present in Session / Auth Context

Whatever auth system you use, ensure the server can reliably access `user.role`.

- Do not trust role claims from the client.
- Role must come from your database or a verified token.

---

## 3. Centralize Authorization Checks (Recommended Minimal Helper)

Avoid scattering `if (role !== ...)` everywhere.

Create a small helper that applies **default-deny**:

```ts
export function authorizeRole(userRole: string | undefined, allowed: string[]) {
  if (!userRole) return false;
  return allowed.includes(userRole);
}
```

---

## 4. Protect Routes / Server Actions (Authoritative)

Example route guard:

```ts
import { authorizeRole } from '@/lib/authz';

if (!authorizeRole(session?.user?.role, ['ADMIN'])) {
  return Response.json({ error: 'Forbidden' }, { status: 403 });
}
```

Notes:
- Prefer `403 Forbidden` for authenticated-but-not-authorized.
- Prefer `401 Unauthorized` for not authenticated (if applicable).

---

## 5. Protect Data Access (Often Required)

If a route loads privileged data, apply authorization **before** accessing or returning it.

Avoid patterns where you fetch everything and filter after.

---

## 6. Conditional UI (Non-Authoritative)

UI gating improves clarity and reduces confusion, but does not replace server checks.

```tsx
const isAdmin = session?.user?.role === 'ADMIN';

{isAdmin && <AdminPanel />}
```

---

## 7. Pro Tips (Keep It Minimal)

- Use enums for type safety and stable role names.
- Prefer default-deny: explicitly list allowed roles per action.
- If permissions become complex, consider moving from pure roles to capability checks (role → permissions map), but don’t overbuild early.
- Cache permissions only if profiling shows it’s necessary; correctness first.

---

## Completion Criteria

This workflow is complete when:

- Protected server routes/actions enforce authorization server-side
- UI gating reflects permissions for usability (optional)
- Role source is trusted (DB or verified token), not client-provided
