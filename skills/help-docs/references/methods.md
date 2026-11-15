# Methods

The established methods this skill draws on, what each is for, and where each stops
being useful. Use them as tools for judgement, not as templates to fill in. Practice
moves; when a decision rests on one of these, check its current source.

## Contents
- Which method answers which question
- Diátaxis: four kinds of documentation
- Every Page Is Page One
- Minimalism
- Help at the point of need
- Knowledge-Centered Service (KCS)
- Docs as code
- Progressive disclosure
- Writing for retrieval and AI
- Measure resolution, not activity

## Which method answers which question

| Question | Method |
|---|---|
| What kind of page is this, and what belongs on it? | Diátaxis |
| Can a reader landing here from search use this page alone? | Every Page Is Page One |
| What should the writing do, and how much of it? | Minimalism |
| Should this be a tour, a tooltip, a drawer or an article? | Help at the point of need |
| How do I write and maintain support and troubleshooting content? | KCS |
| How does help stay in step with the product? | Docs as code |
| How do I serve beginners and experts in one place? | Progressive disclosure |
| Will an assistant or search answer correctly from this? | Writing for retrieval |
| Is the help working? | Measure resolution |

## Diátaxis: four kinds of documentation

Source: Daniele Procida, https://diataxis.fr

Documentation serves four different needs, and each needs its own kind of page:

| Kind | Reader is | Page does |
|---|---|---|
| Tutorial | learning | takes a beginner through a guided experience that works |
| How-to guide | working | gives steps to reach one goal or solve one problem |
| Reference | working, looking something up | describes the thing accurately and completely |
| Explanation | studying | builds understanding of why and how |

Use it to decide what a page is and to notice a page doing two jobs at once. Tutorials
and how-to guides are the pair most often confused: a tutorial teaches a newcomer and
controls the whole path; a how-to serves someone who already knows what they want.

Limits:
- It is a way to sort and improve pages, not a folder structure to create up front. Do
  not make four empty sections; restructure as content grows.
- It was written for documentation, not for help inside a product. This skill adds one
  job of its own for in-app help: **orientation** (what this screen is, and the next
  thing to do). That is this skill's term, not part of Diátaxis.
- Troubleshooting is a how-to guide in Diátaxis terms. This skill gives it a fixed
  shape taken from elsewhere: the troubleshooting topic of DITA (condition, cause,
  remedy) and the article structure of KCS (below).

## Every Page Is Page One

Source: Mark Baker, *Every Page Is Page One* (book).

Readers arrive from search, a link or an assistant, in the middle of a task, not at the
start of a manual. Baker gives seven characteristics of a page that works for them:

1. **Self-contained.** Usable without reading another page first.
2. **A specific and limited purpose.** One thing, done fully.
3. **Conforms to a type.** Readers recognise what kind of page it is.
4. **Establishes its context.** Says at the top what it is about and who it is for.
5. **Assumes the reader is qualified.** Does not re-teach what this reader knows.
6. **Stays on one level.** Does not mix overview with fine detail; links to the other
   level.
7. **Links richly.** To what it does not cover.

Use it for every article and for content an assistant retrieves in pieces.

## Minimalism

Source: John M. Carroll, *The Nurnberg Funnel*; Hans van der Meij and John M. Carroll,
"Principles and Heuristics for Designing Minimalist Instruction" (1995).

Minimalism is not "write less". Its four principles:

1. **Choose an action-oriented approach.** Let the reader act at once on a real task.
2. **Anchor the tool in the task domain.** Organise around what the reader is trying to
   get done in their own work, not around the product's features.
3. **Support error recognition and recovery.** Say what going wrong looks like and how
   to get back, where the error is likely.
4. **Support reading to do, study and locate.** Pieces are short, stand alone and can
   be read in any order.

Brevity follows from these (cut what does not help the reader act) but is not the goal:
a page that omits the recovery step to stay short has failed principle 3.

## Help at the point of need

Sources: Nielsen Norman Group, "Onboarding Tutorials vs. Contextual Help",
https://www.nngroup.com/articles/onboarding-tutorials/ and "Help and Documentation
(Usability Heuristic #10)", https://www.nngroup.com/articles/help-and-documentation/

What NN/g says: up-front tutorials interrupt users, are often skipped, do not reliably
improve task performance and are quickly forgotten; help revealed in context, when the
user can act on it, does better. The heuristic: best if the design needs no explanation;
where help is needed, make it easy to search, focused on the user's task, concrete and
short.

This skill sorts help by who starts it, in its own terms:

- **Help the user opens** where they are: page help, a drawer, field hints. Always
  available, never in the way.
- **Help the product shows in context**: an empty state, an error message, a hint that
  appears when the user reaches a feature. Good when tied to what the user is doing.
- **Help the product shows unasked, out of context**: a tour on first load, a pop-up.
  Use rarely, and always dismissible.

In practice:
- If the screen itself is the problem, the fix is to the screen: file a ticket.
- Help that blocks the screen it explains defeats itself; a drawer or rail beside the
  page lets the user read and act.
- Tour completion is not learning. Judge a tour by whether users then do the task.

## Knowledge-Centered Service (KCS)

Source: Consortium for Service Innovation, KCS v6 Practices Guide,
https://library.serviceinnovation.org/KCS/KCS_v6/KCS_v6_Practices_Guide

Support knowledge is created as a by-product of answering questions and improved every
time it is used. Core practices:

- **Capture in the moment**, in the asker's own words, because those are the words the
  next person will search with.
- **A simple structure**: Issue (what the person sees, in their words), Environment
  (what they have: product, version, plan, settings; true before and after the fix),
  Resolution (the fix), Cause (optional).
- **Search before solving; reuse is review.** Using an article is the moment to fix it.
- **Just enough to be findable and usable**, not polished essays.
- **Confidence is recorded** on each article: work in progress, not validated,
  validated, or archived. Who may see an article (its audience) is recorded separately,
  and each organisation sets its own rule joining the two. The usual rule, and this
  skill's default: customers see only validated articles, and making one public is a
  deliberate step by someone trusted to do it.
- **One knowledge base, layered by audience**: the same article can carry an internal
  resolution only staff can perform.

See support-docs.md.

## Docs as code

Help lives in the same repository as the product, in plain text, changes in the same
commit as the behaviour it describes, is reviewed like code and is checked by
automation: tests over help content, a prose linter for wording and terminology (for
example Vale, https://docs.vale.sh), link checking, accessibility checks, a site build
that fails on broken links.

Use it to keep help true. Where help lives in a CMS, a hosted help centre or a
platform's own editor, get as close as the platform allows: an export in version
control, a review step before publishing, a checklist tied to releases.

## Progressive disclosure

Give the short answer first and put the detail one step away: a one-line hint, then
page help, then an article. It serves beginners and experienced users from the same
content. Do not hide anything required to complete the task behind the extra step.

## Writing for retrieval and AI

Sources are mostly vendor guidance (for example Zendesk, "Optimizing your help center
content for AI agents", https://support.zendesk.com/hc/en-us/articles/4408845739162);
treat specifics as advice, not findings.

Assistants and search retrieve pieces of pages, without their surroundings. Content
that answers well is content that is good for a person landing cold: one topic per
article, covered completely; clear headings; explicit nouns in place of "it" and "this";
no meaning that depends on a screenshot or on an earlier section. This skill's own
advice: get the content clean before spending effort on how it is split, and judge any
splitting by testing with real questions.

`llms.txt` and documentation servers for AI tools are optional conventions with
unproven effect; see ai-readiness.md.

## Measure resolution, not activity

A help-centre visit or a finished tour is activity. The question is whether the
person's problem was solved. Treat deflection figures and vendor benchmarks with
caution: definitions differ and most published numbers have unclear methods. See
quality-and-measurement.md.
