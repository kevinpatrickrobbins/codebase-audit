---
description: Generate TypeScript types from an OpenAPI/Swagger schema to improve type safety when working with APIs.
---

## Mission

Reduce API type drift and improve developer ergonomics by **generating TypeScript types directly from an OpenAPI schema**.

This workflow improves **compile-time safety and DX**, not runtime validation.

---

## Scope & Caveats

- Generated types reflect the schema, not necessarily real API behaviour
- They do **not** validate runtime responses
- API responses can still be incorrect, outdated, or malformed

Use generated types as a contract aid, not a guarantee.

---

## 1. Obtain the OpenAPI Schema

Most APIs expose an OpenAPI spec at one of:

- `/openapi.json`
- `/swagger.json`

You may:
- Use the URL directly
- Or download and version the schema locally

Ensure the schema version matches the API you are targeting.

---

## 2. Install `openapi-typescript`

Install as a development dependency:

```sh
npm install --save-dev openapi-typescript
```

---

## 3. Generate TypeScript Types

Generate types from the schema:

```sh
npx openapi-typescript https://api.example.com/openapi.json -o src/types/api.ts
```

This produces a typed representation of:

- Paths
- Methods
- Parameters
- Request bodies
- Responses

---

## 4. Use Generated Types in API Code

Import and reference the generated types directly:

```ts
import type { paths } from './types/api';

type UserResponse =
  paths['/users']['get']['responses']['200']['content']['application/json'];

async function getUsers(): Promise<UserResponse> {
  const res = await fetch('/api/users');
  return res.json();
}
```

This ensures your code stays aligned with the schema.

---

## 5. Regeneration Strategy

Do not regenerate blindly.

Recommended approaches:

- Regenerate when the API schema changes
- Add a script for consistency:

```json
{
  "scripts": {
    "generate:types": "openapi-typescript https://api.example.com/openapi.json -o src/types/api.ts"
  }
}
```

- Optionally run in CI to detect schema drift

Avoid unnecessary churn in generated files.

---

## 6. Versioning & Source Control

Common, valid approaches:

- ✅ Commit generated types to git for team consistency
- ❌ Do not edit generated files manually
- 📌 Document the schema source and version

Choose one approach and be consistent.

---

## 7. Alternatives & Architectural Choices

### `openapi-fetch`
- Adds a typed fetch wrapper
- Useful if you want request helpers

### tRPC (Different Model)
- End-to-end type safety
- No OpenAPI schema
- Requires server/client coupling

tRPC is not a generator replacement — it’s a different API architecture.

---

## Completion Criteria

This workflow is complete when:

- TypeScript types are generated from the correct schema
- API usage references generated types
- Regeneration strategy is documented
- The team understands the limits of compile-time safety
