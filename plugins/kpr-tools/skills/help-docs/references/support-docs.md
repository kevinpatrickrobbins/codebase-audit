# Support docs

Troubleshooting articles, known issues and FAQs for customers, and material for the
people who answer support. Written in the Knowledge-Centered Service way (methods.md):
from real questions, in the asker's words, improved each time it is used.

## Contents
- Ask first: support-team material
- Where the questions come from
- Troubleshooting article
- Known issues
- FAQ
- Support-team material
- Keeping it alive
- Privacy

## Ask first: support-team material

Unless `docs/help/help-system.md` already settles it, ask the user whether to include
material for whoever answers support, and explain it, because many teams have never
considered it:

> Besides help for customers, the same knowledge base can hold material for whoever
> answers support: reply templates, steps only staff can take, escalation notes and a
> known-issues log. Want that included?

Recommend yes whenever anyone answers support, even one person. Record the answer in
`help-system.md`.

## Where the questions come from

Support content answers questions people really ask. In order of preference:

1. Support history: tickets, emails, chats, call notes.
2. The issue tracker and bug reports.
3. Searches that returned nothing, and "this did not help" feedback.
4. Error messages the product can show (each is a question someone will ask).
5. The product map's "Where it gets hard".

Never invent questions to fill a page. With no history, write for the errors the product
can show and the hard spots, and say that is the basis.

## Troubleshooting article

One problem, one cause, one fix. If a symptom has several causes, write one article per
cause and tell them apart by environment, or lead with how to tell which applies.

```markdown
# <The symptom, in the user's words>

**You see:** <what the person sees or says, as they would put it; include the exact
error text>

**Applies to:** <product area, plan, role, platform, version, setting: whatever is true
of the situation both before and after the fix>

## Fix
1. <Numbered steps, controls named as labelled.>
2. <How to tell it worked.>

## Why this happens
<One cause, briefly. Omit for simple questions.>

## If that did not work
<The next thing to try, or how to contact support and what to include.>
```

- **Title and "You see"** use the customer's words, not the team's diagnosis: "I never
  got the sign-in email", not "Email delivery failure". Those are the words the next
  person searches with.
- **"Applies to"** is what makes the right article findable among similar symptoms. Be
  precise and consistent in how products, plans and versions are named.
- **Fix** comes before the explanation. The reader wants it to work first.
- If the customer cannot perform the fix, say so and send them to support; put the
  staff steps in the internal section (below).

### Draft until the fix is confirmed

A troubleshooting article written by reading code is a guess that the fix works. Every
new or substantially changed one carries a state, recorded where the project records it
(front matter, entry metadata):

| State | Meaning | Who sees it |
|---|---|---|
| Draft | Written, fix not confirmed | The team only |
| Validated | The fix was carried out and worked, on today's product | The team; ready to publish |
| Published | Approved by the project's approval path (`help-system.md`) | Customers |

Move an article to Validated only when the fix was actually performed: in the running
product, or by a person who had the problem. Publishing to customers is the user's
decision or the project's approval path, never this skill's. Say in the report which
articles are still drafts and what would validate each.

## Known issues

A short, dated list of current problems the team knows about.

| Field | Content |
|---|---|
| What you see | The symptom, in the user's words |
| Who it affects | Applies-to details |
| Workaround | Steps, or "none yet" |
| Status | Investigating / fix in progress / fixed on <date> |
| Last updated | Date |

State facts, not promises: no fix dates unless the team has committed to one. Remove or
mark an entry fixed when it is; a stale known-issues list is worse than none. Link each
entry to its troubleshooting article if one exists.

## FAQ

Use an FAQ only for short, real, recurring questions that do not belong to a task
("Can I change my plan mid-month?"). Anything with steps is a how-to; anything broken
is a troubleshooting article.

- Each question in the asker's words, taken from real questions and never invented;
  each answer complete where it stands, starting with the answer.
- Group by topic; keep it short. An FAQ that grows long is a sign content is missing
  elsewhere: move answers to where they belong and link.

## Support-team material

Only when the user has said to include it. Keep it in the same knowledge base, clearly
separated from what customers see, and never published to them.

**Internal resolution.** On a troubleshooting article, a staff-only section: steps that
need staff access, how to confirm the cause, what to check in which tool, when to
escalate.

```markdown
## Internal (support only)
**Confirm the cause:** <what to look at, and what it shows when this is the cause>
**Staff steps:** <numbered>
**Escalate when:** <condition> → <to whom, with what information>
```

**Reply templates.** A reusable answer for a recurring question.

```markdown
# Reply: <situation>
**Use when:** <the question or situation>
**Do not use when:** <the look-alike it is wrong for>

<The reply, in plain words, with [placeholders] for what must be filled in. Links to
the customer-facing article, not a copy of its steps.>

**Then:** <what to do after sending: tag, follow-up, log>
```

A template is a starting point: the person answering adapts it to the customer. Keep the
steps in the article and link to it, so there is one source to maintain.

**Escalation notes.** For each kind of problem that leaves first-line support: what it
is, how to recognise it, who takes it, what to send with it, what to tell the customer
meanwhile.

**Known-issues log (internal).** The fuller version of the public list: cause if known,
reference to the bug, who owns it, what to tell customers.

**How we answer.** A short page on tone and practice, only if the team wants one.

## Keeping it alive

- **Search before answering; reuse is review.** Whenever an article is used to answer
  someone, fix what was wrong or missing in it then.
- **No article, real question:** write one from the answer just given, in the asker's
  words. Just enough to be found and used; polish comes with reuse.
- **Every "did not help"** and every repeat question on a covered topic is a defect in
  an article, or a missing one.
- **Recurring problems go back to the product.** Report what the top questions say
  about the product; the best support article is the one a fix makes unnecessary.
- Troubleshooting articles are help content: the fix must work on today's product.
  Check them when the area they cover changes.

## Privacy

Support history contains personal data. Never copy names, addresses, account details or
message text that identifies a person into an article, template or example. Rewrite the
question in general terms with invented details, and follow the project's rules on
handling customer data.
