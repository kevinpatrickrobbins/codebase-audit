# Contract template

The canonical structure every contract should follow. Modeled on the Volume project's contracts in `docs/architecture/02-system/*.md`. Consistency across contracts is what makes them readable as a set — match this shape exactly.

---

## Full template

```markdown
# {Title — short, descriptive, title-case}

> **Status:** ⚠ Draft — Unreviewed  ·  **Review ticket:** [T-NNN](../../TICKETS.md)

{One- or two-paragraph intro: what this contract covers, what it does NOT cover, and the cross-references to closely related contracts. The reader should know within 10 seconds whether they're in the right doc.}

---

## 1. Purpose & scope

### 1.1 In scope

- {bulleted list of what's covered — be specific; "tenant data isolation at the database row level via RLS" beats "data isolation"}
- {another in-scope item}

### 1.2 Out of scope

- **{Related concern}** — see [other-contract.md §N](./other-contract.md)
- **{Another concern that someone might reasonably expect to find here}** — see {wherever it lives}

---

## 2. {First substantive section — start with the core concept or model}

{Explain the central thing this contract specifies. Often a state machine, a data model, a request flow, a decision tree.}

### 2.1 {Sub-section if needed}

{Detail.}

```
{ASCII diagram, code block, state transition diagram — whichever fits.}
```

---

## 3. {Second substantive section}

{Continue. Use as many top-level numbered sections as the topic warrants. Typical contracts run 8–13 numbered sections.}

| Column A | Column B |
|---|---|
| {tables work well for state transitions, status enums, role-permission matrices} | {detail} |

---

## N. Common mistakes (forbidden patterns)

| Pattern | Why it's wrong |
|---|---|
| {an anti-pattern someone might be tempted to do} | {what breaks if they do it} |
| {another} | {detail} |

(This section is optional but valuable. Include it when there are non-obvious gotchas the contract is trying to prevent.)

---

## N+1. Files

| File | Role |
|---|---|
| `path/to/handler.ts` | {one-line description} |
| `path/to/schema.ts` | {what's defined here} |
| `path/to/test.ts` | {what's tested} |

(For greenfield kickstarts, this table is forward-looking — these are the files that *will* exist when this contract is implemented. That's fine; mark the contract status as Draft and let the file paths serve as the implementation map.)

---

## N+2. Open questions

- **{Question one}** — {why it's open, what would need to happen to resolve it}. Defer until {trigger}.
- **{Question two}** — {context}. Blocked on {dependency}.
- **{Question three}** — {context}. Decide by {date or milestone}.

(Every contract should have this section. An empty one means you either made things up or the contract is genuinely complete — and "genuinely complete" is rare during a kickstart pass. Always have at least one item.)
```

---

## Style rules

### Voice and tone

- **Imperative, present-tense.** "The handler validates the hostname format" not "The handler will validate" or "We validate."
- **No "we" / "the team" / "the reviewer."** Solo-dev projects especially — don't write process docs as if there's a team. Even for team projects, "the system" is more durable than "we."
- **No marketing voice.** This is an internal contract, not a brochure. "Tenants attach domains via a CNAME-target pattern" — not "Volume offers a seamless custom-domain experience."
- **Define jargon inline the first time it appears.** Even if the reader is technical. "RLS (row-level security — Postgres enforcement of per-tenant data isolation at the row level) ..." Then drop the parenthetical on later mentions.

### Formatting

- **Numbered top-level sections.** `## 1. Purpose & scope`, `## 2. {topic}`, etc. Easier to cross-reference (`see §3.2`) than named headings.
- **Sub-sections numbered too.** `### 3.1`, `### 3.2`. Stops at three levels deep — if you're at `#### 4.1.2.3`, restructure.
- **Tables for enums, state transitions, role-permission matrices.** Easier to scan than prose lists.
- **Code blocks for schema, API payloads, ASCII diagrams.** Use fenced blocks with language tags (`ts`, `sql`, `json`, `bash`, etc.) where possible.
- **Cross-references as markdown links** using relative paths: `[multi-tenancy.md §3](./multi-tenancy.md)`. Section anchors not needed — the reader will scroll.
- **Status line at the top, always.** `> **Status:** ⚠ Draft — Unreviewed  ·  **Review ticket:** [T-NNN](../../TICKETS.md)` Once reviewed and ratified, the user can change `⚠ Draft — Unreviewed` to `✅ Ratified` or similar. Don't omit the status line.

### Cross-referencing

- When two contracts overlap, pick one as the home and have the other cross-reference it. Example: custom-domains attachment lives in `custom-domains.md`; request-time domain resolution lives in `multi-tenancy.md`. Each contract names the other in its "Out of scope" section.
- Cross-reference at section level when possible (`see [foo.md §3.2](./foo.md)`) — directs the reader to the exact spot.

### Open questions section

- This is where uncertainty lives. Embrace it. A contract with no open questions during a kickstart pass is probably one where the author made things up.
- Phrase each as a real question, not a vague pointer. Bad: "future work on rate limiting." Good: "Per-tenant rate limit defaults — currently 100 req/min for free tier; should this scale with plan tier? Defer until first complaint or 1000 active tenants, whichever comes first."

---

## Example sections to crib from

The Volume project (this user's reference codebase) has good exemplars. When in doubt, look at:

- **`docs/architecture/02-system/custom-domains.md`** — for state machines, API integration flows, and the "common mistakes" pattern
- **`docs/architecture/02-system/tenant-lifecycle.md`** — for lifecycle / state-transition contracts
- **`docs/architecture/02-system/security.md`** — for threat-model contracts
- **`docs/architecture/02-system/multi-tenancy.md`** — for cross-cutting infrastructure contracts
- **`docs/architecture/10-modules/module-surface-contract.md`** — for interface / capability contracts

Don't copy them verbatim — the project you're drafting for is different. But the *shape* (intro → scope → numbered substantive sections → files → open questions) is reusable.
