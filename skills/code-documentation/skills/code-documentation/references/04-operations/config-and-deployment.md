# Document configuration and deployment

Two artifacts in one job, kept as two pure documents (rule 1):

- **Configuration reference** (Diátaxis = *reference*) — a lookup table of every knob. Dry, exhaustive, no instructions.
- **Deployment guide** (Diátaxis = *how-to*) — a recipe an operator follows under pressure to ship and, if needed, roll back.

Do not blend them. The deploy guide *links to* the config reference for any value; it never re-lists options. The operator reads under stress — terse imperative, grade ≈ 8, scannable in 30 seconds.

## Contents

- [Source of truth: extract config, never guess](#source-of-truth-extract-config-never-guess)
- [Configuration reference (the rules)](#configuration-reference-the-rules)
- [Secrets: name the variable, never the value](#secrets-name-the-variable-never-the-value)
- [Feature flags](#feature-flags)
- [Deployment guide (the rules)](#deployment-guide-the-rules)
- [Template: configuration reference page](#template-configuration-reference-page)
- [Template: deployment runbook skeleton](#template-deployment-runbook-skeleton)
- [Volume / `--site volume` adjustments](#volume---site-volume-adjustments)
- [Done checklist](#done-checklist)

## Source of truth: extract config, never guess

Read the config out of the code before you write a word. Every option is an observed fact, not a memory.

| Source | Where to read it | Extract |
|---|---|---|
| Env vars | `process.env.*` reads, `os.environ`, `viper.BindEnv`, `.env.example`, Docker `ENV`, Helm `values.yaml`, compose `environment:` | name, where consumed, default, required-or-not |
| Config file | the schema/loader (`zod`/`pydantic`/`envconfig` struct, JSON Schema, `config.schema.json`) | key path, type, default, validation |
| CLI flags | the arg parser (`commander`, `argparse`, `clap`, `cobra`) | flag, type, default, help string |
| Build-time | `next.config.js`, `vite.config`, `tsconfig`, feature-flag constants | name, effect, default |

If a default lives in code (`timeout ?? 5000`), cite it — do not retype the number where it can drift; link to the loader (rule 6). Generate the table from the schema where a generator exists (`zod-to-json-schema`, `pydantic` `model_json_schema()`); mark generated blocks as generated.

## Configuration reference (the rules)

1. **Every option is documented.** An undocumented env var or flag is a defect. Diff the table against the loader; the count must match. If you cannot determine an option's purpose from code, flag it `<!-- TODO(config): purpose of FOO_BAR unclear — owner @platform -->`, never invent a description.
2. **One table per source.** Separate tables for env vars, config-file keys, and CLI flags — readers look up by source.
3. **Columns, fixed order:** `Option | Type | Default | Required | Description`. `Required` is `Yes`/`No`. `Default` is the literal value or `—` (no default). Empty cells are a smell; fill or mark.
4. **Describe, do not instruct.** "Maximum request timeout in milliseconds. `0` disables." — not "Set this to 5000 to…". Recommendations belong in the deploy how-to or an explanation.
5. **State precedence** once, near the top: e.g. "CLI flag > env var > config file > built-in default." Precedence is a fact operators get wrong; make it explicit.
6. **Group by concern** (server, database, auth, observability) with subheadings when the list is long; keep alphabetical within a group for fast scanning.

## Secrets: name the variable, never the value

- **Document the variable, never a real secret.** Show the name, type, whether required, and how to obtain/rotate it — never a live key, token, password, or connection string with credentials.
- **Placeholders are obviously fake.** Use `${DATABASE_URL}`, `<your-api-key>`, `sk_live_xxxxxxxx`, `REDACTED`. Never paste a value that could be real even as an "example."
- **Mark secrets in the table.** Add a `Secret` note or a 🔒 marker in the Description so handling is unambiguous.
- **Point to the store, not the secret.** "Read from Vault path `secret/app/prod`" / "AWS Secrets Manager `app/prod/db`" — not the resolved value.
- **Never echo a secret in command output.** In examples, redact: `export DATABASE_URL=$(vault kv get -field=url secret/app/prod)  # value not printed`.

```markdown
| `STRIPE_SECRET_KEY` | string | — | Yes | 🔒 Secret. Server-side Stripe API key. Read from Vault `secret/app/<env>/stripe`. Rotate via the Stripe dashboard, then update Vault. Never log. |
```

If you find a real secret committed in the source while extracting config, do not document it — flag it as a security issue to the owner (or an Airtable ticket on Volume) and use a placeholder in the doc.

## Feature flags

Feature flags are configuration. Document them as their own reference table so operators know what is toggleable in each environment.

`Flag | Type | Default | Scope | Owner | Description (what turns on, rollout state)`

```markdown
| `checkout_v2` | boolean | `false` | per-org | growth-team | New checkout flow. `true` enables for the org. Rolling out; default flips to `true` after GA (see CHANGELOG). |
| `rate_limit_rpm` | number | `600` | global | platform-team | Requests/min per API key. Lower to shed load during incidents. |
```

Rules: state the **default per environment** if it differs; note **kill-switch** flags an operator may flip during an incident (cross-link the relevant runbook); give each flag an **owner** and its **removal plan** if it is temporary (stale flags rot — flag long-lived "temporary" flags to the owner).

## Deployment guide (the rules)

A how-to, one per deploy target (or one with clearly branched environments). Structure, in order:

1. **Environments** — table of what exists (`local`, `staging`, `production`), its URL/host, and how it differs (data, scale, who can deploy).
2. **Prerequisites** — access/roles, installed CLIs and versions, required env/secrets present, green CI. A checklist the operator confirms before touching anything.
3. **Deploy steps** — numbered, copy-pasteable, real commands tested against the stated `version`. Branch for real variants ("if migrating the DB, …"). One action per step; state what each step changes.
4. **Verify** — the explicit success check: health endpoint returns `200`, version string matches, smoke test passes, error rate flat. Paste the *real* command and its real output; never invent a response. If the check is a screenshot of a dashboard, capture it from the running system or emit an explicit TODO-capture placeholder (rule 5) — never describe a screen you have not seen.
5. **Rollback** — the reverse recipe, equally tested: how to revert the release, roll back migrations (or why they are forward-only), the time budget, and the verification that rollback succeeded. An operator reads this mid-incident; it must work the first time.
6. **Observability pointers** — where to watch (logs, dashboard, alert channel) during and after deploy. Cross-link, don't duplicate.

Defaults for a normal project: deploy is gated by a green CI run on a PR; tag/release triggers the pipeline; "Edit on GitHub" footer on the published doc. (For Volume, see the adjustments section — none of those apply.)

## Template: configuration reference page

```markdown
---
title: "Configuration reference"
slug: configuration-reference
summary: "Every environment variable, config-file key, and CLI flag the service reads, with types, defaults, and which are required."
audience: operator
diataxis: reference
section: operations
order: 10
status: published
tags: [configuration, env-vars, reference]
related: [deploy-to-production, feature-flags]
version: "2.4"
last_reviewed: 2026-06-07
owner: platform-team
---

# Configuration reference

**Precedence:** CLI flag > environment variable > config file (`config.yaml`) > built-in default.
Secrets (🔒) are read from the secret store; never commit a real value.

## Environment variables

### Server
| Option | Type | Default | Required | Description |
|---|---|---|---|---|
| `PORT` | number | `8080` | No | TCP port the HTTP server binds. |
| `LOG_LEVEL` | enum `debug\|info\|warn\|error` | `info` | No | Minimum log level emitted. |
| `BASE_URL` | string (URL) | — | Yes | Public origin, used for absolute links and CORS. |

### Database
| Option | Type | Default | Required | Description |
|---|---|---|---|---|
| `DATABASE_URL` | string (URL) | — | Yes | 🔒 Secret. Postgres connection string. Read from Vault `secret/app/<env>/db`. |
| `DB_POOL_MAX` | number | `10` | No | Max pooled connections. See `src/db/pool.ts`. |

## Config file (`config.yaml`)
| Key | Type | Default | Required | Description |
|---|---|---|---|---|
| `cache.ttlSeconds` | number | `300` | No | Response cache TTL. `0` disables caching. |
| `features` | object | `{}` | No | Feature-flag overrides; see [Feature flags](feature-flags). |

## CLI flags
| Flag | Type | Default | Required | Description |
|---|---|---|---|---|
| `--config <path>` | string | `./config.yaml` | No | Path to the config file. |
| `--migrate` | boolean | `false` | No | Run pending DB migrations on start, then serve. |
```

## Template: deployment runbook skeleton

```markdown
---
title: "Deploy to production"
slug: deploy-to-production
summary: "Ship a tagged release to production, verify it, and roll back if the verification fails."
audience: operator
diataxis: how-to
section: operations
order: 20
status: published
tags: [deployment, runbook, production]
related: [configuration-reference, rollback-a-release, on-call-runbook]
version: "2.4"
last_reviewed: 2026-06-07
owner: platform-team
---

# Deploy to production

## Environments
| Env | Host | Notes |
|---|---|---|
| staging | https://staging.acme.dev | Anonymized data; auto-deploys on merge to `main`. |
| production | https://acme.dev | Live data; deploy from a `v*` tag only; SRE on-call must ACK. |

## Prerequisites
- [ ] Deployer role in the prod project (`acme deploy whoami` shows `role: deployer`).
- [ ] `acme-cli >= 2.4` installed (`acme --version`).
- [ ] Change shipped to staging and verified there.
- [ ] CI green on the release commit.
- [ ] Required prod secrets present (`acme secrets check --env prod`).

## Deploy
1. Tag the release: `git tag v2.4.0 && git push origin v2.4.0`.
2. Trigger the pipeline: `acme deploy --env prod --tag v2.4.0`.
3. (If this release has migrations) run them first:
   `acme migrate --env prod` — confirm `Applied N migrations`.
4. Watch the rollout: `acme deploy status --env prod` until `state: healthy`.

## Verify
- Health: `curl -fsS https://acme.dev/healthz` → `{"status":"ok","version":"2.4.0"}`.
- Version matches the tag you deployed.
- Smoke test: `acme smoke --env prod` → `12 passed, 0 failed`.
- Error rate flat on the dashboard for 5 min.
<!-- TODO(capture): screenshot of the prod error-rate panel post-deploy. Open the
     Grafana "API / overview" board, capture the 5xx panel. Save ./img/deploy-verify.png. owner: @platform -->

## Roll back
1. Re-deploy the previous good tag: `acme deploy --env prod --tag v2.3.4`.
2. (If migrations ran and are reversible) `acme migrate down --to v2.3.4 --env prod`.
   Forward-only migrations: do NOT roll back the DB; follow the data-fix runbook instead.
3. Confirm: `curl -fsS https://acme.dev/healthz` shows `version":"2.3.4"`; smoke test passes.
4. Time budget: rollback should complete in < 10 min. If it exceeds that, page the on-call lead.

## Watch
- Logs: `acme logs --env prod --tail`.
- Dashboard: Grafana "API / overview".
- Alerts: `#prod-alerts`.
```

## Volume / `--site volume` adjustments

When the target is Volume, honor the solo-dev rules:

- **No PR/Issues/Edit-on-GitHub.** Deploy is not "merge a PR" — describe the actual solo deploy command/pipeline. No "Edit on GitHub" footer. Out-of-scope follow-ups (e.g. an undocumented flag, a committed secret) become **Airtable** tickets, not GitHub Issues, and TODO placeholders point at the Airtable ticket.
- **Output is structured `collection_items`,** not flat files. Reference and how-to pages both land on `volume:doc-page`; encode `diataxis` in `tags` until the schema carries it (see `content-model-and-frontmatter.md` §4).
- Config tables and runbook steps serialize as the `body` rich-text field (or a `content` block tree with `embed-code` blocks in `mode: 'code'` — never `mode: 'render'` for ops commands).

## Done checklist

```text
[ ] Config reference and deploy guide are SEPARATE docs (reference vs how-to) — not blended
[ ] EVERY env var / config key / CLI flag / feature flag is in a table; count matches the loader
[ ] Columns: Option | Type | Default | Required | Description — fixed order, no empty cells
[ ] Precedence rule stated once near the top
[ ] Secrets named, marked 🔒, sourced from the store; ZERO real secret values; placeholders obviously fake
[ ] Deploy guide: environments → prerequisites → steps → verify → rollback → watch
[ ] Every command tested against the stated version; every output a real capture (or explicit TODO-capture)
[ ] Rollback recipe is tested and reversible (or forward-only is stated with the alternative)
[ ] Drift-prone values (defaults, ports, versions) cross-linked to code, not retyped
[ ] Full canonical frontmatter; owner + last_reviewed set; wired into nav; related[] resolves
[ ] --site conventions honored (Volume: Airtable tickets, no PR/Issues/Edit-on-GitHub, collection_items)
```
