# Existing-project gap audit

How to perform Mode B of `kickstart` — auditing an existing project's contracts, identifying gaps, and drafting the missing ones.

The goal is **gap detection**, not rewriting. Existing contracts may have hidden context (decisions made, paths not taken, edge cases learned the hard way) that you'd erase by rewriting. Touch only what's missing or explicitly flagged for revision.

---

## Phase 1 — Inventory existing contracts

Find every architecture-style doc in the repo. Common locations:

- `docs/architecture/`
- `docs/`
- `architecture/`
- `design/`
- `rfcs/`
- `adrs/` or `decisions/`
- README files at top level and in major folders
- `CONTRIBUTING.md`, `ARCHITECTURE.md`, `DESIGN.md`

For each doc:
1. **Read it.** Don't just look at the filename.
2. **Classify it.** Map it against the dimensions in `contract-dimensions.md`. A doc called `auth.md` probably maps to `02-system/authentication.md`; a doc called `db.md` probably maps to `03-data/data-model.md`.
3. **Assess quality:**
   - **✅ Complete** — covers the dimension well; nothing major missing
   - **⚠ Stub** — exists but thin (under ~100 lines, or only covers happy path, or lots of TODO markers)
   - **⚠ Outdated** — claims that don't match the current code (file paths that no longer exist, libraries that have been replaced, etc.)

Build a quick mental map. You don't need to write it down formally yet — Phase 3 is where you produce the gap report.

---

## Phase 2 — Inventory the codebase

You can't identify gaps without knowing what the project *is*. Skim:

- **Package manifest** (`package.json`, `Cargo.toml`, `pyproject.toml`, `go.mod`, etc.) — what's the language, primary framework, key dependencies?
- **Top-level folder structure** — apps? services? packages? monorepo or single repo?
- **Deployment config** (`wrangler.toml`, `vercel.json`, `Dockerfile`, `.github/workflows/`, `fly.toml`) — what's the hosting story?
- **Database schema / migrations** — relational? schemaless? multi-tenant?
- **Auth-related code** — search for `authentication`, `session`, `jwt`, `oauth`, `workos`, `clerk`, `auth0`, `passport` — what's the auth model?
- **The main entry points** (`index.ts`, `main.py`, `server.ts`, `app.tsx`) — what does the system actually do at runtime?

Answer the same questions Mode A asks the user, but from evidence:

- What is this product?
- Who is it for?
- What's the core action?
- Single-tenant or multi-tenant?
- Public web, admin tool, API, native, etc.?
- What's the locked stack?
- Any obvious regulatory scope (payment forms → PCI, health terms → HIPAA, GDPR cookie banners → privacy)?

You're triangulating the *real* product from code, even if the docs say something else.

---

## Phase 3 — Compare against the dimensions menu

Open `contract-dimensions.md`. Walk through each tier:

For each contract on the menu:
1. **Does it apply to this project?** (per the "Include when:" guidance)
2. **If yes, does it exist?**
3. **If it exists, what's its quality status?**

Produce a gap report. The shape:

```markdown
## Contract gap audit — {Project name}

**Audited:** YYYY-MM-DD

### Existing contracts (kept as-is)

| Contract | Path | Status |
|---|---|---|
| 01-product/definition.md | docs/architecture/01-product/definition.md | ✅ Complete |
| 02-system/system-architecture.md | docs/architecture/02-system/system-architecture.md | ✅ Complete |
| 02-system/security.md | docs/architecture/02-system/security.md | ⚠ Stub — only covers HTTPS + secrets; no threat model |
| 03-data/data-model.md | docs/architecture/03-data/data-model.md | ⚠ Outdated — references old `users` table that's now `accounts` |

### Missing contracts (gaps to draft)

| Contract | Why it applies | Priority |
|---|---|---|
| 02-system/multi-tenancy.md | Project is multi-tenant (evidence: tenant_id column on most tables; subdomain routing in middleware.ts) | high |
| 02-system/authentication.md | Auth code exists in `services/auth/`; no contract | high |
| 02-system/observability.md | Sentry is wired but logging/metric conventions undocumented | medium |
| 09-public-site/accessibility.md | Public marketing site at `apps/marketing/` | medium |
| compliance/privacy.md | Project collects user email + behavioral data; no privacy doc | high |
| operations/cost.md | Runs on Cloudflare Workers + Neon (pay-per-use); no cost contract | low |

### Out of scope (correctly skipped)

These dimensions don't apply to this project:
- 02-system/billing-and-subscriptions.md — project is free-tier-only / internal
- compliance/hipaa.md — no PHI
- compliance/pci-dss.md — uses Stripe Elements; cardholder data never touches the system

### Recommendations

- **Highest-leverage drafts:** multi-tenancy.md, authentication.md, privacy.md — these are foundational and missing.
- **Stub upgrades** (only if explicitly requested): security.md needs a threat model section; data-model.md needs the table rename reflected.
- **Open question for the user:** what regulatory scope have I missed? I see only operational data being collected; if there's an unstated compliance ask (SOC 2 prep, etc.), surface it now.
```

Present this report to the user. Confirm scope before drafting.

---

## Phase 4 — Draft the gaps

Once the user has confirmed which contracts to draft:

1. **Apply the order from SKILL.md Step 4.** Foundation before layers that depend on it.
2. **Pull facts from the code, not the air.** A gap-fill contract has the advantage of an existing system — read the actual handlers, schemas, configs, and write a contract that matches reality.
3. **Mark each draft `⚠ Draft — Unreviewed`** as in Mode A, with a review ticket reference.
4. **Cross-reference existing contracts.** Don't duplicate content; point at it. If `system-architecture.md` already exists, your new `multi-tenancy.md` cross-refs it instead of re-explaining the system.
5. **Flag contradictions inline.** If you find that an existing contract contradicts current code, note it in the new draft (`**OPEN:** existing-contract.md §3 says X, but code in handler.ts does Y — clarify which is correct`). Don't silently rewrite the older doc.

---

## Detection heuristics

Patterns that signal a specific contract should exist:

| Signal | Contract that should exist |
|---|---|
| `tenant_id` columns; subdomain extraction in middleware; per-tenant scoped queries | `02-system/multi-tenancy.md` |
| Auth provider in deps (workos, clerk, auth0, supabase-auth, lucia, passport); session/JWT code | `02-system/authentication.md` |
| Role enum; permission checks in handlers; `requires_role` decorators | `02-system/permissions-and-rbac.md` |
| HTTP routes; OpenAPI spec; GraphQL schema | `02-system/api-design-conventions.md` |
| Stripe / Paddle / Lemon Squeezy in deps; subscription tables; webhook handlers | `02-system/billing-and-subscriptions.md` |
| Custom domain table; CF for SaaS / Vercel custom domains API; DNS validation code | `02-system/custom-domains.md` |
| Rate limit middleware; Durable Object rate limiters; Redis token buckets | `02-system/rate-limiting.md` |
| CDN config; cache headers; `revalidate:` options; in-memory caches | `02-system/cache-strategy.md` |
| Queue consumers; Sidekiq/BullMQ/Cloudflare Queues; cron jobs | `02-system/background-jobs.md` |
| `migrations/` folder with versioned SQL files | `02-system/migration-system.md` |
| File upload endpoints; S3/R2 SDK; image-variant URLs; signed URLs | `03-data/asset-pipeline.md` |
| Sentry / Datadog / OpenTelemetry / structured logging library in deps | `02-system/observability.md` |
| `<meta>` tags, sitemap.xml generation, og:image generation | `09-public-site/seo-metadata.md` |
| ARIA attributes throughout the UI; axe-core in deps; accessibility tests | `09-public-site/accessibility.md` |
| i18n library (next-intl, react-intl, i18next); locale subpaths | `06-product/i18n.md` |
| Privacy policy page; cookie banner; data export endpoints | `compliance/privacy.md` |
| HIPAA-related deps; PHI-adjacent tables (patient, diagnosis, prescription); BAA references | `compliance/hipaa.md` |
| PCI-related code (raw card data — rare); merchant onboarding | `compliance/pci-dss.md` |
| Module / plugin system (modules folder, ModuleDefinition interface) | `10-modules/module-surface-contract.md` |

When you spot the signal but the contract is missing, flag it as a gap in Phase 3's report.

---

## Common pitfalls

- **Mistaking a README for a contract.** A README is a "how to get started" doc; a contract is a "how this is designed" doc. They sometimes overlap but aren't substitutes. If `README.md` has architecture content, treat it as a source for drafting a real contract, not as the contract itself.
- **Confusing API docs (OpenAPI/Swagger) with API conventions.** OpenAPI specifies *what* the API does; `api-design-conventions.md` specifies the *patterns* it follows (URL shape, error format, versioning policy). Both are useful; they're not the same.
- **Treating ADRs as contracts.** ADRs are decision records — point-in-time records of a choice. Contracts are living specs. An ADR might say "we chose Postgres" (and is permanent); the contract `data-model.md` describes how Postgres is used (and evolves).
- **Auto-drafting a contract that already exists in a different name.** Search before drafting. `auth.md`, `authentication.md`, `identity.md`, and `users.md` may all be the same contract under different names.
- **Imposing the canonical folder structure on a project that has its own working layout.** If `docs/design/` is where contracts live in this project, draft new ones there. Don't move existing ones to `docs/architecture/` unless explicitly asked.

---

## When the existing project has zero contracts

If you find a substantial codebase with no `docs/architecture/` and no equivalent:

1. Skip Phase 1 (nothing to inventory).
2. Phase 2 (codebase inventory) becomes the foundation — this is now effectively Mode A, but with the *project* already existing as ground truth instead of being something the user describes.
3. Present a Phase-3-style gap report listing the *full* recommended contract set as gaps.
4. Confirm scope with the user. Be especially careful about ordering — you'll want to draft `01-product/definition.md` first by *reading* the codebase and proposing your understanding of what the product is back to the user for confirmation. They'll likely correct you on intent.

This is the highest-leverage form of the skill: an existing project with no docs gets a complete contract suite that captures what's already true.
