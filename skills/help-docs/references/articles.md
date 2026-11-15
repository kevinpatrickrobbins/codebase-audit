# Articles

How-to guides, explanations, reference pages and getting-started guides: content found
by search, from a link in the app, or through an assistant. For troubleshooting and
FAQs see support-docs.md.

## Contents
- One article, one job
- How-to
- Explanation
- Reference
- Getting started
- Writing rules
- Titles and findability
- Coverage

## One article, one job

| Kind | Job | Title |
|---|---|---|
| How-to | Steps to reach one goal | The goal: "Invite a teammate" |
| Explanation | How something works and why | The concept: "How syncing works" |
| Reference | Lookup | The thing: "Export formats" |
| Getting started | The shortest path to first value | "Get started with <product>" |

If a how-to needs a concept, link to the explanation; do not fold it in. Every article
stands alone: a reader may land on it from search with no context (methods.md, Every
Page Is Page One).

## How-to

```markdown
# <Goal, as a verb phrase>

<One or two sentences: what this does and when you would do it.>

**Before you start:** <role, plan, setup or prior step; omit if none>

1. Go to **<Navigation path → Screen>**.
2. <One action per step, the control named exactly as labelled, in bold.>
3. <What the user sees that confirms it worked.>

**What happens next:** <who is notified, what changes, what can be undone>

## If something goes wrong
- **<What the user sees>:** <why, and what to do>

## Related
- <Link text naming the destination>
```

## Explanation

```markdown
# <How X works>

<The idea in two or three plain sentences.>

## <The parts or stages>
<What each means for the user, with an example using realistic values.>

## What this means for you
<The choices the user makes and their consequences.>

## Related
```

A diagram often carries an explanation better than paragraphs (visuals.md).

## Reference

One intro line, then a table: one row per item, columns for what it is, what it means
and what the user can do about it. Complete and accurate over readable; keep prose out
of tables. Generate it from the product's own definitions where the project allows, so
it cannot drift.

## Getting started

```markdown
# Get started with <product>

<What you will have by the end. How long it takes, if known.>

**You will need:** <what to have ready>

## 1. <First step, as an outcome>
<Why it matters, in a line. Then the steps.>

## 2. <Next step>

## 3. <The step that reaches first value>
<What the user now sees. Say plainly that they are set up.>

## What to do next
- <Two or three most useful next tasks, linked>
```

Find first value from the product map's "First run". Cut every step that can be
deferred, defaulted or done for the user. Options and edge cases go in their own
articles. Check it by following it exactly from a clean state.

## Writing rules

- The words on the screen, exactly; control names in bold.
- One action per step. Numbers for sequences, bullets for sets.
- Where before what: "On the Team page, select **Invite**."
- Give the navigation path the first time a screen is named.
- Second person, present tense, active voice, short sentences.
- Prerequisites and limits before the steps. Warnings before the step they concern.
- Say what a destructive action does and whether it can be undone, before the step.
- Explicit nouns over "it" and "this"; no "as mentioned above". Sections are read alone.
- No "simply", "just", "easily"; no marketing; no congratulations for routine steps.
- Nothing that does not exist yet.
- Follow the project's style guide, spelling and wording guards.
- **Reused text has one source.** A warning, a prerequisite or a product name that
  appears on many pages is kept once, as a shared snippet or variable, where the
  platform supports it; otherwise link to the one page that states it. Do not paste
  copies.
- **Where help is translated**, write the source language only: whole sentences, no
  idiom, no text inside images, the same term every time. Translations follow the
  project's process.
- **A how-to can be tested.** Where the project already has end-to-end tests, a how-to
  for a main job can be backed by a test that follows its steps, so a product change
  that breaks the article fails a check. Propose it as a ticket; do not add test tooling
  the project lacks.

## Titles and findability

- Titles use the words a user would type, and start with the verb for how-tos.
- The first paragraph answers "is this the page I need?"
- Headings describe their section's content, so a reader or an assistant can jump.
- Every article is linked from the screen it concerns where the app allows, and from
  related articles.
- One article per question. Before writing, search for an existing one and improve it.

## Coverage

From the product map: every main job has a how-to; every concept under "Where it gets
hard" has an explanation; every set of states, limits or options has a reference; first
run is covered. Write the most-asked first. List what was left out and why.
