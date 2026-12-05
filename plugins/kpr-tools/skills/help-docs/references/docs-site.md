# Help centre or documentation website

A home for the support documents the product cannot hold: getting started, guides for
whole jobs, explanations, reference tables, troubleshooting, known issues and FAQs
(articles.md, support-docs.md). It is never a second copy of the in-app help: a page
whose words the product already shows has no value and is not built (SKILL.md rule 12).
Write the documents first; the site is built to hold them. Build one when
`help-system.md` calls for it: a public
or large product, readers who look before they sign in, or content that needs search
engines and assistants to find it.

## Contents
- Use what the project has
- Choosing a platform
- Structure
- Each page
- Site essentials
- Connecting it to the product
- Release notes, versions and ownership
- Moving from another help tool
- Deliver it working
- Keeping it true

## Use what the project has

If the repository already has a docs site or folder, extend it in its conventions. If
the project's instructions name a platform, hosting or dependency policy, follow them.
Adding a dependency or a hosted service always needs the user's yes first, and must fit
the project's rules. A site is the help system, so this skill may set one up when asked;
anything it needs from the product itself (a link from each screen, an export of help
kept in code) is a ticket.

## Choosing a platform

When none exists, recommend the lightest option that fits, say why, and get a yes
before adding it.

| Need | Reasonable choice |
|---|---|
| Docs in the app's own framework and deploy | That framework's content or MDX support |
| A standalone static site from Markdown, with search | A static docs generator (for example Starlight, Docusaurus, VitePress, MkDocs Material) |
| Non-developers will write and edit | A hosted help-centre product or a CMS |
| Support wants tickets, articles and analytics in one place | The help centre of the support platform already in use |
| A handful of pages | Markdown in the repo, rendered by the host; no generator |

Before adopting: check the licence suits the project, that it is maintained, that it
can export content (no lock-in), and that it gives search, link checking and readable
Markdown output. Platforms change; confirm features and versions against the
platform's current documentation, not memory.

## Structure

```
Home             what the product is, where to start, the main jobs
Get started      the shortest path to first value
Guides           how-to articles, grouped by what users do
Concepts         explanations
Reference        lookup tables (statuses, limits, formats, roles), never page help
Troubleshooting  real problems and their fixes; known issues
What's new       only if someone will keep it current
```

- Group by what users are trying to do, in the product's own area names.
- Two levels of grouping at most; a third means the grouping is wrong.
- Grow sections as content arrives. No empty sections, no "coming soon" pages.
- For distinct audiences who see different products, split at the top, then by task.
- The home page gets a reader to the right page in one selection. Lead with search and
  the most common tasks.

## Each page

- One job (articles.md), a title that says it, a one-or-two-sentence summary, then the
  content.
- A stable address that follows the page's meaning, not the wording of the day. When an
  address must change, redirect the old one.
- The front matter the platform needs (title, description, order), plus whatever the
  project uses to record when the page was last checked.
- "Did this help?" and a way to report a problem.
- Related links with text that names their destination.

## Site essentials

- Search that works, including for the words users actually type (test it with real
  questions).
- Readable on a phone; keyboard usable; correct headings; alt text; sufficient contrast.
- A page title and description on every page; a sitemap.
- Light and dark themes only if the platform gives them for free. Do not design a brand
  for the site unless asked; use the project's.
- If the site serves AI tools or an assistant, see ai-readiness.md.

## Connecting it to the product

- The app links to the page for the screen the user is on, where possible, using
  stable page keys.
- The site links back into the product.
- Each fact has one home, and the other surface links to it. Never two copies, whether
  hand-maintained or generated. The usual shapes:
  - **Short help in the product's code, documents on the site** (the usual shape for
    an app with page help in a table keyed by page): the in-app entry stays short and
    links to the article for the job; the article holds the steps, the troubleshooting
    and the explanation, and does not restate the entry. The link from each entry is
    product code, so it is a ticket. Never generate site pages from the in-app entries.
  - **Help lives in content files**: the app reads its short entries from them, the site
    its documents, and each links to the other.
  - **Help lives in an external system** (a CMS, a platform's editor): the app and the
    site read their own pieces of it through its connector or API.
  Record which shape the project uses under "Source of truth" in `help-system.md`.

## Release notes, versions and ownership

- **What's new.** Only if someone will keep it current. Each entry says what changed
  for the user and links to the help for it; it is written in the same change as the
  help update.
- **Versions.** Version the docs only when users run different versions of the product
  at the same time. Otherwise there is one set, describing today.
- **Owners.** Each area of the site has an owner recorded in `help-system.md`; content
  with no owner drifts first.

## Moving from another help tool

1. Inventory every page in the old tool, with its address and how much it is used.
2. Check each against today's product before moving it. Do not migrate what is wrong
   or unused; list what was dropped.
3. Keep or redirect every old public address.
4. Move the search terms users typed, not only the pages.
5. Switching the public site over, and retiring the old one, are the user's decisions:
   list them for confirmation, do not do them.

## Deliver it working

- Every page is a support document (articles.md, support-docs.md) with content the
  product does not show. Check each page against the in-app help; remove any that
  repeats it.
- It installs and builds with the project's package manager, with one documented
  command to run it locally and one to build.
- The build passes with link checking on and no broken links.
- State how it deploys, or that deployment is not set up. Do not publish a public site
  or point a domain at it without the user's say-so.
- Run the build before reporting done and report the result. If it could not be built,
  say so.

## Keeping it true

Say in the hand-off what must be updated when the product changes, and wire in the
checks the platform makes cheap: link checking in the build at least, a prose linter
and screenshot regeneration where set up (quality-and-measurement.md, visuals.md). A
site that drifts from the product is worse than none.
