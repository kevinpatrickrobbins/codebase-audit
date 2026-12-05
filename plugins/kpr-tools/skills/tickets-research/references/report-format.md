# Report format

## Template

```markdown
## Research — YYYY-MM-DD

**Needs:** external · in-repo exemplars · both

### External

Findings grouped under descriptive sub-headings. Every load-bearing claim
attributed inline. Disagreements between sources recorded as disagreements.

### In-repo exemplars

- path — one line on what is there
- <sibling ticket ref> — related work already carrying research
```

No footer. A closing statement of what the pass did not consult is a negative finding, and it dates the report.

**Omit empty sections entirely** — heading, rule and all. Even a bare "none" is a dated claim about repo contents that goes stale the moment someone adds one, and a heading existing only to report an absence is scaffolding. If there are no in-repo exemplars, the report simply has no in-repo exemplars section.

**No `**Needs:**` line, and no other pipeline scaffolding.** Which bucket a ticket was triaged into is process metadata, meaningless to a reader a year out. The report's contents show what it is.

## Headers are labels, not arguments

The single most repeated failure across real runs. Body prose can be scrupulously neutral while the headers, read in sequence, deliver a verdict — a reader who skims only headings takes the argument and never sees the evidence.

| Label (correct) | Argument (never) |
|---|---|
| "Shadow-piercing selectors: deprecation record" | "The web platform ran this experiment and reverted it" |
| "Purpose-built editors in the Chrome DevTools Styles pane" | "A shipped answer to which value types earn a control" |
| "Figma's multi-breakpoint selection model" | "Figma ships linked selection, not independent selection" |
| "`border-radius` expansion order" | "Two different 1-to-4 expansion patterns, not one" |

An `X, not Y` header where Y is the ticket's own direction is an argument by construction. So is a header stating a general rule generalised from one instance.

## Do not apply the research to the ticket's own recorded facts

The sharpest hardening mode found so far, and the hardest to see, because every individual sentence is sourced. A report establishes a general mechanism, then walks it through the specific values the ticket happens to record — *"the source fill this ticket records is achromatic"*, *"among the three measurements this ticket lists, only one was authored in …"* — and the whole derivation exists to show that **this case** comes out a particular way.

That is analysis of the case, not research for the case. It reaches the conclusion the ticket exists to reach, while never stating a recommendation, so it passes every other check. Supply the mechanism and its boundary conditions; leave the substitution of the ticket's own values to whoever picks it up.

Same shape, other direction: a closing syllogism chaining sourced facts into an approach (*A converts to B, which the guide covers under condition C, while the glossary omits D*) is a proposal wearing citations.

## Researching two candidates to different depths is a verdict

Where a ticket weighs option A against option B, opening A's issue tracker, pull requests and release history while reading B's marketing site produces a defect inventory for one and a feature list for the other. The option whose faults nobody looked for wins structurally rather than evidentially.

Either research both to the same depth, or state plainly which source classes each rests on so the reader can discount accordingly.

## No author synthesis presented as finding

Sentences that unify, conclude, or draw a moral from the sourced material are the author's inference wearing the typography of a finding. They are usually the last sentence of a section, often bolded, and frequently begin with "So" or "Both".

- Never: *"So the capability is split in two: …"*
- Never: *"Both families share one property: the component publishes a stable name."*
- Never: *"A control built for the sides pattern does not transfer to the corners pattern."*

Each states something no cited source says. Report the sourced facts adjacently and let the reader draw the connection — that connection is frequently the decision the ticket exists to make.

## Phrasing: enrichment vs hardening

Both add words. Only the left column adds options.

| Enrichment (correct) | Hardening (never) |
|---|---|
| "The spec defines eight functions: …" | "The ticket's list of six is incomplete." |
| "Tool A uses preset shapes; Tool B uses drag handles; Tool C has no numeric control." | "The right model here is drag handles." |
| "X became Baseline in February 2026." | "X is now safe, so build it first." |
| "Source A and Source B state different defaults." | "The default is border-box." (when sources conflict) |
| "Property P is also accepted by two properties the ticket doesn't name." | "Scope should be widened to cover them." |
| "Tool A ships presets only; custom shapes need a plugin." | "Given our target audience, presets are the product." |

That last row is the subtlest and the most dangerous. Reaching outside the ticket for what the product *is about* — its positioning, audience, or strategy — and using it to weigh the work is intent-hijacking even when it comes from memory rather than a document. The report describes the world; it never adjudicates fit.

The test: after reading the report, does the person picking up the ticket have **more** live options than before, or fewer? Fewer means hardening, however well-supported.

## Stating consequences without recommending

A consequence is a fact about the shape of the work. A recommendation picks. Consequences are allowed and often the most valuable content.

- Allowed: *"Seven of the eight are bounded numeric forms; the eighth is a full path language."*
- Not allowed: *"Consequence for scoping: treating them as one control is a materially different build."*

The second fails on the header alone — "Consequence for scoping:" is a directive frame that tells the reader the ticket's scope is the thing at issue. State the asymmetry and stop. Let the reader draw the scoping conclusion, or not.

Avoid forced dichotomies too. *"A single control would have to pick one as canonical or expose the choice"* presents two options as exhaustive when others exist. Describe the difference; do not enumerate the responses to it.

## Trimming a quote must not remove the option it names

The most consequential quote defect is not misquotation, it is truncation that drops the actionable half. Observed in the wild:

- *"Two digest steps in one workflow — not supported."* The source continues: *"Chain workflows with a custom step (Framework) or a second workflow trigger."* The report reported a wall; the source described a wall with a door.
- *"any Standard Webhooks library can verify Svix webhooks"* where the page reads *"This also means any Standard Webhooks library can verify…"* — dropping the connective promotes a consequence into a standalone rule.

Quote to the end of the thought, including the sentence that says what to do instead. If a quote ends at a limitation, check whether the next clause lifts it.

## Pin what you quote a number from

Citing a file at a moving branch tip and quoting a constant out of it means the citation and the number can diverge without notice. Pin to a commit or tag. A report that carefully dates the *specification* and then cites the *implementation* from `main` has pinned the half that changes least.

## Attribution

**Attribute inline, at the claim.** A cluster of links at the end of a section does not source the individual statements inside it. Negative external claims (*"X is not valid for Y"*) are the hardest to establish and the most damaging left bare — source them or cut them.

**Do not let one reference carry a section's normative content.** For spec-shaped material, a documentation site is a secondary source; cite the specification itself for fine-grained grammar. If one source is carrying a section, say so or go find a second.

## Flagging unverified sub-claims

Noting that something was *not* checked is not a negative finding — it invites work rather than foreclosing it. Keep it specific, attached to the claim, and free of instruction.

- Correct: *"I did not verify browser support for `round` on `polygon()` specifically."*
- Tips into instruction: *"…— worth checking before relying on it."*

## Worked example

A real report for a one-line CSS control ticket produced these sections:

- **Spec surface** — a grammar table for all eight functions, plus details absent from shorthand descriptions
- **A complexity discontinuity** — seven functions are bounded numeric forms; one is a full path language. Stated as an asymmetry, with no scoping conclusion drawn.
- **Baseline status** — per-function, dated, attributed
- **A second axis the ticket never mentioned** — an optional parameter with seven keywords and a default
- **A source disagreement** — two pages of the same authority stating different defaults, left standing as a flat conflict with no author-side arbitration
- **Adjacent surface** — the same grammar accepted by four properties, not the two the ticket named
- **How other products solve it** — four distinct interaction models, each attributed, including one major competitor shipping no native control at all
- **In-repo exemplars** — none

What made it worth the tokens: every item was something a session would otherwise have discovered mid-task, and none of it expires.
