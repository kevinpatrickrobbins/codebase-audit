# Write a tutorial that guarantees a first win

Read this before authoring any **Tutorial** (Diátaxis learning mode): getting-started pages, first-run walkthroughs, "build your first X." A tutorial is a *lesson you control*, not a task the reader chose. Its one promise is **guaranteed success**: a beginner who follows it exactly reaches a real, visible win and learns by doing. If any step can fail or fork, it is not a tutorial yet.

## Contents

- [Tutorial vs how-to — do not confuse them](#tutorial-vs-how-to--do-not-confuse-them)
- [The seven rules of a guaranteed-success tutorial](#the-seven-rules-of-a-guaranteed-success-tutorial)
- [Structure: the fixed skeleton](#structure-the-fixed-skeleton)
- [Procedure: how to write one](#procedure-how-to-write-one)
- [First-run / getting-started patterns](#first-run--getting-started-patterns)
- [Step anatomy: action → expected result](#step-anatomy-action--expected-result)
- [Tutorial smells (fix before ship)](#tutorial-smells-fix-before-ship)
- [Copy-ready tutorial template](#copy-ready-tutorial-template)

## Tutorial vs how-to — do not confuse them

The most common failure is writing a how-to and calling it a tutorial (or the reverse). They serve opposed reader states; pick one and commit. See `diataxis.md` for the full quadrant.

| | **Tutorial** (learning) | **How-to** (a task) |
|---|---|---|
| Reader | Beginner, *studying* | Competent, *working* |
| Reader's question | "Teach me — I don't know what I don't know" | "How do I achieve *this goal* I already have?" |
| Outcome | One outcome **you** chose to teach a skill | The outcome **the reader** brought |
| Choices | **None.** One path; no branches | Branches for real-world variants (Postgres vs MySQL) |
| Failure | **Cannot be allowed** — every step works | Reader can recover; assumes judgment |
| Explanation | Minimal; link out to Explanation | Minimal; assumes they know why |
| Completeness | Not exhaustive — just enough to succeed | Covers the realistic variants of the task |
| Done when | Reader finished and *learned* | Reader achieved the goal |

Quick test: if you wrote "depending on your setup…" or "if you prefer…", you are writing a how-to. A tutorial removes that choice for the reader by picking for them.

## The seven rules of a guaranteed-success tutorial

1. **State the win up front.** First paragraph: what they will build, that it is real, and roughly how long. "In about 10 minutes you'll have a running API that returns live JSON."
2. **Guarantee every step.** Every command, on every supported platform, produces the stated result. No step depends on a choice the reader could get wrong. If a step can fail for a common reason, either remove the cause or pre-empt it inline.
3. **Concrete over abstract.** Real commands, real filenames, real output — never "your-project-name" prose where a literal value teaches better. Show, don't characterize.
4. **One path, no choices.** No "you could also…", no option menus, no "depending on." Decide for the reader. Alternatives live in how-tos; reasons live in Explanation.
5. **Minimal explanation.** At most one sentence of *why* per step, and only when it prevents confusion. Link to Explanation docs for the rest — do not teach theory mid-lesson.
6. **Expected result after every step.** The reader must always know they are on track. End each step with what they should see ("You should see `{"status":"ok"}`").
7. **End with accomplishment + next steps.** Name what they just did and learned, then point to the obvious next doc (a how-to or the next tutorial). The win must feel earned.

## Structure: the fixed skeleton

Every tutorial follows this order. Do not reorder; progressive disclosure is the point (quality bar point 4).

1. **Title** — "Build/Create your first X" or "Get started with X" (sentence case).
2. **What you'll build** — the concrete outcome + time estimate + a line on who it's for / assumed knowledge.
3. **Before you begin** — prerequisites as a checklist (versions pinned, accounts, installs). Everything needed, nothing optional.
4. **Numbered steps** — each = one action + its expected result. 5–12 steps is typical; if it sprawls past ~15, the scope is too big.
5. **What you accomplished** — recap the win and the skills gained, in the reader's words.
6. **Next steps** — 2–4 links: the natural follow-on how-tos and the next tutorial.

## Procedure: how to write one

1. **Run the whole thing yourself first, from a clean state.** A fresh clone / new account / empty directory. Tutorials break because the author had hidden state. Capture every real command and its real output as you go (`source-of-truth.md`) — these become your verbatim examples.
2. **Pick one outcome that teaches a skill.** Meaningful and small. "Serve your first route," not "build a production app." The outcome exists to make the lesson land.
3. **Decide every choice for the reader.** Pick the language, the DB, the OS path. Note the alternatives you cut — they may become how-tos (surface them, don't fold them in).
4. **Write steps as imperative actions**, one action per step, each followed by the result you actually saw. Paste real output, not a paraphrase.
5. **Strip explanation to one sentence per step max.** Move every "because…" into a linked Explanation doc; leave a cross-link, not a copy.
6. **Pin prerequisites to tested versions.** The `version` you tested against goes in frontmatter and the prereq list.
7. **Capture or flag assets.** Screenshots of real UI: capture from the running app (`mcp__Claude_Preview__preview_screenshot` or `mcp__plugin_playwright_playwright__browser_take_screenshot`, or the `webapp-testing` skill). If the app can't run, emit an explicit TODO-capture placeholder whose alt text names the gap — never invent a screenshot. See `quality-bar.md`.
8. **Re-run from clean once more, following only your own words.** If you get stuck, the reader will too. Fix, repeat until it flows start to finish with zero outside knowledge.

## First-run / getting-started patterns

The getting-started page is most readers' first contact — it sets whether they continue. Specifics that matter:

- **Time-to-first-win under ~10 minutes.** If setup is longer, split: a "Quickstart" that reaches a trivial win fast, then a fuller tutorial. The first success buys patience for the rest.
- **One prerequisites block, pinned and copy-pasteable.** `node >= 20`, not "a recent Node." Give the exact install command. A reader who fails at prerequisites never reaches step 1.
- **Copy-pasteable commands, each on its own line**, with the working directory explicit (`cd demo && npm run dev`). Never assume they're in the right folder.
- **Show the expected output verbatim** so they can confirm without guessing — the JSON body, the log line, the URL that now works.
- **One happy path only.** Defer auth, config, deployment, and edge cases to how-tos linked from "Next steps."
- **End at a working, visible thing** they can point at — a live endpoint, a rendered page, a CLI that prints a result. Abstract "you're set up now" is a weak ending; a real response is a strong one.

## Step anatomy: action → expected result

Each step is an instruction plus proof. The proof is non-negotiable — it is how the reader knows the guarantee held.

```markdown
## 2. Start the development server

Run the server from the project directory:

\`\`\`bash
cd demo
npm run dev
\`\`\`

You should see:

\`\`\`text
  ▲ Next.js 15.1.0
  - Local:  http://localhost:3000
  ✓ Ready in 1.2s
\`\`\`

The server is now running. Leave this terminal open and continue in a new one.
```

Note the shape: imperative heading → one command block → the real output the reader will see → a one-line orientation for the next step. No theory, no options.

## Tutorial smells (fix before ship)

- **A choice appears** ("if you prefer Yarn…") → remove it; pick one for the reader.
- **A step has no expected result** → add what they should see; an unverifiable step breaks the guarantee.
- **A paragraph of *why* interrupts the flow** → cut to one sentence, link to Explanation.
- **An options table creeps in** → that's Reference; link to it, don't inline it.
- **Prerequisites are vague** ("a recent version of…") → pin exact versions you tested.
- **It assumes prior setup** the reader was never told to do → add the missing prereq or step; the lesson must start from a state the reader can actually reach.
- **Ends with no recap or next step** → add "What you accomplished" + 2–4 forward links.

## Copy-ready tutorial template

Fill every field; replace the bracketed guidance with tested specifics. Frontmatter is the canonical set from `content-model-and-frontmatter.md`. For `--site volume`: no "Edit on GitHub", no PR/Issue links — follow-ups become Airtable tickets; the doc serializes via `volume:tutorial` (+ `volume:tutorial-step` per step).

```markdown
---
title: "Build your first [thing]"
slug: build-your-first-thing
summary: "[One sentence: what the reader will build and the skill it teaches.]"
audience: user            # or developer | contributor
diataxis: tutorial
section: getting-started
order: 10
status: published
tags: [getting-started, tutorial, first-run]
related: [next-howto-slug, related-explanation-slug]
version: "1.4.0"          # the version you tested every step against
last_reviewed: 2026-06-07
owner: "docs-team"
seo:
  title: "Build your first [thing] | [Product] Docs"
  description: "[≤160 chars: follow this guide to build [thing] in about [N] minutes.]"
---

# Build your first [thing]

In about **[N] minutes** you'll build a working [concrete outcome] and see it
[do the visible thing]. No prior [framework] experience needed — every step is
laid out and the result is shown so you always know you're on track.

## Before you begin

You need:

- [ ] [Tool] version [X.Y] or later — install with `[exact command]`
- [ ] [An account / API key with scope `[scope]`]
- [ ] About [N] minutes

## 1. [First action, imperative]

[One line of instruction.]

\`\`\`bash
[exact, tested command]
\`\`\`

You should see:

\`\`\`text
[real output captured from a clean run]
\`\`\`

[One sentence orienting them to the next step.]

## 2. [Next action]

[Instruction.]

\`\`\`bash
[exact command]
\`\`\`

You should see [the expected result — real value, not a paraphrase].

## 3. [Action that produces the visible win]

[Instruction.]

Open `http://localhost:3000/[path]`. You should see:

\`\`\`json
{ "status": "ok" }
\`\`\`

That's your [thing], live.

<!-- If a screenshot is needed and the app can't be run, use an explicit placeholder
     (never invent the image):
<!-- TODO(capture): screenshot — run `npm run dev`, open http://localhost:3000/[path],
     save to ./img/first-thing.png. owner: @docs -->
![TODO capture the running [thing] at /[path]](./img/first-thing.png "pending capture")
-->

## What you accomplished

You built a working [thing] and saw it [visible result]. Along the way you learned
to [skill 1] and [skill 2] — the foundation for everything else here.

## Next steps

- [How to [add the next capability]](../how-to/add-capability.md)
- [How to [deploy it]](../how-to/deploy.md)
- [Tutorial: build your second [thing]](./second-thing.md)
- Curious *why* it works this way? See [Explanation: [topic]](../explanation/topic.md).
```
