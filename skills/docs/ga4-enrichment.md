---
name: ga4-enrichment
description: Reference guide for using GA4 Data API signals to drive enrichment prioritization and content decisions. Cite this from project-specific enrichment skills — do not invoke directly.
---

# GA4 Enrichment Reference Guide

This document defines the philosophy, standard analyses, and operational rules for using Google Analytics 4 data inside enrichment pipelines. It is a reference — not a runnable skill. Each project's enrichment skill reads this before running GA4 analyses.

---

## Philosophy

**GA4 signals enrichment priority, not enrichment direction.**

GA4 tells you *where to focus effort*, not *what to write*. High-traffic pages deserve attention. Zero-traffic pages may deserve caution. The analytics data determines the order and urgency of enrichment work — the editorial judgment about what to actually change stays with the enrichment skill.

Never let GA4 data alone determine content. A page with zero views might be genuinely valuable and just not yet discovered by search. A page with high views might be perfectly adequate and need no changes at all.

---

## The `fetch:ga4` Pattern

Every project using GA4 enrichment has:

1. A script at `scripts/fetch-ga4.ts` (or `scripts/maintenance/fetch-ga4.ts`) that calls the GA4 Data API
2. An npm script: `"fetch:ga4": "npx tsx scripts/fetch-ga4.ts"`
3. Output: `.ga4-data.json` at the project root (gitignored, cleaned up after each run)

The script fetches two windows:
- **current**: last 28 days (today-29 to yesterday)
- **previous**: the 28 days before that (today-57 to today-30)

Comparing current vs. previous reveals trending pages (growing) and declining pages.

### `.ga4-data.json` Shape

```json
{
  "fetchedAt": "ISO timestamp",
  "propertyId": "NNNNNNNN",
  "current": [
    { "path": "/page-slug", "pageviews": 0, "sessions": 0, "avgDuration": 0.0, "bounceRate": 0.0 }
  ],
  "previous": [
    { "path": "/page-slug", "pageviews": 0, "sessions": 0 }
  ]
}
```

### Authentication

Set one of these in the project's `.env`:
- `GOOGLE_APPLICATION_CREDENTIALS` = path to service account key JSON file
- `GOOGLE_APPLICATION_CREDENTIALS_JSON` = inline service account key JSON string

The `@google-analytics/data` package picks up `GOOGLE_APPLICATION_CREDENTIALS` automatically. For inline JSON, parse and pass explicitly.

---

## Standard Analyses

These are the canonical analyses. Each project's enrichment skill selects which apply.

### Analysis A: Popular Content Surfacing

**Signal:** Pages in the top N by `pageviews` (current window).

**Use for:** Identifying what your audience actually cares about. Include in run reports. Useful for editorial prioritization — if a content type (e.g., theatres, city pages, country guides) dominates top traffic, that type deserves more gap-fill attention.

**Do not:** Modify popular pages just because they're popular. If they're performing, don't touch them.

### Analysis B: Hot Skeletons (High Traffic, Thin Content)

**Signal:** Pages with `pageviews > threshold` where the underlying entity record has no overview, bio, or substantive content (i.e., it's a skeleton).

**Use for:** Prioritizing skeleton enrichment. Users are already arriving at these pages and finding empty shells. These are the highest-value enrichment targets.

**Threshold suggestion:** `pageviews > 10` over 28 days is a reasonable floor, but tune per project based on traffic volume.

### Analysis C: Trending Detection

**Signal:** Pages where `current.pageviews > previous.pageviews` by a meaningful margin (suggest: 25%+ increase).

**Use for:** Surfacing momentum. A page growing quickly may be benefiting from external attention (news event, social share). Flag for review — if content is thin, enrich it; if content is good, note it as a positive signal.

### Analysis D: Zero-Traffic + Rich Content

**Signal:** Pages with 0 pageviews in both `current` AND `previous` windows, where the content is fully enriched.

**Use for:** Flagging pages that may be invisible to search.

**CRITICAL RULE:** Do NOT rewrite metadata for these pages without first checking whether anyone is actually searching for the topic. If nobody searches for the entity, rewriting the title and description is wasted effort. Flag these pages for a manual GSC/keyword demand check. Log them in the run report. Do not act on them automatically.

**Do not:** Deprioritize these pages for future enrichment. Zero traffic today does not mean the content is unworthy. Traffic may come later as the site grows or as search indexes the page.

### Analysis E: Engagement Quality (avgDuration)

**Signal:** `avgDuration` (average session duration in seconds) cross-referenced with other signals.

**Use for:** Identifying pages where users leave very quickly despite arriving intentionally (e.g., they rank well but users immediately bounce). Short duration alone is not a problem signal — see project-specific overrides below.

**WARNING — Project-Specific Override Required:** Some sites are designed for fast exits. Do not apply this analysis blindly without checking the project's override notes.

---

## Project-Specific Overrides

### oxio-referral-site

**Bounce rate is NOT a signal.** Users visit oxio pages specifically to grab a referral link and then immediately leave. A fast exit is the optimal outcome, not a problem. Do not flag pages as underperforming based on bounce rate or short session duration alone.

**The primary conversion metric is `referral_link_click`** — a custom GA4 event that captures when a user clicks or copies the referral link. This event is not yet instrumented (as of 2026-04-10) but should be added. Once available, cross-reference it with GSC position data: pages with good rank but low referral click rate are the real improvement targets.

**Repeat visits signal** (`pageviews / sessions` ratio): a high ratio on a page means users return. These are your highest-value pages — protect them from restructuring.

### improv-archive

No custom overrides. Standard analyses A–D apply. The site uses CLI tooling (not API calls) so there are no per-enrichment token costs to consider. Enrichment can be run freely.

### yoogo (PassportCheck)

Country pages follow the pattern `/[country-slug]`. Visa requirement route pages follow `/[origin-slug]/[destination-slug]`. Parse paths accordingly when building priority lists.

`is_forthcoming = true` in `country_facts` means the country page is a stub. Any forthcoming country appearing in GA4 traffic is the highest-priority enrichment target.

---

## New Project Setup Checklist

When setting up GA4 enrichment for a new site:

1. Create GA4 property in Google Analytics → record Property ID and Measurement ID in project memory
2. Add gtag snippet to root layout (use `next/script` with `strategy="afterInteractive"`)
3. Create a Google Cloud service account; grant it **Viewer** access to the GA4 property
4. Download service account key JSON → store securely in `.env` as `GOOGLE_APPLICATION_CREDENTIALS_JSON`
5. `npm install @google-analytics/data`
6. Copy `scripts/fetch-ga4.ts` from an existing project; update `PROPERTY_ID` constant
7. Add `"fetch:ga4": "npx tsx scripts/fetch-ga4.ts"` to `package.json`
8. Add `.ga4-data.json` to `.gitignore`
9. Create `C:/Users/KPR/.claude/commands/{project}-enrichment.md`
10. Add `Read shared-skills/ga4-enrichment.md before running GA4 analyses` near the top of the skill
11. Record Property ID and Measurement ID in `C:/Users/KPR/.claude/projects/C--dev/memory/project_ga4_analytics.md`

---

## Run Report Template

Every enrichment skill that uses GA4 should include this section in its run report:

```
## GA4 Traffic Intelligence
- Data window: [current 28d range] vs [previous 28d range]
- Top 10 pages: [list with pageviews]
- Hot skeletons found: [N] — [list]
- Trending pages: [list with % change]
- Zero-traffic enriched pages (check search demand before acting): [list]
```

---

## What Not To Do

- **Do not deprioritize zero-traffic pages** for future enrichment just because they have no traffic today
- **Do not rewrite metadata** for zero-traffic pages without confirming search demand exists
- **Do not assume bounce rate = bad** without checking the site's purpose
- **Do not run enrichment on popular pages** that are already performing well — more isn't always better
- **Do not act on GA4 data alone** without understanding why the traffic pattern exists
