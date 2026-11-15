# In-app help

Help inside the product: where most questions are best answered. Covers what to write
and what the help UI must do.

**What is written and what is ticketed.** Help content that already has a home (the
page-help table, a tour's step text, an article) is written in place. Everything else
here is the product: the drawer or rail itself, a tour or checklist engine, and the
wording of empty states, error messages, confirmations, tooltips and field hints where
that wording lives in the product's screens. For those, write the proposed wording and
the requirements below into a ticket (SKILL.md, "The product is changed by ticket").

## Contents
- Work in the project's format
- Choosing the surface
- Page help
- The help drawer or rail (requirements for the ticket)
- Tooltips and field hints
- Empty states
- Error messages
- Confirmations
- Tours
- Setup checklists
- Coverage and checking

## Work in the project's format

Find where each kind of text lives (a help table keyed by page, string files, component
props, i18n catalogues) and keep to that shape. Reuse the existing key for each piece.
A ticket for help UI asks for the project's own components and design system, under its
rules.

## Choosing the surface

| The user needs | Use | Not |
|---|---|---|
| To know what this screen is and what to do | Page help in a drawer, rail or panel | A tour |
| One fact about one control | Visible hint text; a tooltip if truly optional | A paragraph in page help |
| To start from nothing | An empty state with the one action | A tour of an empty screen |
| To recover from a problem | An error message at the problem | A help article alone |
| Several steps or a concept | An article, linked from page help | Long page help |
| To be shown a layout | An optional tour, started by the user | A forced tour on first load |
| To finish several setup tasks | A checklist | A long wizard that blocks the product |

Help the user opens comes first (methods.md). Never put a required instruction only in something
that can be missed: a tooltip, a tour step, a dismissed banner.

## Page help

Each screen gets: what this page is, then what to do next. A description alone leaves
the reader with no next action.

- First sentence: what the page is for, in the user's terms, not a list of what is on it.
- Second: the next action, naming the control as labelled.
- More only for what the screen cannot show: a consequence, a limit, a surprising rule.
- Link to the article when the task needs steps. Keep page help short enough to read at
  a glance.
- When behaviour differs by role or plan, say so, or keep to what every reader sees.

```
Team
Everyone who can sign in to this workspace, and what each of them may do.
Select Invite to add someone, or open a person to change their role.
```

## The help drawer or rail (requirements for the ticket)

These are defaults. A decision the project has recorded about its help surface (what it
contains, whether it offers contact) replaces the matching line; say so in the ticket.

- **Beside the page, not over it.** A drawer or rail lets the user read and act. Do not
  use a modal that covers the screen being explained. On narrow screens it may become a
  sheet, dismissible in one action.
- **Opens to this page's help.** Resolve help from the current screen's key. Show a
  sensible fallback when a screen has none, and make missing help visible to the team
  (a test or a log), not to the user.
- **One way in, in the same place on every screen**, with a visible control and a
  keyboard shortcut where the project has shortcuts. Where several help mechanisms
  repeat across screens (the help control, a contact link, an assistant), they appear in
  the same relative order everywhere: WCAG 2.2 success criterion 3.2.6, Consistent Help.
- **Contents, in order:** this page's help; links to its articles; search across help;
  a way to reach a person or report a problem, if the project offers one; then extras
  (start this page's tour, what's new). Add an assistant only on top of solid content.
- **Keyboard and screen reader:** labelled region or dialog; focus moves in on open and
  returns to the trigger on close; Escape closes; nothing trapped.
- **State:** remembers open or pinned per user if the project stores preferences; never
  reopens itself uninvited.
- **Feedback:** "Did this help?" on each entry, recorded where the team can read it.
- **One source:** the drawer, search and any assistant read the same help content.
- **Tested:** every screen in the navigation resolves to help or is deliberately
  listed as having none.

## Tooltips and field hints

- One sentence that says what the label does not.
- Format rules, required instructions and errors go in visible hint text, never only in
  a tooltip: tooltips are missed on touch and by keyboard.
- A field hint says what to enter, with the format or an example when not obvious.
- No tooltip that restates the label.

## Empty states

Three parts: what will appear here; why it is empty now, if that helps; the one action
that fills it, as a control labelled as the product labels it.

```
No projects yet
Projects you create appear here with their latest activity.
[New project]
```

"Nothing yet", "nothing matches this filter" and "you cannot see this" are different
states with different words and actions.

## Error messages

What happened, why if known, what to do: in that order, in the user's terms, next to
the thing it concerns.

- Specific: "That email address is already on your team", not "Invalid input".
- No blame, no bare codes, no internal names.
- If the user can fix it, say how; if not, say what happens next or who to contact.
- An error many people hit is a troubleshooting article waiting to be written
  (support-docs.md) and possibly a product problem to report.

## Confirmations

The question names the action and its object ("Remove this member?"), says what will
happen and whether it can be undone, and the confirming control repeats the verb
("Remove member", never "OK").

## Tours

Use a tour to show one screen's layout to someone who asked, or at the moment a feature
first becomes usable. Not as a forced introduction.

Copy:
- Few enough steps to finish in one sitting without losing the thread. A tour that
  keeps growing means the screen needs an article.
- Each step: a short title and one or two sentences about one thing on screen, in the
  screen's words, saying what it is for.
- The first step says what the tour covers and that it can be skipped; the last says
  what to do now.
- Steps still make sense if one is skipped.

Behaviour:
- Each step anchors to a stable target (a test id, ARIA name or data attribute), never
  a position or generated class. If the target is absent (role, empty screen), skip the
  step; never point at nothing.
- Started by the user from the screen it covers (the help drawer is a good home), and
  restartable. Skippable at every step; Escape leaves; focus returns where it was.
- Never changes the user's data. If it needs examples, use clearly marked, removable
  sample data.
- Tour steps are help content: they follow the same truth and wording rules and are
  covered by the same checks.

## Setup checklists

- Each item is an outcome the user wants ("Connect your calendar"), with one line on why.
- Each links straight to where it is done and is marked done by the product when the
  product can tell.
- Any order, resumable, dismissible, findable again. Never blocks the product.
- Only tasks that lead to first value; everything else waits.

## Coverage and checking

List every screen from the navigation: each has page help where the project has page
help; every list that can be empty has an empty state; every form's errors are written
for the user. Read each string beside the code that draws its screen and, if possible,
in the running app. Run the project's help tests, wording guards and accessibility
checks. Report gaps not filled, and file tickets for what the product lacks: missing or
poor empty states and error messages (with the proposed wording), screens with no stable
key, controls with no stable anchor for a tour or highlight, and places with nowhere to
open help from.

Where the product is translated, write the source language only, in the string
catalogue, and keep sentences whole (no text assembled from fragments, no meaning carried
by word order alone) so they can be translated. Translations follow the project's own
process.
