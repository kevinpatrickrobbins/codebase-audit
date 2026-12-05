# Visuals: screenshots, diagrams, recordings

Pictures that earn their place, made so they can be kept true.

## Contents
- When a visual helps
- Screenshots
- Scripted screenshots
- The bundled capture script
- Diagrams
- Recordings
- Rules for every visual

## When a visual helps

| Use | For |
|---|---|
| Screenshot | Showing where something is on a busy screen; confirming "you should now see this" |
| Annotated screenshot | Pointing at one control among many |
| Diagram | A process, a set of states, how parts relate, what happens over time |
| Short recording | A gesture or interaction words cannot convey (drag, draw) |
| Nothing | A step the text makes clear. Most steps |

A visual is never the only carrier of a step or a fact: the text must work without it,
for screen readers, for assistants that read only text, and for the day the picture is
out of date. Every visual is something to keep true, so add few.

## Screenshots

- Show only what matters: crop to the relevant region, not the whole window.
- One consistent setup, recorded in `help-system.md`: viewport size, theme, language,
  zoom, and the same sample data throughout.
- Sample data is invented and realistic. Never real customer data, real names, email
  addresses or anything secret. Look at every capture for stray personal data.
- **Where the data comes from, in order:** the project's seeded sample data; then a
  test account filled with invented data; then stop and ask. When only real data is
  available, do not capture it. The choices to put to the user are: create sample data
  first; cover the personal parts completely with the script's `hide` option (hidden,
  not blurred: blur can be undone and still shows shape); or do without the screenshot.
- Annotate sparingly: one highlight or arrow, in a style that survives both themes and
  does not rely on colour alone. Prefer cropping to annotating.
- No text baked into the image that the page should say in words.
- Name files for what they show, and keep them beside the content that uses them or
  where the project keeps assets.

## Scripted screenshots

Where the product can be run with repeatable data, take screenshots by script so they
can be regenerated when the screen changes. Treat each one as a build output, not a
hand-made file.

- **A manifest** lists each shot: an id, the address, what to wait for, what to capture
  (a region, by a stable selector), and where to save it.
- **Repeatable state:** fixed sample data, a fixed clock if dates show, a signed-in
  test user, animations off, fonts loaded before capture.
- **Stable targets:** capture regions by test id, role or data attribute, never by
  position or generated class.
- **Hide what always changes** (timestamps, avatars, random ids) or fix it in the
  sample data, so a re-run produces the same image when nothing real changed.
- **Regenerate, then review.** Run the script when the screens or the docs change; look
  at what changed before publishing. Never publish regenerated images unseen: a
  changed screenshot means the page's words may be wrong too.
- **Keep it separate from visual tests.** Documentation shots and regression baselines
  have different purposes; do not share one set of files.
- Use the project's own browser-automation tool if it has one (its end-to-end test
  setup is usually the right home). Otherwise the bundled script below.
- Start with the shots whose staleness costs most and whose state is easy to repeat.

When shots cannot be scripted (no runnable build, state too hard to stage), take them by
hand to the same setup, and record in `help-system.md` that they are manual so audits
check them.

## The bundled capture script

`scripts/capture-screenshots.mjs` takes shots from a JSON manifest using Playwright. It
needs the `playwright` package resolvable from where it runs (use the project's own if
it has one; do not add it to a project without the user's agreement).

```bash
node <skill>/scripts/capture-screenshots.mjs docs/help/screenshots.json
```

Options, in any order: `--only <id>` takes a single shot; `--allow-outside` permits an
`outDir` outside the directory the command is run from (refused otherwise).

Manifest:

```json
{
  "baseUrl": "http://localhost:3000",
  "outDir": "docs/help/img",
  "viewport": { "width": 1280, "height": 800 },
  "colorScheme": "light",
  "storageState": "optional/path/to/signed-in-state.json",
  "hide": ["[data-testid='timestamp']"],
  "shots": [
    { "id": "team-list", "path": "/team", "waitFor": "h1" },
    { "id": "team-invite-button", "path": "/team", "selector": "[data-testid='invite']", "padding": 12 },
    { "id": "team-dark", "path": "/team", "colorScheme": "dark", "fullPage": true }
  ]
}
```

- `selector` captures one region (with optional `padding` in pixels); without it the
  viewport is captured, or the whole page with `fullPage`. The selector should match
  one element: the first match is used, and a warning is printed when there are more.
  A region larger than the viewport is captured whole; padding stops at the edge of the
  page, with a warning when it was cut.
- `waitFor` is a selector that must be visible before capture.
- `hide` (global or per shot) makes matching elements invisible without moving layout.
  An invalid selector fails the shot and is named; one that matches nothing prints a
  warning, because something meant to be hidden may be showing.
- `actions` (per shot) is an optional list run before capture, each with exactly one of:
  `{ "click": "selector" }`, `{ "fill": ["selector", "text"] }`, `{ "hover": "selector" }`,
  `{ "press": "Key" }`, `{ "wait": 500 }`.
- Per-shot `viewport` and `colorScheme` override the global ones. A shot may give a
  full `url` in place of `path`. A `path` is added to `baseUrl`, keeping any path prefix
  the `baseUrl` has.
- Top-level options and their defaults: `outDir` (`screenshots`), `viewport`
  (1280 by 800), `colorScheme` (`light`), `timeout` in milliseconds (15000),
  `deviceScaleFactor` (1; 2 for sharper images), and `channel` to use an installed
  browser (`"chrome"`, `"msedge"`) when Playwright's own is not installed. The
  `SCREENSHOT_BROWSER_PATH` environment variable names a browser executable directly.
- Shot ids are letters, digits, dot, dash and underscore, and must differ by more than
  letter case (they become file names).
- Animations are finished before capture: an element that fades or slides in is shown in
  its end state. An animation that never ends is shown at its start.
- Paths in the manifest are relative to the directory the command is run from.
- It writes `<outDir>/<id>.png`, **replacing any file already there** (regeneration is
  the point; review the changes before publishing), prints one line per shot, and exits
  1 if any shot failed, 2 for a bad command or manifest.

Read and adapt the script when a project needs something it does not do (sign-in steps,
several languages, mobile emulation).

## Diagrams

- **Write diagrams as text** where the platform renders them (for example Mermaid or
  D2), kept beside the content. They can be reviewed, edited and versioned, and an
  assistant can read them. Use a drawing tool only when text cannot express the
  picture, and keep its editable source in the repository.
- One idea per diagram. If it needs a legend to be read, split or simplify it.
- Label with the product's own words. Left to right or top to bottom, one direction.
- Choose the form by what is being shown:

| Showing | Form |
|---|---|
| Steps and decisions | Flowchart |
| The states a thing moves through | State diagram |
| Who does what, in order, between people or systems | Sequence diagram |
| How things relate | Simple boxes and lines |
| Change over time | Timeline |

- Say in the text what the diagram shows, and give it alt text that states its meaning,
  not "diagram of the process". The surrounding prose must stand without it.
- Check it renders in both themes and is legible on a phone.
- A diagram states facts about the product: check each box and arrow against the code,
  like any other claim.

## Recordings

Short recordings and animated images go stale fastest and are the hardest to make
accessible. Use one only for an interaction words and a still cannot show. Keep it to
the one interaction, without sound that carries meaning, with the same steps written in
text beside it, and with controls to pause. Prefer a short sequence of stills.

## Rules for every visual

- Alt text that carries the meaning; empty alt only for pure decoration.
- True to today's product: same labels, same layout. Recheck when the screen changes.
- No real personal data, secrets or internal addresses.
- Legible at the size it is shown, in both themes if the surface has both.
- Recorded in `help-system.md`: where visuals live, how they are made, how to
  regenerate them.
