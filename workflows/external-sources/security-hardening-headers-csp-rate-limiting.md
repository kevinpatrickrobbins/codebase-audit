---
description: Apply baseline web security hardening using HTTP headers, CSP, and rate limiting in a Next.js application.
---

## Mission

Reduce exposure to common web attacks by applying **baseline security hardening**:

- Security headers
- Content Security Policy (CSP)
- Rate limiting

This workflow provides **defensive hygiene**, not complete security guarantees.

---

## Core Principle

Security hardening is **layered**.

No single header, policy, or limiter is sufficient on its own.  
Each measure reduces risk within its scope.

---

## 1. Add Security Headers (`next.config.js`)

Apply common security headers globally.

```js
module.exports = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
};
```

### Notes

- `X-Frame-Options` is legacy but still widely supported
- Prefer `frame-ancestors` in CSP for modern framing control
- Review headers when embedding content intentionally

---

## 2. Configure Content Security Policy (CSP)

Use middleware to generate a nonce and apply a CSP.

```ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');

  const cspHeader = `
    default-src 'self';
    script-src 'self' 'nonce-${nonce}' 'strict-dynamic';
    style-src 'self' 'nonce-${nonce}';
    img-src 'self' blob: data:;
    font-src 'self';
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    upgrade-insecure-requests;
  `
    .replace(/\s{2,}/g, ' ')
    .trim();

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  response.headers.set('Content-Security-Policy', cspHeader);
  return response;
}
```

---

## 3. Use the CSP Nonce in Scripts (Required)

Nonces must be applied to inline scripts.

Example:

```tsx
const nonce = headers().get('x-nonce');

<script nonce={nonce}>
  {/* inline script */}
</script>
```

If scripts do not include the nonce, they will be blocked.

---

## 4. Scope CSP Carefully

CSP can break legitimate functionality.

Recommended approach:
- Start with **report-only** mode in development
- Gradually tighten policies
- Explicitly allow required third-party sources

Avoid disabling CSP globally to “fix” breakage.

---

## 5. Rate Limiting (Important Caveat)

### Development-Only Example

```ts
const rateLimit = new Map();

export function checkRateLimit(ip: string, limit = 10) {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const record = rateLimit.get(ip) || {
    count: 0,
    resetTime: now + windowMs,
  };

  if (now > record.resetTime) {
    record.count = 1;
    record.resetTime = now + windowMs;
  } else {
    record.count++;
  }

  rateLimit.set(ip, record);
  return record.count <= limit;
}
```

⚠️ **This is NOT suitable for production**.

For production:
- Use Redis, Upstash, or edge-based rate limiting
- Ensure limits persist across instances

---

## 6. Dependency & Secret Hygiene

- Never commit `.env` files
- Rotate credentials periodically
- Run audits regularly:
  ```sh
  npm audit fix
  ```

---

## Completion Criteria

This workflow is complete when:

- Security headers are applied intentionally
- CSP is enforced and understood
- Nonces are generated and consumed correctly
- Rate limiting is appropriate for the environment
- No security control is providing a false sense of protection
