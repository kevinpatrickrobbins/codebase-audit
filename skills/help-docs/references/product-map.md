# Product map

A model of the product as its users meet it. Everything written rests on it. Size the
pass to the job: one screen and its neighbours for a small request, the whole product
for a help system.

If the project already has a current product definition or map covering this ground,
use it and record only what it lacks. Do not rebuild it from the code each time.

## Order of reading

1. **The project's own words.** Product definition, spec, decision records, README,
   site copy, existing help. These give vocabulary and intent.
2. **The navigation.** Router or route config, menus, sidebars, tab bars, command
   palette. This is the list of screens, and its labels are the product's real names.
3. **The screens.** For each destination: what it shows, what can be done, where it
   leads. Read the page and what loads its data.
4. **The actions.** Forms, buttons, mutations, handlers. Note what each needs (role,
   plan, prior step) and what it changes.
5. **The edges.** Roles and permissions, plans and limits, settings and flags that
   switch behaviour, empty states, error messages, emails and notifications sent.
6. **What users ask**, if support history, issues or search logs can be read.

Where documents and code disagree, the code describes today. Record the disagreement
under open questions; do not quietly pick one. If the app can be run, walk the main
paths: the screen settles a label or a flow faster than reading.

## Where to look

| Kind of project | Screens and navigation | Actions | Words |
|---|---|---|---|
| Web app, file-based routing | routes or pages folder, layouts, nav components | route actions, server functions, API routes | headings, button labels, i18n files |
| Web app, config routing | route table, menu config | controllers, handlers, mutations | templates, i18n files |
| Server-rendered | routes file, views | controllers, form objects | view templates, locale files |
| Mobile | navigator definitions, screen folders | view models, stores, service calls | string resources |
| Command-line tool | command definitions, `--help` output | each command and flag | help strings, error text |
| Desktop app | window and menu definitions | menu commands, dialogs | resource strings |

Count something as user-facing only if a user can reach it. Skip internal tooling, debug
screens, jobs and anything behind a flag that is off, unless those operators are the
readers. When unsure, list it under open questions.

## The map

Write it where the project keeps such documents (default `docs/help/product-map.md`).

```markdown
# Product map: <product>

## What it is
Two or three sentences: what it is for, who uses it.

## Who uses it
Each kind of user, what they come to do, what they can and cannot reach.

## Vocabulary
The product's terms exactly as the screens spell them, one line each. Names to avoid
(internal, retired).

## Where things are
The navigation as the user sees it.

## What people do
The main jobs as tasks ("Invite a teammate"): where each starts, the steps in brief, what
it needs first, what happens after.

## By area
Per area: screens, actions, settings that change behaviour, limits, states (empty,
loading, error), messages sent.

## Where it gets hard
Concepts needed first, multi-step flows, actions that cannot be undone, places wording
or flow is likely to confuse.

## First run
What a new user sees and must do before the product is useful.

## What users ask
Recurring questions and problems, with where they were seen.

## Open questions
Anything unclear or contradictory, with where it was found.

## Based on
What was read, and what was not covered.
```

For a large product, map navigation and main jobs in full and go deep only where help
will be written first; say which areas are shallow. Fan the reading out by area with
sub-agents if available, then merge into one map with one vocabulary.
