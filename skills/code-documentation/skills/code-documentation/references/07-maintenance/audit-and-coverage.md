# Audit a doc set: coverage, gaps, and drift

Powers the **audit** action. Goal: tell the owner *what they have, what's missing, what's lying, and what to fix first* — without touching a single doc. **This action is read-only.** Output is one report; if you find yourself drafting or repairing a doc, you have switched to `author`/`maintain` — stop and re-confirm the action.

## Contents

- [Scope and rules](#scope-and-rules)
- [Step 1 — Inventory every doc](#step-1--inventory-every-doc)
- [Step 2 — Classify each doc](#step-2--classify-each-doc)
- [Step 3 — Gap analysis against the matrix](#step-3--gap-analysis-against-the-matrix)
- [Step 4 — Freshness & drift check](#step-4--freshness--drift-check)
- [Step 5 — Mode-mixing detection](#step-5--mode-mixing-detection)
- [Step 6 — Coverage metric](#step-6--coverage-metric)
- [Step 7 — Prioritize](#step-7--prioritize)
- [The audit report template](#the-audit-report-template)

## Scope and rules

- **Read-only.** No `Edit`/`Write` to any doc. The only artifact you produce is the report.
- **Cite everything.** Every gap, drift, and mixing finding names the **doc** (slug + path) and, for drift, the **`file:line`** in code it diverged from. A finding without a citation is an opinion.
- **No invented evidence.** If you didn't run the example or open the source line, you can't claim it broke. Mark uncertain items `Suspect` (needs a run), not `Fail`.
- **`--site volume`:** recommendations become **Airtable tickets**, never GitHub Issues/PRs; no "Edit on GitHub". For standard projects, recommendations may reference PR-based fixes and CI gates.

## Step 1 — Inventory every doc

Enumerate the doc set and read each doc's frontmatter (`content-model-and-frontmatter.md`). Build one row per doc.

```bash
# Markdown/MDX doc set — list files + their slug/title/diataxis/audience/last_reviewed
rg --files docs -g '*.md' -g '*.mdx' | sort
# Pull frontmatter fields for the inventory table
rg -n '^(title|slug|audience|diataxis|section|status|owner|last_reviewed|version):' docs -g '*.md*'
```

For `--site volume`, inventory `collection_items` rows instead of files:

```sql
-- one row per doc page; status + sort straight from first-class columns
SELECT slug, title, status, "sortOrder",
       metadata->>'version'      AS version,
       metadata->'tags'          AS tags
FROM collection_items
WHERE "collectionId" = 'page_docs_root'
ORDER BY "sortOrder";
```

Record per doc: path/row id, `slug`, `title`, declared `audience`, declared `diataxis`, `section`, `status`, `owner`, `last_reviewed`, `version`. Flag any **missing required frontmatter** here (no `owner`, no `last_reviewed`) — that is itself a finding (quality bar point 9, auto-fail).

## Step 2 — Classify each doc

For every doc, determine its **true** Diátaxis mode and **true** audience from the content, then compare to the declared frontmatter.

- **True mode** — apply the compass and smell test in `diataxis.md`. A doc whose body teaches step-by-step is a Tutorial regardless of what `diataxis:` claims.
- **True audience** — who can actually finish their job from this prose? Implementation vocabulary aimed at a "user" doc means the real audience is `developer`/`contributor` (quality bar point 2).
- **Declared vs actual** — when they disagree, that is a **misclassification finding** (the doc is mis-shelved, breaking nav and RAG retrieval filters). Record both values.

Output: each inventory row gains `declared_mode`, `actual_mode`, `declared_audience`, `actual_audience`.

## Step 3 — Gap analysis against the matrix

Plot every doc onto the **Audience × Mode** grid (from `SKILL.md`). Empty cells that the product *needs* are gaps. You are not filling the whole grid — you are finding cells the audience demands but no doc serves.

| Audience \ Mode | Tutorial | How-to | Reference | Explanation |
|---|---|---|---|---|
| **End user** | first-run win | each top user task | feature/settings lookup | key concepts |
| **API consumer** | first integration | common integration tasks | API reference (every public endpoint) | system model |
| **Contributor** | local-dev onboarding | build/test/release tasks | docstrings / internal API | ADR/RFC rationale |
| **Operator** | first deploy | each runbook/incident | config & env reference | failure-mode model |
| **Evaluator** | — | — | compat/pricing matrix | "is this right for me" |
| **AI agent** | — | agent tasks | `llms.txt` / tool schemas | capability/constraints |

For each populated audience, ask the matrix's questions: *Is there a first-win path? Is every recurring task a how-to? Is every public surface in a reference? Is the "why" explained anywhere?* A cell with a real reader need and no doc is a **gap finding**, severity by reader impact (a missing first-run tutorial outranks a missing edge-case explanation).

## Step 4 — Freshness & drift check

Three independent checks; each finding cites where it diverged.

1. **Staleness (metadata).** Compare `last_reviewed` against the review cadence and against the mtime of the code it documents. Past cadence, or older than its source, → stale. Method and cadence table live in `drift-and-staleness.md`.

   ```bash
   # docs not reviewed in 180+ days
   rg -n '^last_reviewed:' docs -g '*.md*' | while read -r line; do
     d=$(printf '%s' "$line" | grep -oE '[0-9]{4}-[0-9]{2}-[0-9]{2}')
     [ -n "$d" ] && [ "$d" \< "$(date -d '180 days ago' +%F)" ] && echo "STALE $line"
   done
   ```

2. **Broken examples (code drift).** Re-run/re-read every command, signature, and payload against the current code. A doc that says `createClient(timeout)` while the source says `createClient(options)` is drift — cite the source `file:line`.

   ```bash
   # find a documented signature, then locate its real definition to compare
   rg -n 'createClient\(' docs -g '*.md*'
   rg -n 'function createClient|createClient\s*=|def create_client' src
   ```

3. **Dead links (internal & external).** Resolve every `related[]` slug, every in-doc link, every external URL.

   ```bash
   # external links — report non-200s
   rg -oN 'https?://[^ )"]+' docs -g '*.md*' | sort -u | while read -r u; do
     code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "$u")
     [ "$code" = 200 ] || echo "DEAD $code $u"
   done
   ```

   Internal links + `related[]`: confirm each target slug exists in the Step 1 inventory; an unresolved slug is a dead link **and** a navigability failure (quality bar point 8).

Drift finding row must carry: doc slug, the doc's claim, the **`file:line`** of the current truth, and the delta.

## Step 5 — Mode-mixing detection

Run the smell test from `diataxis.md` against each doc body. Any **two or more** hits = a mixed doc that serves more than one Diátaxis mode (the single most common documentation failure, quality bar point 1).

Detectable signals:

- **Heading whiplash** — `Getting started` + `API parameters` + `Why we chose…` in one file. Headings declare the modes; mixed headings = mixed doc.

  ```bash
  rg -n '^#{1,3} ' docs/path/to/doc.md   # eyeball the heading set for >1 mode
  ```
- **The "why" wedge** — a numbered step immediately followed by a rationale paragraph (Explanation leaking into a Tutorial/How-to).
- **Exhaustive-options bloat** — a how-to step that lists *every* flag (that table is Reference).
- **Opinion in the data sheet** — "you should prefer X" inside a reference entry.
- **Title tell** — `and`/`guide` doing two jobs ("Install and understand auth").

For each mixed doc, record the **dominant mode** and the **foreign fragments** with their target home (Explanation / Reference / How-to / Tutorial). The fix is a split (`diataxis.md` → "How to split a bloated doc") — recommend it, do **not** perform it here.

## Step 6 — Coverage metric

Coverage = documented over total, computed per surface against ground truth in code/product, never against guesswork.

- **API coverage** = public symbols with a reference entry ÷ total public symbols.
- **Feature coverage** = user-facing features with a how-to or help doc ÷ total features (from the feature list / routes / nav).
- **Task coverage** = recurring user/operator tasks with a how-to ÷ enumerated tasks.

```bash
# crude public-API denominator (TS): exported symbols
rg -n '^export (function|const|class|interface|type|async function) ' src | wc -l
# numerator: those names that appear in a reference doc
rg -oN '^export (?:async )?(?:function|const|class|interface|type) (\w+)' src -r '$1' \
  | sort -u > /tmp/exports.txt
rg -oN '`(\w+)\(' docs -g '*.md*' -r '$1' | sort -u > /tmp/documented.txt
comm -23 /tmp/exports.txt /tmp/documented.txt   # exported but undocumented → the gap list
```

Report each coverage figure as `documented / total = NN%`, list the named undocumented items (they become gap findings), and state the denominator's source so the number is reproducible. Do not report a single blended percentage — per-surface numbers are actionable; one rolled-up number hides where the holes are.

## Step 7 — Prioritize

Rank every finding by **reader impact × staleness/breakage severity**, not by ease of fix.

- **P0 (blocks a reader / is untrue):** missing first-run tutorial; a public-API surface with zero reference; a broken example on the happy path; a dead link in a primary nav doc; an auto-fail (no `owner`/`last_reviewed`, invented content).
- **P1 (works but degraded):** mode-mixing in a high-traffic doc; misclassified audience routing readers wrong; stale-past-cadence core docs; coverage below target on a key surface.
- **P2 (polish / long tail):** thin edge-case coverage; cosmetic staleness; minor dead external link in a low-traffic doc.

Each recommendation names the **fix action** (`author` new doc / `maintain` drift / split mixed doc) and the **owner**, and is independently verifiable.

---

## The audit report template

Emit this as the deliverable (one Markdown file, or an Airtable-linked summary for `--site volume`). It is a **report, not a doc the skill publishes** — it carries no canonical frontmatter and is never wired into site nav. Fill every bracket; leave nothing as `TBD`.

```markdown
# Documentation Audit — <product/repo> @ <commit-sha>
Date: <YYYY-MM-DD> · Auditor: <name> · Doc set: <path or collection> · Read-only: yes

## Summary
<2–4 sentences: overall health, the single biggest risk, the top 3 P0s.>
Docs inventoried: <N> · Stale: <N> · Drifted: <N> · Mixed-mode: <N> · Dead links: <N>

## 1. Inventory & classification
| slug | path / row | section | declared mode | actual mode | declared aud. | actual aud. | status | owner | last_reviewed | version |
|---|---|---|---|---|---|---|---|---|---|---|
| verify-webhook-signature | docs/webhooks/verify.md | webhooks | how-to | how-to | developer | developer | published | platform-team | 2026-01-12 | 2.4 |
| getting-started | docs/intro.md | intro | tutorial | **mixed (T+R)** | user | **developer** | published | — | — | — |

## 2. Coverage
| Surface | Documented / Total | % | Source of denominator | Undocumented (named) |
|---|---|---|---|---|
| Public API (TS exports) | 41 / 58 | 71% | `rg '^export' src` | `rotateKey`, `WebhookEvent`, … |
| User features | 12 / 15 | 80% | nav + routes | bulk-export, audit-log, SSO |
| Operator tasks | 6 / 9 | 67% | runbook index | failover, restore, key-rotation |

## 3. Gaps (audience × mode)
| Cell | Reader need | Missing artifact | Severity |
|---|---|---|---|
| user × tutorial | first-run win | onboarding tutorial | P0 |
| api-consumer × reference | look up `rotateKey` | API reference entry | P0 |
| operator × explanation | understand failover | failure-mode explanation | P2 |

## 4. Drift & freshness
| Doc (slug) | Type | Doc claims | Current truth (`file:line`) | Finding | Severity |
|---|---|---|---|---|---|
| verify-webhook-signature | broken example | `createClient(timeout)` | `src/client.ts:42` → `createClient(options)` | signature drift | P0 |
| pricing | stale | last_reviewed 2025-02 | `config/plans.ts:8` changed 2026-04 | older than source | P1 |
| intro | dead link | `related: [setup-db]` | no doc with slug `setup-db` | unresolved related[] | P1 |

## 5. Mode-mixing
| Doc (slug) | Dominant mode | Foreign fragments → home | Recommended split |
|---|---|---|---|
| getting-started | Tutorial | "API parameters" table → Reference; "Why we chose X" → Explanation | split into 3 docs per diataxis.md |

## 6. Prioritized recommendations
| # | Priority | Finding | Fix action | Owner | Verifies by |
|---|---|---|---|---|---|
| 1 | P0 | No user first-run tutorial | author tutorial (user) | docs | new reader reaches first win unaided |
| 2 | P0 | `createClient` signature drift | maintain verify.md | platform-team | example runs clean vs `src/client.ts:42` |
| 3 | P1 | getting-started mixes 3 modes | split per §5 | docs | each result passes the smell test alone |

## Method note
Examples re-run against <commit-sha>. Links checked <YYYY-MM-DD>. Coverage denominators reproducible via the commands in §2. Items marked **Suspect** need a live run to confirm.
```

> `--site volume`: deliver this report as an Airtable record (or a linked doc), with each P0/P1 recommendation as its own Airtable ticket. Do **not** open GitHub Issues, reference PRs, or add an "Edit on GitHub" affordance — Volume is solo-dev (`AGENTS.md §0`).
