# Autonomous content quality system — design

- **Date:** 2026-10-11
- **Status:** Draft, awaiting owner review
- **Lives in:** `S:\agents` (shared skill + this spec); per-site pieces live in each site's repo
- **Next step after approval:** implementation plan (writing-plans), one plan per sub-project in §9

Evidence markers: **✓** = read directly in the file or command output while designing this; unmarked project facts come from two read-only survey agents that cited file and line (2026-10-11).

---

## 1. Why this exists

### 1.1 What Google changed

Two Google Search Central pages changed in early October 2026:

- [Creating helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) (last updated 2026-10-05)
- [Using generative AI content](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content) (last updated 2026-10-01)

What they now say, paraphrased:

- **Main content** is any part of a page that helps it achieve its purpose: text, media, tools, user contributions, tabbed sections, titles and headings.
- Main content is judged on four criteria: **effort**, **originality**, **talent or skill**, and **accuracy**.
  - Generating large amounts of text with AI without manual oversight counts as little to no effort.
  - Citing sources does not replace original effort.
  - Pages on health, money or safety topics must match expert consensus.
- **Fabricated creator profiles** (invented names, AI headshots, false credentials) are deception and a low-quality signal. Accurate bylines are strongly encouraged.
- **Review all AI output before publishing.** Google says to "manually factcheck and review all AI-generated content". That explicitly includes `<title>`, meta descriptions, structured data and image alt text.
- **Disclose automation** where readers would reasonably ask how a page was made: explain how and why automation was used.
- Google's list of **search-engine-first warning signs** includes:
  - changing page dates to look fresh without substantial change;
  - aiming for a word count;
  - extensive automation across many topics;
  - entering niches without real expertise.
- **E-commerce:** AI images under Merchant Center policies need IPTC `DigitalSourceType: TrainedAlgorithmicMedia`, and AI-generated product data must be labelled.

### 1.2 Why act now

[Lily Ray's analysis](https://lilyraynyc.substack.com/p/prediction-the-next-massive-google) of the sites hit in 2026 found four patterns:

- scaled and templated pages;
- made-up authors;
- self-promotional listicles and comparison pages;
- sites that had human editors on their AI drafts were still devalued, because of the overall pattern of output.

She also shows Google documentation changes preceding major updates. 2026 has had four spam updates already. The Search Status Dashboard ✓ lists March 24, June 24, August 18 and September 24, plus the May 21 core update.

Treat the leaked `contentEffort` attribute ([Zyppy](https://signal.zyppy.com/p/content-effort), [Hobo](https://www.hobo-web.co.uk/what-is-googles-content-effort-signal/)) as direction only. Nobody outside Google has confirmed it is used.

### 1.3 Exposure found (survey 2026-10-11)

| Project | Status | Main exposure |
|---|---|---|
| yoogo | Live; health, money and safety topics | See below |
| oxio-referral-site | Live | See below |
| improv-archive | Live | See below |
| studio-builder | New site on a public dev host | See below |
| Dormant or planned | — | rank-the-ballot `--publish` goes straight live; demo-graph ADR-0003 plans full auto-publishing; directory-template is a programmatic-SEO factory; pod-factory has agent-approved designs |
| Volume | Pre-alpha | Tenant-facing; see §2.4 and out of scope (§3.2) |

**yoogo**
- `/how-we-check` makes promises the pipeline doesn't keep ✓ (details in §7.2).
- The improve-loop rewrites `meta_title` and `meta_description` on live articles ✓ (`yoogo-content.md:383`).
- Visa, health and safety FAQs and corridor facts are written straight to the live database.
- About 195 legacy articles have no author, dates or sources.
- The "Best eSIM" and "Airalo review" formats name only the affiliate.
- 2,529 Core Set pages are indexed but carry only 259 distinct fact groups ✓ (`yoogo-enrichment.md:247-249`).

**oxio-referral-site**
- The command calls itself "fully autonomous" ✓ and runs `git push origin main` ✓ (`oxio-enrichment.md:8, 390`).
- `lastReviewedAt` is set to today on every run ✓ (`:63, :179, :329`) and shown as "Last reviewed".
- The site says "This is my personal oxio referral code" ✓ (`locked.json:4`), while the code rotates monthly between four people ✓ (git log).
- 34 comparison pages ✓ and 79 location pages per language ✓.
- The reviews page claims "real customers" with no source links.

**improv-archive**
- Writes to the production database: `execProd` appears in 18 files under `scripts/maintenance/` ✓, and the enrichment task runs Monday to Friday ✓.
- Grokipedia is fetched first as a source ✓ (`daily-enrichment-skeletons.ts:188`).
- Death and other events are created from a single news snippet.
- About 600 near-empty pages are indexable.
- Meta descriptions are AI-written.

**studio-builder**
- The shared standard says "Imply personal experience through specificity" ✓ (`EDITORIAL_FOUNDATION.md:68`, five identical copies ✓).
- 239 AI book write-ups were published in one batch.
- Every CRM comparison pitches Sprout Studio.
- The organization is emitted as a `Person`.
- The logbook warns of 9,000+ possible gear comparisons ✓ (`LOGBOOK.md:1086`).

---

## 2. Decisions already made

### 2.1 Pipelines keep running unchanged until migrated

Offered a pause before the 2026-10-12 runs, the owner chose "Keep all running". Each pipeline is switched over in turn (§9).

### 2.2 No human reviews individual pieces

The owner's words:

> none. the strategy needs to address the issues in an autonomous manner. My understanding is that a human needs to drive voice and style. We can have an agent perform an adversarial review of the content produced to ensure it's hitting these goals, but some content, like the Improv Archive needs to maintain its neutrality and referential tone.

### 2.3 Shared reviewer, with a profile per site

This was approach A, chosen over B (harden each pipeline separately) and C (stop generating prose). It borrows C's scale rule (§8.1).

### 2.4 What the owner asked for while approving the design

> the reviewer should suggest issues and how to rewrite them in a way that's agnostic to both the content type and website. If it can update the skill and help shape how the skill writes future content, that would be great. We can also monitor pages over time for indicators of what's not working — rank, clicks, indexing, and de-indexing, etc.

The owner also said that Volume's SEO-first work for tenants is affected.

### 2.5 Risk accepted

An agent reviewer does not meet Google's word "manually". This design reduces that risk with five measures; it does not remove it:
- never claiming human review;
- disclosing how pages are made;
- fail-closed verification;
- scale limits;
- monitoring.

---

## 3. Goals and non-goals

### 3.1 Goals (definition of done, §10.6)

- **Nothing published claims something that didn't happen.** No review by a person, no first-hand experience, no author and no date may be claimed unless it is true.
- **Every AI-written piece passes two checks before it publishes:**
  - an independent adversarial review covering body, title, meta description, alt text and structured data;
  - a code check that each factual claim is supported by a fetched source.
- **Each site publishes and indexes prose only where its pipeline adds data the web doesn't already have.**
- **The writer improves from the reviewer's findings without anyone editing it by hand.** Its measure is the first-pass rate.
- **Search performance and index status are tracked over time per page.** Monitoring feeds page fixes, lesson changes and rubric changes.

### 3.2 Non-goals

- **Volume's tenant-facing design.** It is a separate sub-project, because tenants are people who can review their own AI fields. Findings to carry into it:
  - AI alt text is written with `altSource:'ai', altPending:false` ✓ (`image-transcode-consumer.ts:113`).
  - #2250 proposes a "keyword density" check ✓.
  - The AEO checks reward presence ✓ (`aeo.md:43-44`).
  - There are no per-post bylines ✓ (`json-ld.ts:96-100`).
  - The "AI SEO suggestions" scope (ADR-0129) is not built yet.
- **Dormant and planned projects.** Each gets a short design note before it is built or revived.
- **yoogo's corridor index architecture** (§8.3). It is decided in yoogo's own sub-project.
- **Deleting content.** Pages are noindexed or merged with a redirect, and both can be undone.
- **Pausing pipelines** (§2.1).

---

## 4. Architecture

### 4.1 Components and where they live

| Component | Location | Owner |
|---|---|---|
| `content-review` skill: reviewer instructions, rubric, findings schema, verdict rules | `S:\agents\skills\content-review\`, junctioned into `~/.claude/skills` like the other skills ✓ | Shared, in git |
| `check-claims` script | `S:\agents\skills\content-review\scripts\` | Shared, in git |
| `lessons.md` | `S:\agents\skills\content-review\lessons.md` | Maintained by agents, in git (§5.4) |
| Calibration sets | `S:\agents\skills\content-review\calibration\` | Shared (§10.1) |
| Writing standard | `S:\agents\writing\EDITORIAL_FOUNDATION.md`, the single master; projects reference it instead of copying it | Owner |
| Site profile | `<site repo>/docs/content-profile/` | Mixed (§4.2) |
| Code checks specific to one repo | Each site's repo | Per site |
| Monitoring store and ingest | Cloudflare D1 database `content-monitor` plus the ingest scripts (§6) | Shared |

### 4.2 Site profile

| File | Contents | Owner |
|---|---|---|
| `voice.md` | Tone, register, spelling variant, sentence-level do and don't | **Owner.** Agents draft it from the site's existing editorial framework; the owner edits it once |
| `exemplars.md` | 2–3 pages, by URL or path, that show the voice | Owner |
| `first-hand-facts.md` | The only allowed source for first-person and experience claims, and for facts about the site and its people | **Owner only** |
| `scope.md` | Topics the site covers; anything outside them is rejected | Owner |
| `sources.md` | Allowed, preferred and banned sources. For example, Grokipedia is banned for improv-archive | Owner. Agents draft it |
| `criteria.md` | What effort, originality, skill and accuracy mean for this site. For improv-archive: originality is verified facts compiled from the corpus, never opinion; puffery and point of view fail | Owner. Agents draft it |
| `limits.json` | New pages per run, thin-page threshold, audit pages per run, monitoring thresholds (§6.4) | Owner. Agents draft it |

Agents never edit the files the owner owns. If the reviewer thinks a profile is unclear or contradicts itself, it says so in the run report.

### 4.3 Claims manifest

The writer outputs this alongside every draft:

```json
{
  "page": "<site-relative path or entity id>",
  "claims": [
    {
      "id": "c1",
      "text": "the factual claim as it appears in the draft",
      "location": "body | title | meta | alt | jsonld | faq",
      "source_url": "https://…",
      "supporting_passage": "exact text from the source that supports it"
    }
  ],
  "first_hand": [
    { "text": "first-person claim in the draft", "facts_ref": "first-hand-facts.md#anchor" }
  ]
}
```

### 4.4 Run flow (new and edited content)

1. **Select work.** The pipeline picks work as it does today. Pages flagged by monitoring get priority (§6.5).
2. **Draft.** The writer reads `EDITORIAL_FOUNDATION.md`, `lessons.md` and the site profile, then produces the draft and its claims manifest.
3. **`check-claims`** runs. It is code, not an LLM:
   - It fetches each `source_url` itself and confirms `supporting_passage` is present, ignoring whitespace and punctuation differences.
   - It confirms each `first_hand` entry resolves to an existing anchor in `first-hand-facts.md`.
   - It checks the title, meta description, alt text and structured data are present and within the profile's limits.
   - It catches phrases the profile bans.
   - Any failure fails the draft.
4. **Reviewer.** An independent agent with a fresh context, on Opus per the owner's delegation rule for adversarial review.
   - It receives only: the draft, the manifest, the `check-claims` output, the fetched source text, the site profile, and the rubric.
   - It never sees the writer's reasoning or `lessons.md`.
   - It returns a verdict (§5.3).
5. **Act on the verdict:**
   - **pass:** publish through the pipeline's existing mechanism. Dates follow §7.1.
   - **revise:** the findings go back to the writer, at most 2 more times.
   - **reject:** discard the draft and list it in the run report.

   There is no human queue.
6. **Log an event** to the monitoring store (§6.2): page, action, verdict, finding IDs, and the git SHA of `lessons.md` and the rubric.

How each pipeline calls the system:
- **Claude Code command pipelines** (oxio, yoogo-content, yoogo-enrichment, studio-builder) run step 3 as a script, and step 4 through the Agent tool with `model: opus`.
- **Script-driven generation** (improv-archive's `claude -p --bare` scripts) calls `check-claims`, then invokes the reviewer through the same CLI with the skill's reviewer prompt.

### 4.5 Audit mode (existing content)

- **Inputs:** the same reviewer and the same `check-claims`, run on a published page.
- **Output:** one recommendation per page: `keep`, `fix` (findings plus a rewrite, which goes through §4.4 from step 3), `noindex`, or `merge` (target URL plus redirect).
- **Applied automatically:** `noindex` and `merge` are applied by the pipeline and logged as events. Both can be undone.
- **Pages per run:** set by `limits.json`.
- **Priority:**
  1. pages flagged by monitoring;
  2. health, money and safety pages;
  3. the highest-traffic pages;
  4. everything else, oldest-reviewed first.

### 4.6 Code checks specific to one repo

- **Dates:** `datePublished` and "Published" never change after first publish. "Updated" and `dateModified` change only on a substantive change (§7.1). Every write path enforces this.
- **New-page cap:** the number of new pages per run is limited by `limits.json`.
- **Thin pages:** pages below the profile's threshold render `noindex, follow` and are left out of the sitemap.

---

## 5. The reviewer and the learning loop

### 5.1 Rubric

The rubric is the same for every site and content type. Site-specific meaning comes only from `criteria.md`.

| Criterion | The reviewer fails the draft when |
|---|---|
| Effort | It adds nothing beyond what any general model could write. It restates widely available information. It is padded or circles the point. |
| Originality | It offers no information or angle beyond what already ranks for the topic. |
| Talent or skill | It is unclear or badly structured. The main content does not lead. It shows AI tells: hedging, no position where the profile calls for one, false balance, formulaic contrasts. |
| Accuracy | A claim is unsupported, contradicts its source, or (for health, money or safety pages) departs from official or expert consensus. A title, meta description, alt text or structured data contradicts the body or the image. |
| Honesty | It claims something that didn't happen: human review, first-hand experience, testing, an author, a freshness date, a review or rating without a source, a self-ranking presented as neutral. |
| Voice | It breaks `voice.md` or departs from the exemplars. For improv-archive: puffery or point of view. |

### 5.2 Finding format

```json
{
  "id": "f-<hash>",
  "criterion": "effort | originality | skill | accuracy | honesty | voice",
  "severity": "blocking | should-fix",
  "where": "exact passage",
  "problem": "general statement of the defect",
  "pattern": "general rewrite rule",
  "applied": "the rewrite of this passage",
  "profile_rule": "optional: voice.md / criteria.md rule cited"
}
```

`problem` and `pattern` must be general: they may not name a site, a brand or a content type. A code check enforces this (§10.1).

### 5.3 Verdicts

- **pass:** no blocking findings, and at most 3 should-fix findings.
- **revise:** at least one blocking finding that can be fixed by rewriting.
- **reject:**
  - a blocking finding that rewriting cannot fix (for example, the topic is outside `scope.md`, the claim has no supporting source, or the page has no data of its own under §8.1); or
  - the draft still has blocking findings after 2 revisions.

### 5.4 Lessons

- **Grouping:** once a week, a lessons agent reads the new findings from the `findings` table (§6.2). It gives each one a `pattern_key`, a short kebab-case label for the rule (for example `answer-first`). It reuses an existing key when the rule is the same, and creates a new key otherwise. The reviewer never sees keys or lessons, so it stays independent.
- **Promotion:** a `pattern_key` becomes a lesson when it has fired at least 3 times across at least 2 sites or at least 2 content types.
- **Record:** each lesson stores:
  - its ID;
  - the pattern;
  - the rewrite;
  - the criterion;
  - how many times it fired;
  - when it was first and last seen;
  - the finding IDs it came from.
- **Cap:** 40 lessons. When the cap is reached, an agent merges duplicates and drops the lessons that fired least recently.
- **Git:** every add, merge or removal is a commit in `S:\agents` that names the evidence.
- **Who reads it:** only the writer.

### 5.5 Guardrails

1. **Owner files always win.** If a lesson conflicts with `voice.md`, `first-hand-facts.md`, `EDITORIAL_FOUNDATION.md` or Google's criteria, the lesson is dropped.
2. **The reviewer never edits its own rubric.** The rubric changes only on outcome evidence from monitoring (§6.5, level 3).
3. **Every change to lessons or the rubric is tested first.** The calibration set re-runs before the change takes effect, and the change is reverted automatically if the catch rate drops (§10.5).

---

## 6. Monitoring

### 6.1 Signals

| Signal | Source | Cadence |
|---|---|---|
| Clicks, impressions, CTR, position, per page | Search Console search analytics | Daily. The window ends today minus 2, matching the existing scripts ✓ (`oxio-enrichment.md:102`) |
| Index status and last crawl, per URL | Search Console URL Inspection | Rolling, within 2,000 per site per day and 600 per minute ✓ ([limits](https://developers.google.com/webmaster-tools/limits)) |
| Engagement | GA4 | Weekly, only for metrics the profile marks as meaningful. oxio excludes bounce rate ✓ (`oxio-enrichment.md:89`) |
| Google ranking updates | Search Status Dashboard [`incidents.json`](https://status.search.google.com/incidents.json) ✓ | Daily |
| Pipeline actions | Event log from §4.4 step 6 and §4.5 | Every action |

### 6.2 Storage

One Cloudflare D1 database, `content-monitor`, with these tables:
- `pages` (site, url, content_type, first_published, indexable);
- `search_daily` (site, url, date, clicks, impressions, ctr, position);
- `inspections` (site, url, inspected_at, coverage_state, last_crawl);
- `events` (site, url, at, action, verdict, finding_ids, lessons_sha, rubric_sha);
- `findings` (id, site, url, at, content_type, criterion, severity, problem, pattern, pattern_key);
- `google_updates` (id, name, type, start, end);
- `lessons_history` (sha, at, change).

Loading history:
- On the first run, backfill search analytics as far back as Google keeps it, about 16 months ([Search Engine Land](https://searchengineland.com/google-search-console-analytics-api-now-has-16-months-of-data-300430), [SEOTesting](https://seotesting.com/google-search-console/how-long-does-gsc-keep-my-data/)).
- This replaces the pipelines' throwaway data files, which are deleted after each run today ✓ (oxio `:410, :507`; yoogo-content `:418`).

What gets reused or added:
- Reuse yoogo `scripts/fetch-gsc.ts` and `scripts/inspect-urls.ts`, and oxio `scripts/gsc-fetch.ts` and `scripts/gsc-index-audit.ts` ✓.
- improv-archive and studio-builder have no Search Console code in their repos ✓, so they need Search Console access set up.

### 6.3 Inspection order

1. New or changed pages, within 3 days of publishing.
2. Pages whose impressions fell (§6.4).
3. A rolling cycle through every indexable page. The target is a re-check about weekly on the largest sites.

### 6.4 Detectors

All thresholds live in `limits.json`. These are the defaults:

| Detector | Default rule |
|---|---|
| Dropped | The page had impressions and its latest inspection says it is not indexed |
| Never indexed | Published at least 30 days ago and still "crawled" or "discovered", not indexed |
| Silent | Indexed with 0 impressions for 90 days. This is yoogo-content's 4.4b rule ✓, generalized |
| Declining | Clicks or position worse in the last 28 days than the previous 28 by at least 30%, with at least 100 impressions in the previous window |
| Site-wide shift | At least 20% of indexable pages moving the same direction within 14 days of a `google_updates` start |

### 6.5 What monitoring feeds

1. **Pages.** Detector hits go to the front of the audit queue (§4.5). This replaces automatic rewrites such as oxio's response to "crawled, currently not indexed" ✓ (`oxio-enrichment.md:271`).
2. **Patterns.** A weekly analysis agent groups outcomes by content type, template, reviewer finding and `lessons_sha`, and compares them with matched pages that lack the trait.
   - It needs at least 30 pages per group.
   - Lessons associated with better outcomes are kept.
   - Lessons associated with worse outcomes are reverted.
3. **The rubric.** This is the only way the rubric changes.
   - **Trigger:** pages that passed review keep tripping Dropped or Never indexed for a shared reason the rubric doesn't cover.
   - **Action:** the analysis agent edits the rubric and commits the change with the evidence attached.
   - **Approval:** none. The owner reviewed this and did not ask to approve rubric changes.

### 6.6 Responding to a Google update

When a site-wide shift coincides with an update, that site's audit volume doubles for the next 4 weeks, and the owner is notified (§10.4).

### 6.7 Limits

- Page-level ranking is noisy, and updates roll out over weeks.
- The system acts only on 28-day windows above the impression minimums.
- Any link it draws between a change and an outcome is inferred, not proven.

---

## 7. Honesty and disclosure

### 7.1 Rules for every site

The reviewer and the code checks enforce these.

1. **Dates.**
   - "Published" is set at first publish and never changes.
   - "Updated" changes only when the substance changes: a fact, a claim, a section, or the answer.
   - "Checked" means an automated agent re-fetched the source and confirmed the page against it, and it is labelled as automated.
   - No page says "Reviewed".
   - Structured-data dates follow the same rules.
2. **Bylines.**
   - No invented people.
   - No organization marked up as `Person`.
   - Pages are credited to the site as an `Organization`.
   - The owner appears on the About page as the person who runs the site and sets its standards, not as the author of pages he didn't write.
3. **Experience.** First-person, "we tested" and other experience claims need a `first_hand` manifest entry that resolves to `first-hand-facts.md`.
4. **Disclosure.**
   - Each site has a "How this site is made" page covering who, how and why: what is automated, which sources are used, how automated checking works, what the owner sets, and how corrections work.
   - Every page carries a short provenance line beside its date that links there. The wording is set per site, and improv-archive's is neutral, for example "Compiled from the sources below · About this archive".
5. **Reviews and ratings** appear only when each one links to its origin.
6. **Comparisons and "best X" pages** must:
   - evaluate more than one option against stated criteria;
   - state when the affiliate or promoted option is not the best fit;
   - never claim hands-on testing that didn't happen. Agent verdicts are framed as compared from published specs and policies.
7. **AI images** carry IPTC `DigitalSourceType: TrainedAlgorithmicMedia`. This is required wherever Merchant Center applies, and recommended everywhere.

### 7.2 Fixes to existing pages (sub-project 2)

**yoogo**
- **`/how-we-check` and `/changes`:** rewrite to describe the automated check accurately. Today they say:
  - "A detected change is never applied automatically" ✓ (`/changes` line 156, and `/how-we-check` line 129);
  - "a person confirms it against the source" ✓ (`how-we-check` lines 129-130);
  - "Checked" is "The date someone last read the official source" ✓ (line 93).

  In fact the agent applies non-status fact changes and bumps `checked_at` itself ✓ (`yoogo-enrichment.md:325-326`).
- **Byline:** rename "The Yoogo editorial team" to "Yoogo".
- **About page:** confirm or correct "Founded 2023" and "built by a small team of frequent travellers" through `first-hand-facts.md`.

**oxio**
- Replace the auto-stamped "Last reviewed" with "Updated" as defined in §7.1, and stop `datePublished` from resetting.
- Make the referral-code disclosure true every month (§7.3).
- Remove the "real customers" and "sentiment analysis" claims that have no linked source.
- Confirm or remove "long-term oxio subscriber".

**improv-archive**
- Add the "About this archive" page.
- Add Grokipedia to the banned sources in `sources.md`.
- Death and other major life events need two independent sources. This extends the corrections rule at `improvarchive-enrichment.md:230` ✓ to events.

**studio-builder**
- Change the organization's `Person` markup to `Organization`.
- Remove the "imply personal experience" and "genuine recommendations" rules (`EDITORIAL_FOUNDATION.md:68, :74` ✓; `BOOK_WRITEUPS.md:192, :198`).
- Cite "consensus" claims or drop them.

### 7.3 Defaults the owner approved

- **Changes to yoogo visa status.** Today these wait for a person ✓ (`yoogo-enrichment.md:327`), and under §2.2 no one will be coming. The new behaviour:
  - The status updates automatically only when the destination's official source and one other official source agree. The second source is an origin government's travel advisory.
  - Until both agree, the page keeps the old status and shows a notice that requirements may have changed, linking to the official source.
- **The oxio referral code.** The disclosure names whose code is active that month and how that person relates to the site. The relationship comes from `first-hand-facts.md`. The alternative is to stop rotating codes.

---

## 8. Existing content and scale

### 8.1 Scale rule

A site publishes and indexes prose only where its pipeline adds data the web doesn't already have. Everything else is noindexed or merged.

### 8.2 Backlog by site

| Site | The site's own data | Plan for existing content |
|---|---|---|
| yoogo | Visa and entry facts researched from official sources; country facts | ~195 legacy articles: add real sources and dates, or noindex. "Best eSIM" and "Airalo review" pages: rewrite under §7.1 rule 6, or noindex. Core Set: §8.3 |
| oxio | oxio's published plans, plus `first-hand-facts.md` | 79 location pages per language ✓ stay indexed only where they carry real local differences; the rest merge into their province page. 34 comparison pages ✓ stay only where they carry a real comparison of published plans. CREATE mode stops for templated city pages |
| improv-archive | Book corpus, video and podcast archive, links between entities | Near-empty pages are noindexed by rule until they cross the threshold; they stay browsable. AI meta descriptions are audited |
| studio-builder | Gear specs, CRM feature data | 239 book write-ups: rewrite without implied experience, or noindex. A comparison stays only if the specs really differ. Cap generated comparisons. All of this is finished before the production cutover |

### 8.3 Open question for yoogo's sub-project

- `yoogo-enrichment.md:247-249` ✓ says "the facts do not vary by origin". It counts 259 (destination, visa status) groups covering all 2,529 Core Set corridors, and 144 groups covering 2,177.
- So about 2,500 indexed pages carry about 259 sets of facts. Siblings such as UK→Japan and Australia→Japan differed by 70 words out of 1,105 ✓ (`:240-241`).
- That matches the templated variant-page pattern found on the sites hit in 2026.
- The options run from indexing one page per group (with origin pages pointing to it) to keeping per-origin pages and adding facts that really do vary by origin.
- This needs its own spec inside yoogo's sub-project.

---

## 9. Rollout

Each numbered item is a sub-project with its own implementation plan. Items 2 and 3 can run in parallel.

1. **Shared writing standard.**
   - Rewrite `S:\agents\writing\EDITORIAL_FOUNDATION.md`: remove the "imply personal experience" and "genuine recommendations" guidance, and add the AI-content rules from §7.1.
   - Replace the four project copies with references to the master.
2. **Honesty fixes** from §7.2, on every live site.
3. **Monitoring**, §6.
   - It starts early so there is a baseline before the next update.
   - It covers the D1 store, the backfill, daily ingest, the inspection rotation and the update feed.
4. **The `content-review` skill**, §§4.1, 4.3, 5, plus the calibration sets from §10.1. It must meet the §10.1 targets before any site migrates.
5. **Site profiles**, §4.2.
   - Agents draft `voice.md`, `sources.md`, `criteria.md` and `limits.json` from each site's existing editorial framework, and the owner edits them once.
   - For `first-hand-facts.md`, agents send the owner short questions per site, such as "Founded 2023: true?".
6. **Pipeline migrations, in this order:**
   1. **oxio** first: the smallest and most exposed, and every change is an easily reverted git diff.
   2. **yoogo** next, including §7.3's visa-status rule and the §8.3 decision.
   3. **improv-archive**, which proves the reviewer works across content types with a neutral profile.
   4. **studio-builder**, before its production cutover.

   Each migration runs shadow mode first (§10.2). Each pipeline runs as today until its turn.
7. **Backlog audits** (§8.2), per site, after that site's migration.
8. **Volume** and **dormant projects**, as separate sub-projects (§3.2).

---

## 10. Testing and failure handling

### 10.1 Calibration before going autonomous

- **Planted-defect set.** Real pages from at least 3 sites and at least 4 content types (biography, FAQ, comparison, location page), with planted:
  - wrong numbers;
  - quotes that don't appear in their source;
  - invented first-person experience;
  - fake "reviewed" dates;
  - puffery in an improv-archive biography;
  - meta descriptions that contradict the page;
  - alt text describing the wrong image;
  - organizations marked up as `Person`;
  - hedging and other AI tells;
  - near-duplicates of sibling pages.

  **Target:** at least 95% caught, per type, for accuracy and honesty defects. `check-claims` catches unsupported passages every time by construction.
- **Known-good set.** Well-sourced pages that should pass. **Target:** a false-reject rate of 15% or less.
- **Generality check.** A code check fails any finding whose `problem` or `pattern` names a site, a brand or a content type.
- **Consistency.** Every calibration draft is reviewed twice. If verdicts disagree on more than 10% of drafts, borderline cases switch to best-of-three.
- **`check-claims` unit tests,** written test-first:
  - passage present;
  - passage absent;
  - whitespace and punctuation differences;
  - redirects;
  - a blocked, paywalled or unreachable source, which fails closed;
  - a missing `first_hand` anchor.

### 10.2 Shadow mode (per site, 2 weeks)

- The pipeline runs exactly as today. The reviewer reviews every output and logs what it would have blocked.
- The shadow report goes into the run report. It covers the would-reject rate, the top findings, and the reviewer's cost per draft, which answers §11 question 3.
- Enforcement starts automatically when the 2 weeks end. Tuning on fine content comes from the §10.1 known-good set, not from shadow output, because shadow output has no human labels.
- If enforcement means nothing publishes, the stall notification fires (§10.4). The owner then decides whether to adjust the profile.

### 10.3 Fail closed

| Failure | Behaviour |
|---|---|
| A source can't be fetched | The claim is unverified and the draft can't pass. This matches yoogo's existing "skip the group" rule ✓ (`yoogo-enrichment.md:280`) |
| The reviewer errors or times out | Nothing publishes; the run report says why |
| Revision limit reached | The draft is discarded and listed in the report |
| Monitoring ingest fails | Pipelines run; the audit queue falls back to its rolling order; the gap is backfilled on the next run |
| A lesson or rubric change lowers the calibration catch rate | Reverted automatically (§10.5) |

### 10.4 Notifications

The owner is notified only in two cases:
- A site published nothing for 3 consecutive runs that had work, because everything was rejected.
- A site-wide shift coincides with a Google update (§6.6).

Everything else stays in the run reports.

### 10.5 Protecting the learning loop

- Any change to `lessons.md` or the rubric re-runs the calibration sets before it takes effect. If the catch rate drops, the change is reverted automatically.
- After a lesson goes live, it is also reverted if the first-pass rate or the §6.5 pattern outcomes get worse.

### 10.6 Definition of done (whole system)

- The §10.1 targets are met across sites and content types.
- Every live site has finished shadow mode and is enforcing.
- No live page claims a review by a person. A repo-wide check passes for "reviewed by", "a person confirms", "someone read", and "Last reviewed" without automation wording.
- A monitoring baseline was captured before the next core update.

---

## 11. Open questions

1. **yoogo Core Set architecture** (§8.3). This belongs to yoogo's sub-project.
2. **Notification channel.** The default is a Claude app push notification. Email would need a standing permission to send, which the owner has not given.
3. **Reviewer cost.** Running Opus on every draft plus the audit volume has not been measured. Shadow mode measures it per site before enforcement.
4. **First-hand facts.** Only the owner can answer these, and they are asked during sub-project 5:
   - yoogo: "Founded 2023", "small team of frequent travellers";
   - oxio: "long-term oxio subscriber", and the relationship of each referral-code holder;
   - any first-person content on the other sites.

---

## 12. Noticed during the survey, not in scope

These come from the survey agents and were not verified by hand. They are listed so they aren't lost.

- `yoogo-content.md` documents the default for `--count N` as both 3 (line 455) and 1 (line 219).
- The sample `meta_title` in `yoogo-content.md` contains an em dash, which yoogo's editorial framework bans.
- `scheduled-tasks\studiobuilder-enrichment\SKILL.md` mentions Neon, while the command says D1. The task is not registered.
- The survey inferred that `dev.studiobuilder.co` is publicly indexable, because `robots.ts` allows all.
- Some oxio comparison and location pages state competitor prices, which oxio's own editorial framework bans (`EDITORIAL_FRAMEWORK.md:99`).
