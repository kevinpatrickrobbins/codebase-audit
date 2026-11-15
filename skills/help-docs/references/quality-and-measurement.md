# Quality and measurement

The checks to run before reporting any job done, the independent review, how to audit a
help system, how to keep it true as the product changes, and how to tell whether it is
working.

## Contents
- Checks before done
- Independent review
- Automated checks
- Auditing
- When the product changes
- Measuring whether help works
- The report

## Checks before done

Each check is marked by how it is done: **tool** (a command or search gives the answer)
or **judged** (read and decided). Keep the two apart in the report; a judged check is
not evidence in the way a passing command is.

**1. True** (tool where the claim can be searched for or run; otherwise judged against
the code read).
- Each navigation path leads where it says.
- Each control named exists and is spelled as on screen: search the code for the exact
  label.
- Each step can be done in the order written, by the kind of user it is written for.
- Each consequence, limit and default matches the code.
- Nothing describes what is planned, removed, or behind a flag that is off.

Check against the code that draws and handles the screen, and in the running app where
it can be run. Anything unchecked is removed and listed as unverified. A warning about
data loss, money, safety or legal effect is the exception: it stays, marked unverified
in the report.

**2. One job per piece** (judged).

**3. Words** (tool where the project has wording guards or a linter; otherwise judged).
The product's own terms, one name per thing, matching the screen. No internal names.
Plain language, short sentences, second person, present tense, active voice. No filler
or marketing. The project's spelling and style.

**4. Findable and usable** (links: tool; the rest judged). Titles in the words users
search with. Prerequisites before steps, warnings before the step they concern. Links
work and say where they go. Each piece stands alone.

**5. Accessible** (tool where the project has accessibility tests; otherwise judged).
Heading order, alt text, nothing by colour alone.

**6. Visuals** (judged, by looking at each image). Current, cropped, free of real
personal data, with alt text; text works without them.

**7. It works as delivered** (tool). In-app content is in the project's format, in
place, and the project's tests for the changed files pass. A site builds with no broken
links. Scripts run.

**8. Recorded.** The check is recorded where `help-system.md` says.

## Independent review

After writing or substantially changing help content, a second agent checks it. The
writer cannot do this well: it reads what it meant, not what it wrote.

**Launch a separate agent** with:
- the finished content (paths, or the text);
- the project root and how to run the product, if it can be run;
- the project's instructions file and `help-system.md`;
- **not** the writer's notes, reasoning or product map. It must find things out for
  itself. If a model can be chosen, use the strongest available.

**Brief it to find faults, on three questions:**

1. **Is it accurate?** Check every path, label, step, default, limit and consequence
   against the code that implements it, and in the running product where possible.
2. **Does it hold up?** Try to break it: another role or plan; an empty account; an
   error part-way; the steps done out of order; a reader arriving from search with no
   context; a setting or flag in the other position.
3. **Does it work?** Follow each procedure exactly as written, from a clean state,
   doing nothing the text does not say. Report every point where it got stuck, guessed,
   or saw something the text did not predict.

**Require evidence.** Each finding names the claim, and the file and line or the screen
that disproves it, and says how sure the reviewer is. "Looks good" without what was
checked is not a result; the reviewer lists what it verified and what it could not.

**Then:**
- Check each finding before acting on it; reviewers are wrong too.
- Fix what is confirmed. Re-check the fix against the code; for a large rewrite, review
  again.
- Report what was found, what was fixed, and what was disputed and why.

**Scale it.** One review covers a batch written together (one agent, not one per piece).
A single string gets a lighter pass: the reviewer checks it against the code that draws
it. Where sub-agents are not available, do the same three passes directly, and say in
the report that the review was not independent.

## Automated checks

Use what the project has. Propose the cheapest missing one as a ticket; never add
tooling or dependencies without a yes.

| Check | Catches |
|---|---|
| Tests over help content | A screen with no help; a key pointing nowhere; help naming a destination that no longer exists |
| Prose linter with the project's terms (for example Vale) | Retired or internal names, banned words, style drift |
| Link checker, internal on every change, external on a schedule | Broken links and anchors |
| Accessibility tests on help UI and site | Missing labels, focus traps, contrast |
| Site build that fails on warnings | Broken references, missing pages |
| Screenshot regeneration with review | Screens that changed under the docs |
| A test that follows a how-to's steps | A product change that breaks the article |
| Assistant test questions | Wrong or stale answers |

A check that reads label text from the product and compares it with help text is the
strongest guard against drift where the project's structure allows it.

## Auditing

An audit is a report. Fix nothing unless asked.

**Agree the depth first**, and state it at the top of the report:
- **Full:** every claim in every piece checked against the product.
- **Sampled:** every piece inventoried; claims checked in a named sample (say which
  pieces and why those). A sampled audit says so, and does not report the rest as
  accurate.

Default to full for a small help system or a single surface, sampled for a large one.

1. **Read `help-system.md` and the product map**, or build the map (product-map.md) if
   there is none: the audit needs the list of screens and main jobs to find gaps.
2. **Inventory.** Every help piece, by surface, with its key and where it lives.
3. **Map to the product.** Every screen and main job against the inventory.
4. **Classify each piece checked:** accurate; out of date (say what changed); wrong;
   duplicate or conflicting; orphaned (describes something gone); not checked.
5. **Find gaps:** screens with no help; main jobs with no how-to; hard concepts with no
   explanation; errors with no guidance; recurring support questions with no article.
6. **Check the rules** in SKILL.md and any help UI against in-app-help.md.
7. **Rank** by harm: wrong content first (it misleads), then gaps on the most-used
   paths and most-asked questions, then polish.

Give each finding with where it was found and the evidence.

## When the product changes

Help changes in the same piece of work as the behaviour it describes.

1. **Find what the change touches.** Search help content for the screens, labels,
   controls, addresses and terms affected. Check page help, tooltips, empty states,
   errors, tours (their anchors too), articles, troubleshooting, reply templates,
   screenshots, diagrams, shared snippets, translations and the assistant's test
   questions. Produce the list in a fixed shape so it can be handed to a review queue:
   piece (key and location), what changed in the product, what the help now gets wrong,
   proposed new text.
2. **Update or remove.** A new screen gets page help; a new task gets its how-to; a
   removed feature's help is removed.
3. **A rename** touches all of these: every place help uses the old word (search for
   it, in every casing and plural); keys only if the project's rules allow a key to
   change (normally they do not: the key stays and the label changes); link text;
   article titles and their addresses; the search index and synonyms, so the old word
   still finds the page; screenshot files and alt text; diagrams; reply templates; the
   glossary; the assistant's test questions. Redirecting or renaming a **public**
   address, and republishing a public site, are listed for the user to confirm, not
   done.
4. **Regenerate** scripted screenshots for the affected screens and review them.
5. **Run the checks** above for what changed, and the independent review if content was
   rewritten.
6. **Note it** where users look for news, if the project keeps a "what's new".

If asked only to check whether a change needs help updates, produce the list and stop.

## Measuring whether help works

Measure whether people's problems get solved, not how much help was looked at. Set up
only the signals the project can collect within its rules on analytics and privacy, and
record them in `help-system.md`. Anything that needs the product to collect a signal is
a ticket.

| Signal | What it says | Act on it |
|---|---|---|
| "Did this help?" per article and help entry | Which pieces fail | Rewrite the worst-rated first; read the comments |
| Searches with no result, or repeated at once | What is missing, or named differently from how users say it | Write it, or add the users' words to the title and text |
| The questions support still gets, by volume | Where help is missing, unfindable or wrong, and where the product itself is the problem | Cover the top ones; report product causes |
| Task completed after opening help | Whether help led to action | Compare before and after a rewrite |
| Share of questions resolved without a person, where the user confirms it | Self-service that worked | Track the trend, not a target |
| Assistant answers judged right on the test set | Content and retrieval quality | Fix content first |
| Age since last check, per piece | Drift risk | Recheck the oldest on the most-used paths |

Cautions:
- A visit with no ticket is not a resolution, and a finished tour is not learning.
  "Deflection" defined that way flatters bad help.
- Published benchmarks mostly come from vendors with unclear methods. Compare a product
  with its own past: take a baseline before changing content.
- Do not set fixed numeric targets that assume a particular size of product or volume
  of users. Report the direction and the worst items.
- Collect no more personal data than the project allows; feedback text can contain it.

Each round: take the worst-rated pieces, the top unanswered searches and the top
support questions; fix those; look again.

## The report

End every job with:

- what was produced or changed, and where it is;
- tickets filed for the product, with their titles;
- what was checked by tool (the commands and their results) and what was read and
  judged;
- what the independent review found, what was fixed, what was disputed and why, or
  that the review was not independent;
- what was not checked;
- what was left out and why, including unverified warnings that were kept;
- drafts awaiting validation or approval;
- where a project decision replaced one of this skill's defaults.
