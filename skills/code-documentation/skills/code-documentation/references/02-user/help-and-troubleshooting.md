# Help and troubleshooting docs for end users

End users arrive **stuck or task-focused**, never browsing. They search a symptom ("password reset email never arrived") or a goal ("export my data"), land on one page, and need to be unstuck without reading anything else. This file is the procedure for producing those pages.

## Contents

- [The one rule: title by the user's words](#the-one-rule-title-by-the-users-words)
- [Pick the right shape](#pick-the-right-shape)
- [Template — task-oriented help article (How-to)](#template--task-oriented-help-article-how-to)
- [Template — troubleshooting entry](#template--troubleshooting-entry)
- [Template — error-message doc](#template--error-message-doc)
- [FAQ patterns](#faq-patterns)
- [Screenshots and visual assets](#screenshots-and-visual-assets)
- [Before you ship](#before-you-ship)

## The one rule: title by the user's words

The user does not know your internal vocabulary and is not searching for it. Title and write every page in **user words (goal or symptom), not system words** (class names, table names, internal feature codenames, CRUD verbs).

| User searches / thinks | Title it this | Never this (system words) |
|---|---|---|
| "I forgot my password" | **Reset your password** | "Trigger credential-recovery flow" |
| "the app won't load my photos" | **Photos don't appear in your library** | "MediaSyncWorker returns empty set" |
| "how do I stop getting emails" | **Turn off email notifications** | "Update `notification_prefs` row" |
| "error 4012 on checkout" | **"Payment could not be processed" (error 4012)** | "Stripe `card_declined` exception" |

Procedure: write the title as the sentence the user would type into search or say to a friend. Help articles → **imperative goal** ("Reset your password"). Troubleshooting → **the symptom as the reader experiences it** ("Login page keeps reloading"). Error docs → **the exact on-screen error string**, quoted, plus its code. This makes the page findable, because search matches the user's language, and it is the single most common failure in user docs — see the "written to the job" point in `quality-bar.md`.

## Pick the right shape

User help spans three Diátaxis modes; one mode per page (`diataxis.md`). Choose by the reader's verb:

| Reader's state | Verb | Shape | `diataxis` |
|---|---|---|---|
| Has a goal, knows the app works | "How do I…?" | **Task-oriented help article** | `how-to` |
| Something is broken or behaving wrong | "Why won't… / it doesn't…" | **Troubleshooting entry** | `how-to` |
| Hit a specific error string/code | "What does this error mean?" | **Error-message doc** | `reference` |
| "What is… / can I… / how much…" | one-line factual answer | **FAQ entry** | `reference` (or links out) |

Do not blend a concept explainer into a how-to. If the reader needs the *why* behind a setting, write a short Explanation page and cross-link it in `related[]` — do not pause the steps to teach.

## Template — task-oriented help article (How-to)

For a single concrete user goal. Goal-titled, imperative, scannable, one happy path with realistic branches.

```markdown
---
title: "Reset your password"
slug: reset-your-password
summary: "Set a new password from the sign-in screen when you've forgotten yours."
audience: user
diataxis: how-to
section: account
order: 10
status: published
tags: [account, password, sign-in]
related: [cant-sign-in, change-your-email-address]
version: "3.2"
last_reviewed: 2026-06-07
owner: support-team
---

# Reset your password

Forgot your password? Reset it from the sign-in screen in about two minutes.
You'll need access to the email address on your account.

## Reset it

1. On the sign-in screen, select **Forgot password?**.
2. Enter the email address for your account, then select **Send reset link**.
3. Open the email titled **"Reset your Acme password"** and select **Choose a new password**.
   The link expires after 1 hour.
4. Enter a new password (at least 12 characters), then select **Save**.

You're signed in with your new password.

## If you don't get the email
- Check your spam or junk folder.
- Make sure you entered the address you signed up with. Not sure which one? See
  [Find which email is on your account](/account/find-your-account-email).
- Still nothing after 10 minutes? See [Reset email never arrives](/account/reset-email-never-arrives).

## Related
- [Can't sign in](/account/cant-sign-in)
- [Change your email address](/account/change-your-email-address)
```

Rules: bold the exact UI labels the user taps or clicks (quote them verbatim for i18n — point 7 in `quality-bar.md`); state the success signal at the end ("You're signed in…"); push failure paths into an "If…" section or a separate troubleshooting page rather than bloating the happy path.

## Template — troubleshooting entry

The workhorse format: **Symptom → Likely cause → Fix → If that doesn't work**. Order causes most-likely-first so most readers stop at the first fix. Title with the symptom in the user's words.

```markdown
---
title: "Reset email never arrives"
slug: reset-email-never-arrives
summary: "What to check when the password-reset email doesn't show up in your inbox."
audience: user
diataxis: how-to
section: account
order: 40
status: published
tags: [account, password, email, troubleshooting]
related: [reset-your-password, find-your-account-email]
version: "3.2"
last_reviewed: 2026-06-07
owner: support-team
---

# Reset email never arrives

**Symptom:** You requested a password reset, but the email never reaches your inbox.

## Try these, in order

### 1. The email is in spam or a filtered folder
Most likely cause. Search all folders (including Spam, Promotions, and Archive) for
**"Reset your Acme password"** from `no-reply@acme.com`.
**Fix:** Move it to your inbox and add `no-reply@acme.com` to your contacts so future
emails arrive normally.

### 2. You requested it for a different email address
**Fix:** Confirm which address is on your account — see
[Find which email is on your account](/account/find-your-account-email) — then
request the reset again for that exact address.

### 3. Your mail provider is delaying delivery
Some providers hold automated email for several minutes.
**Fix:** Wait 15 minutes, then request one new reset link. Each new request
invalidates the previous link, so use only the most recent email.

## If none of that works
Contact support with the email address you're trying to reset and the approximate
time you requested it. See [Contact support](/help/contact-support).
```

Rules: one symptom per page (split "login problems" into discrete symptoms); every cause names a concrete **Fix**; the closing "If none of that works" is mandatory and routes to a real next step (a more specific page, or support) — never a dead end. Keep each fix self-contained so a reader who jumps to cause 3 isn't missing setup from cause 1.

## Template — error-message doc

Document every user-facing error string. Mode is **Reference** — describe cause and resolution, do not narrate. Title is the exact error text, quoted, with its code. These pages catch users who paste the error into search.

```markdown
---
title: "\"Payment could not be processed\" (error 4012)"
slug: error-4012-payment-could-not-be-processed
summary: "Why checkout shows error 4012 and how to complete your payment."
audience: user
diataxis: reference
section: billing
order: 120
status: published
tags: [billing, payments, errors, error-4012]
related: [update-your-payment-method, contact-support]
version: "3.2"
last_reviewed: 2026-06-07
owner: billing-team
---

# "Payment could not be processed" (error 4012)

| | |
|---|---|
| **You see** | "Payment could not be processed. Please try again." (error **4012**) |
| **When** | At checkout, after you select **Pay now**. |
| **What it means** | Your bank declined the charge. No money was taken. |

## How to resolve it
1. Check that the card details (number, expiry, CVC) are entered correctly.
2. Confirm the card has sufficient funds and isn't expired or blocked for online use.
3. Try a different payment method — see [Update your payment method](/billing/update-your-payment-method).
4. If your bank declined it, contact them; they may need to approve the charge.

## If it keeps happening
Wait a few minutes (multiple rapid attempts can trigger extra fraud checks), then retry.
Still blocked? [Contact support](/help/contact-support) with error code **4012** and
the last 4 digits of your card. Don't share the full card number.
```

Rules: the **You see / When / What it means** triad is non-negotiable — readers must confirm they're on the right page from the exact string. Quote the error verbatim from the running app or source (`source-of-truth.md`) — never paraphrase or invent a code. Reassure on safety where relevant ("No money was taken"). Add a security caution against pasting secrets (full card numbers, passwords) into support.

## FAQ patterns

An FAQ is **not a dumping ground** — it answers genuinely frequent, one-line questions that don't justify their own page. Each entry is a real question in the user's voice + a short factual answer.

- **Phrase as a real question.** "Can I use Acme offline?" not "Offline mode." Match how users ask it.
- **Answer in 1–3 sentences, then link.** "Yes, on the Pro plan. See [Work offline](/features/work-offline)." Don't re-explain the linked page.
- **Promote graduating entries.** If an answer needs steps, screenshots, or branches, it has outgrown the FAQ — move it to its own how-to and leave a one-line FAQ pointer. This keeps single source of truth (point 5, `quality-bar.md`).
- **Group, don't sprawl.** Cluster by topic (Account, Billing, Privacy). One mega-FAQ is unsearchable.
- **Don't duplicate troubleshooting.** "Why is the app slow?" belongs in a troubleshooting entry, linked from the FAQ — not answered twice.

```markdown
## Billing

**Q: Can I change my plan mid-month?**
Yes. The change applies immediately and we prorate the difference on your next invoice.
See [Change your plan](/billing/change-your-plan).

**Q: Do you offer refunds?**
We refund unused time on annual plans within 14 days of purchase.
See [Request a refund](/billing/request-a-refund).
```

## Screenshots and visual assets

User docs lean heavily on visuals, and a wrong or invented one destroys trust faster than missing prose. **Never describe a screen you haven't seen or fabricate a screenshot** (rule 3 / `quality-bar.md` Output Contract). Capture from the running app or emit an explicit placeholder.

- Annotate the element the step references (the **Forgot password?** link, the **Save** button); crop to the relevant region; don't ship a full-window shot for one button.
- Every image needs **real alt text** that describes what the step accomplishes ("Sign-in screen with Forgot password link highlighted"), not "screenshot". Decorative-only chrome gets empty alt.
- Keep translatable instructions in **prose, not baked into the image** (i18n, point 7) — the screenshot illustrates, the text instructs.
- Capture mechanics, annotation conventions, alt-text rules, redaction of personal data, and the explicit TODO-placeholder format all live in **`visual-assets.md`** — follow it; do not reinvent the placeholder syntax here.

```markdown
<!-- TODO(capture): screenshot — run the app, open the sign-in screen, highlight the
     "Forgot password?" link. Redact any real account data. Save to ./img/forgot-password-link.png.
     owner: @support-team -->
![TODO capture sign-in screen, highlight the Forgot password link](./img/forgot-password-link.png "pending capture")
```

> `--site volume`: the placeholder TODO points to an **Airtable ticket**, never a GitHub issue. No "Edit on GitHub" footer, no PR references. Output is structured `collection_items` (see `content-model-and-frontmatter.md`).

## Before you ship

- [ ] Title is the user's goal or the exact symptom/error string — zero system vocabulary.
- [ ] Exactly one mode (how-to article, troubleshooting, or error reference) sustained to the end.
- [ ] Troubleshooting: causes ordered most-likely-first; each has a Fix; closes with a real "if that fails" route — no dead end.
- [ ] Error doc: exact string quoted from source; You see / When / What it means present; resolution steps tested.
- [ ] UI labels quoted verbatim and bolded; success signal stated.
- [ ] Every screenshot captured from the real app or an explicit TODO-capture placeholder (per `visual-assets.md`); real alt text; no invented visuals.
- [ ] Reading grade ≈ 7–9 for end users (measure, don't guess — `quality-bar.md`).
- [ ] Full canonical frontmatter; `owner` + `last_reviewed` set; `related[]` resolve; no facts duplicated across pages.
```