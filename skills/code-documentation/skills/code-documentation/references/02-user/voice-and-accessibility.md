# Voice and accessibility

The prose-craft and accessibility layer for every doc. Quality-bar point 6 (Accessible & inclusive) and point 7 (i18n-ready) are scored against this file. Apply it to user-facing docs hardest; relax reading-grade targets — never the accessibility floor — for developer/operator docs. These are rules to *enforce*, not advice to consider.

## Contents

- [1. Sentence mechanics (Google + Microsoft)](#1-sentence-mechanics)
- [2. Word choice and UI verbs](#2-word-choice-and-ui-verbs)
- [3. Headings, lists, and structure](#3-headings-lists-and-structure)
- [4. Plain language and reading level](#4-plain-language-and-reading-level)
- [5. WCAG 2.2 for docs](#5-wcag-22-for-docs)
- [6. Inclusive language](#6-inclusive-language)
- [7. Internationalization readiness](#7-internationalization-readiness)
- [8. Enforce with Vale](#8-enforce-with-vale)
- [9. Do / Don't quick table](#9-do--dont-quick-table)
- [10. Anti-LLM writing patterns](#10-anti-llm-writing-patterns)

---

## 1. Sentence mechanics

| Rule | Standard | Apply it |
|---|---|---|
| **Second person** | Address the reader as "you". Avoid "we" for instructions; reserve "we" for the product team's voice in explanations. | "You receive a token." not "The user receives a token." |
| **Active voice** | Subject performs the verb. Passive hides the actor. | "The API returns a 200." not "A 200 is returned." |
| **Present tense** | Describe behavior in the present, even for outcomes. | "The build creates a `dist/` folder." not "The build will create…" |
| **Imperative for steps** | Start each instruction with a verb. | "Run `npm install`." not "You should run…" |
| **One idea per sentence** | Split compound sentences. Target ≤ 25 words. | Break at "and", "but", ";". |
| **Define acronyms on first use** | Spell out, then parenthesize the acronym; reuse the short form after. Exempt only universally known ones (API, URL, HTML). | "Cross-origin resource sharing (CORS) blocks the request. CORS rules live in…" |
| **Contractions OK** | Google + Microsoft both allow them; they lower reading grade and warm the tone. | "don't", "you'll", "it's". |
| **Oxford comma** | Use the serial comma. | "tokens, scopes, and secrets" |

---

## 2. Word choice and UI verbs

**"Select" over "click".** Use **select** for choosing UI controls — it covers mouse, touch, keyboard, and assistive tech. Reserve **click** only when the action is mouse-specific (e.g., right-click). Other input verbs (Microsoft Writing Style Guide):

| Action | Verb | Don't use |
|---|---|---|
| Choose a control, link, menu item, checkbox | **select** | click, click on, tap on |
| Type into a field | **enter** | input, key in, type in |
| Open a menu and choose | **select X > Y** | navigate to, go into |
| Move through pages/screens | **go to** | navigate to |
| Press a physical key | **press** (e.g., press **Enter**) | hit, strike |

**Ban these weasel words** — they shame the reader who *did* find it hard, and they add nothing:

> simply, just, easy, easily, obviously, of course, clearly, trivial, simple, quickly, basically, merely

Rewrite by deleting the word or naming the actual step. "Simply run the migration" → "Run the migration".

**Other word rules:**
- Avoid "please" in instructions — it is filler, not politeness, in a procedure.
- "may" = permission, "might" = possibility. Prefer "can" for capability.
- One term per concept. Pick "sign in" *or* "log in" and never alternate — drift confuses search, readers, and translators.
- Avoid Latin abbreviations (e.g., i.e., etc.) in user docs; write "for example", "that is", "and so on". They translate badly and raise reading grade.
- Bold **UI labels** exactly as they appear on screen: select **Save changes**. This is also an i18n anchor (§7).

---

## 3. Headings, lists, and structure

- **Sentence case for headings and titles.** Capitalize the first word and proper nouns only. "Configure your webhook endpoint" not "Configure Your Webhook Endpoint".
- **Headings as goals, not labels.** Name the reader's task. "Rotate a leaked key" beats "Key rotation". Task-shaped, descriptive, skimmable.
- **No skipped levels.** `h1 → h2 → h3` in order; never jump h2 → h4 (WCAG 1.3.1, and screen-reader navigation). One `h1` per doc — the title.
- **Headings are not the first sentence.** Don't let body text depend on the heading's words; the paragraph must stand alone (a screen reader may read them out of context).
- **Parallel list structure.** Every item in a list shares grammatical form — all imperative, or all noun phrases, or all full sentences. Never mix.

  ```markdown
  <!-- Parallel: all imperative -->
  - Generate a replacement key.
  - Deploy it to your secret store.
  - Revoke the old key.

  <!-- Not parallel — fix this -->
  - Generate a replacement key.
  - Deployment to the secret store.
  - You should then revoke the old one.
  ```

- **Numbered lists for ordered steps; bullets for unordered sets.** Don't number a set that has no sequence.
- **Lead with a summary.** First paragraph states what the doc does and who it's for. Readers and RAG both read it first.

---

## 4. Plain language and reading level

Follow ISO 24495-1 (plain language) and [plainlanguage.gov](https://www.plainlanguage.gov/guidelines/): the reader can find what they need, understand it the first time, and use it. Tactics:

- Common words over formal ones: **use** not utilize, **help** not facilitate, **about** not regarding, **start** not commence, **enough** not sufficient.
- Front-load the sentence: put the main clause first, conditions after. "Enter your key to authenticate" not "To authenticate, having obtained a key, enter it".
- Cut throat-clearing: "It is important to note that", "In order to" → "To", "At this point in time" → "now".
- Average sentence ≤ 20 words; average paragraph ≤ 4 sentences.

**Reading-grade targets** (Flesch-Kincaid Grade Level; from `quality-bar.md`):

| Audience | Target grade | Note |
|---|---|---|
| End user | 7–9 | Aim grade 8. Hard floor: nothing above grade 12. |
| Developer / contributor | 10–12 | Technical terms raise the score legitimately; don't dumb down the API. |
| Operator runbook | ≈ 8 | Terse imperative — read under pressure, must parse fast. |

Measure, don't guess. Quick checks:

```bash
# Vale ships a readability metric; or use a dedicated CLI:
# textlint uses .textlintrc for rule config — no --rule flag on the CLI
npx textlint docs/                          # reads .textlintrc (configure write-good, alex there)
# Python one-liner for Flesch-Kincaid grade on a file:
python -c "import textstat,sys;print(textstat.flesch_kincaid_grade(open(sys.argv[1]).read()))" docs/guide.md
```

`.textlintrc` example enabling write-good:

```json
{
  "rules": {
    "write-good": { "passive": true, "weasel": true, "wordy": true }
  }
}
```

A high score usually means long sentences and long words — split sentences and swap in shorter synonyms before anything else.

---

## 5. WCAG 2.2 for docs

Documentation is a web page; it inherits WCAG 2.2 AA. The rules a doc author controls:

**Meaningful alt text (1.1.1).** Describe the *information the image conveys for this doc*, not its pixels. State what the reader should learn from it.

```markdown
<!-- Good: conveys the meaning -->
![The Settings page with the "Save changes" button highlighted in the lower right](./img/settings-save.png)
<!-- Bad: describes nothing useful -->
![screenshot](./img/settings-save.png)
```

- Purely decorative images get **empty** alt (`alt=""`) so screen readers skip them — but a screenshot that carries a step is never decorative.
- Never bake instructional text only into an image; repeat it in prose (also an i18n rule, §7). If an asset isn't captured yet, use the explicit TODO-capture placeholder from `quality-bar.md` — the visible alt states the TODO so the gap is loud. Never invent a screenshot.

**Descriptive link text (2.4.4 / 2.4.9).** Link text must make sense out of context — screen-reader users tab through a list of links. Never "click here", "read more", "this link", or a bare URL as the label.

```markdown
<!-- Good -->
See [how to rotate an API key](./rotate-api-key.md).
<!-- Bad -->
To rotate a key, [click here](./rotate-api-key.md).
```

**Heading order (1.3.1, 2.4.6).** Logical, sequential, no skipped levels (see §3). Headings are the primary navigation mechanism for assistive tech.

**Sufficient contrast (1.4.3 / 1.4.11).** Text contrast ≥ 4.5:1 (≥ 3:1 for large text and UI/graphical components). Applies to diagrams and screenshots you generate:
- Mermaid/PlantUML theme colors must meet contrast against their background.
- Never encode meaning by color alone (1.4.1) — add a label, pattern, or icon. A red line and a green line must also differ by dash style or text.
- Diagrams: ship as **text** (Mermaid/PlantUML) so they're zoomable, diffable, and machine-readable; rasterize only if the target can't render — see `diagrams.md`.

**Captions and structure for media.** Tables get a header row (`th` semantics via Markdown `|---|`); video/audio embeds need a caption or transcript link. Don't use a table for layout — only for tabular data.

**Tables stay simple.** No merged/nested cells in docs; screen readers lose the row/column association. Split a complex table into two.

---

## 6. Inclusive language

| Instead of | Use |
|---|---|
| whitelist / blacklist | allowlist / blocklist (or allowed / blocked) |
| master / slave | primary / replica, main / secondary |
| master branch | main branch |
| sanity check | quick check, validation, confidence check |
| dummy value | placeholder, sample value |
| grandfathered | legacy, exempt, pre-existing |
| he / she (generic) | they (singular) — or rewrite to "you" / plural |
| guys (group) | everyone, folks, team, you all |
| crazy / insane (as praise/insult) | unexpected, surprising, intense |
| native (feature) | built-in |
| crippled | broken, disabled, degraded |
| normal / sane (as default) | default, standard, expected |

- Default to **second person** to sidestep gendered pronouns entirely.
- Don't assume the reader's ability, hardware, location, or expertise. "Quickly glance at" excludes; "review" doesn't.
- Describe people by role, not demographic, unless relevant.

---

## 7. Internationalization readiness

Even English-only docs should be translation- and machine-translation-ready (quality-bar point 7):

- **Short, simple sentences.** Long subordinate clauses break translation memory and MT quality. One idea per sentence (§1).
- **No idioms or culture-bound metaphors.** "Knock it out of the park", "low-hanging fruit", "ballpark", "out of the box", "piece of cake", sports/holiday references — none translate. Say the literal thing.
- **Quote UI strings exactly; don't paraphrase.** Translators match the exact string against the localized product. "Select **Save changes**" — not "select the save button".
- **Allow for text expansion.** Translated text runs 30–50% longer than English (German, Finnish more). Don't write prose that depends on a fixed width, and don't hard-code button text into fixed-size image captions.
- **Unambiguous dates, numbers, units.** Write "2026-06-07" (ISO 8601) or "7 June 2026", never "06/07/2026". Include units explicitly ("5 minutes", "10 MB"). Use a non-breaking space or spell out where ambiguity bites.
- **Don't trap meaning in images.** Text in a screenshot can't be localized — restate it in prose. (Also §5.)
- **Avoid "should" for requirements.** It's weak across cultures and ambiguous (advice vs. obligation). Use "must" for requirements, present-tense statements for behavior.

---

## 8. Enforce with Vale

Lint prose in CI with [Vale](https://vale.sh) plus the official Google and Microsoft style packages. This makes §1–§7 machine-checkable, not aspirational. Full pipeline wiring lives in `06-tooling/linting-and-ci.md`; the minimum config:

```ini
# .vale.ini
StylesPath = .vale/styles
MinAlertLevel = warning

Packages = Google, Microsoft, write-good, alex

[*.md]
BasedOnStyles = Vale, Google, Microsoft, write-good, alex

# alex flags insensitive/inconsiderate wording (§6); write-good flags weasel words (§2)
```

```bash
vale sync          # download the declared packages once
vale docs/         # lint; non-zero exit fails CI
```

What the packages cover, mapped to this file:

| Package | Catches | Section |
|---|---|---|
| **Google** | Sentence-case headings, second person, contractions, "click"/"select", first-person bans | §1–§3 |
| **Microsoft** | UI verbs, weasel words ("easy", "simple"), Oxford comma, acronym handling | §1–§2 |
| **write-good** | Passive voice, "just/simply", wordy phrases, weasel words | §1–§2, §4 |
| **alex** | Insensitive, gendered, and ableist language | §6 |

Vale does not measure reading grade or WCAG contrast — gate those separately (§4 readability CLI; an accessibility checker or `pa11y` on the rendered site). Tune false positives with project-level overrides in `.vale/styles/`, never by lowering `MinAlertLevel` to silence a real class of issue.

> **Volume / `--site volume`:** lint runs locally pre-commit (solo-dev workflow). No pull-request status checks, no GitHub Actions gate, no "Edit on GitHub" suggestion in the doc. A persistent style decision (e.g., an approved exception to a Vale rule) is tracked as an Airtable ticket, not a repo Issue.

---

## 9. Do / Don't quick table

| Do | Don't |
|---|---|
| "Select **Save**." | "Click on the Save button." / "Simply hit Save." |
| "The API returns a token." (active, present) | "A token will be returned by the API." |
| "Cross-origin resource sharing (CORS)…" then "CORS" | Use "CORS" unexpanded on first mention. |
| Sentence-case heading: "Configure the webhook" | Title Case: "Configure The Webhook". |
| `[rotate an API key](./rotate.md)` | `[click here](./rotate.md)` / bare URL as link text. |
| `![Settings page, Save changes highlighted](…)` | `![screenshot](…)` / no alt on a meaningful image. |
| Parallel list: all imperative verbs. | Mixed: a verb, then a noun, then a sentence. |
| "main branch", "allowlist", "they" | "master branch", "whitelist", generic "he". |
| "2026-06-07", "5 minutes" | "06/07/26", "a few mins". |
| One term throughout: "sign in". | Alternate "sign in" / "log in" / "log on". |
| Short sentence, literal phrasing. | Idiom: "this is low-hanging fruit". |
| Restate image text in prose. | Bake the only copy of a step into a screenshot. |
| Quote UI strings exactly for translators. | Paraphrase "select the blue save button". |

---

## 10. Anti-LLM writing patterns

AI-generated prose has recognizable fingerprints. A reader — especially an experienced one — spots them immediately, and they erode the document's authority. Every pattern below is drawn from production editorial frameworks across multiple projects; all appear with statistically anomalous frequency in LLM output.

### Banned vocabulary

These words are not wrong in isolation — they are wrong because they are the default word an LLM reaches for, making prose feel generated rather than considered. Flag and replace on sight.

> `leverage` → **use** · `utilize` → **use** · `delve` → **explore** or **examine** · `realm` → name the actual domain · `robust` → name what makes it reliable · `seamless` → name what makes it frictionless · `cutting-edge` → name the specific capability · `innovative` → name what is new · `comprehensive` → name the scope explicitly · `pivotal` → **key**, or just drop it · `nuanced` → describe the nuance · `multifaceted` → describe the faces · `empower` → say what it enables · `landscape` (figurative) → name the actual context · `paramount` → **most important** · `foster` → **build**, **support** · `embark` → **start** · `it's worth noting that` → delete; say the thing · `it's important to understand that` → delete; say the thing · `in today's [landscape/world/age]` → delete; say the thing · `at its core` → delete; state the core directly

### Banned structural formulas

LLM output is formulaic at the sentence and section level. These constructions signal a pattern being executed, not a thought being expressed:

| Formula | Fix |
|---|---|
| "This is not X; it is Y." (negative-then-positive) | State the positive directly. Drop the negation. |
| "One of the most important things is…" | Name the thing. If it is the most important, say so once and move on. |
| "In practice, this means…" | Show the practice. Delete the frame. |
| "The central premise is…" | State the premise without announcing it. |
| "Studies show…" without naming the study | Cite the study or omit the claim. Vague authority is no authority. |
| "In conclusion, …" / "Overall, …" / "To summarize, …" | Stop when the content ends. Summaries that repeat the doc add no information. |
| "Additionally," / "Furthermore," / "Moreover," as a sentence opener | Use the logical connection directly, or start a new paragraph. |
| "[Topic] is a [noun] that [thesis statement]." (formulaic opener) | Open with the claim, the action, or the fact. |
| "[Topic] remains important because…" (formulaic closer) | End when the last point lands. Importance needs to be shown, not announced. |

### No em dashes

Em dashes (—) and double hyphens (--) are prohibited. They are among the most reliable typographic signals of AI-generated prose — every major editorial framework in this project bans them. Rewrite using:

- A **comma** for a parenthetical phrase
- **Parentheses** for an aside
- A **semicolon** for two closely related independent clauses
- A **colon** to introduce a list or elaboration
- **Two sentences** when none of those fit

En dashes (–) are permitted only for numerical ranges (2024–2026, pages 40–55). No exclamation marks in body copy; they undermine authority in technical writing.

### Specificity is the human test

The defining tell of generated prose is abstract generality where a specific fact belongs. Every claim should be traceable to something real — a date, a number, a named mechanism, a named example.

| Generated (abstract) | Human (specific) |
|---|---|
| "This ensures security." | "This prevents a timing attack on the HMAC comparison." |
| "Studies show users struggle with this step." | "The 2023 Nielsen usability study of API onboarding flows found…" |
| "Many teams have adopted this approach." | "Stripe, GitHub, and Cloudflare use this pattern." |
| "The process usually takes a few minutes." | "The build takes 45–90 seconds on a standard CI runner." |
| "This is an important consideration." | State what it affects and how. |

Conviction comes from specificity, not sentiment. Naming the mechanism, the date, the number, or the named product proves the author looked at something real. A reader who cannot see the image needs the edges — "A calls B, which writes to C" — not a list of node names.

### The human test

Before marking a doc done, ask: **does this read like a specific, thinking person who knows this domain, or like a content brief that was executed?**

Signs of a thinking person:
- **What gets noticed** — choosing a particular statistic implies someone who read the data, not just the summary.
- **What gets emphasized** — spending more words on one argument than another reveals judgment.
- **What gets questioned** — acknowledging a limitation or an edge case shows intellectual honesty.
- **What gets named** — "the Stripe webhook signature guide" instead of "the documentation" proves the author looked.

If it reads like a brief that was executed, the problem is almost always abstraction: go back, find the specific mechanism behind each general claim, and write that instead.
