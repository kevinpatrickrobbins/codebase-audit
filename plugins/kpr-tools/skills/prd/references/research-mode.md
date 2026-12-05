# Mode C — State-of-the-Art Research Playbook

The user named a product category and wants the best-possible version of it. You're going to
research what the market actually does, what real users actually love and hate, and synthesize a
PRD that combines the strongest features with solutions to the loudest frustrations.

**The one rule that makes this work:** ground everything in evidence. The PRD should make a reader
lean in *because it's right*, not because it's hyped. A feature that no product offers and no user
has asked for isn't visionary — it's a guess wearing a suit. Vision belongs in the *synthesis*
(the unique combination you propose), not in invented facts.

If a `deep-research` skill is available and the category is broad, you may use it for the
search-and-synthesis legs. But the structure below — the feature matrix and the table-stakes /
differentiator / gap classification — is what turns research into a PRD, so apply it regardless.

---

## 1. Frame the category (before searching)

Write down, in one or two lines each:

- **The category** as you understand it, and any sub-segments (e.g., podcast hosting splits into
  hobbyist, professional/monetizing, and enterprise/network tiers — they want different things).
- **The incumbents you'll investigate** — name 4–8 real products. If you don't know the market,
  your first search is "best {category} 2024/2025" and "{category} alternatives" to surface them.
- **The user segments** whose sentiment you'll mine.

If the category is ambiguous or spans wildly different segments, ask the user one scoping question
before burning research effort (e.g., "Podcast hosting for indie creators, or for networks/enterprises?
The feature set diverges a lot"). One question, then proceed.

---

## 2. Competitor feature sweep

For each incumbent, find what they actually offer. Use `WebSearch` / `WebFetch` (or the browser
tools). Pull from product pages, pricing/feature pages, docs, and comparison/review articles.

Build a **feature matrix** — features as rows, competitors as columns, ✓ / ✗ / partial in cells.
This is the backbone of the whole analysis because it mechanically reveals the three categories
that drive the PRD:

- **Table stakes** — nearly everyone has it. The PRD *must* include these or the product looks
  broken on arrival. They're not differentiators; they're the cost of entry.
- **Differentiators** — only one or a few offer it, and (per §3) users praise it. These are where
  a product earns love.
- **Gaps** — *nobody* does it well, yet users keep asking (per §3). The richest territory: solving
  a documented, unmet need is what makes a PRD exciting rather than derivative.

**Classification rules — apply these mechanically before finalizing the matrix:**
- If a feature has ✓ for ≥ half the competitors you analyzed, it is **table stakes**, not a
  differentiator. Labeling a common feature as a differentiator is the most frequent research error
  and makes the whole matrix unreliable.
- A feature can only be labeled **differentiator** if fewer than half the competitors offer it AND
  sentiment mining (§3) confirms users actively value it.
- A feature can only be labeled **gap** if ≤1 competitors offer it well AND there is documented
  user demand for it (a complaint or a wish, not just an assumption).

**Live verification of pricing and specific feature details:**
Competitor pricing and feature specifics (free tiers, pricing tiers, specific limits, commission
rates) change frequently. For any specific number or capability you plan to cite in the PRD:
1. Fetch the competitor's current pricing or feature page directly — don't rely on training
   knowledge or third-party comparison articles for these specifics.
2. Note the date you verified it. If you cannot verify a specific claim live, hedge it:
   "as of [source date]" or label it `**OPEN:** verify current pricing before publishing".
3. Commission rates, storage limits, and transcript pricing are the most commonly stale facts.

Cite the source for each notable feature so the claim is checkable.

---

## 3. Sentiment mining (the part people skip — don't)

Features tell you what exists; sentiment tells you what *matters*. This is what makes the PRD
resonate instead of read like a spec sheet. Find what real users say:

- Search reviews (G2, Capterra, Trustpilot, app stores), community threads (Reddit, Hacker News,
  niche forums), and "X vs Y" comparison discussions.
- For each competitor, capture: **what users love** (→ these validate differentiators worth
  matching or beating) and **what users hate / wish existed** (→ these are your gap candidates and
  pain-point fodder for the problem statement).

Discipline that keeps this honest:

- **Quote sparingly and never fabricate.** Paraphrase the *theme* ("multiple reviewers complain
  about export taking too long") rather than reproducing review text. One short quoted phrase max
  per source, in quotes — most of the time, paraphrase.
- **Theme, don't cherry-pick.** One angry review isn't a trend. Look for repeated signal across
  sources before you treat a frustration as real.
- **No invented sentiment.** If you can't find what users think about something, say
  `**OPEN:** no clear user sentiment found on X` — don't manufacture a complaint to justify a feature.

---

## 4. Synthesize the "droolworthy" product

Now combine. The aspirational product =
**all the table stakes** + **the best differentiators across the market** + **solutions to the
top documented gaps**. That combination is the thing no single competitor offers — which is exactly
why a potential user would want it.

Translate findings into the definition.md sections (see SKILL.md for the full template):

- **Problem statement (§1)** ← the dominant frustrations from §3. Lead with the pain users actually
  voice.
- **Target users (§2)** ← the segments from §1, sharpened by who complains loudest about what.
- **Value proposition (§3)** ← the synthesis sentence: the unique combination you're proposing.
- **Functional requirements (§5)** ← tag every "must have" with provenance:
  - `(table-stakes)` — required to compete
  - `(differentiator)` — a loved feature you're matching/beating, name the competitor it comes from
  - `(fills gap: <pain point>)` — solves a documented unmet need from §3
  This tagging is non-negotiable in Mode C: it's the audit trail proving the PRD is grounded, and it
  makes the eventual MVP-scoping conversation evidence-based instead of opinion-based.
- **Roadmap** ← table-stakes and the one or two killer differentiators go in Phase 1 (you must be
  credible at launch); deeper differentiators and gap-filling bets phase in later.

**Ambition is allowed — fabrication is not.** Proposing a novel *combination* of real features, or
a fresh take on a documented unmet need, is the job. Inventing a feature competitor X has when they
don't, or a user complaint nobody made, is not. When you genuinely don't know, an honest
`**OPEN:**` beats a confident fiction every time.

---

## 5. Third output file: `market-analysis.md`

Mode C preserves its research so the PRD's claims stay checkable and the next person doesn't redo
the work. Write `docs/architecture/01-product/market-analysis.md`:

```
# Market Analysis: {Category}

> **Status:** ⚠ Draft — Unreviewed  ·  **Review ticket:** [T-003](../../TICKETS.md)
> Research basis for [definition.md](./definition.md). Snapshot as of {today's date}.

---

## 1. Category & segments
{The framing from §1.}

## 2. Competitors reviewed
| Product | Positioning | Notable for |
|---------|-------------|-------------|
| {name} | {who it targets} | {what it's known for} | {source URL} |

## 3. Feature matrix
{The §2 table: features × competitors. Mark table-stakes, differentiators, and gaps.}

## 4. User sentiment
### Loved
- {theme} — {which products, source}
### Disliked / wished-for
- {theme} — {which products, source}

## 5. Synthesis → PRD
{How the findings map into the PRD: which gaps became requirements, which differentiators were
adopted, what the proposed combination is and why it's compelling.}

## 6. Sources
- {URL — what it supported}

## 7. Open questions
- **{Question}** — {unresolved market/sentiment uncertainty}
```

File a review ticket `T-003: Review and ratify market-analysis.md` alongside the other two.

---

## 6. Pacing

Don't disappear for twenty searches and resurface with three files. After the competitor sweep and
sentiment pass, surface a quick read of the landscape — "here's the matrix, here are the gaps I'm
seeing, here's the product I'd propose" — and let the user react before you write the full PRD. They
may know the space and can redirect you ("ignore enterprise, I'm building for hobbyists") before the
synthesis hardens around the wrong segment.
