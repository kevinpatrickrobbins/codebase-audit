---
description: Track, debug, and monitor production errors and performance using Sentry in a Next.js application.
---

## Mission

Integrate **Sentry error tracking and basic performance monitoring** into a Next.js application to:

- Detect production errors
- Improve debugging with stack traces and context
- Gain limited visibility into runtime performance

This workflow focuses on **observability**, not incident response or alert policy design.

---

## 1. Install Sentry SDK

Install the official Next.js SDK:

```sh
npm install @sentry/nextjs
```

---

## 2. Initialize Sentry (Wizard)

Run the setup wizard:

```sh
npx @sentry/wizard@latest -i nextjs
```

This will:
- Create `sentry.client.config.ts`
- Create `sentry.server.config.ts`
- Update `next.config.js`
- Configure source map upload (optional)

Review the generated files — do not treat them as opaque.

---

## 3. Configure Environment Variables

Add environment variables to `.env.local`:

```bash
NEXT_PUBLIC_SENTRY_DSN=https://xxx@sentry.io/xxx
SENTRY_AUTH_TOKEN=your-auth-token
```

### Environment Separation (Important)

Ensure environments are clearly separated:

- Use different Sentry projects for:
  - development
  - staging
  - production
- Or explicitly set `environment` in config:

```ts
Sentry.init({
  environment: process.env.NODE_ENV,
});
```

Avoid sending development noise to production dashboards.

---

## 4. Verify Error Capture (Test Only)

Create a **temporary test route** to confirm error reporting.

```tsx
// app/test-error/page.tsx
'use client';

export default function TestError() {
  return (
    <button
      onClick={() => {
        throw new Error('Sentry Test Error');
      }}
    >
      Trigger Error
    </button>
  );
}
```

### Notes

- Use this only to validate setup
- Remove or guard this route after testing
- Do not rely on client-thrown errors as a monitoring strategy

---

## 5. Capture User Context (Use Carefully)

Attach user context **only when appropriate**.

```ts
import * as Sentry from '@sentry/nextjs';

Sentry.setUser({
  id: user.id,
});
```

### Guidance

- Avoid sending unnecessary PII (email, names) unless required
- Consider privacy and regulatory requirements (GDPR, PIPEDA, etc.)
- Clear user context on logout

User context improves debugging but increases sensitivity.

---

## 6. Configure Performance Monitoring (Optional)

Sentry can capture transactions and Web Vitals.

```ts
Sentry.init({
  tracesSampleRate: 0.1, // 10% sampling
});
```

### Notes

- Sampling directly affects cost
- Start low and increase only if needed
- Performance traces are not a replacement for dedicated metrics tools

---

## 7. Operational Enhancements (Optional)

- Enable source maps for readable stack traces
- Create releases to correlate errors with deployments
- Configure alerts for:
  - New issues
  - Error rate spikes
- Filter known noise (e.g. browser extensions)

Add these incrementally.

---

## Completion Criteria

This workflow is complete when:

- Errors from production appear in Sentry
- Stack traces resolve to source code
- Environment separation is correct
- Performance sampling is intentional
- Sensitive data is not leaking unintentionally
