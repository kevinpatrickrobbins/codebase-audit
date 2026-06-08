# Write inline code comments that explain why

Inline comments are the one doc that lives *inside* the code and ages *with* it. They are read by the next contributor mid-edit, with the implementation right there. So the bar is narrow: a comment earns its place only when it tells the reader something the code itself cannot. This guide is the decision procedure — when to comment, how, and how to keep comments from rotting into lies.

**Scope.** Comments are *internal, the why*. Docstrings are *the external contract, the what/how-to-call* — see [docstrings](docstrings.md). Don't write API-contract prose in a `//` comment, and don't bury a non-obvious rationale in a docstring nobody editing the function body will read.

## Contents

- [The one rule: comment WHY, not WHAT](#the-one-rule-comment-why-not-what)
- [When to comment (decision checklist)](#when-to-comment-decision-checklist)
- [When NOT to comment](#when-not-to-comment)
- [Comments that lie: the stale-comment anti-pattern](#comments-that-lie-the-stale-comment-anti-pattern)
- [Annotation tags: TODO / FIXME / HACK / NOTE / XXX](#annotation-tags-todo--fixme--hack--note--xxx)
- [Comments vs docstrings: who owns what](#comments-vs-docstrings-who-owns-what)
- [Good / bad pairs across languages](#good--bad-pairs-across-languages)

## The one rule: comment WHY, not WHAT

The code already states *what* it does — that's its job, and it can't drift from itself. A comment that restates the mechanics is pure liability: zero added information, one more line to keep true. Spend the comment on what the code *cannot* say:

- **Why** this approach and not the obvious one.
- **What forced it** — the bug, the spec clause, the upstream quirk, the deadline.
- **What would break** if a future reader "simplified" it.

> Heuristic: if deleting the comment loses nothing a careful reader couldn't recover from the code in ten seconds, delete it. If it loses the *reason*, keep it.

## When to comment (decision checklist)

Comment when at least one is true. Each is a thing the code structurally cannot express:

- **Non-obvious decision.** You chose B over the obvious A. Say why B. (`// binary search not linear: this list is hot, called per-frame`)
- **Business rule / external constraint.** A magic value or branch encodes a law, contract, SLA, or spec clause. Cite the source. (`// EU VAT: B2B reverse-charge, see finance ticket FIN-2231`)
- **Workaround for an external defect.** You're coding around a bug in a dependency, browser, or API. Link the upstream issue and the removal condition. (`// works around nodejs/node#48893; drop when we require Node >=22`)
- **Performance trade-off.** You sacrificed clarity for speed/memory and measured it. State the measurement and the cost. (`// manual loop ~3x faster than .map here on 100k-row hot path; benchmarked 2026-05`)
- **Deliberate "wrong-looking" code.** Empty catch, intentional fallthrough, off-by-one that's correct, a `// eslint-disable` — say *why it's intentional* so nobody "fixes" it.
- **Non-local consequence.** Editing here affects something far away that the reader won't see. (`// order matters: must run before migrate() reads this flag`)
- **Unit / coordinate / invariant.** Where the type can't carry it: `// milliseconds, not seconds` · `// 0-indexed, inclusive` · `// caller holds the lock`.

## When NOT to comment

Skip — or better, *refactor instead of commenting*:

- **Restating the code.** `i++  // increment i`. Noise.
- **Naming as a comment.** `// the user's total balance after fees` over `t` → rename `t` to `balanceAfterFees`. A good name is a comment that can't drift.
- **Sectioning a long function.** `// --- validation ---` headers usually mean *extract a `validate()` function*. The function name is the comment.
- **Commented-out code.** Delete it; version control remembers. Dead code in comments is read as "maybe still needed" and never is.
- **Redundant doc tags.** `@param userId The userId` adds nothing — write what's non-obvious about it or omit it.
- **Changelog in a comment.** `// 2024-03 changed by Dave`. That's what `git blame` is for.

## Comments that lie: the stale-comment anti-pattern

**A wrong comment is worse than no comment.** A missing comment makes the reader study the code; a lying comment makes them trust a falsehood and skip the code. It actively misleads, and the more confident its tone the more damage it does. Comments drift because the compiler never checks them — the code changes, the comment doesn't.

Prevent drift by construction:

- **Comment intent, not mechanics.** "*Why* we cap retries at 3" survives a refactor that changes *how* the cap is implemented. "Loop runs 3 times" dies the moment someone changes the bound. Intent-level comments have a far longer half-life.
- **Put the comment adjacent to what it describes**, never one screen away. A comment about a constant sits on the constant.
- **Don't duplicate a drift-prone fact** the code already owns — reference it, don't restate it. `// timeout is 5000ms` next to `timeout = 5000` is two sources of one truth; one will rot. Drop the number, keep the *why*: `// 5s: upstream p99 is 3.8s, +margin`.
- **Treat a comment as part of the diff.** If your change makes a nearby comment false, the change is *not done* until the comment is fixed or deleted. Reviewers: flag any comment the diff falsified.
- **Link external facts to a source that updates** (ticket, RFC, upstream issue) instead of copying their content inline.
- **When unsure if a comment is still true, verify or delete it.** Never leave a comment you can't confirm — silence beats a confident lie.

## Annotation tags: TODO / FIXME / HACK / NOTE / XXX

Use a small, consistent vocabulary so they're greppable and toolable (most IDEs and linters surface them). Every actionable tag carries an **owner** and a **tracking reference** — an untracked `TODO` is a wish that never happens.

| Tag | Means | Carries a tracking ref? |
|---|---|---|
| `TODO` | Planned work, not yet done; not broken. | Yes — ticket/issue. |
| `FIXME` | Known-broken or fragile; needs fixing. | Yes — ticket/issue. |
| `HACK` | Works but ugly/risky; intentional shortcut. Explain the trade-off and the proper fix. | Yes if it should be revisited. |
| `NOTE` | Important context for the next reader; no action implied. | No. |
| `XXX` | Danger / "here be dragons" — subtle, easy to break. | Optional; pairs well with a ref. |
| `WARNING` | Operational/safety caveat (data loss, ordering, concurrency). | No, but be specific. |

**Format** — `TAG(owner): message — tracking-ref`. Pick the ref scheme per project policy:

```python
# TODO(@kpr): paginate once result sets exceed ~1k rows — JIRA PLAT-412
# FIXME(@kpr): race when two workers claim the same job; needs SELECT ... FOR UPDATE — GH #882
# HACK(@kpr): double-encode the slug to dodge the CDN's eager decode; remove when we move off Fastly — GH #905
# NOTE: prices are integer cents, never floats — see money.py for the rationale
```

```typescript
// XXX: this Date math assumes UTC; a local-tz input here silently shifts the day. ACME-771
// WARNING: deletes are hard, not soft — there is no undo path. Confirm with the caller.
```

**Tracking-ref by project type** (general-purpose default vs. solo-dev):

- **Standard project (PR-based, GitHub/GitLab):** reference the issue — `GH #882`, `GL #41`, or a `JIRA-1234` key. A `FIXME`/`TODO` with no issue should not pass review; open the issue, then cite it.
- **`--site volume` / Volume solo-dev:** **no GitHub Issues or PR references.** Tickets live in **Airtable** — cite the Airtable record (e.g. `AIRTABLE: tblXXX/recYYY` or your short code like `VOL-118`). Never write "open an issue" or link a PR in a Volume-targeted codebase.

**Hygiene:** grep your tags before shipping (`rg -n "TODO|FIXME|HACK|XXX"`); resolve or re-ticket anything stale; never let a `FIXME` outlive its fix silently. CI can fail the build on an untracked `TODO`/`FIXME` (one with no ref) — see [linting-and-ci](../06-tooling/linting-and-ci.md).

## Comments vs docstrings: who owns what

Same syntax neighborhood, opposite jobs. Don't confuse them.

| | Inline comment | Docstring |
|---|---|---|
| **Audience** | The next person editing *this code*. | The caller, who never reads the body. |
| **Answers** | *Why* it's done this way. | *What* it does, params, returns, raises, examples. |
| **Diátaxis** | Internal rationale (not a published mode). | Reference — the API contract. |
| **Drifts when** | The reasoning changes. | The signature/behavior changes. |
| **Lives** | Beside the line it explains. | Atop the symbol (`"""`, `/** */`, `///`). |

Rule of thumb: **a caller should never need to read your comments; a maintainer should never need your docstring to understand the body.** If you're documenting how to *call* something, that's a docstring → [docstrings](docstrings.md). If you're explaining why the body is *the way it is*, that's a comment.

## Good / bad pairs across languages

Python — restating mechanics vs. capturing the constraint:

```python
# BAD — narrates the obvious; will lie the moment the number changes
retries = 3  # set retries to 3
for attempt in range(retries):
    ...

# GOOD — the why; survives a refactor of how the retry is done
# 3 attempts: covers transient upstream blips without thundering-herd on a struggling service. PLAT-77
MAX_ATTEMPTS = 3
for attempt in range(MAX_ATTEMPTS):
    ...
```

TypeScript — a "name it" case and a genuine workaround:

```typescript
// BAD — the comment compensates for a poor name; rename instead
const d = order.total * 0.9; // 10% loyalty discount

// GOOD — name carries the "what"; comment carries the non-obvious "why"
const discountedTotal = order.total * LOYALTY_RATE;

// GOOD — real workaround: external defect + removal condition + link
// Safari 17 fires `change` before `input` on <select>; defer read one tick.
// Remove when Safari 17 usage drops below 1%. ACME-640
queueMicrotask(() => readSelection(el));
```

Go — empty branch and intentional "wrong-looking" code:

```go
// BAD — commented-out code; delete it, git remembers
// oldResult := legacyCompute(x)
result := compute(x)

// GOOD — explains why the error is deliberately ignored (not forgotten)
// Close is best-effort here; the file is already fsynced and we're exiting.
_ = f.Close()
```

SQL — encoding a business rule the values can't explain:

```sql
-- BAD: restates the filter
-- select rows where status is 2
SELECT * FROM orders WHERE status = 2;

-- GOOD: decodes the magic value and cites the rule's source
-- status 2 = "awaiting fraud review"; legal requires a 24h hold before capture. RISK-1192
SELECT * FROM orders WHERE status = 2 AND created_at < NOW() - INTERVAL '24 hours';
```

Each "good" example would still be true after a reasonable refactor, names the reason or the source, and points to where the fact actually lives — the three properties that keep a comment from becoming a lie.
