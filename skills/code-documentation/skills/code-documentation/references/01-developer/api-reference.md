# Write API reference documentation

API reference is pure **Reference mode**: a dry, complete, accurate description of the machinery, structured like the API itself. No teaching, no opinion, no narrative path. The reader is a working developer who knows what they want and needs the exact fact — a parameter type, a status code, an error shape. Tutorials and "getting started" belong in `sdk-and-integration.md`; the *why* belongs in `system-and-component.md`. Keep this document a lookup surface.

## Contents

- [Generated from spec vs hand-written](#generated-from-spec-vs-hand-written)
- [Per-endpoint structure (the universal block)](#per-endpoint-structure-the-universal-block)
- [REST via OpenAPI 3.1](#rest-via-openapi-31)
- [GraphQL via SDL / introspection](#graphql-via-sdl--introspection)
- [gRPC via protobuf](#grpc-via-protobuf)
- [Event / async APIs via AsyncAPI](#event--async-apis-via-asyncapi)
- [Error-code reference tables](#error-code-reference-tables)
- [Authentication docs](#authentication-docs)
- [Pagination, rate limits, versioning](#pagination-rate-limits-versioning)
- [Rendering tools](#rendering-tools)
- [Templates](#templates)

## Generated from spec vs hand-written

**Prefer generated. Generate from the spec wherever the spec exists** — the spec (OpenAPI / SDL / `.proto` / AsyncAPI) is the single source of truth, lives next to the code, and is the contract the server enforces. A hand-typed signature drifts the moment someone edits a handler; a generated one cannot.

| Decide | Generate from spec | Hand-write |
|---|---|---|
| Endpoint signatures, params, schemas, status codes | ✅ always | ❌ — drifts |
| Field types, enums, defaults, required-ness | ✅ always | ❌ — drifts |
| Error response *shapes* | ✅ from `components.responses` | — |
| Error *meaning / when it fires / remediation* | partial (from `description`) | ✅ enrich here |
| Auth flows, scopes, obtaining credentials | — | ✅ |
| Pagination / rate-limit / versioning conventions | — | ✅ (cross-cutting) |
| Worked example requests + real response bodies | seed from `examples` | ✅ verify against a real call |

Rule: **the spec owns the structure; you own the prose around it.** Where a generator emits the table, do not retype it — render the spec. Where the generator emits an empty `description`, fill it in the spec file (`description:`, `x-` fields), not in a parallel Markdown doc that will drift. The spec is the doc; the renderer is the presentation.

If there is no spec, write one (or annotate the code so a spec is generated) before writing prose — see [Rendering tools](#rendering-tools) and `source-of-truth.md`. A reference written by reading handler code by hand is the last resort, and every signature in it must be pasted from the code, never inferred.

## Per-endpoint structure (the universal block)

Every operation — REST path, GraphQL field, gRPC method, async channel — documents the same nine facts, in this order. Generators emit most of it; you verify it.

1. **Name + summary** — the operation id and a one-line "what it does" (verb + object).
2. **Method + address** — HTTP method + path / GraphQL `Query.field` / `service.Method` / channel + operation.
3. **Authentication & scopes** — what credential, which scopes/roles.
4. **Parameters** — path, query, header, body; each with **name · type · required · default · constraints · description**.
5. **Request body schema** — fields, types, required, nested shapes (link to a shared schema, don't inline-duplicate).
6. **Response schema** — per success status; the shape of the returned object.
7. **Status codes** — every code the operation returns and what each means here.
8. **Errors** — the error codes specific to this operation (link to the global [error table](#error-code-reference-tables)).
9. **Example** — one **real, tested** request and its **real** response body. Run it; paste verbatim. Never invent a response.

Keep it scannable: tables for params and status codes, fenced blocks for request/response. No prose paragraphs explaining *why* the endpoint exists — that is Explanation, not Reference.

## REST via OpenAPI 3.1

OpenAPI 3.1 is the source of truth for REST. It is a full superset of JSON Schema 2020-12, so request/response schemas, `examples`, and `webhooks` (top-level in 3.1) all live in one document. Generate the rendered reference from it; never maintain a parallel hand-written endpoint list.

- One operation = one `paths.<path>.<method>` object. Its `operationId`, `summary`, `parameters`, `requestBody`, `responses`, and `security` map 1:1 onto the [universal block](#per-endpoint-structure-the-universal-block).
- Put reusable schemas in `components.schemas` and `$ref` them — that is single-source-of-truth at the spec level.
- Use `components.responses` for shared error responses (`401`, `429`) so every operation references one definition.
- Fill `description`, `example`/`examples`, `default`, and constraint keywords (`minimum`, `enum`, `format`) **in the spec** — the renderer surfaces them.
- 3.1 specifics: use `type: ["string", "null"]` (JSON Schema nullable), not the removed `nullable: true`; declare top-level `webhooks` for inbound callbacks; `license.identifier` takes an SPDX id.

See the [OpenAPI path snippet template](#template-a--openapi-31-path-snippet) below.

## GraphQL via SDL / introspection

GraphQL is self-documenting: the schema *is* the reference. Generate docs from the SDL (`.graphql`) or from an introspection query against a running server; never hand-maintain a type list.

- Document **types, fields, arguments, enums, inputs, interfaces, unions** — each carries a `"""docstring"""` in SDL. Write the prose there; the generator surfaces it.
- A "single endpoint" API still has per-operation reference: each **`Query` / `Mutation` / `Subscription` root field** is an operation and gets the universal block (args = parameters, return type = response schema).
- GraphQL has no HTTP status taxonomy for business errors — document the **`errors[]` array** and your `extensions.code` values in the [error table](#error-code-reference-tables) instead.
- Introspection-based generation: disable introspection in production but run it in CI against a dev server to regenerate docs.

```graphql
type Query {
  """
  Fetch a single order by id. Returns null if no order matches or the
  caller's organization does not own it (no error is raised for tenant misses).
  """
  order(
    "Order id, e.g. `ord_3a9f`. Tenant-scoped to the caller." id: ID!
  ): Order
}
```

## gRPC via protobuf

The `.proto` file is the contract and the source of truth. Generate the reference from it (`protoc-gen-doc`, Buf) — method signatures, message fields, field numbers, and enums come straight from the descriptor.

- Each `rpc` is an operation: document its **request message, response message, streaming kind** (unary / server-stream / client-stream / bidi), and the gRPC status codes it returns.
- Document message **fields by name, type, and field number**, plus `optional`/`repeated`/`oneof`. Field numbers are part of the wire contract — never renumber a released field.
- gRPC status codes (`OK`, `INVALID_ARGUMENT`, `NOT_FOUND`, `PERMISSION_DENIED`, `UNAUTHENTICATED`, `RESOURCE_EXHAUSTED`, `UNAVAILABLE`, …) replace HTTP codes — map them in the [error table](#error-code-reference-tables).
- Write prose as `//` leading comments on services, methods, and fields; the generator extracts them.

```protobuf
service Orders {
  // Returns the order identified by `id`, scoped to the caller's org.
  // PERMISSION_DENIED if the order belongs to another org; NOT_FOUND if it does not exist.
  rpc GetOrder(GetOrderRequest) returns (Order);
}

message GetOrderRequest {
  string id = 1; // Order id, e.g. "ord_3a9f". Required.
}
```

## Event / async APIs via AsyncAPI

For webhooks, message queues, Kafka/AMQP/MQTT/WebSocket streams, the source of truth is an **AsyncAPI 3.x** document. It mirrors OpenAPI but for messages: `channels`, `operations` (with `action: send | receive`), `messages`, and `components.schemas` (JSON Schema, shareable with the REST spec).

- Document each **channel** (the address/topic) and each **operation** (`send` = you publish, `receive` = consumer subscribes), from the *application's* point of view — state the perspective explicitly so a reader knows their direction.
- Document the **message payload schema**, headers, `messageId`, and `correlationId` per message.
- For webhooks specifically, also state: delivery transport (HTTP POST), retry/backoff policy, **signature verification** (link to the auth section), and at-least-once vs exactly-once delivery semantics.
- Cross-link the payload schema to the REST `components.schemas` entry rather than duplicating the object definition.

```yaml
# asyncapi.yaml (3.x) — one channel + receive operation
channels:
  orderCreated:
    address: order.created
    messages:
      OrderCreated:
        $ref: '#/components/messages/OrderCreated'
operations:
  onOrderCreated:
    action: receive          # the consumer receives this event
    channel:
      $ref: '#/channels/orderCreated'
    summary: Emitted once when an order is created. At-least-once; dedupe on `id`.
```

## Error-code reference tables

Errors are reference data: list **every** error the API returns, with a stable machine code and exact remediation. One global table plus per-operation links beats scattering errors across endpoints.

Document, per error: the **stable string code** (not the HTTP number — codes survive transport changes), the transport status it travels with, what it means, and what the caller does about it.

| Code | HTTP | Meaning | Resolution |
|---|---|---|---|
| `invalid_request` | `400` | Request body failed schema validation. | Fix the field named in `errors[].field`; retry. |
| `unauthorized` | `401` | Missing or invalid credential. | Send a valid `Authorization: Bearer` token. |
| `insufficient_scope` | `403` | Token lacks the required scope. | Reissue the token with the scope named in `errors[].scope`. |
| `not_found` | `404` | Resource does not exist or is not visible to this tenant. | Verify the id; tenant misses also return `404` by design. |
| `rate_limited` | `429` | Rate limit exceeded. | Back off until the `Retry-After` header's value (seconds); see [rate limits](#pagination-rate-limits-versioning). |
| `internal_error` | `500` | Unexpected server fault. | Retry with backoff; if persistent, contact support with the `request_id`. |

Standardize the **error response envelope** once and link it from every operation:

```json
{
  "error": {
    "code": "insufficient_scope",
    "message": "Token lacks the orders:write scope.",
    "request_id": "req_8c2a1f",
    "errors": [{ "field": "scope", "scope": "orders:write" }]
  }
}
```

Generate this table from `components.responses` descriptions / gRPC status enums / GraphQL `extensions.code` constants where the toolchain allows — one source, not a hand-list that drifts from the server's actual codes.

## Authentication docs

Auth is reference, but a working developer needs enough to send a correct request. State, precisely:

- **Scheme** — `Bearer` token, API key (header vs query — prefer header), OAuth 2.0 flow (`authorization_code`, `client_credentials`), mTLS. Name the exact header: `Authorization: Bearer <token>`.
- **How to obtain a credential** — link to the console/dashboard or the token endpoint; do not inline secrets or real keys.
- **Scopes / roles** — the full table of scope strings and what each grants; per-operation, name the required scope in the universal block.
- **Token lifetime & refresh** — TTL, how to refresh, what a `401` vs `403` means (unauthenticated vs unauthorized).

In OpenAPI, define these in `components.securitySchemes` and reference per-operation `security` — generate the auth matrix from it.

```yaml
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
    oauth2:
      type: oauth2
      flows:
        clientCredentials:
          tokenUrl: https://auth.acme.dev/oauth/token
          scopes:
            orders:read: Read orders
            orders:write: Create and modify orders
```

Never paste a real token, key, or secret. Use an obvious placeholder (`<token>`, `sk_test_…`) and say where the real one comes from.

## Pagination, rate limits, versioning

Cross-cutting conventions are reference data documented **once** and cross-linked from every operation — never restated per endpoint.

- **Pagination.** State the strategy and the exact params. Prefer **cursor** for stable large sets; offset only for small, static sets. Document the request params (`limit`, `cursor`), the response envelope (`data[]`, `next_cursor`, `has_more`), and the page-size cap.

  ```json
  { "data": [ /* … */ ], "next_cursor": "eyJpZCI6...", "has_more": true }
  ```

- **Rate limits.** Document the limit, the window, and the **exact response headers** the server sends: `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` (IETF draft) or the `X-RateLimit-*` variant your server emits — name the ones it actually sends. State the `429` body (links to the [error table](#error-code-reference-tables)) and that `Retry-After` is in seconds.

- **Versioning.** State the scheme and how the client selects a version: URL path (`/v2/orders`), header (`Accept: application/vnd.acme.v2+json`), or date pin (`Acme-Version: 2026-06-01`). State the deprecation policy and the `Deprecation` / `Sunset` response headers. Keep `version` in this doc's frontmatter aligned with the spec's `info.version`.

## Rendering tools

Pick a renderer that consumes the spec directly so the published reference regenerates from source on every build.

| Tool | Spec | Notes |
|---|---|---|
| **Redoc / Redocly** | OpenAPI 3.x | Three-pane, clean default; `redocly build-docs` for static HTML; lint with `redocly lint`. |
| **Scalar** | OpenAPI 3.x | Modern UI, built-in API client/try-it; embeds in most site generators. |
| **Swagger UI** | OpenAPI 3.x | Ubiquitous, interactive "try it out"; heavier; good for internal/dev portals. |
| **Mintlify** | OpenAPI 3.x + MDX | Generates a page per operation from the spec; pairs generated reference with hand-written guides. |
| **GraphQL** | SDL / introspection | Apollo Studio, GraphiQL, `spectaql`, `magidoc` for static docs. |
| **gRPC** | `.proto` | `protoc-gen-doc`, Buf (`buf generate`) for HTML/Markdown. |
| **AsyncAPI** | AsyncAPI 3.x | AsyncAPI Generator (`@asyncapi/cli generate`) → HTML/Markdown. |

Wire spec generation + lint + render into CI so a merged handler change fails the build if the spec drifts (`linting-and-ci.md`). For `--site` targets, follow `generators-and-sites.md`; for **`--site volume`**, the rendered reference is a `volume:doc-page` per operation — no "Edit on GitHub" footer, follow-ups are Airtable tickets, never GitHub Issues/PRs.

## Templates

### Template A — OpenAPI 3.1 path snippet

Generate the rendered reference from this; it carries the whole universal block. Copy, replace values, keep `$ref`s to shared schemas.

```yaml
paths:
  /orders/{orderId}:
    get:
      operationId: getOrder
      summary: Retrieve an order
      description: Returns a single order owned by the caller's organization.
      tags: [Orders]
      security:
        - bearerAuth: []        # requires the orders:read scope
      parameters:
        - name: orderId
          in: path
          required: true
          description: Order id, e.g. `ord_3a9f`.
          schema: { type: string, pattern: '^ord_[a-z0-9]+$' }
        - name: include
          in: query
          required: false
          description: Comma-separated relations to expand.
          schema: { type: string, enum: [items, customer], default: items }
      responses:
        '200':
          description: The requested order.
          content:
            application/json:
              schema: { $ref: '#/components/schemas/Order' }
              examples:
                default:
                  value:
                    id: ord_3a9f
                    status: paid
                    total: 4200
                    currency: usd
        '401': { $ref: '#/components/responses/Unauthorized' }
        '403': { $ref: '#/components/responses/InsufficientScope' }
        '404': { $ref: '#/components/responses/NotFound' }
        '429': { $ref: '#/components/responses/RateLimited' }
components:
  schemas:
    Order:
      type: object
      required: [id, status, total, currency]
      properties:
        id:       { type: string, example: ord_3a9f }
        status:   { type: string, enum: [pending, paid, refunded] }
        total:    { type: integer, description: Amount in minor units (cents). }
        currency: { type: string, description: ISO 4217 code, lowercase. }
        notes:    { type: [string, 'null'], description: Optional free text. }
```

### Template B — hand-written endpoint reference block

Use only when no spec exists or the renderer cannot emit a needed view. Every value must be **read from the code or a real run** — paste, never infer. Replace the example block with a verbatim capture from an actual call.

```markdown
## `GET /orders/{orderId}` — Retrieve an order

Returns a single order owned by the caller's organization.

**Authentication:** `Authorization: Bearer <token>` · scope `orders:read`

### Path parameters

| Name | Type | Required | Description |
|---|---|---|---|
| `orderId` | string | yes | Order id, e.g. `ord_3a9f`. Pattern `^ord_[a-z0-9]+$`. |

### Query parameters

| Name | Type | Required | Default | Description |
|---|---|---|---|---|
| `include` | string (enum) | no | `items` | Relations to expand: `items`, `customer`. |

### Response — `200 OK`

| Field | Type | Description |
|---|---|---|
| `id` | string | Order id. |
| `status` | string (enum) | `pending` · `paid` · `refunded`. |
| `total` | integer | Amount in minor units (cents). |
| `currency` | string | ISO 4217 code, lowercase. |
| `notes` | string \| null | Optional free text. |

### Status codes

| Code | When |
|---|---|
| `200` | Order found and returned. |
| `401` | Missing or invalid token (`unauthorized`). |
| `403` | Token lacks `orders:read` (`insufficient_scope`). |
| `404` | No such order, or not visible to this tenant (`not_found`). |
| `429` | Rate limit exceeded (`rate_limited`). |

### Errors

See the [error reference](#error-code-reference-tables) for the response envelope and remediation.

### Example

\`\`\`bash
curl https://api.acme.dev/v2/orders/ord_3a9f \
  -H "Authorization: Bearer <token>"
\`\`\`

\`\`\`json
{ "id": "ord_3a9f", "status": "paid", "total": 4200, "currency": "usd", "notes": null }
\`\`\`
```

> If the example response cannot be captured because the API is not reachable, emit an explicit placeholder naming the call to run — never invent a response body. See the Output Contract in `quality-bar.md`.
