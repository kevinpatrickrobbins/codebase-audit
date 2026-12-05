# AI readiness

For when a help assistant, chatbot or AI search answers from the help content, in the
product or outside it. The content is the lever: an assistant can only be as right as
what it is given.

## Contents
- Write so a piece can be answered from alone
- One source
- What the assistant should and should not say
- Test with real questions
- Exports for AI tools
- When the product changes

## Write so a piece can be answered from alone

Assistants and search retrieve parts of pages, stripped of their surroundings. What
helps them is what helps a person landing cold:

- **One topic per article, covered completely.** Do not mix unrelated topics; do not
  split one answer across pages.
- **Headings that describe their section**, so content divides along them cleanly.
- **Explicit nouns.** Repeat the name of the thing; avoid "it", "this" and "the above"
  where the referent is in another section.
- **The answer first**, then the detail.
- **Conditions stated with the claim**: which plan, role, platform or setting it holds
  for. An answer true only for some users must say so in the same passage.
- **Text carries everything.** Nothing that exists only in a screenshot, a diagram
  without a text description, or a table cell that depends on its header for meaning
  far away.
- **One name per thing**, the product's own. Synonyms split retrieval.
- **No contradictions.** Two pages that disagree produce confident wrong answers. Find
  and merge duplicates.
- **Dated or versioned** where behaviour differs by version, so stale content can be
  told from current.

Get the content clean, single-topic and self-contained before spending effort on how
it is split. If the project controls splitting: divide at headings, keep steps, tables
and code blocks whole, leave short focused articles unsplit, and judge by testing with
real questions, not by rule of thumb.

## One source

The assistant reads the same content the drawer and the site show. Never keep a
separate copy written for the assistant. After changing help, check that what the
assistant is given (its prompt builder, index or sync) picked the change up, and run
its tests.

Internal support material must not reach a customer-facing assistant. Keep it
separable by location or marking, and check the assistant's source excludes it.

## What the assistant should and should not say

If the project builds its own assistant, its instructions should hold it to the help
content:

- Answer only from the help content; name the control and screen as the product does.
- When the content does not cover the question, say so and offer the way to reach a
  person. Never guess a procedure.
- Link to the article it answered from, so the user can read the source.
- Never promise what the product will do in future, and never state prices, legal or
  account-specific facts it was not given.
- Hand off to a person for anything it cannot do: account changes, billing disputes,
  anything needing staff access.

Building or changing the assistant itself follows the project's own rules for AI
features; this skill covers the content and these behaviours.

## Test with real questions

- Collect real questions (support history, searches, "did not help" feedback) in the
  users' own words. Keep them as a set that is re-run.
- For each: is the right article retrieved, and is the answer correct, complete and
  true of today's product?
- Wrong answers are usually content defects: a missing article, two that conflict, an
  answer buried mid-page, a condition left unstated. Fix the content first.
- Include questions the assistant should decline (not covered, needs a person) and
  check it declines.
- Re-run the set when content changes in bulk and when the assistant's model or
  retrieval changes.

## Exports for AI tools

Optional, and worth doing only where the readers use AI tools on the docs (most clearly
developer documentation):

- Serve pages as clean Markdown as well as HTML, where the platform supports it.
- `llms.txt`: a short curated Markdown index of the key pages, one factual line each,
  optionally with a full-text export beside it. It is a cheap convention with unproven
  effect: not a formal standard as of 2026, used mainly by coding tools, and studies
  have found little sign that consumer assistants fetch it. Generate it from the site
  if the platform can; do not hand-maintain it, and do not expect it to change traffic.
- A documentation server for AI tools (for example one speaking the Model Context
  Protocol), so an assistant in a user's own tools can search the docs. Worth it for
  the same readers as above, only where the docs platform provides it; it reads the
  same single source and must exclude internal support material.

Check current practice before relying on any of this; it is changing quickly.

## When the product changes

Stale content is more harmful through an assistant than on a page, because the user
sees an answer, not a date. When behaviour changes, update the content, confirm the
assistant's source updated, and re-run the affected test questions.
