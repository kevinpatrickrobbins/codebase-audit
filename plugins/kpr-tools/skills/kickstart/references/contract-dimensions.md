# Contract dimensions — the menu

The full catalogue of contracts to consider when drafting a project's `docs/architecture/` tree. Organized by category, with **"when to include"** guidance for each. Modeled on the dimensions covered by the shared codebase-audit skill — same map, different direction (forward-looking spec instead of audit).

Use this as a checklist when scoping a kickstart pass. Not every contract applies to every project — the point is to consciously include or exclude each one, not to write all of them.

---

## Folder convention

The recommended folder structure under `docs/architecture/`:

```
docs/architecture/
├── 01-product/              ← what the product is + roadmap
├── 02-system/               ← cross-cutting infrastructure contracts
├── 03-data/                 ← data model, schemas, asset pipeline
├── 04-design-system/        ← tokens, themes, grid (skip if no UI)
├── 05-components/           ← UI component contracts (only if you own a custom component library)
├── 06-primitives/           ← lower-level UI building blocks (only if 05-components/ exists)
├── 07-blueprints-and-presets/ ← preset content / templates (CMS and template-driven products only)
├── 08-admin/                ← admin/internal UI contracts
├── 09-public-site/          ← public-facing UI contracts (or 09-public-surface for non-web)
├── 10-features/             ← feature-domain contracts (complex workflows, state machines — see Tier 2)
├── 11-modules/              ← if the product has a plug-in module system
├── 12-integrations/         ← third-party service integrations
├── compliance/              ← privacy, sector-specific, regulatory
├── performance/             ← scalability, speed, cost-at-scale
├── operations/              ← DevOps, deployment, on-call
└── adr/                     ← Architecture Decision Records
```

Adjust the numbers / names to fit the project. The number prefixes are just for ordering; the structure is what matters. For a small project, collapse to fewer top-level folders (e.g. just `01-product/`, `02-system/`, `03-data/`, `adr/`).

---

## Tier 1 — Always include (any project)

These exist for almost every software project. If you find yourself excluding one, double-check.

### `01-product/definition.md`
**Always.** The one-source-of-truth for what this product is, who it serves, what it does, what it doesn't do. The doc every contract downstream references. Without this, the rest of the architecture has no anchor.

**Key sections:** the product in one paragraph; primary user persona(s); core actions the user performs; non-goals; success metrics; explicit comparison to nearby products (so future you remembers what made this *different*).

### `01-product/roadmap.md`
**Always.** Phased plan from now to v1 (or beyond). Each phase has a list of parent tickets. Updated as the project progresses.

**Key sections:** phase 1 / phase 2 / phase N with goals + parent tickets; current phase marker; deferred bucket (things explicitly punted past v1).

### `02-system/system-architecture.md`
**Always.** Top-level wiring: what processes / services / workers / databases exist, how they talk to each other, what hosts what. The "draw the boxes" doc.

**Key sections:** the box-and-arrow diagram (ASCII or mermaid); each service's purpose + hostname; data stores and their owners; the boundary between trusted and untrusted code.

### `02-system/security.md`
**Always.** Threat model + mitigations. Not "we use HTTPS" boilerplate — specific threats this product faces (account takeover, data leakage between users, supply-chain attacks, etc.) and how each is mitigated.

**Key sections:** assets being protected; threat actors and their capabilities; trust boundaries; secrets management; authentication-related threats (cross-ref `authentication.md` if it exists); incident response.

### `02-system/observability.md`
**Always.** Logging, metrics, tracing, alerting. What gets logged, where it goes, what triggers a page.

**Key sections:** structured logging schema; metric naming conventions; tracing setup (distributed or not); error reporting (Sentry/etc.); alerting policy and runbook pointers.

### `03-data/data-model.md`
**Almost always** (skip only if the project has no persistent state, e.g. a pure CLI tool that doesn't write files). Schema conventions, ID format, multi-tenancy hooks at the data layer, migration policy.

**Key sections:** ID format (ULID/UUID/etc.); timestamp conventions; soft-delete policy; tenant scoping pattern at the row level; JSON/JSONB column conventions; reserved column names.

### `adr/0001-{first-stack-decision}.md` (and onward)
**Always — one per major locked tech choice.** ADRs (Architecture Decision Records) capture *why* a decision was made, the alternatives considered, and the consequences. Without ADRs, future-you forgets why the stack is what it is and starts second-guessing it.

**Per-ADR sections:** context (what problem); decision (what you chose); alternatives considered (briefly, with why-rejected); consequences (good and bad); status (proposed / accepted / superseded by ADR-XXX).

Common kickstart ADRs:
- 0001 — hosting platform choice (e.g. "Cloudflare Workers for all compute")
- 0002 — database choice (e.g. "Postgres-only via Drizzle")
- 0003 — auth provider (e.g. "WorkOS AuthKit")
- 0004 — frontend framework (e.g. "Next.js 16 App Router")
- 0005 — package manager / monorepo tool

Write an ADR for any decision where, six months from now, someone might ask "why did we do it this way?"

---

## Tier 2 — Conditional contracts (include when applicable)

### `02-system/multi-tenancy.md`
**Include when:** the product hosts more than one customer/organization in shared infrastructure.
**Skip when:** single-tenant (self-hosted, one company's internal tool, one user's personal site).

Covers tenant resolution at request time, tenant context propagation, row-level isolation, reserved slugs, cross-tenant attack surface.

### `02-system/authentication.md`
**Include when:** the product has user accounts (even just for admins).
**Skip when:** purely public, no logins anywhere (rare).

Covers the auth provider integration, session model, token verification, dev-mode bypass, account recovery flows.

### `02-system/permissions-and-rbac.md`
**Include when:** multiple roles exist (admin/user, owner/editor/viewer, etc.).
**Skip when:** single role only.

Covers the role enum, permission format (`{resource}:{action}` is common), the role-permission lookup, how permissions are enforced at the API and UI layers, special platform-level roles.

### `02-system/api-design-conventions.md`
**Include when:** the product exposes an API (HTTP, GraphQL, RPC, etc.) — to any audience, internal or external.
**Skip when:** no API surface (rare for non-CLI projects).

Covers URL/path patterns, HTTP verb conventions, error response shape, pagination, versioning, deprecation policy.

### `02-system/billing-and-subscriptions.md`
**Include when:** the product charges money.
**Skip when:** free / internal / open-source-with-no-paid-tier.

Covers plan tiers, entitlements model, billing provider integration (Stripe/etc.), webhook handling, dunning, plan transitions, refund policy.

### `02-system/tenant-lifecycle.md`
**Include when:** multi-tenant AND tenants are provisioned/suspended/deleted via flows (not just one-off DB inserts).
**Skip when:** single-tenant or tenants are static.

Covers signup → seeding → plan transitions → suspension → deletion → reactivation → data export.

### `02-system/custom-domains.md`
**Include when:** tenants attach their own domain names to the product (BYO-domain SaaS).
**Skip when:** all customers use subdomains under the product's domain, or the product isn't web-served.

Covers DNS pattern, certificate provisioning, validation flow, removal mechanics.

### `02-system/rate-limiting.md`
**Include when:** the product has a public API surface, or any path where abuse could degrade service for others.
**Skip when:** internal-only with trusted callers.

Covers limit tiers, per-tenant vs per-IP, storage (Redis/Durable Objects/etc.), 429 response shape, allowlist policy.

### `02-system/cache-strategy.md`
**Include when:** the product caches anything significant — HTTP responses, computed views, lookup tables.
**Skip when:** stateless reads from a fast primary store cover all paths.

Covers cache tiers (CDN edge / app cache / DB cache), invalidation triggers, key naming, TTLs, stampede protection.

### `02-system/background-jobs.md`
**Include when:** async work happens — email sending, image processing, batch jobs, webhook fan-out.
**Skip when:** purely request/response.

Covers job queue choice (Cloudflare Queues / Sidekiq / etc.), retry policy, dead-letter handling, idempotency, scheduling (cron jobs).

### `02-system/migration-system.md`
**Include when:** the product has a relational database.
**Skip when:** schemaless / no DB.

Covers migration tool (drizzle-kit / Prisma migrate / Alembic / etc.), forward-only vs reversible, deploy-time vs separate-step, snapshot-and-restore policy.

### `03-data/asset-pipeline.md`
**Include when:** users upload files (images, video, audio, documents).
**Skip when:** no file uploads.

Covers storage (S3 / R2 / etc.), variant generation (CF Images / imgproxy / etc.), CDN delivery, signed-URL policy, asset deletion / GC.

### `03-data/content-modeling.md`
**Include when:** the product manages structured content (CMS, collections, schemas).
**Skip when:** the product is purely operational data (e.g. an analytics tool).

Covers collection/document model, schema flexibility (JSONB / typed columns), versioning/drafts, references between content.

### `04-design-system/design-tokens.md`
**Include when:** the product has UI and design consistency matters.
**Skip when:** CLI / API-only.

Covers token taxonomy (color/spacing/typography/etc.), token sources, theme switching, dark mode.

### `04-design-system/themes.md`
**Include when:** the product supports multiple themes (per-tenant or per-user).
**Skip when:** single fixed theme.

Covers theme model, theme switching mechanics, theme storage, fallback theme.

### `05-components/` and `06-primitives/`
**Include when:** the team owns and maintains a custom component library with non-obvious behavior worth documenting — components with complex props, slots, events, or accessibility contracts that aren't self-evident from usage.
**Skip when:** the project uses an off-the-shelf component library (shadcn/ui, Radix, Material UI, Ant Design, etc.) without significant custom layering — those libraries document themselves. Also skip when the UI hasn't stabilized; these contracts add value once component APIs are settled, not at project kickoff.

One file per component/primitive, each describing the contract that component exposes (props, slots, events, accessibility behavior).

### `07-blueprints-and-presets/`
**Include when:** the product ships pre-built structured content that users start from — CMS page templates, document starter packs, configurable blueprints with slot-filling semantics. This is primarily a CMS / content-platform contract.
**Skip when:** the product doesn't have user-facing templates or preset content structures. Almost all non-CMS SaaS products skip this folder entirely.

### `08-admin/` (admin UI contracts)
**Include when:** there's a dedicated admin/internal UI distinct from the main product surface.
**Skip when:** admin lives inline with the main product.

### `09-public-site/seo-metadata.md`
**Include when:** the product has a public-facing website (marketing site, public-facing tenant sites).
**Skip when:** all surface is behind login.

Covers `<title>`/meta-description rules, Open Graph, Twitter Cards, JSON-LD, sitemap, robots.txt.

### `09-public-site/accessibility.md`
**Include when:** any public UI exists.
**Skip when:** internal-only.

Covers target WCAG level, keyboard navigation contract, ARIA conventions, color contrast policy, screen-reader testing strategy.

### `09-public-site/static-renderer.md` / `dynamic-renderer.md`
**Include when:** the project has interesting rendering mechanics (SSG / ISR / streaming SSR / etc.).
**Skip when:** standard server-rendered or pure client-rendered.

### `09-public-site/forms.md`
**Include when:** public forms exist (contact, newsletter, lead gen).
**Skip when:** no public forms.

Covers form submission flow, validation, spam mitigation, downstream processing.

### `09-public-site/navigation.md`
**Include when:** site navigation has non-trivial structure (mega-menus, tenant-configurable, multi-level).
**Skip when:** flat / static nav.

### `10-features/` (one file per complex feature domain)
**Include when:** the product has feature areas whose business logic is complex enough that a future developer — or future Claude session — would be confused without it written down. The bar: if a feature involves a multi-step workflow, a non-obvious state machine, domain-specific rules, or role-specific behavior that isn't captured in the data model or system architecture alone, it warrants a feature contract.

**Skip when:** the feature is straightforward CRUD over a table with no meaningful flow — that's captured in the data model, not here.

**Examples that warrant a feature contract:**
- A multi-step approval or onboarding pipeline (e.g. applicant → background check → vote → admission)
- A workflow spanning multiple actors and roles (e.g. candidate self-reports → mentor reviews → secretary notified)
- A scheduling or assignment algorithm (e.g. plan a ceremony: identify qualified members per role, handle conflicts)
- Any feature where reconstructing "what triggers what" would require reading five files

**What a feature contract should cover:**
- **State machine or flow** — every state, every valid transition, every terminal state; use a diagram or table
- **Triggering conditions** — what event / user action / system event moves from state A to state B
- **Actors** — which roles initiate each step, which approve, which are notified
- **Side effects** — DB writes, emails sent, notifications triggered at each transition
- **Edge cases** — what happens when a step is skipped, repeated, reversed, or timed out
- **Open questions** — business rules not yet decided

**Naming:** one file per major feature area (`candidate-pipeline.md`, `mentoring.md`, `degree-planner.md`). Cover the entire flow for that domain, not individual endpoints — those live in the API contract.

### `11-modules/`
**Include when:** the product has a module/plugin system where features can be added/removed per tenant.
**Skip when:** monolithic feature set.

Covers the module contract (interface every module implements), module registration, entitlement gating, per-module admin surfaces.

### `12-integrations/`
**Include when:** the product integrates with named third-party services (Stripe, Resend, Sentry, MCP servers, etc.).
**Skip when:** no third-party integrations beyond infrastructure (and those are covered by ADRs).

One file per significant integration. Covers the API surface used, webhook contracts, failure modes.

---

## Tier 3 — Compliance contracts (include based on regulatory scope)

Most projects need at least `privacy.md`. The sector-specific ones come into play only when the product touches regulated data.

### `compliance/privacy.md`
**Include when:** the product collects any user data beyond pure operational telemetry.
**Skip when:** zero PII (rare).

Covers data inventory (what's collected, where it lives), retention policy, deletion-on-request flow, consent model (cookies / opt-ins), data-subject access requests (DSARs).

### `compliance/gdpr.md` / `compliance/ccpa.md` / `compliance/quebec-law-25.md`
**Include when:** the product serves users in the relevant jurisdiction.

Each covers the specific rights enumerated by the law, the flows that satisfy each right, the legal basis for each processing activity, and the data processor / controller relationship.

### `compliance/hipaa.md`
**Include when:** the product processes Protected Health Information.

Covers BAA (Business Associate Agreement) status, encrypted-at-rest/in-transit requirements, audit log requirements, breach notification policy, the minimum-necessary principle.

### `compliance/pci-dss.md`
**Include when:** the product handles payment card data directly (not just via Stripe Elements, which keeps PAN out of your scope).

Covers cardholder data environment scope, SAQ tier, vault provider, key rotation.

### `compliance/soc2.md`
**Include when:** the product is sold to enterprises that ask for SOC 2.

Covers the trust services criteria mapped, evidence collection, vendor management, change management.

### `compliance/coppa.md`
**Include when:** the product knowingly collects data from users under 13.

Covers age-gating mechanism, parental consent flow, data-collection limits, marketing restrictions.

### `compliance/eu-ai-act.md`
**Include when:** the product uses AI in a way that falls under EU AI Act categories (limited-risk transparency obligations, high-risk system requirements).

### `compliance/casl.md` (Canadian Anti-Spam Law)
**Include when:** sending commercial emails / messages to Canadian recipients.

### `compliance/ferpa.md`, `compliance/glba.md`, `compliance/fedramp.md`, `compliance/iso27001.md`, `compliance/nis2.md`, `compliance/dora.md`, `compliance/canadian-provincial-health.md`
**Include when:** the corresponding regulatory framework applies. These are specialized; most projects skip them.

---

## Tier 4 — Performance contracts

### `performance/scalability.md`
**Include when:** the product expects traffic that could stress a default deployment.
**Skip when:** internal tool, traffic stays small.

Covers expected load (req/s peak), horizontal vs vertical scaling story, hot-path analysis, query-pattern analysis, the "what breaks first" hypothesis.

### `performance/speed.md`
**Include when:** perceived performance is a product differentiator (consumer-facing, search-heavy, etc.).
**Skip when:** UX is forgiving of slowness (back-office tools).

Covers target Core Web Vitals or equivalent, render-path optimization strategy, bundle size budgets, image/asset weight budgets.

### `performance/cost-at-scale.md`
**Include when:** the product runs on pay-per-use infra (Cloudflare Workers, Lambda, Neon, etc.).
**Skip when:** flat-cost hosting.

Covers cost-per-request projections at target traffic, the levers that dominate cost (DB compute seconds, egress, CDN requests), the cost cliff scenarios.

### `performance/serverless-coldstart.md`
**Include when:** the product runs on serverless functions AND traffic is bursty/sparse.
**Skip when:** always-on infra or steady traffic.

---

## Tier 5 — Operations contracts

### `operations/devops.md`
**Include when:** any non-trivial deploy pipeline exists.
**Skip when:** "push to main and it goes live" with no CI to document.

Covers CI/CD pipeline, environment topology (dev / staging / prod), secret management, rollback procedure, deploy gates.

### `operations/cost.md`
**Include when:** the team / solo dev wants explicit cost tracking and budgets.
**Skip when:** experimental project where cost isn't being watched yet.

Covers expected monthly bill by line item, cost alerts, the "what would we cut first" prioritization.

### `operations/engineering-practice.md`
**Include when:** there's a team with multiple contributors who need shared conventions on PRs / reviews / branching.
**Skip when:** solo project (the dev workflow goes in CLAUDE.md / AGENTS.md instead).

For solo-dev projects, don't write this contract; put workflow rules into AGENTS.md directly.

---

## Tier 6 — Product-type-specific contracts

When the project is one of these specific product types, pull in the corresponding contract:

- **SaaS, multi-tenant** — see Tier 2 entries for `multi-tenancy.md`, `tenant-lifecycle.md`, `billing-and-subscriptions.md`, `custom-domains.md`.
- **API-only service** — emphasize `api-design-conventions.md`, `rate-limiting.md`, `observability.md`; skip UI contracts.
- **CLI tool** — emphasize `01-product/definition.md` (clear command UX) and `operations/devops.md` (how it's distributed: brew/npm/PyPI/binary releases); skip most system contracts.
- **Browser extension** — add `02-system/extension-permissions.md` (Chrome MV3 / Firefox WebExtensions manifest, host permissions, content-script boundaries) and `02-system/extension-store-policies.md` (Chrome Web Store / AMO submission gates).
- **Electron app** — add `02-system/electron-process-model.md` (main/renderer split, IPC contracts), `02-system/electron-updates.md` (auto-update channels), `02-system/native-integrations.md` (OS-specific APIs).
- **React Native / Expo / native mobile** — add `02-system/native-build-pipeline.md`, `02-system/app-store-policies.md`, `02-system/push-notifications.md`.
- **Marketplace** — add `02-system/supply-side.md` (sellers), `02-system/demand-side.md` (buyers), `02-system/trust-and-safety.md`, `02-system/payouts.md`.
- **PWA** — add `02-system/service-worker.md`, `02-system/install-prompt.md`, `02-system/offline-strategy.md`.
- **AI / ML system** — add `02-system/model-selection.md`, `02-system/prompt-versioning.md`, `02-system/eval-strategy.md`, `02-system/cost-and-latency-budget.md`, `compliance/ai-transparency.md`.

---

## Quality contracts (often skipped at kickoff, added later)

These tend to be over-engineering when a project is brand-new. Surface them in the kickstart's "deferred" pile rather than drafting them on day one:

- `quality/testing-strategy.md` — defer until after the first real test suite exists; then write it to capture conventions
- `quality/dependencies-and-supply-chain.md` — defer until the dep graph is non-trivial
- `quality/documentation-and-onboarding.md` — defer; the kickstart contracts ARE the onboarding doc

But: if the user explicitly says they're targeting an enterprise customer or regulated industry, pull these forward to Tier 2.

---

## Decision framework

When in doubt about including a contract:

1. **Will future-me (or future-Claude) be confused without this written down?** If yes, include.
2. **Is this decision likely to change?** If yes, contract it (so the change is deliberate, not accidental).
3. **Could this trip someone up if they didn't know it?** If yes, contract it.
4. **Is this just a list of tools or libraries we picked?** If yes, an ADR is enough — don't make a full contract.
5. **Would the contract be 80% boilerplate?** If yes, skip; write it when there's real content.

The bar for inclusion isn't "would a contract here be useful in some abstract sense" — it's "would the *absence* of a contract here cause confusion or bad decisions later." Bias toward inclusion for security, multi-tenancy, billing, and compliance contracts (the high-stakes ones). Bias toward exclusion for UI/design contracts that haven't crystallized yet.
