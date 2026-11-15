# Setup and configuration

Run this when the job is about the whole help system and `docs/help/help-system.md`
does not exist, and again only when the system changes shape. A small job does not wait
for setup: it reads what it needs from the project and offers setup afterwards. The
result is a short file that later runs read first.

## Contents
- Discover what exists
- Questions to ask the user
- Choosing the configuration
- The configuration file
- Changing it later

## Discover what exists

Find these before asking anything. Do not ask the user what the project can answer.

1. **The product.** What it is and who uses it: product definition, spec, README, the
   navigation. One paragraph is enough here; product-map.md covers the full pass.
2. **Existing help.** A help module, table or folder; a drawer, panel, `?` button or
   popover and the data behind it; tooltips and empty states; a docs folder or site; a
   help-centre platform; tours or checklists; a help assistant or chatbot.
3. **Decisions already made about help.** Decision records, the comments in the help
   code, issues, a style guide. A recorded decision (for example "the drawer offers no
   route to a person") beats this skill's defaults; copy it into Decisions below with
   where it was found.
4. **How help is stored and keyed.** Format (code, Markdown, MDX, CMS, string files),
   location, and the identifier that ties a piece to a screen.
5. **Who else reads help content.** A search index, an assistant's prompt or index, a
   tour engine, analytics.
6. **What guards it.** Tests over help content, wording guards, lint, link checks,
   accessibility tests, a glossary.
7. **The project's rules.** Instructions file, component library and design system,
   dependency policy, hosting, languages, how tickets are filed.
8. **Signals of what users ask.** Support tickets, issue tracker, search logs, feedback,
   if any exist and can be read.

## Questions to ask the user

Ask in one go, each with a recommendation, most important first. Skip any that
discovery answered.

1. **Who reads the help?** The kinds of user, and whether any matters most.
2. **Which surfaces?** In-app help only, a help centre or docs site as well, or both
   plus support material. Recommend from "Choosing the configuration" below.
3. **Material for the people who answer support?** Explain it: "Besides help for
   customers, the same knowledge base can hold material for whoever answers support:
   reply templates, steps only staff can take, escalation notes and a known-issues log.
   Want that included?" Recommend yes when anyone answers support at all.
4. **Who approves help before it is published, and how?** Recommend: drafts are
   reviewed by the owner of that area; troubleshooting fixes are confirmed to work
   before customers see them.
5. **Screenshots and diagrams?** Whether to include them, and whether screenshots are
   taken by script. Recommend scripted where the product runs with sample data.
6. **A help assistant or AI search?** Whether one exists or is planned.
7. **Platform, if a site is wanted and none exists.** Recommend the lightest fit
   (docs-site.md). Adding one is a dependency: it needs a yes.
8. **Languages.** One, or several; if several, which is the source.

## Choosing the configuration

Start from the product, then add only what earns its place.

| Product | Start with | Add when |
|---|---|---|
| Signed-in web or mobile app | In-app help: page help, empty states, good error messages | Articles when tasks have several steps; a help centre when users search outside the app; support material when anyone answers support |
| Public or large product, or buyers who read first | Help centre or docs site, plus in-app help linking into it | A help assistant once content is solid |
| Command-line tool | `--help` text, quick start, task guides | A fuller guide site |
| Product whose users are developers | Quick start and task guides | A docs site; AI-readable exports. Generated API reference is outside this skill |
| Internal tool | Page help and a short guide per job | Support notes for its operators |
| Small product, few screens | Page help and one getting-started page | Nothing, until questions show a gap |

Prefer the smallest system that answers real questions. Every surface added is a surface
to keep true.

## The configuration file

Write `docs/help/help-system.md` (or the equivalent place if the project keeps docs
elsewhere; say where). Keep it short and factual. Record decisions and where things are,
not instructions this skill already gives.

```markdown
# Help system

Last reviewed: <date>

## Readers
<Each kind of user, one line each.>

## Surfaces
| Surface | Have it | Source of truth | Format | Keyed by | Owner |
|---|---|---|---|---|---|
| Page help (drawer / rail / panel) | yes / no / planned | <path, or the external system> | <format> | <key> | <who> |
| Tooltips and field hints | | | | | |
| Empty states and error messages | | | | | |
| Tours and checklists | | | | | |
| Articles (how-to, explanation, reference) | | | | | |
| Troubleshooting, known issues, FAQ | | | | | |
| Support-team material | | | | | |
| Help centre / docs site | | <path, platform, address> | | | |
| Release notes / what's new | | | | | |
| Help assistant / AI search | | <what it reads> | | | |

## Source of truth
<Where help content lives: in code, in content files, or in an external system reached
through a connector or API. If one surface is generated from another, say which feeds
which.>

## Approval
<Who or what approves a draft before it is published, per surface; how a piece is marked
draft or published; where an approval is recorded.>

## Tickets
<The tracker, and the project's rules for filing (labels, format).>

## Visuals
- Screenshots: <none / manual / scripted>; stored at <path>; taken by <command>;
  viewport, theme, language and sample data: <details>
- Diagrams: <none / tool>; source at <path>

## Words
- Vocabulary and style: <glossary or style guide path, or "the product map">
- Language(s): <source language; others; how translations are made and stored>
- Wording guards: <tests or lint, with the command>
- Reused text: <where shared snippets or variables live, if any>

## Checks
<The commands that check help: tests, lint, links, accessibility, site build.>

## Record of checks
<Where "last checked" is recorded: entry metadata, front matter, commit message, log.>

## Feedback
<What signals exist and where to read them.>

## Decisions
<Dated one-liners: choices made and why, what was decided against, and where each was
recorded if it came from the project.>

## Open
<Known gaps, planned surfaces, help waiting on a ticket, unanswered questions.>
```

Leave out rows and sections that do not apply. Do not invent paths; write "none" or
"planned".

## Changing it later

Update the file in the same change that adds, removes or moves a surface, changes a
format, key, owner or approval path, or adds a check. Add a dated line under Decisions.
If the file and the project disagree, the project is the truth: fix the file and say so.
