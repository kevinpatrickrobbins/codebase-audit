# SDK and integration docs: onboard an API consumer

Use this when the audience is an **API consumer** — an external developer wiring your product into theirs. Their job is integration; the metric is **time-to-first-success (TTFS)**. Everything here optimizes for: a developer lands cold, gets one real call returning real data fast, then composes the rest.

## Contents

- [The integration doc set](#the-integration-doc-set) — what to produce and in what mode
- [Quickstart (Tutorial): under 5 minutes](#quickstart-tutorial-under-5-minutes)
- [Authentication and key management (How-to)](#authentication-and-key-management-how-to)
- [Recipes (How-to): common goals](#recipes-how-to-common-goals)
- [SDK reference vs hand-written](#sdk-reference-vs-hand-written)
- [Multi-language code tabs](#multi-language-code-tabs)
- [Webhooks and callbacks](#webhooks-and-callbacks)
- [Sandbox and test mode](#sandbox-and-test-mode)
- [Template: quickstart skeleton](#template-quickstart-skeleton)
- [Template: recipe (how-to) skeleton](#template-recipe-how-to-skeleton)

## The integration doc set

| Doc | Mode | Reader's verb | TTFS role |
|---|---|---|---|
| **Quickstart** | Tutorial | "get me to a first win" | The 5-minute path. One. Guaranteed. |
| **Authentication** | How-to | "set up credentials" | Unblocks every later call. |
| **Recipes** | How-to | "achieve *this* goal" | Each maps to one real integration task. |
| **API / SDK reference** | Reference | "look up the exact signature" | Generated from source; never narrative. |
| **Webhooks guide** | How-to + Reference | "receive events reliably" | Recipe to subscribe + event-type table. |
| **Concepts** | Explanation | "understand the model" | Why resources/scopes/idempotency exist. |

**Purity reminder:** the quickstart is a Tutorial (a *lesson* with a guaranteed outcome); recipes are How-tos (recipes for goals the reader already has). Do not let a recipe teach from first principles, and do not let the quickstart branch into "if you use X, do Y." See `00-method/diataxis.md`.

## Quickstart (Tutorial): under 5 minutes

The quickstart's only promise: **install → authenticate → first successful call**, copy-paste runnable, finishing in under 5 minutes. Hold these constraints:

- **One happy path, no choices.** Pick the single most common language + auth method. Offer alternatives via tabs (below), not branches in prose.
- **Copy-paste complete.** Every block runs as-is. Real package name, real base URL, real endpoint, a key placeholder that is obviously a placeholder (`sk_test_...`), never a fabricated-looking real key.
- **Show the real response.** Paste verbatim output from an actual run. Never invent a response body. If you cannot run it, emit the explicit placeholder (see the template).
- **End on proof + next step.** The reader sees the real result, then exactly one link onward ("Next: authenticate in production").
- **Count the steps.** Three to five. If it needs more, the API has onboarding friction worth a note to the owner, not more steps.

Verify TTFS empirically: run the blocks top to bottom on a clean machine/container, wall-clock it. If install dominates the budget, lead with the hosted/`curl` path so the first success doesn't wait on a toolchain.

## Authentication and key management (How-to)

A distinct How-to, because every later call depends on it and the reader returns to it. Cover, in order:

1. **Where to get a key** — exact console path or `curl`/CLI to mint one. Link, don't screenshot, unless the UI is genuinely non-obvious (then capture a real screenshot or flag a TODO-capture).
2. **The scheme, concretely** — bearer token, API key header, OAuth2 client-credentials, or HMAC. Show the exact header:
   ```http
   Authorization: Bearer sk_live_xxxxxxxxxxxxxxxxxxxx
   ```
3. **Test vs live keys** — name the prefix convention (`sk_test_` / `sk_live_`) and what each can touch.
4. **Scopes / least privilege** — table of scopes; recommend the minimum per task.
5. **Rotation and revocation** — the procedure to rotate without downtime (issue new → deploy → revoke old → confirm). Cross-link, don't duplicate, the reference.
6. **Storage rules** — env vars / secret manager; never in source, never client-side for secret keys. State this as a hard rule, not advice.

> Security callout: keys are secrets. Show them only as obvious placeholders. Never paste a real key, even a revoked one, into docs.

## Recipes (How-to): common goals

A recipe = one real integration goal, named in the title as a task: "Charge a saved card", "Paginate a large list", "Retry a failed job idempotently", "Upload a file and attach it". Rules:

- **One goal per recipe.** If it needs "and", split it.
- **Assume competence.** The reader did the quickstart and has auth working. Don't re-teach those.
- **Adaptable, not exhaustive.** Show the path; branch only for *real* variants the reader will hit (sync vs async, cursor vs offset). Push the full option list to Reference and link it.
- **State the success check.** "You'll get a `201` with an `id` field" — the reader must know they're done.
- **Tested end to end.** Run the whole recipe against test mode before publishing.

Pick the recipe set from real consumer jobs: scan support tickets, the top endpoints by traffic, and the existing SDK's most-called methods. Document the 80%, not every endpoint.

## SDK reference vs hand-written

Two distinct surfaces — keep them distinct:

| | Generate from source | Hand-write |
|---|---|---|
| **What** | Per-method/endpoint reference: signatures, params, types, return shapes, error codes. | Quickstart, auth, recipes, webhooks, concepts. |
| **Why** | Drift-proof — regenerates from OpenAPI/JSDoc/docstrings on every release. | Judgment, sequencing, and narrative no generator produces. |
| **Tooling** | OpenAPI → Redoc/Scalar/Mintlify; TS → TypeDoc; Python → Sphinx/mkdocstrings; Go → `godoc`. | Authored Markdown, this skill's templates. |

The reference is the **single source of truth for signatures** (governing rule 6). Recipes and quickstarts must *link* to it, never restate a signature that will drift. If a recipe shows a param, it shows the one or two needed for that task and links the full table. See `01-developer/api-reference.md` and `01-developer/docstrings.md`.

## Multi-language code tabs

Serve each consumer in their own language without forking the doc. One tab group per code block; **keep the same order everywhere** (e.g. `curl`, JavaScript, Python, Go) so readers learn where their tab is.

Docusaurus / Starlight / Mintlify support tabbed code natively. Author once with a portable fence pattern and let the generator render tabs:

```md
<Tabs groupId="lang">
  <TabItem value="curl" label="cURL">

​```bash
curl https://api.acme.dev/v1/charges \
  -H "Authorization: Bearer $ACME_API_KEY" \
  -d amount=1099 -d currency=usd
​```

  </TabItem>
  <TabItem value="js" label="JavaScript">

​```js
import Acme from "@acme/sdk";
const acme = new Acme(process.env.ACME_API_KEY);
const charge = await acme.charges.create({ amount: 1099, currency: "usd" });
​```

  </TabItem>
  <TabItem value="python" label="Python">

​```python
from acme import Acme
acme = Acme(api_key=os.environ["ACME_API_KEY"])
charge = acme.charges.create(amount=1099, currency="usd")
​```

  </TabItem>
</Tabs>
```

Rules: every tab does the **same task** with **identical inputs**; each is tested in its own language; `groupId` is shared so selecting "Python" once sticks across all blocks on the page. For `--site volume`, tabs are not flat-file syntax — emit each language as a separate `EmbedCodeBlock` (`mode: 'code'`, per-language `data.language`) in the block tree (see `content-model-and-frontmatter.md` §6).

## Webhooks and callbacks

Webhooks need **both** a How-to (subscribe and verify) and a Reference (event catalog). Document:

1. **Subscribe** — how to register an endpoint (console or API), what URL requirements apply (HTTPS, public reachability).
2. **The event envelope** — show a real captured payload, verbatim:
   ```json
   {
     "id": "evt_1NXY2k",
     "type": "charge.succeeded",
     "created": 1717718400,
     "data": { "object": { "id": "ch_3PQ", "amount": 1099, "currency": "usd" } }
   }
   ```
3. **Verify the signature** — the exact algorithm (HMAC-SHA256 of the raw body), the header name, constant-time compare, and the replay-tolerance window. This is security-critical: show working, tested code.
4. **Respond fast, process async** — return `2xx` immediately; do work off the request thread. State the provider's retry policy and timeout.
5. **Idempotency** — events can arrive more than once; key on `event.id` and dedupe.
6. **Event-type reference** — a generated table of every event type and its payload shape; link, don't inline.
7. **Local testing** — the CLI/tunnel to forward events to `localhost` (e.g. a `listen --forward-to` command), so the reader can develop without a public URL.

## Sandbox and test mode

A consumer must integrate without touching real money, real users, or real side effects. Document the test environment as its own How-to section:

- **How to enter test mode** — the test key prefix or a separate base URL/host.
- **What differs** — no real charges/emails/SMS; test-only resources; possibly relaxed rate limits.
- **Test fixtures** — the magic values that trigger specific outcomes (a card number that forces a decline, an amount that triggers a dispute). Pull these from the real product; never invent them.
- **Data isolation and reset** — whether test data is wiped, how to clear it.
- **The promotion path** — the exact diff between a working test integration and going live (swap the key, flip the host, re-verify webhooks). Make "test → live" a checklist, not a surprise.

Every quickstart and recipe runs in **test mode by default**, so a reader copy-pasting can never accidentally hit production.

---

## Template: quickstart skeleton

Copy, then replace every angle-bracket token with real, tested values. This is a **Tutorial** — one path, guaranteed, no branches.

```markdown
---
title: "Quickstart: <first concrete win>"
slug: quickstart
summary: "Make your first successful <API name> call in under five minutes."
audience: developer
diataxis: tutorial
section: get-started
order: 10
status: published
tags: [quickstart, getting-started, <api-slug>]
related: [authentication, <first-recipe-slug>]
version: "<API/SDK version tested against>"
last_reviewed: 2026-06-07
owner: "<team-or-handle>"
---

You'll install the SDK, authenticate with a test key, and get a real response — about five minutes, no prior <product> knowledge needed.

## Before you start
- A free <product> account — sign up at <signup-url>.
- <runtime> <min-version>+ installed.

## 1. Get your test key
Open <console-url> → **Developers → API keys** and copy your **test** key (`sk_test_...`).
Export it so the snippets below pick it up:

​```bash
export ACME_API_KEY="sk_test_<your_key>"
​```

## 2. Install the SDK

​```bash
npm install @acme/sdk      # or: pip install acme
​```

## 3. Make your first call

​```js
import Acme from "@acme/sdk";
const acme = new Acme(process.env.ACME_API_KEY);
const ping = await acme.ping();
console.log(ping);
​```

## 4. Confirm it worked
You should see the real response below (test mode, no charge):

​```json
{ "status": "ok", "mode": "test", "account": "acct_<id>" }
​```
<!-- If you cannot run this, do NOT invent the response. Emit:
TODO(capture): run step 3 against test mode, paste the verbatim JSON here. owner: @<handle> -->

You just made your first authenticated call. **Next:** [Authenticate in production »](./authentication)
```

## Template: recipe (how-to) skeleton

Copy for each common goal. This is a **How-to** — assumes the quickstart is done; names a single goal; states the success check.

```markdown
---
title: "<Achieve the goal — imperative, e.g. Charge a saved card>"
slug: "<goal-slug>"
summary: "<One sentence: the goal and the result.>"
audience: developer
diataxis: how-to
section: "<recipes|payments|webhooks>"
order: 30
status: published
tags: [<goal-tag>, recipe]
related: [quickstart, authentication, <reference-slug>]
version: "<version tested against>"
last_reviewed: 2026-06-07
owner: "<team-or-handle>"
---

## Goal
<What you'll accomplish and when to use this recipe.>

## Prerequisites
- A working integration (see [Quickstart](./quickstart)).
- <Scope/permission> on your API key (see [Authentication](./authentication)).

## Steps
1. <Action.> Show the minimal tested call; multi-language tabs if relevant.

​```bash
curl https://api.acme.dev/v1/<resource> \
  -H "Authorization: Bearer $ACME_API_KEY" \
  -d <field>=<value>
​```

2. <Next action, with any real-world branch.>
   - **If <variant A>:** <do this>.
   - **If <variant B>:** <do that>.

## Verify it worked
You'll get a `201` with an `id`:

​```json
{ "id": "<id>", "status": "<terminal-state>" }
​```

## Reference
Full parameters and error codes: [<Resource> reference](./reference/<resource>).
```

> **`--site volume` note:** for all docs above, emit structured `collection_items` (not flat files), encode `diataxis` per `content-model-and-frontmatter.md`, and follow Volume's solo-dev rules — no PR/GitHub-Issues references, no "Edit on GitHub"; out-of-scope follow-ups (e.g. an onboarding-friction note from the TTFS test) become **Airtable** tickets. The TODO-capture placeholder above points to an Airtable ticket, not a GitHub issue.
