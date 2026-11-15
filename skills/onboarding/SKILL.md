---
name: onboarding
description: Use when designing, building, auditing or fixing how people get started in a product and keep going — first run, sign-up to first value, setup checklists, AI-assisted setup, import, templates and sample data, empty states, contextual help, guided tours, invited-teammate starts, re-onboarding, behaviour-triggered nudges, or "people sign up and don't come back". Project-agnostic and self-contained; reads the project's own rules and design system before proposing anything. Invoke via /onboarding.
user-invocable: true
argument-hint: "[init | audit | design | build] [surface, flow or kind of user]"
---

# Onboarding

Onboarding is not teaching the product. It gets one specific person to the first moment that proves the product is worth their time, gets out of the way, keeps them coming back until the product is where that work happens, and stays findable whenever they need help.

This skill is complete on its own. It works in any project and never assumes a stack, design system, library or storage choice: it finds the project's own and works inside them.

---

## Modes

Pick the mode from the request. If none is named: a question about what exists is `audit`, a request for a plan is `design`, a request to make it is `build`. If the project has no onboarding brief yet (§0a), run `init` first, then continue with the mode asked for.

| Mode | Does | Stops at | Output |
|---|---|---|---|
| `init` | §0, then §0a | A saved onboarding brief | The brief file, plus the open decisions put to the owner |
| `audit` | §0, then walks the product as a new user (§10) | Evidence and findings | Findings ranked by impact, each with what was seen (screenshot, file:line) and the fix |
| `design` | §0–§9 | A plan the team can build from | The design document (§11) |
| `build` | §0, a short design (activation table and the patterns chosen), then builds in the order of §2, then §10 | Working, verified UI | Code in the project's conventions, plus what was walked and what wasn't |

Scale the work to the target. One empty state does not need the full document; a whole first run does.

---

## Non-negotiable rules

These hold in every mode. A breach is reported and fixed, never shipped.

1. **Discoverable or it doesn't exist.** A feature is only usable if a first-time user can find it from visible UI, by exploring, without documentation or a direct URL. Onboarding never stands in for a missing entry point: fix the entry point.
2. **True, today.** Every hint, help text, tour step and checklist item describes what the product does now. No "soon", no "will". If behaviour can't be confirmed, the text doesn't ship.
3. **The product's own words.** Use UI labels exactly. Never invent a synonym in onboarding copy.
4. **Never in the way.** Nothing blocks the product. Every prompt can be skipped, every skipped thing is findable later, and nothing dismissed comes back.
5. **Accessible.** Keyboard-usable throughout, focus moved into and back out of every overlay, changes announced to screen readers, real heading order, meaning never carried by colour alone, reduced motion respected.
6. **The product's own building blocks.** Built from the project's design-system components and tokens, so onboarding looks like the product, not a plug-in.
7. **Confirm before acting.** Anything that sets up, sends, publishes or charges on the person's behalf (AI setup included) shows what it will do and waits for their yes.

---

## 0. Read the project first (do not skip)

If an onboarding brief exists (§0a), read it first and treat its confirmed items as decided. Then find and read before proposing anything:

1. **Operating rules:** `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md` or equivalent; decision records (ADRs, contracts). Note bans: raw elements, raw colours, client storage, new dependencies.
2. **The design system:** dialog, popover, tooltip, checklist, progress, empty state, toast. If a needed component is missing, follow the project's rule for that (usually: create the component, then use it).
3. **Dependency and licence policy** (see §8).
4. **Account model:** who signs up, who is invited, roles, separate end-client accounts.
5. **What exists:** first-run screens, setup wizards, checklists, empty states, sample data, help entry points, lifecycle email. Walk them (§10) before judging.
6. **Product decisions about the users:** their domains, and what the product must never assume (one country's rules, one business size, one workflow).

State what you found in a few lines. A rule you cannot find is an open question for the owner, with your recommendation, not a default you invent.

---

## 0a. The onboarding brief (`init`)

The brief is the project's saved onboarding truth, so later runs build on decisions instead of rediscovering them. Every mode reads it first; `init` creates or updates it.

**Where:** next to the project's product docs (for example `docs/onboarding.md`, or the folder its product definition lives in). If the project has nowhere obvious, `ONBOARDING.md` at the root. Update an existing brief; never start a competing one.

**How:**

1. Run §0, then gather what the project already knows about each kind of person, sign-up and first-run, existing onboarding and help pieces, import paths, AI features, lifecycle messages, and where per-person state is stored. Cite a file or doc for every fact.
2. Draft the brief. Fill in what the evidence supports. Where it doesn't, write your recommendation and mark it **provisional**.
3. Put the open decisions to the owner, most consequential first, a few at a time, each with a recommendation. Record answers as confirmed; leave unanswered ones provisional rather than holding up the brief.
4. Re-run `init` whenever the brief is out of date (a new kind of user, a changed first-value moment, a new import path).

**Contents:**

```markdown
# Onboarding brief

Last updated: <date>. Confirmed items are owner decisions; provisional items are recommendations awaiting one.

## People
Each kind of person who starts using the product: who they are, how they arrive, what their role can do. [source]

## Moments
Per person: setup minimum, first-value state, habit signal, how the product can tell. [confirmed | provisional]

## The branching question
The one early question, if any, and what each answer changes.

## Paths in
Import, AI-assisted setup, templates, sample data, hand-off steps: what exists [source], what is planned, what is ruled out.

## What exists today
First-run screens, checklists, empty states, help entry points, assistant, lifecycle messages, with paths.

## Building blocks and rules
Design-system pieces to use, dependency and licence rules, where per-person state is stored, words the product uses for things.

## Measurement
Which data states are counted, and the privacy rules that apply.

## Open decisions
Each with a recommendation.

## Not verified
What this brief states without having walked it.
```

---

## 1. Three moments, per kind of person

| Moment | Means | Typical length |
|---|---|---|
| **Setup** | The least the product needs before it can do anything useful | Minutes |
| **First value** (activation) | A real result in their own data that proves the promise | First session |
| **Habit** | The product is where this work happens; they return unprompted and bring the team | Weeks |

For each kind of person (account creator, invited teammate, end client, and any others the product has), write:

| Field | Example (generic) |
|---|---|
| Arrives wanting | "Send my first quote" |
| Setup minimum | Business name, currency (defaulted) |
| First-value state | A quote with status "sent" exists |
| Habit signal | A second quote within 14 days, or a teammate invited |
| How we know | A query or event the product can already answer |

Rules:

- Every moment is a **state in the data**. "Finished the tour" is never one.
- If the product serves different kinds of customer, branch on **one** early question ("What kind of work do you do?"), and make the answer change something visible: defaults, templates, the first task offered. A question whose answer changes nothing is a survey; drop it.
- If the owner hasn't chosen the moments, recommend them with reasons and mark them provisional. Once there is enough data, check that the chosen first-value state actually predicts who stays (§9), and revise if it doesn't.

---

## 2. Shorten the path before adding guidance

Guidance is a cost the person pays. Remove the need for it first, in this order:

1. **Delete steps.** Every required field before first value has to earn its place. Ask later for what you don't need now.
2. **Default everything.** Infer locale, time zone, currency and the like; show the default and let them change it. Never lock in a choice where the person's own rules apply.
3. **Do the setup for them, with their approval.**
   - **Presets and templates, programmatically:** a product with fixed structures should reach "set up" from a few answers alone. A short set of setup questions decides the settings and which presets and templates are loaded (types, services, templates, defaults). Every answer visibly changes something, every question is skippable with a shown default, later questions adapt to earlier answers, answers never hide or restrict a feature, and nothing the browser or account already reveals is asked. Load the product's existing records rather than inventing new ones for onboarding, and never invent values that are the person's to set, such as prices. This is the main path; it needs no AI.
   - **Import:** for anyone switching tools, bringing their data in is the strongest onboarding there is. Make it resumable, show what came across and what didn't, and let them fix mismatches.
   - **AI-assisted setup, as a last resort:** many people, creatives especially, are put off by AI, so their first interaction with a product should not be AI. Where the product uses AI, ask early how the person feels about it ("Keep AI off", "Only when I ask", "Help where it's useful", none preselected, off as a full first-class choice), make the answer set the product's AI setting, and offer AI-assisted setup only to someone who said yes. When offered: "describe your business" or "paste your website" produces a drafted setup shown as a reviewable list; they edit any line, it applies only on confirmation, anything inferred is labelled, and nothing about the business is invented.
4. **Templates over blank forms.** A filled starting point that becomes their real record the moment they edit it. Offer the few that fit the branch they chose in §1.
5. **Sample data, kept apart.** For exploring without risk: marked as sample everywhere it appears, removable in one action, and never included in real reports, exports, invoices or outgoing messages.
6. **Hand off a step.** Some setup belongs to someone else (DNS, payments, an accountant, IT). Let the person send that one step to the right person with everything they need, show it as "waiting on…" with its live status, and let everything else carry on.
7. **Fix labels and empty states** (§4) before adding hints.

Only then add guidance (§3).

---

## 3. Guidance, lightest first

Use the lightest pattern that works. Each heavier one needs a written reason why the lighter one wasn't enough.

| Pattern | Use when | Rules |
|---|---|---|
| **Clear label** | Always first | Most "needs help" is a naming problem |
| **Inline hint** | One control needs one sentence | Next to the control; no dismissal |
| **Empty state** | An area has nothing yet | §4 |
| **Setup checklist** | Several setup tasks gate first value | 3–7 items; each ticks off from **real state**, so doing it another way still counts; shows "waiting on…" for handed-off steps; resumable; dismissible; reachable again from help |
| **Contextual help** | Someone wants more than the label says | §5 |
| **Spotlight** | Finding the control is the hard part | Highlights the real control; the person acts on the real UI; one control per spotlight |
| **Guided flow** | A first task genuinely needs sequence | 3–7 steps on the real UI with real or sample data; skip and resume at every step; replayable from help |
| **Welcome screen** | Rarely | Only to ask the branching question or offer import or AI setup; never a feature tour |

Never:

- block the product behind onboarding;
- build a separate tutorial mode that isn't the real UI;
- show the same prompt again once it was dismissed or completed;
- run first-run onboarding for a returning user;
- explain standard patterns, or patronise;
- count a finished tour as success.

---

## 4. Empty states

Every list, board, inbox, report and search result has one, and there are five kinds:

| Kind | Says | Offers |
|---|---|---|
| **First use** | What will be here and why it matters, in one or two sentences | Create the first one; import; a template or sample |
| **Cleared** | Very little | The create action |
| **No results** | That the search or filter matched nothing | Clear filters; broaden the search |
| **No access** | That this exists and who can grant access | Ask for access, where the product supports it |
| **Error** | What failed, in plain words | Retry, and where to get help |

---

## 5. Contextual help

Help is there when someone wants it and invisible when they don't.

**Shape:** a short answer in place (what this is, and the one next action), with a link to the full article for depth. The short answer is the article's own summary, so the two come from one source and can never disagree. Opening help never loses the person's work; leaving the app for a long article opens it in a new tab.

**Every help unit has:**

- one intent: `tutorial` (learn by doing), `how_to` (reach a goal), `explanation` (understand a concept) or `reference` (look something up), never mixed;
- stable identifiers: `doc_id` (also the article's URL slug), `feature_id` (for coverage), `ui_anchor_id` (the screen or region it belongs to). Human-readable, independent of file paths or component names, unchanged once published;
- launch points: where in the UI it opens from, and whether it can spotlight the region it describes;
- verification: `introduced_at`, `last_verified_at`, and what was checked (labels, permissions, states, behaviour). Anything conditional or experimental is flagged.

**Coverage is enforced, not hoped for.** Where the project has a test suite, add a check that fails when a screen registers a `ui_anchor_id` with no help unit, or a help unit points at an anchor that no longer exists.

**An assistant, where the product has AI.** It answers only from the verified help, knows the screen (`ui_anchor_id`) and the person's account state, cites the article it used, and hands off to a person when the help doesn't cover the question. It never acts on their data without confirmation. Keep a set of real questions with expected answers and check the assistant against it whenever help or prompts change. The questions it can't answer are the clearest list of missing help.

**Keeping help true.** After each change that lands, map changed code to `ui_anchor_id`s and flag the help units that point there. Where browser automation exists, replay each `how_to`'s steps against the real app: a step that fails is proof the article is stale. Propose fixes for a person to accept; never publish rewritten help unreviewed.

---

## 6. After first value: habit and coming back

Onboarding continues after the first session.

- **Nudges triggered by behaviour,** not the calendar: "you set up payments but haven't sent an invoice", not "it's day three". Each names one next step and links straight to it. In-product first; email only where the project allows it, and never more than one in flight per person.
- **Team activation:** for products used by teams, the invite is part of onboarding. The invited person gets their own first run ("here's your part"), within their role, and the inviter sees when they've started.
- **Re-onboarding:** after a long absence, a role change or a significant release, a short "what changed since you were here", shown once, skippable.
- **Feature discovery:** once the basics are used, surface the next most useful capability at the moment it applies, not as a list of everything.
- **Celebrate briefly:** acknowledge first value and big milestones once, in a moment, then move on.

---

## 7. Feel: make it look and feel exceptional

How onboarding feels decides whether people trust the product. Aim for the polish of the best consumer software, inside the project's design system.

- **Motion with purpose:** 150–300 ms, eased or spring-like; spotlights glide between steps rather than jump; elements scroll into view smoothly before they are highlighted. With reduced motion on, swap motion for instant changes and fades.
- **Spotlight craft:** the cut-out follows the target's own corner radius with comfortable padding, the backdrop dims without hiding context, the card never covers what it points at, and it repositions on scroll, resize and layout change.
- **Cards that belong:** tour and hint cards use the product's own card, button and type components, not a library's default look.
- **Perceived speed:** never a spinner where a skeleton fits; optimistic updates where safe; setup steps that run in the background report progress and let the person carry on.
- **Copy with a voice:** short, second person, verbs on buttons ("Send your first quote"), progress stated honestly ("2 of 4"), no exclamation-mark enthusiasm.
- **Restraint:** one memorable moment (first value) beats scattered effects. Confetti, if any, once, small, and skipped under reduced motion.
- **Every state designed:** default, hover, focus, active, disabled, loading, error, done, for every onboarding element, in light and dark themes and at phone width.

---

## 8. Choosing libraries

Prefer a good existing library to hand-rolling, and choose it for **how it looks and feels to the end user**, within the project's licence rules. Bundle size is a secondary concern unless the project says otherwise.

**Selection, in order:**

1. **Licence** fits the project's distribution. Permissive (MIT, ISC, BSD, Apache-2.0) is generally safe. Copyleft that reaches a hosted service (AGPL) usually is not; check the project's policy.
2. **Renders the project's own components** for cards and tooltips (a custom-component or render hook), so onboarding matches the product exactly.
3. **Motion quality:** smooth transitions between steps, good scroll handling, reduced-motion support.
4. **Accessibility:** focus management, keyboard control, screen-reader announcements.
5. **Fits the stack:** framework version, server rendering, router.
6. **Maintained:** recent releases, issues answered.

**Candidates as of 2026-11** (verify licence and version in the registry before recommending):

| Library | Licence | Notes |
|---|---|---|
| react-joyride 3.x | MIT | React; custom components for steps; focus trapping, keyboard and ARIA support built in |
| nextstepjs 2.x | MIT | React with Next.js, React Router or Remix adapters; custom card components; animation through `motion` |
| driver.js 1.x | MIT | Framework-free; themeable with CSS classes and variables; keyboard, focus and screen-reader support; no runtime dependencies |
| @reactour/tour 3.x | MIT | React; check release recency |
| onborda 1.x | MIT | Next.js only |
| shepherd.js | AGPL-3.0 | Usually excluded for hosted products |
| intro.js | AGPL-3.0 | Usually excluded for hosted products |
| canvas-confetti | ISC | For a single celebration; honour reduced motion |

Checklists, empty states, hints and help panels rarely need a library: build them from the design system. For a help site, documentation frameworks such as Fumadocs and Starlight, and Pagefind for static search, are MIT-licensed at the time of writing.

When two candidates are close, **prototype the same three-step flow in both using the product's own components and compare them side by side** in light, dark and phone width. Choose on what you see.

Record the choice the way the project records dependencies: what it does, why not the platform, what it costs.

---

## 9. Where state lives and what to measure

- **Progress, dismissals and seen flags belong to the person's account** (server-side) whenever people sign in. Browser storage is lost across devices and clears, and the person gets onboarded again.
- **Checklist items are computed from data,** never set by a click.
- **Role-aware:** never prompt someone to do what their role can't.
- **Measure from the same data states** (§1), within the project's privacy rules:
  - activation rate: the share of new accounts that reach first value;
  - time to first value, by kind of person;
  - drop-off by step;
  - checklist completion, and which items are always skipped;
  - return within the first week;
  - help and assistant use by screen, which is where the screen itself is failing.
- **Small numbers are noise.** With few users, watch people instead (§10), and use the metrics as a check once there are enough of them.

---

## 10. Verify as a new user (required in every mode)

Nothing about onboarding is true until it has been walked.

1. Create a **fresh account or workspace** in a local or test environment, using the project's own seed or test-account tools. Never production data, never real credentials.
2. Walk from sign-up to first value for each kind of person in §1, the invited teammate included. Use browser automation where the project has it; keep screenshots.
3. Record the number of steps, required fields and time taken, and every point where you had to know something the screen didn't tell you.
4. Walk again as a **returning** user, as one who **skipped everything**, and with **sample data removed**. Nothing should nag; everything should still be findable; nothing sample should remain.
5. Keyboard-only and screen-reader passes on every onboarding surface; light and dark themes; phone width.
6. For AI setup or an assistant, run its question set and note any answer that is unsupported or wrong.

If a path could not be walked, say which and why. Never report it as working.

The best evidence is a real non-expert using it without help while someone notes where they stall. Recommend this whenever one is available.

---

## 11. Design document (design mode)

1. **What exists,** with evidence from §0 and §10.
2. **Moments table** (§1), provisional choices marked.
3. **Path changes** (§2), most impact first.
4. **Guidance plan** (§3): which pattern where, and why a lighter one wasn't enough.
5. **Empty states** per surface (§4).
6. **Help plan** (§5): units, identifiers, launch points, coverage check, assistant.
7. **Habit plan** (§6).
8. **Feel notes** (§7) and **library choice** (§8), with the prototype comparison if one was made.
9. **State and measurement** (§9).
10. **Open decisions for the owner,** each with a recommendation.
11. **What was not verified.**

Build order follows the same sequence: shorten the path, then empty states, then the checklist, then help, then anything heavier, then habit.

---

## Red flags

| Thought | Reality |
|---|---|
| "Let's add a product tour" | Tours are the heaviest pattern. Fix the path and empty states first. |
| "Store seen-state in localStorage" | Signed-in people switch devices. Store it on the account. |
| "Use the library's default tooltip" | It will look like a plug-in. Render the product's own card. |
| "Pick the smallest library" | Pick the one that looks and feels best within the licence rules. |
| "Onboarding is done when the tour completes" | Done is the first-value state in the data, then habit. |
| "Everyone gets the same welcome" | Owners, invited teammates and end clients start in different places. |
| "The AI can just set it up" | Presets and templates come first. AI is a last resort, only for people who opted in, and it drafts while the person confirms. |
| "We'll write the help later" | Help that drifts is worse than none. Give it identifiers and a coverage check from the start. |
| "I'll describe how it would feel" | Walk it as a new user, or say you didn't. |
