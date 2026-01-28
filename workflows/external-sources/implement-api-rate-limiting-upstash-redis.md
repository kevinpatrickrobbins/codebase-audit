---
description: Protect APIs from abuse by implementing server-side rate limiting using Upstash Redis.
---

## Mission

Apply **server-enforced rate limiting** to API routes to protect infrastructure from abuse, accidental overload, and denial-of-service patterns.

Rate limiting is a **protective control**, not an authorization mechanism.

---

## Trust Boundaries (Important)

- **Authoritative enforcement:** Server-side rate limit checks
- **Non-authoritative signals:** Client identity claims, UI behaviour

Passing a rate limit check does **not** imply the request is authorized — it only means it is not abusive.

---

## 1. Install Dependencies

Install the required Upstash packages:

```sh
npm install @upstash/ratelimit @upstash/redis
```

---

## 2. Configure Redis and Ratelimiter

Create a shared rate limiter instance.

```ts
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

export const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, '10 s'),
});
```

Notes:
- Sliding windows are a good general-purpose default
- Limits should be tuned per endpoint

---

## 3. Choose a Rate Limit Key (Critical)

Decide **what you are limiting**.

Common strategies:
- IP address (coarse, but simple)
- Authenticated user ID
- API token
- Composite key (e.g. `userId:route`)

Avoid ambiguous or spoofable identifiers.

### Example: IP-based key (with caution)

```ts
function getRequestIP(req: Request) {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    ?? 'unknown';
}
```

Only trust forwarded headers if you control the proxy.

---

## 4. Apply Rate Limiting to Routes

Apply the limiter **early** in request handling.

```ts
const key = getRequestIP(request);
const { success } = await ratelimit.limit(key);

if (!success) {
  return Response.json(
    { error: 'Too many requests' },
    { status: 429 }
  );
}
```

Notes:
- Rate limit before expensive work
- Return `429 Too Many Requests`
- Do not leak internal details in error responses

---

## 5. Per-Endpoint Limits (Recommended)

Different routes require different limits.

Examples:
- Auth endpoints: very strict
- Read-heavy APIs: higher thresholds
- Write or mutation endpoints: conservative limits

Create multiple limiters if needed.

---

## 6. Logging & Observability

Rate limiting should be visible.

At minimum:
- Log rate limit violations
- Track frequency and affected routes

This data informs tuning and detects abuse patterns.

---

## 7. Tuning & Maintenance

Rate limits are not static.

Revisit when:
- Traffic patterns change
- Legitimate users are blocked
- Abuse patterns emerge

Prefer adjusting limits over disabling enforcement.

---

## Completion Criteria

This workflow is complete when:

- API routes are protected by server-side rate limits
- Rate limit keys are explicit and intentional
- Violations return correct HTTP responses
- Limits are observable and adjustable
