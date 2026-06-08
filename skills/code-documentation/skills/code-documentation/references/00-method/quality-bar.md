# Quality Bar — Scoring Rubric & Output Contract

The gate workflow step 5 runs before declaring any doc done. A doc ships only when it scores **Pass on all ten points** and satisfies the **Output Contract**. Score with measured evidence, not impression — "examples tested" means you ran them, not that they look right.

## Contents
- [The 10-point quality bar](#the-10-point-quality-bar) — score every doc against these
- [The Output Contract](#the-output-contract) — what "finished" means; the placeholder rule
- [Per-doc review checklist](#per-doc-review-checklist) — run before declaring done
- [Scoring & escalation](#scoring--escalation)

---

## The 10-point quality bar

Score each point **Pass / Weak / Fail**. Record the evidence beside the score (the command you ran, the `file:line` you matched, the measured reading grade). A score without evidence is an opinion.

| # | Point | Passes when | Auto-fail trigger |
|---|---|---|---|
| 1 | **One mode** | Doc is exactly one Diátaxis mode end to end (Tutorial / How-to / Reference / Explanation). | A how-to that pauses to explain *why*; a tutorial that turns into a reference table. → split the doc. |
| 2 | **Written to the job** | Opens with the reader + task; headings name reader goals, not code modules. | Internal class names, DB columns, or CRUD verbs leak into a user-facing doc. |
| 3 | **Examples tested, never invented** | Every command, signature, payload, and output was run or read from the code — pasted verbatim. | Any fabricated signature, guessed flag, or invented screenshot. |
| 4 | **Progressive disclosure** | Prerequisites → happy path → edge cases → reference, in that order. One concept introduced at a time. | The reader must already know the answer to follow step 1. |
| 5 | **Single source of truth** | Drift-prone facts (versions, env vars, signatures) are generated or cross-linked, never retyped. | The same version/limit/signature is hand-copied in two places. |
| 6 | **Accessible & inclusive** | Google + Microsoft style; ISO 24495-1 plain language at the audience's grade; WCAG 2.2 — real alt text, descriptive link text, ordered headings (no skipped levels). | "Click here" links; images with empty/decorative alt that carry meaning; jargon with no gloss; reading grade far above audience. |
| 7 | **i18n-ready** | UI strings quoted exactly (not paraphrased); no idioms or culture-bound metaphors; dates/numbers/units in unambiguous form; text not baked into images. | Translatable meaning trapped in a screenshot; "knock it out of the park" as instruction. |
| 8 | **Navigable** | Placed in the right section; wired into nav/sidebar; `related[]` cross-links resolve; breadcrumb/parent correct for the `--site`. | Orphan page reachable only by URL. |
| 9 | **Maintainable** | Frontmatter carries `owner` and `last_reviewed`; `version` matches what the examples were tested against; generated blocks marked as generated. | No owner, or `last_reviewed` missing/stale past the review cadence. |
| 10 | **Scannable** | Descriptive headings, short paragraphs, lists/tables over walls of prose, a lead summary up top; skimmable in 30 seconds for the gist. | One unbroken 300-word block; headings that don't tell you what's under them. |

**Reading-grade targets (point 6):** end user ≈ grade 7–9 · developer/contributor ≈ grade 10–12 · operator runbook = terse imperative, grade ≈ 8 (read under pressure). Measure, don't guess.

---

## The Output Contract

> **Finished = publish-ready.** The default deliverable is **complete prose + tested code + wired navigation + complete metadata**. No "fill this in later," no `TBD`, no placeholder prose. A doc with a gap you intend to close later is *not done* — it either ships complete or ships with an **explicit, actionable placeholder** that names the exact missing asset and how to get it.

### What every finished doc carries
1. **Complete prose** — every section written; no `TBD`, `XXX`, "add details here," or lorem.
2. **Tested code** — examples run clean against the stated `version`; outputs are real captures.
3. **Wired navigation** — placed in its section, added to sidebar/index, `related[]` links resolve.
4. **Complete metadata** — full canonical frontmatter (see `content-model-and-frontmatter.md`): `title, slug, summary, audience, diataxis, section, order, status, tags[], related[], version, last_reviewed, owner, seo{}`; `status` reflects reality (`draft` only if genuinely unfinished).

### Assets that cannot be generated as text
Screenshots, real API response captures, and rendered diagrams (Mermaid that must be rasterized) are not prose. Resolve each in priority order:

1. **Capture via tooling when the app runs.** App reachable → drive it and capture the real artifact:
   - Screenshots: `mcp__Claude_Preview__preview_screenshot` / `mcp__plugin_playwright_playwright__browser_take_screenshot` (or the `webapp-testing` skill).
   - Real responses: run the actual endpoint (`curl`, the SDK) and paste verbatim output.
   - Diagrams: keep Mermaid/PlantUML **as text in the doc** (renders in-site, diffable, accessible) — see `diagrams.md`; rasterize only if the target can't render it.
2. **Else, emit an explicit, actionable placeholder.** Never a silent gap, never an invented screenshot. The placeholder must name *what* to capture and *where/how*:

   ```markdown
   <!-- TODO(capture): screenshot — run `npm run dev`, open http://localhost:3000/settings,
        annotate the "Save changes" button. Save to ./img/settings-save.png. owner: @docs -->
   ![TODO capture /settings and annotate the Save button](./img/settings-save.png "pending capture")
   ```

   The visible `alt` text states the TODO so the gap is loud in the rendered page — it is never mistaken for a finished asset.
3. **Never invent.** Do not describe a screen you have not seen, fabricate a response body, or claim a UI element exists unverified. An invented asset is a defect, not a placeholder.

### `--site volume` adjustment
For Volume targets, honor the solo-dev rules: the placeholder TODO points to an **Airtable ticket**, never a GitHub issue or PR. No "Edit on GitHub" footer. Output is structured `collection_items`, not flat files (see `generators-and-sites.md`). Standard projects default to PR-based review + "Edit on GitHub."

---

## Per-doc review checklist

Run top to bottom before declaring done. Any unchecked box → not finished.

```text
MODE & AUDIENCE
[ ] Exactly one Diátaxis mode, sustained to the last line
[ ] Audience + job-to-be-done stated up top and served throughout
[ ] Headings name reader goals; no internal/implementation vocabulary leaking to users

TRUTH
[ ] Every command/signature/payload run or read from code — pasted verbatim, not retyped from memory
[ ] Every output block is a real capture
[ ] No invented screenshot, signature, flag, or response
[ ] Drift-prone facts generated or cross-linked, not duplicated (point 5)

PROSE & ACCESSIBILITY
[ ] No TBD / XXX / "add details here" / lorem anywhere
[ ] Reading grade fits the audience (measured)
[ ] Descriptive link text (no "click here"); meaningful images have real alt text
[ ] Heading levels ordered, none skipped
[ ] UI strings quoted exactly; no idioms; units/dates unambiguous (i18n)
[ ] Scannable: lead summary, short paragraphs, lists/tables, skimmable in 30s

ASSETS
[ ] Each non-text asset: captured from the running app, OR an explicit TODO-capture placeholder whose alt text states the TODO
[ ] Zero silent gaps

METADATA & NAV
[ ] Full canonical frontmatter present and accurate
[ ] owner set; last_reviewed = today (ISO); version matches what examples were tested against
[ ] status reflects reality (draft only if truly unfinished)
[ ] Placed in correct section; wired into nav/sidebar; related[] links resolve
[ ] --site conventions honored (Volume: Airtable tickets, no GitHub/PR refs, no "Edit on GitHub")
```

---

## Scoring & escalation

- **Ship gate:** all 10 points Pass **and** the Output Contract holds **and** every checklist box is ticked. Anything less is not "done."
- **Auto-fail (no override):** invented example or screenshot · `TBD`/placeholder prose left in body · duplicated drift-prone fact · text below WCAG 2.2 contrast or a non-decorative image with no alt · missing `owner`/`last_reviewed` · orphan page not wired into nav.
- **Weak vs Fail:** *Weak* = real gap a discerning reader feels but can work around (thin edge-case coverage, slightly high reading grade) — fix before ship if cheap, else log against the doc's `owner`. *Fail* = blocks the reader, breaks trust, or is untrue — never ships.
- **Self-challenge before finalizing:** *What did I assert without running? What did I copy that will drift? What asset did I describe but never see?* Re-verify each, then score.
