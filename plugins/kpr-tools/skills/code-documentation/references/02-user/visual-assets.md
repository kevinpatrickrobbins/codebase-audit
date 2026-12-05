# Screenshots, images, and media in docs

A visual in a doc is a tested artifact, not decoration. It is captured by a script (so it regenerates when the UI changes), carries real alt text (so it works without sight), and earns its place against a specific reader need. A hand-grabbed, alt-less, drift-prone screenshot is a defect — it rots silently and excludes readers. This file is the procedure for getting visuals right. For flowcharts, sequence diagrams, and architecture views, see `03-architecture/diagrams.md` — those are text-as-diagram, governed there, not here.

## Contents

- [Decide: does this need a visual at all?](#decide-does-this-need-a-visual-at-all)
- [Capture screenshots deterministically (Playwright)](#capture-screenshots-deterministically-playwright)
- [Alt text and captions (WCAG 2.2)](#alt-text-and-captions-wcag-22)
- [Annotate when you point at UI](#annotate-when-you-point-at-ui)
- [The capture-or-explicit-placeholder rule](#the-capture-or-explicit-placeholder-rule)
- [Refresh on drift](#refresh-on-drift)
- [GIFs and short video — sparingly](#gifs-and-short-video--sparingly)
- [Checklist](#checklist)

## Decide: does this need a visual at all?

A screenshot costs maintenance forever. Spend it only where pixels carry meaning text cannot.

| Use a screenshot when… | Do **not** screenshot — instead… |
|---|---|
| Showing a UI step the reader must locate ("click the gear, top-right") | **Text or code** → paste it in a fenced block. Never screenshot a terminal, a config file, JSON, a stack trace, or a URL. |
| Confirming a state the reader should expect ("you should now see a green *Connected* badge") | **A value or signature** → state it in prose or a reference table; it's searchable, copyable, translatable, diffable. |
| Conveying spatial layout, a chart shape, or a visual-design result that prose can't | **A flow, sequence, or architecture** → author a Mermaid/PlantUML diagram (`diagrams.md`); it renders in-site and diffs cleanly. |
| Proving a hard-to-believe result (rendered output, a generated design) | **Decoration with no information** → drop it. A hero image that teaches nothing is maintenance debt. |

Two hard rules: **never screenshot text or code** — screenshotted text is unsearchable, uncopyable, untranslatable, and invisible to screen readers (quality-bar point 7, i18n). And **prefer the smallest visual that works** — a cropped region beats a full window; a diagram beats a screenshot when the subject is structure, not pixels.

## Capture screenshots deterministically (Playwright)

Hand-grabbed screenshots cannot be refreshed, reviewed, or reproduced. Script the navigation, then capture — so any contributor regenerates the exact same shot after a UI change, and the script is the source of truth for *what state* the image shows.

Capture rules:

- **Pin the viewport** (e.g. `1280×800`) so shots are consistent across machines and the layout is stable.
- **Set `deviceScaleFactor: 2`** for crisp images on high-DPI displays.
- **Mask or seed dynamic data** — freeze the clock, use a fixed demo account, redact PII/tokens. A shot with a live timestamp drifts every run and leaks data.
- **Clip to the region** that matters (`clip` or element screenshot), not the whole page.
- **Wait for a real signal** (`waitForSelector`, `waitForLoadState('networkidle')`), never a fixed `sleep` — flaky waits produce half-rendered shots.
- **Name by slug + state** so the doc reference is obvious: `settings--connected.png`, not `Screenshot 2026-06-07.png`.

A self-contained capture script that lives in the repo (`docs/scripts/capture-screenshots.ts`) and regenerates every shot a doc references:

```ts
// docs/scripts/capture-screenshots.ts
// Run: npx playwright test docs/scripts/capture-screenshots.ts
// Regenerates every screenshot referenced by the docs. Commit the PNGs.
import { test, expect } from '@playwright/test';

const OUT = 'docs/img';
const VIEWPORT = { width: 1280, height: 800 };

test.use({ viewport: VIEWPORT, deviceScaleFactor: 2 });

test('settings: connected state', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-06-07T12:00:00')); // freeze time
  await page.goto('http://localhost:3000/settings');
  await page.getByRole('button', { name: 'Connect' }).click();
  // Wait for the real success signal, not a timer.
  await expect(page.getByText('Connected')).toBeVisible();
  // Clip to the status card, not the whole window.
  await page.locator('[data-testid="connection-card"]').screenshot({
    path: `${OUT}/settings--connected.png`,
  });
});
```

Using the Playwright MCP interactively (no test runner) is equivalent — drive then capture: `mcp__plugin_playwright_playwright__browser_navigate` → `browser_click` → `browser_wait_for` (text/selector) → `browser_take_screenshot { element, filename }`. Either way the *navigation that produced the state is recorded*, which is the point. For a web app already running under a preview, `mcp__Claude_Preview__preview_screenshot` works the same way.

## Alt text and captions (WCAG 2.2)

Every image gets `alt`. The only question is whether it's meaningful or decorative.

- **Meaningful image** → `alt` describes the *information the image conveys*, not its appearance. Write what a sighted reader would learn, in one tight phrase. Don't start with "Image of" / "Screenshot of" (the screen reader already announces "image"). Don't end-stuff keywords.
  - Good: `alt="Settings page showing a green Connected badge beside the GitHub account"`
  - Weak: `alt="screenshot"` / `alt="settings page"` (says nothing) / `alt="settings settings config integration setup"` (keyword stuffing)
- **Decorative image** (pure ornament, repeats adjacent text, a divider) → **empty** `alt=""`. This tells assistive tech to skip it. An empty alt is a deliberate signal, not a missing one — omitting `alt` entirely makes screen readers read the file name.
- **Caption** → add a `<figcaption>` when the image needs a label, a figure number, or context the alt can't carry ("Figure 2: the OAuth consent screen on first connect"). Caption and alt are complementary, not duplicates — alt serves the non-sighted reader; caption serves everyone.
- **Text in images** stays out (i18n + a11y): if the screenshot contains UI strings the reader must act on, also quote those strings in the prose so they're searchable and translatable.

Markdown + figure pattern (the figure form gives you a caption; plain Markdown alt-only is fine when no caption is needed):

```html
<figure>
  <img src="./img/settings--connected.png"
       alt="Settings page showing a green Connected badge beside the GitHub account"
       width="640" />
  <figcaption>The connection card after a successful GitHub link.</figcaption>
</figure>
```

```markdown
<!-- decorative divider — empty alt so screen readers skip it -->
![](./img/section-rule.svg)
```

## Annotate when you point at UI

When a screenshot exists to direct the eye ("click *this*"), add the callout *to the image* — arrows, a numbered marker, a highlight box around the target. An un-annotated full-page shot makes the reader hunt; the annotation is the instruction made visual.

- Keep annotations high-contrast (meet WCAG 2.2 non-text contrast 3:1 against what's behind them) and large enough to survive scaling.
- Mirror the annotation in the alt text and prose: `alt="Settings page; a red box highlights the Connect button in the top-right toolbar"`. The arrow means nothing to a screen reader unless the alt says what it points at.
- Script the annotation where you can (Playwright can inject a highlight box via `page.evaluate` / `addStyleTag` before the shot) so it regenerates with the screenshot rather than being re-drawn by hand each refresh.
- Prefer numbered markers (1, 2, 3) tied to numbered steps in the prose over free-floating arrows — they survive translation and reorderings.

## The capture-or-explicit-placeholder rule

From `00-method/quality-bar.md` (the Output Contract): a visual is **captured from the running app, or it is an explicit, actionable placeholder. Never a silent gap, never invented.** Resolve in this order:

1. **App runs → capture the real artifact** via the Playwright script or MCP above. This is the only way a finished shot lands.
2. **App not reachable → emit a loud placeholder** that names *exactly* what to capture, where, and who owns it — and whose visible alt text states the TODO so the gap screams on the rendered page:

   ```markdown
   <!-- TODO(capture): screenshot — run `npm run dev`, open http://localhost:3000/settings,
        click Connect, wait for the green "Connected" badge, annotate the badge.
        Save to ./img/settings--connected.png. owner: @docs -->
   ![TODO capture: /settings connected state, annotate the green badge](./img/settings--connected.png "pending capture")
   ```
3. **Never invent.** Do not describe a screen you have not seen, draw a fake UI, or claim an element exists unverified. A fabricated screenshot is an auto-fail (quality-bar), not a placeholder.

**`--site volume` adjustment:** the placeholder's owner/TODO points to an **Airtable ticket**, never a GitHub issue or PR — Volume is solo-dev (no PR review, no Issues, no "Edit on GitHub"). The image still rides as an asset; only the tracking changes.

## Refresh on drift

A screenshot is correct only for the UI that produced it. Tie every shot to its capture script so drift is mechanical to detect and one command to fix.

- **One script, all shots.** Every doc image is produced by `docs/scripts/capture-screenshots.ts` (above). Refreshing the whole set is `npx playwright test docs/scripts/capture-screenshots.ts` — no manual re-grabbing.
- **Co-locate the recipe.** Keep the capture step beside the image (a comment in the script, or a `# source: capture-screenshots.ts → "settings: connected state"` note) so the next contributor knows how a shot was made.
- **Gate in CI.** Run the capture script in CI on changes to the relevant UI; if a regenerated PNG differs from the committed one, the UI drifted — fail the check and require a refreshed shot in the same change. (Volume: surface the drift as an Airtable ticket, not a failing PR check.)
- **Stamp and audit.** The doc's `last_reviewed` covers its visuals too. `07-maintenance/drift-and-staleness.md` flags a shot as stale when the UI's source mtime is newer than `last_reviewed`. When you can't re-capture immediately, mark the shot with a visible TODO-capture placeholder rather than leaving a known-stale image looking authoritative.

## GIFs and short video — sparingly

Motion is the most expensive visual to maintain and the hardest to make accessible. Reach for it only when a short, repeated *motion* is the actual subject (a drag-to-reorder gesture, a loading transition) — never to replace steps that text + stills convey better.

- **Keep it under ~10 seconds**, no audio-dependent meaning, and loop cleanly. A 2 MB GIF on every page is a performance and bandwidth cost.
- **Provide a text equivalent** right beside it — the same steps in prose or a numbered list. A screen-reader user gets nothing from a GIF; the prose is the real instruction.
- **Respect reduced motion.** For embedded video, honor `prefers-reduced-motion`; never autoplay looping motion that can't be paused (WCAG 2.2 pause/stop/hide).
- **Prefer stills + prose first.** If three annotated screenshots tied to three numbered steps do the job, ship those — they're searchable, translatable, diffable, and cheap. Use a GIF only when stills genuinely can't show the motion.
- **Script the capture too.** A GIF should come from a recorded Playwright run (`page.video` / a recorded trace), not a hand-held screen recorder, so it regenerates on drift like any other asset.

## Checklist

Run before declaring any doc with visuals done:

```text
[ ] Every visual earns its place — no screenshotted text/code, no decorative noise
[ ] Each screenshot is produced by a committed capture script (Playwright), not hand-grabbed
[ ] Capture is deterministic: pinned viewport, frozen time/seeded data, real wait signal, clipped region
[ ] Every meaningful image has informative alt text (no "image of", no keyword stuffing)
[ ] Every decorative image has empty alt="" (skipped, not missing)
[ ] UI-pointing shots are annotated, and the annotation is described in alt + prose
[ ] UI strings in shots are also quoted in prose (searchable, translatable)
[ ] No invented/fabricated screenshot anywhere
[ ] Every missing shot is an explicit TODO-capture placeholder (Volume: Airtable ticket, no PR/Issue)
[ ] Shots tied to the refresh script; CI gate (or Volume drift ticket) catches UI drift
[ ] GIF/video only where motion is the subject, under ~10s, with a text equivalent, reduced-motion safe
[ ] Diagrams routed to diagrams.md (text-as-diagram), not rasterized screenshots
```
