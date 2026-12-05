---
name: help-docs
description: Designs, writes, audits and maintains the help and support system for a product's end users, in any project. Covers in-app help (page help in a drawer or rail, tooltips, empty states, error messages, tours, setup checklists), help centres and user-docs websites, how-to and troubleshooting articles, FAQs, known issues, material for the people who answer support, screenshots and diagrams, and content for a help assistant. Help content is written in place and independently reviewed; changes the product itself needs (a help drawer, an empty state) are filed as tickets, not built. Use when asked to write or update help, user docs, a user guide, support docs or a knowledge base; plan a help drawer, tooltips, a tour or a docs site; add screenshots or diagrams to help; audit help; update help after a product change; or decide what help a product needs. Includes guides for developers when they are the users. Not for READMEs, API references, code or architecture docs, marketing copy, or labels that are not help.
---

# Help Docs

One skill for a product's help and support system: deciding what it should be, writing
it, checking it and keeping it true. It names no project. It finds each project's own
help system, rules, decisions and vocabulary, and records the project's choices in that
project.

## Start here

1. **Is this a request to do work?** A question or a discussion about help ("can we look
   at…", "what would you suggest…") is answered as a discussion. Run no setup, write no
   files and file no tickets until asked to.
2. **Read the project's rules and decisions.** The instructions file (AGENTS.md,
   CLAUDE.md, CONTRIBUTING) in full, then whatever records decisions about help: decision
   records, the comments in the existing help code, a style guide. These override every
   default in this skill, including the "always" rules below where they conflict. Where
   one conflicts with this skill, follow the project and say so in the report; never
   settle the conflict in the skill's favour.
3. **Read `docs/help/help-system.md`** if it exists, and follow it. Do not re-decide what
   it settles.
4. **Size the job.**
   - **Small** (one string, one screen's help, one article, one fix): read the rules
     below and the one reference for that kind. If there is no `help-system.md`, find
     what the job needs by reading the project, do the job, and offer setup at the end.
   - **Whole system** (design the help system, cover a product, add a surface, a full
     audit): if there is no `help-system.md`, run setup first
     ([references/setup-and-config.md](references/setup-and-config.md)).

## Jobs

| Asked to | Do | Read |
|---|---|---|
| Decide what help a product should have | **Design** | setup-and-config, methods, product-map |
| Add or change something in the product for help (drawer, rail, tour engine, empty state, error message, anchor) | **Specify and ticket** (below) | in-app-help |
| Write or update help content | **Write**, then **independent review** | the reference for that kind, then quality-and-measurement |
| Set up a docs site or help centre | **Write the support documents, then build the site to hold them** (rule 12) | docs-site, articles, support-docs, product-map |
| Set up scripted screenshots | **Build**, within the project's rules | visuals |
| Check accuracy, coverage, quality | **Audit** (a report; fix nothing unless asked) | quality-and-measurement, product-map, the kind being audited |
| Update help after the product changed | **Maintain** | quality-and-measurement ("When the product changes") |

Understand the product before writing: a short pass for one screen, a full
[product map](references/product-map.md) for a whole product.

## References

| File | Read it when |
|---|---|
| [setup-and-config.md](references/setup-and-config.md) | Setting up, or the configuration needs changing |
| [methods.md](references/methods.md) | Designing a system or settling "which kind of page is this". The methods, their sources and limits |
| [product-map.md](references/product-map.md) | Learning a product well enough to document it; auditing |
| [in-app-help.md](references/in-app-help.md) | Page help, tooltips, empty states, errors, confirmations, tours, checklists; what a help drawer or rail must do |
| [articles.md](references/articles.md) | How-to, explanation, reference and getting-started articles |
| [support-docs.md](references/support-docs.md) | Troubleshooting, known issues, FAQs, material for whoever answers support |
| [docs-site.md](references/docs-site.md) | A help centre or documentation website; release notes; versions; moving from another help tool |
| [visuals.md](references/visuals.md) | Screenshots, diagrams, short recordings; `scripts/capture-screenshots.mjs` |
| [ai-readiness.md](references/ai-readiness.md) | A help assistant, chatbot or AI search will answer from this content |
| [quality-and-measurement.md](references/quality-and-measurement.md) | Before reporting any job done; the independent review; auditing; maintaining; measuring |

## Rules that always hold

A failure of rules 1 to 5 means the content does not ship.

1. **Help describes what the product does now.** Check every claim against the code
   that implements it, or by using the screen. No intent, roadmap, "soon" or guesses. A
   claim that cannot be checked is left out and listed as unverified, with one
   exception: a warning about losing data, money, safety or legal effect is never
   dropped silently. Keep it, mark it unverified in the report, and let the user decide.
2. **One job per piece.** Each page, article or help entry does one thing (orient, show
   how, explain, list, or fix a problem).
3. **The screen's words, exactly.** Name every control and screen as the product labels
   it. No synonyms, no internal names. One name per thing everywhere.
4. **Accessible.** Heading order, link text that says where it goes, alt text that
   carries the meaning, nothing by colour alone.
5. **Stable keys.** Every piece has an identifier that does not change once shipped.
   Reuse the project's existing keys.
6. **Help at the point of need first.** Prefer help the user opens where they are over
   help the product shows unasked, and both over help they must leave the product to
   find. Anything shown unasked can be dismissed.
7. **Least text that lets someone act**, including what to do when it goes wrong.
8. **One source.** A fact lives in one place; everywhere else links to it. The drawer
   and an article may each say what they are for, but neither restates the other, and
   an assistant reads both.
9. **Extend what exists.** Use the project's formats, platform and tests. Never start a
   second help system beside the first.
10. **Write help; ticket the product.** Help content is written in place, wherever the
    project keeps it, including in a code file. Anything else in the product (its
    screens, components, behaviour, labels) is never changed: see the next section.
11. **Legal and consent wording is not help.** Terms, consent text, licence wording and
    anything a project marks frozen are never rewritten or paraphrased. Link to them;
    report a problem with them.
12. **A site holds full support documents, never a copy of the in-app help.** A help
    centre or docs site exists for what the product cannot show: getting started,
    how-to guides for whole jobs across screens, explanations, reference tables,
    troubleshooting, known issues, FAQs, and setup done outside the product. Pages that
    republish page help, tooltips, empty states or error text add nothing: never build
    them, as a whole site or as one section. A site with no such documents is not
    launched; write the documents first.

## The product is changed by ticket

When help needs something the product lacks or gets wrong, write a ticket; do not build
it. That covers a help drawer or rail, a tour or checklist engine, a missing or poor
empty state, error message or confirmation, a control with no stable anchor, a screen
with no key, a confusing flow, a wrong label.

- File it in the project's own tracker, under the project's rules for tickets (format,
  labels, where it goes). Search for an existing ticket first. Where there is no tracker
  or no access, put the ticket text in the report.
- One ticket per change someone could build and check on its own; group small related
  strings (the error messages of one form) in one.
- Each ticket carries: what the user meets today and where (file and screen); what
  should be there, with the **proposed wording in full** and the requirements from
  in-app-help.md that apply; how to check it is done; and what help content waits on it.
- Help that depends on a ticket is not written as if the change existed. Note it under
  "Open" in `help-system.md`.

## Asking the user

Ask only when the answer changes what is produced, cannot be found in the project, and
is costly to get wrong. Otherwise take the stated default, say which was taken, and keep
going; do not stop for approval between stages. Always ask before:

- adding a dependency or a hosted service, or publishing anything publicly;
- capturing screenshots when only real customer data is available;
- publishing a new troubleshooting article to customers (support-docs.md);
- the setup questions, once per project, including **whether to include material for
  the people who answer support** (many teams have never considered it; explain it in a
  sentence, do not assume either way).

## Finishing

1. Run the checks in quality-and-measurement.md.
2. **Independent review.** After writing or substantially changing help content, launch
   a separate reviewing agent, briefed to find faults, that has the finished content and
   the product but none of the writer's reasoning (quality-and-measurement.md,
   "Independent review"). Fix what it confirms; re-check the fixes.
3. Report: what was produced and where; tickets filed; what was checked by tool and what
   was read and judged; what the reviewer found, what was fixed, what was disputed and
   why; what was not checked; what was left out and why; conflicts between the project's
   decisions and this skill.
4. Update `docs/help/help-system.md` if the job changed what help the project has.
