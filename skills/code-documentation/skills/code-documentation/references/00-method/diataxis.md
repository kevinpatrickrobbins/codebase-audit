# Diátaxis: the four documentation modes

This is the backbone. Before drafting any artifact, decide which **one** of the four modes it is — and hold that decision for the whole document. The reader arrives in one of two states (learning or working) with one of two needs (practical action or theoretical knowledge). Each combination has a mode that serves it and three that sabotage it.

## Contents

- [The quadrant](#the-quadrant)
- [The four modes, precisely](#the-four-modes-precisely)
- [The compass: pick a mode from intent](#the-compass-pick-a-mode-from-intent)
- [The purity rule (one mode per doc)](#the-purity-rule-one-mode-per-doc)
- [Smell test: "this doc mixes modes"](#smell-test-this-doc-mixes-modes)
- [How to split a bloated doc](#how-to-split-a-bloated-doc)
- [Per-mode do / don't + one example each](#per-mode-do--dont--one-example-each)

## The quadrant

Two axes. **Action ↔ Cognition** (is the reader *doing* or *knowing*?) and **Acquisition ↔ Application** (are they *studying* to gain skill, or *working* to apply it?).

```
                    PRACTICAL (action)        THEORETICAL (cognition)
  LEARNING      ┌───────────────────────┬───────────────────────────┐
  (acquisition) │  TUTORIAL             │  EXPLANATION              │
                │  learning-oriented    │  understanding-oriented   │
                │  "teach me by doing"  │  "help me understand why" │
                ├───────────────────────┼───────────────────────────┤
  WORKING       │  HOW-TO GUIDE         │  REFERENCE                │
  (application) │  task-oriented        │  information-oriented     │
                │  "help me do X"       │  "tell me the exact facts"│
                └───────────────────────┴───────────────────────────┘
```

Left column serves *the hands* (steps to run); right column serves *the head* (facts to know and reasons to grasp). Top row is for *acquiring* skill (a beginner studying); bottom row is for *applying* it (a competent person at work). A document that tries to sit in two cells fails both.

## The four modes, precisely

| Mode | Orientation | Reader state | Answers | Core promise |
|---|---|---|---|---|
| **Tutorial** | learning | beginner, studying | "Teach me, hold my hand" | **Guaranteed success** — follow it exactly and you finish, learning by doing |
| **How-to** | task | competent, working | "How do I achieve *this goal*?" | A **reliable recipe** for one real-world result; assumes competence |
| **Reference** | information | working, needs a fact | "What exactly is X?" | **Dry, complete, accurate** description of the machinery — structured like the code |
| **Explanation** | understanding | studying or reflecting | "Why is it like this?" | **Illumination** — context, trade-offs, history, alternatives; discursive |

- **Tutorial** is a *lesson*, not a task the reader chose. You pick a meaningful, concrete outcome; you guarantee it works on every supported platform; you minimize explanation (a sentence of "why" at most, deferred to Explanation). The reader must never get stuck. Concrete over abstract: real commands, real output, one happy path.
- **How-to** is a *recipe* for a goal the reader already has ("deploy to staging", "rotate an API key"). It assumes they know the basics; it is a sequence of actions, adaptable to their situation; it omits teaching and theory. It addresses the real world's messiness with conditional branches ("if you use Postgres, …").
- **Reference** is a *map / data sheet*. Austere, consistent, exhaustive, neutral. It describes — parameters, return types, flags, fields, error codes, defaults — and does not instruct or persuade. Structure mirrors the product's structure so lookups are fast. Examples illustrate usage but never become a tutorial.
- **Explanation** is a *discussion*. It connects topics, weighs alternatives, admits trade-offs and history, names what was rejected and why. It is read away from the keyboard. It makes no promise of completeness and gives no step-by-step.

## The compass: pick a mode from intent

Resolve the reader's verb, then read the row.

| If the reader's intent is… | The verb is | Mode | Don't accidentally write… |
|---|---|---|---|
| "I'm new — get me to a first win" | **learn / follow** | **Tutorial** | a how-to that assumes context they lack |
| "I have a specific goal to accomplish now" | **do / achieve** | **How-to** | a tutorial that teaches when they just want the steps |
| "I need the exact value / signature / flag" | **look up** | **Reference** | prose that buries the fact in narrative |
| "I want to understand the design / the why" | **understand** | **Explanation** | a reference dump with no reasoning |

Decision shortcut: **Is the reader studying or working?** Studying → top row (Tutorial / Explanation). Working → bottom row (How-to / Reference). Then: **action or cognition?** Action → left (Tutorial / How-to). Cognition → right (Reference / Explanation). The intersection is your one mode. Map mode to the concrete artifact via the Audience × Mode matrix in `SKILL.md`.

## The purity rule (one mode per doc)

**Every document is exactly one mode.** This is the single most common documentation failure and the rule everything else hangs on.

Why mixing fails: the four modes serve **opposed reader states** simultaneously, and serving one starves the others.

- A tutorial that stops to explain *why* breaks the learner's flow and momentum — they came to *do*, and now they're reading theory they can't yet anchor.
- A how-to padded with teaching wastes a working reader's time; they have the skill, they want the recipe, and the lesson is friction between them and their goal.
- Reference that argues or persuades stops being trustworthy as a lookup — a reader scanning for a default value should never have to parse an opinion.
- Explanation forced into numbered steps loses the freedom to wander, compare, and qualify that makes understanding possible.

Mixing also corrupts maintenance and findability: a "guide" that is one part tutorial, one part reference, and one part rationale has no single owner, no clear done-state, and no shelf it belongs on — so it rots, and search surfaces it for queries it can't answer. Purity is not pedantry; it is what makes a doc finishable, ownable, and findable.

## Smell test: "this doc mixes modes"

Run this against any draft or existing doc. Two or more hits means split it.

- **The "why" wedge.** A numbered step is followed by a paragraph of rationale ("We do this because the scheduler…"). → The rationale is Explanation; the step is Tutorial/How-to.
- **The exhaustive-options bloat.** A step lists *every* flag/parameter instead of the one needed now. → That table is Reference.
- **The teaching detour.** A how-to pauses to explain a concept from first principles. → That's a Tutorial or Explanation.
- **The opinion in the data sheet.** A reference entry says "you should prefer X". → Recommendation belongs in How-to or Explanation.
- **Title tells.** The title contains "and" or "guide" doing two jobs ("Install and understand auth"). → Two docs.
- **Audience whiplash.** One section assumes a beginner, the next assumes an expert. → Different modes, different readers.
- **Two done-states.** You can't answer "is this finished?" without "finished *for whom*?" → It's serving two jobs.
- **The headings disagree.** Headings mix `Getting started`, `API parameters`, and `Why we chose…` in one file. → Three modes.

## How to split a bloated doc

1. **Tag every section** with its true mode (T / H / R / E). Most bloated docs are one dominant mode plus parasitic fragments.
2. **Name the dominant mode** — that's what this document *becomes*. Keep its sections; cut the rest.
3. **Extract each foreign fragment** into the right home:
   - Rationale, trade-offs, history → an **Explanation** doc.
   - Parameter/flag/field tables, error codes, defaults → a **Reference** doc.
   - "How to accomplish Y" detours → separate **How-to** docs.
   - First-principles teaching → a **Tutorial** (or Explanation if no hands-on path).
4. **Replace with a cross-link**, never a copy — single source of truth. In prose: "For why this default exists, see [Explanation: scheduling model]." Wire the link in frontmatter `related[]`.
5. **Re-derive frontmatter** for each new doc: its own `diataxis`, `audience`, `slug`, `summary`, `section`, `order`, `related[]`. Set `status: draft` until verified.
6. **Verify the split**: each resulting doc passes the smell test alone, has one done-state, one owner, and one nav home.

> Note (Volume / `--site volume`): cross-links and "see also" use internal slugs and Airtable-tracked work items — **no** "Edit on GitHub", no PR/Issue links. Each split doc is a separate `collection_item`.

## Per-mode do / don't + one example each

### Tutorial — *learning, by doing*
**Do:** guarantee one concrete outcome; one happy path; real, tested commands and their real output; reassure ("you should see…"); minimal prose.
**Don't:** offer choices, explain alternatives, link away mid-flow, assume prior setup, or let the reader hit a dead end.

> *Build your first endpoint.* You'll run a server and get a live JSON response in about ten minutes — no prior framework knowledge needed. Run `npm create app@latest demo`, then `cd demo && npm run dev`. Open `http://localhost:3000/api/ping`. You should see `{"status":"ok"}`. You just served your first route — next we'll add a database.

### How-to — *a recipe for a goal*
**Do:** name the goal in the title ("Rotate a leaked API key"); assume competence; give ordered, adaptable steps; branch for real-world variants; state the success check.
**Don't:** teach concepts, enumerate every option, or guarantee learning — the reader already has the skill.

> *Rotate a leaked API key.* 1. Generate a replacement: `app keys create --scope=prod`. 2. Deploy it to the secret store your platform uses (Vault: `vault kv put …`; AWS: `aws secretsmanager put-secret-value …`). 3. Revoke the old key: `app keys revoke <id>`. 4. Confirm: `app keys list` shows only the new key as `active`.

### Reference — *the exact facts*
**Do:** describe, don't instruct; be exhaustive and consistent; mirror the code's structure; state types, defaults, constraints, errors; generate from source where possible.
**Don't:** recommend, persuade, narrate, or omit edge cases.

> **`createClient(options)`** → `Client`
> | Option | Type | Default | Notes |
> |---|---|---|---|
> | `timeout` | `number` (ms) | `5000` | Per-request; `0` disables. |
> | `retries` | `number` | `3` | Capped at `10`; exceeding throws `RangeError`. |
> Throws `AuthError` when `apiKey` is missing or malformed.

### Explanation — *the why*
**Do:** discuss context, trade-offs, history, alternatives considered; connect topics; admit what's imperfect; read well away from the keyboard.
**Don't:** give numbered steps, list every parameter, or promise completeness.

> *Why retries default to 3.* Early versions retried indefinitely, which turned transient upstream blips into thundering-herd outages. We considered exponential backoff with no cap, but unbounded retries shift load onto an already-struggling service. Three bounded attempts cover the overwhelming majority of transient failures while failing fast enough to surface real outages — a deliberate trade of completeness for blast-radius control.
