# 26 — Runtime Structural Verification

Confirm that structural claims about the running application — a region is
**site-wide**, a component is a **singleton**, a layout is **shared** across
pages — are actually true in real rendered output, not just true in how the
code reads. Every other module in this catalog audits the codebase by
reading it. This module exists because reading is not sufficient for this
one narrow class of bug: code that *looks* structurally correct (the
component exists, is imported, gets called) but is wired to the wrong place,
duplicated per-call-site instead of shared, or silently absent from the
actual DOM.

**Conditional module** — only applies when the product has a browser-
rendered UI (web app, PWA, SaaS multi-tenant public site — see Module 19).
Auto-skip for CLI tools, API-only backends, and native mobile without a web
surface. Also skip (with a note, not silently) if no dev/preview environment
can be started in this session — this module cannot substitute rendered
evidence with static inference; that would defeat its purpose.

---

## Relationship to neighboring modules

- **Module 05 (Architecture Integrity)** reads the codebase and describes
  its structure — component boundaries, layering, coupling. This module
  takes specific structural *claims* Module 05 or the project's own
  contracts make (explicitly or by convention) and checks whether the live
  application actually honors them. Same relationship Modules 23/24/25 have
  to Module 05: it deepens a surface Module 05 only scans at a glance.
- **Module 15 (UX Audit)** is explicit that "much of UX lives in how the app
  *feels* in the browser, not in source files" and recommends a real-device
  walkthrough where needed. This module is the mechanism that fills that gap
  for *structural* (not aesthetic) claims — it doesn't replace a UX
  walkthrough, it targets one specific, high-confidence-when-verified
  category: is the thing where the architecture says it is, exactly as many
  times as it says it is.
- **Module 06 (Testing & Quality)** should be read after this module runs —
  every CONFIRMED-but-unenforced claim this module finds is a candidate for
  a permanent regression test, not just a one-time finding. This module
  recommends the test; it does not write it into CI itself.

## Why this module exists

A component being imported and rendered somewhere is not the same claim as
a component being rendered **exactly where and how often the architecture
says it is**. Static reading confirms the former; only rendering confirms
the latter. Concretely, code review will not by itself catch:

- A "site-wide" component that is actually imported and rendered separately
  by every leaf page template, instead of once by a shared layout — works
  today because every current page happens to include it, breaks silently
  the next time a new page template is added and its author doesn't know to
  copy the pattern.
- A component declared/assumed singleton that is in fact mounted twice
  (once by a layout, once by a leftover page-level import) — structurally
  harmless-looking in a diff, invisible without literally counting DOM
  nodes.
- A region present on most pages but silently absent on one template family
  (an error page, an empty state, a locale variant) because that template
  was built before the region existed and never received the update the
  others did.
- A "global" setting or wrapper (theme provider, tenant-scoping boundary,
  consent banner) that reads as global in the code that defines it, but has
  a call site that only some route trees actually reach.

None of these produce a type error, a lint warning, or a failing existing
test. They produce a codebase that reads correctly and renders incorrectly.

## Live Discovery

N/A — this module verifies the project's own claims against the project's
own runtime output. There is no external authoritative source to fetch.

---

## How to investigate

### Step 1: Extract structural claims to verify

Do not start by opening a browser — start by building a checklist of
specific, falsifiable claims. Sources, in order of authority:

1. **Architecture contracts / ADRs / design docs**, if the project has them
   (e.g. `docs/contracts/`, `docs/architecture/`, ADR directory). Search for
   claim language: "site-wide", "global", "shared layout", "singleton",
   "one per page", "always present", "every page", "exactly one". Each hit
   is a claim: `<region/component> is <invariant> per <contract path:line>`.
2. **Code convention signals**, when no contract states the claim
   explicitly but the code's own shape implies one. The strongest signal:
   a component whose *name or comment* implies singularity or ubiquity
   (`SiteFooter`, `GlobalNav`, `AppShell`, `RootLayout`) — check whether its
   actual call sites match that implication (one call site in a shared
   layout = matches; call sites scattered across N leaf page files = does
   not, and is itself worth flagging even before rendering anything).
3. **The user or maintainer naming a specific concern.** If this module is
   invoked because of a suspected or previously-found issue (a known
   regression, a bug report), that concern is claim #1, always — verify it
   directly before broadening to a general sweep (see the project's own
   debugging conventions where relevant).

Do not attempt to enumerate every conceivable structural claim in a large
codebase — that isn't the goal and isn't achievable in one pass. Prioritize
claims about elements that are: (a) present on most/all pages, (b) load-
bearing for compliance, branding, navigation, or tenant/security boundaries,
or (c) named in a way that asserts an invariant this module can check.

### Step 2: Choose representative surfaces — and say so

This module cannot render every route, every tenant, every auth state,
every locale. Pick a small set of representative surfaces that together
cover every *distinct template branch* the router/page tree defines (found
by walking the routing config or page-file tree, not by guessing): e.g. one
marketing/home page, one listing/collection page, one detail/item page, one
authenticated app page, one error/empty state, one variant known to differ
structurally (a different layout, a feature-flagged experience). Record
this list explicitly — it becomes the "Surfaces Checked" table in the
output, and it is the honest boundary of this module's coverage.

### Step 3: Render and extract real output

Use whatever rendering path is actually available in this session, in order
of preference:

1. **An already-running or startable dev/preview server** + interactive
   browser tooling (if available in this environment) — navigate to each
   surface from Step 2, extract the accessibility tree or rendered DOM text,
   not a screenshot alone (text/structure is what you compare against a
   claim; a screenshot is supporting evidence, not primary evidence).
2. **The project's existing e2e framework** (Playwright, Cypress, etc., if
   configured — check `package.json` / `e2e/` or equivalent), run headless
   against a local build, extracting DOM state the same way.
3. **If neither is available** — no dev server can be started, no network
   access to a staging environment, no e2e runner configured — do not
   substitute static inference for rendered evidence. Mark every claim
   `INCONCLUSIVE — no rendering path available` and say exactly what would
   unblock it (start command, missing env var, etc.). This mirrors how Live
   Discovery modules handle no-network: note the gap, never fabricate.

### Step 4: Compare claim to observed reality

For each claim from Step 1, on each relevant surface from Step 2:

- **Locate** the actual instance(s) of the relevant region/component in the
  rendered output (by test id, semantic landmark, class name, or visible
  content — whatever is stable enough to select on).
- **Count** them. A claimed singleton with 0 or 2+ instances is a violation
  regardless of which direction it's wrong.
- **Classify:** `CONFIRMED` (observed matches claim on every surface
  checked) / `VIOLATED` (mismatch on at least one surface — name which) /
  `INCONCLUSIVE` (rendering unavailable, or the claim itself is too vague to
  test — note what would sharpen it).

### Step 5: Root-cause every VIOLATED claim in source

A rendering mismatch is the symptom; the finding needs the mechanism. Trace
why: rendered from a per-page component tree instead of the shared layout
that owns every sibling region; a conditional that differs by call site; two
independent implementations where only one is wired up; a newer template
that was built before the region existed and never got the retrofit the
others did. Cite `file:line` for the actual call site(s), not just the
component definition.

### Step 6: Recommend permanent coverage, not just a fix

For every `VIOLATED` claim, and every `CONFIRMED` claim that is confirmed
only by convention (no code enforces it — nothing would stop the next new
page from breaking it again), recommend converting the invariant into an
automated check: a targeted assertion in the project's existing test/e2e
suite that renders the surface and asserts the count/placement directly,
rather than relying on the next contributor reading the same contract line
this module just read. Keep the recommended test narrow and mechanical — a
DOM-presence/count assertion, not a broad visual-regression suite — mirror
whatever lightweight pattern the project already uses for this shape of
check if one exists (a "confirm a specific test-id/region exists on render"
test is a common shape; use the project's own naming/location conventions).

---

## Red flags

- A component named or documented as site-wide/global/shared whose actual
  import sites are scattered across multiple leaf page files rather than a
  single shared layout — this is worth flagging even before Step 3 confirms
  a live mismatch, since it's the structural precondition for one.
- Zero automated test anywhere in the repo asserting the cardinality or
  presence of a region the architecture describes as invariant.
- A newer page/route template that structurally resembles its siblings but
  is missing one of the regions they all share — check whether it was added
  after the region was introduced elsewhere.
- Contract or ADR language describing a component as singular/global that
  predates a later refactor of that component's mounting point, with no
  update to the contract or a verifying test.
- A "the same component, called twice" pattern discovered only because the
  two call sites pass different props — a sign of two independent
  authorship events rather than one shared instance drifting.

## Output structure

```markdown
# Runtime Structural Verification Audit

Date: YYYY-MM-DD
Repository commit: <git rev-parse HEAD>
Rendering method: <interactive browser | project e2e runner | INCONCLUSIVE — none available>

## Summary
- <N> claims extracted, <N> CONFIRMED, <N> VIOLATED, <N> INCONCLUSIVE
- Surfaces checked: <N> (of an unbounded total — see coverage table below)

## Claims Extracted
| Claim | Source | Priority reason |
|---|---|---|
| <e.g. "SiteFooter renders exactly once, site-wide"> | <contract path:line, or "code-convention: name implies singleton, call sites at a.tsx:12, b.tsx:8"> | <compliance/branding/every-page/etc.> |

## Findings
For each VIOLATED claim (and any INCONCLUSIVE claim worth surfacing):

### <Claim>
- **Verdict:** VIOLATED | INCONCLUSIVE
- **Claimed:** <what the source says>
- **Observed:** <what rendering showed — counts, locations, per surface>
- **Evidence:** <surface/route checked>, <rendering method>, <DOM excerpt or count>
- **Root cause:** `path/to/file.tsx:LL` — <why the code diverges>
- **Recommended regression coverage:** <specific assertion to add, and where>
- **Severity:** Critical / High / Medium / Low

## Surfaces Checked (coverage disclosure)
| Surface | Route/template | Checked? | Notes |
|---|---|---|---|
| <e.g. "Public home page"> | `/` | ✅ | |
| <e.g. "Tenant admin dashboard"> | `/admin` | ✅ | |
| <e.g. "Non-English locale"> | `/fr/*` | ❌ not checked | name why — time-boxed, no i18n test fixture, etc. |

**A claim with no finding on an unchecked surface is not confirmed clean on
that surface** — absence of evidence here is explicitly not evidence of
absence. State this plainly; do not let a clean report on 4 checked surfaces
read as "the whole app is fine."

## Final Recommendation
The single highest-severity VIOLATED claim to fix first. **One thing.**

## Decision Summary
- Structural-drift risk: low / moderate / high
- Worst offender: <claim + surfaces affected>
- Recommended posture: <fix now | fix + add regression test | needs author
  confirmation of intended architecture first>

## Confidence
High / Medium / Low — lower whenever rendering was only possible for a
subset of claimed-relevant surfaces, or a claim's source was inferred from
naming convention rather than an explicit contract.

## Out of Scope / Inconclusive
Claims that could not be rendered this run (name the blocker), and claims
too vague to test as stated (name what would sharpen them into a testable
form).
```

## Severity calibration

- **Critical:** the violated claim is a security or tenant-isolation
  boundary — e.g. a claimed per-tenant scoping wrapper that some route tree
  doesn't actually pass through, or an admin-only region reachable on a
  public surface.
- **High:** the violated claim affects a primary, most-or-all-pages surface
  — branding, legal/compliance links, primary navigation, consent — the
  kind of region every visitor is expected to see on every page.
- **Medium:** the violated claim affects a secondary or low-traffic surface
  (one template family out of several).
- **Low:** cosmetic structural drift with no functional, compliance, or
  navigational consequence.

## Evidence requirements

Every finding cites **both**: (1) the source of the claim — a contract/ADR
path and line, or an explicit description of the code-convention signal
relied on — and (2) live evidence — the surface/route checked, the
rendering method used, and either a DOM excerpt or an explicit count. A
structural claim asserted without live evidence is a hypothesis carried
over from Module 05, not a finding of this module. This mirrors — and
exists specifically to close the gap in — the general project discipline
that a claim without reading the source is a hypothesis: here, a claim
without *rendering* the surface is equally just a hypothesis, no matter how
clearly the source code reads.
