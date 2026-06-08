# Source of Truth

Every statement a doc makes must be **true of the code as it exists right now**. An example that
does not run is a defect, not a doc. This file is the procedure for workflow **step 3 (establish
truth)** and the verification half of **step 5 (verify)**. Read it before writing any artifact that
shows a signature, command, payload, config value, or error string.

## Contents
- [The one rule](#the-one-rule)
- [a. Extract truth from code](#a-extract-truth-from-code)
- [b. Verify examples by running them](#b-verify-examples-by-running-them)
- [c. Capture real responses and fixtures](#c-capture-real-responses-and-fixtures)
- [d. The no-hallucination rule](#d-the-no-hallucination-rule)
- [e. Keep examples in sync (single-source)](#e-keep-examples-in-sync-single-source)
- [Step 3 checklist](#step-3-checklist-truth-established)
- [Step 5 checklist](#step-5-checklist-truth-verified)

---

## The one rule

> If you cannot point to the `file:line`, the command output, or the captured response that proves a
> claim, you do not write the claim as fact. You mark it `<!-- VERIFY -->` and flag it. Never invent.

Three sources count as proof, in priority order:
1. **The code itself** — read the symbol, do not recall it.
2. **A real run** — execute the command/snippet and paste actual output.
3. **A captured artifact** — a saved HTTP response, fixture, or screenshot from a real session.

Memory, training data, and "this is how libraries usually work" are **not** proof.

---

## a. Extract truth from code

Read these in order; later items resolve ambiguity in earlier ones.

| Source | What it gives you | How to read it |
|---|---|---|
| **Exported symbols / public API** | The real surface to document | `git grep -nE '^export'`, the package `index.*`, `__all__`, `pub fn`, `.d.ts` |
| **Signatures & types** | Param names, order, defaults, return shape, nullability | Read the declaration, not the call site; trust types over prose |
| **Tests** | *Real usage* — the canonical way the API is called | Find the test file; the arrange/act blocks are pre-vetted examples |
| **Config schema & defaults** | Real option names and default values | The schema/validator (zod, pydantic, JSON Schema), not the README's claim |
| **Actual error messages** | The exact string a user will see | `git grep` the throw/raise site; copy the literal string |
| **Generated output** | `--help`, OpenAPI, GraphQL SDL, migration DDL | Run the generator; treat its output as authoritative |

**Tests are the highest-signal source.** They are usage that already compiles and passes, with
real argument values. Prefer adapting a test over writing a fresh example.

Concrete extraction commands (adapt the glob to the project):

```bash
# Exported surface (TS/JS)
git grep -nE '^export (async )?(function|const|class|type|interface)' -- 'src/**/*.ts'

# Public functions (Python / Rust / Go)
git grep -nE '^def [a-z]' -- '**/*.py'      # module-level, non-underscore
git grep -nE '^pub fn ' -- 'src/**/*.rs'
git grep -nE '^func [A-Z]' -- '**/*.go'     # exported = capitalized

# The exact text of an error you're documenting
git grep -nE "throw new .*Error\(|raise [A-Z]" -- src/

# Real call examples already proven by the suite
git grep -ln 'functionUnderTest(' -- '**/*.test.*' '**/*_test.*' 'tests/**'
```

When the language has a doc/signature extractor, prefer it over hand-reading:

```bash
tsc --emitDeclarationOnly --outDir /tmp/types   # authoritative TS signatures
python -c "import inspect, mypkg; print(inspect.signature(mypkg.fn))"
go doc ./pkg Symbol
cargo doc --no-deps                              # rustdoc as source of truth
mycli --help                                     # CLI surface verbatim
```

**Record provenance as you go.** For every fact you'll publish, note `path:line` or the command.
You will need it for the `related[]`/cross-link step and for any `<!-- VERIFY -->` you leave.

---

## b. Verify examples by running them

A code block is unverified until it has executed. The bar is *the snippet in the doc runs as
written* — not "something like it" runs.

**Procedure for every fenced example:**
1. Copy the snippet into a scratch file or REPL **exactly as it appears** in the doc.
2. Run it against the real project (installed deps, real env, or a fixture server — see §c).
3. Paste the **actual** output back into the doc. Trim noise (timestamps, absolute paths) but never edit values to look nicer.
4. If it fails, the doc is wrong, not the run — fix the doc, re-run.

```bash
# CLI examples: run verbatim, capture both streams
mytool deploy --env staging --dry-run 2>&1 | tee /tmp/out.txt
# then paste the relevant lines into the ```text output block

# Node/TS snippet
node --input-type=module -e "$(cat snippet.mjs)"

# Python snippet — fail loudly on any error
python -X dev snippet.py
```

**Executable-snippet / doctest patterns** keep the proof in the source so CI re-runs it:

```python
def add(a: int, b: int) -> int:
    """Add two integers.

    >>> add(2, 3)
    5
    """
```
```bash
python -m doctest -v mymodule.py        # Python doctest
pytest --doctest-modules                # doctest under pytest
cargo test --doc                        # Rust ```rust doc-comment examples
deno test --doc README.md               # type-check + run TS fences in Markdown
```

For Markdown that isn't auto-tested, extract-and-run before publishing: pull every fenced block,
execute it, diff the captured output against what the doc shows. If the project has no harness,
do this manually during step 5 and note "verified by hand on `<date>` against `<commit>`".

---

## c. Capture real responses and fixtures

Never invent a JSON payload, an HTTP status, a header set, or a row of data. Capture it.

```bash
# Real HTTP response — save status + body as the fixture
curl -sS -D - https://api.example.test/v1/widgets/42 \
  -H 'Authorization: Bearer $TOKEN' -o /tmp/widget.json
# document the captured status line + /tmp/widget.json body verbatim

# Replay an OpenAPI/GraphQL operation against a running local instance
npm run dev & ; sleep 3
curl -sS localhost:3000/api/health | tee fixtures/health.json
```

Rules for captured artifacts:
- **Redact secrets, keep shape.** Replace token/PII *values* with obvious placeholders
  (`Bearer sk_test_REDACTED`, `"email": "user@example.com"`), but never alter field names, types,
  or structure — that is the part the reader relies on.
- **Store as a single-sourced fixture** where the doc system supports transclusion (see §e), so the
  same captured `widget.json` powers the doc and the integration test.
- **Pin the version.** Note the API version / commit the capture came from; a response shape is a
  drift-prone fact (governing rule 6 — cross-link, don't duplicate).

**Screenshots and rendered diagrams** are assets you cannot type. Per governing rule 5:
- If the app runs, capture for real (Playwright/Puppeteer screenshot, render the Mermaid/PlantUML
  source to an image). A `.png` checked in beside its diagram source is single-sourced.
- If it cannot be captured now, emit an **explicit, actionable placeholder** — never a silent gap,
  never an invented image:

```markdown
> <!-- PLACEHOLDER: screenshot of the Billing settings page showing the "Upgrade" CTA.
> Capture at 1280×800, light theme, on staging after #1234 deploys. Owner: author. -->
```

---

## d. The no-hallucination rule

When a fact cannot be verified from code, a run, or a capture, you have exactly two moves —
**flag** or **omit**. Fabrication is never a third option.

Emit a machine-greppable marker so step 5 and CI can catch it:

```markdown
<!-- VERIFY: confirm the `retryLimit` default — schema at src/config.ts:88 shows
3 but the runtime clamps to 5 in src/client.ts:120. Owner: author. -->
`retryLimit` (default: **3**) — maximum automatic retries.
```

Specific bans:
- **No invented signatures.** If you can't find the symbol, it doesn't go in the reference. A wrong
  param name is worse than a missing one.
- **No invented behavior.** "Returns `null` on miss" is a claim — find the return path or flag it.
- **No fabricated output.** Don't hand-write what a command "would" print.
- **No fake screenshots.** Don't describe a UI you didn't see; use the placeholder above.
- **No assumed defaults / error text.** Copy the literal from the schema and the throw site.

A doc that ships with honest `<!-- VERIFY -->` markers is correct-in-progress. A doc that ships
with confident fabrications is broken and erodes trust in every other line.

---

## e. Keep examples in sync (single-source)

Hand-pasted examples drift the moment the code changes. Where the toolchain allows, **the published
example is generated from a tested file**, so it cannot drift without a test failing.

- **Transclude from a tested source** instead of pasting. The example lives in a file CI runs; the
  doc embeds it.

  ```markdown
  <!-- Docusaurus/MDX -->
  import Example from '!!raw-loader!../../examples/quickstart.test.ts';
  <CodeBlock language="ts">{Example}</CodeBlock>
  ```
  ```markdown
  <!-- MkDocs (pymdownx.snippets) — embeds a real file, optionally a line range -->
  --8<-- "examples/quickstart.py:3:18"
  ```
  ```rst
  .. Sphinx — pull a tested function verbatim
  .. literalinclude:: ../examples/quickstart.py
     :pyobject: main
  ```

- **Generate reference docs from code**, don't transcribe: TypeDoc/`tsc`, Sphinx autodoc,
  `cargo doc`, `go doc`, an OpenAPI→Markdown step. Re-run on release.
- **Cross-link drift-prone facts** to one home (governing rule 6). Document a default/limit/error
  in one place; everywhere else links to it. Two copies of a version number become one wrong copy.
- **Anchor to a commit.** When you must inline output, note the commit it was captured at so
  `07-maintenance/drift-and-staleness.md` can detect when it's stale.

> **Volume target (`--site volume`):** single-sourcing still applies — capture real responses and
> tested snippets, store fixtures once. But there is no GitHub: do not reference PR-based example
> review, GitHub Actions doctest gates, or "Edit on GitHub". Verification is run locally by the
> solo dev; any follow-up to fix a flagged `<!-- VERIFY -->` becomes an **Airtable ticket**, not a
> GitHub issue. Examples are stored as structured fields, not loose repo files.

---

## Step 3 checklist (truth established)
Before drafting, confirm you have:
- [ ] Read the **exported surface** and the **real signatures/types** — not from memory.
- [ ] Pulled at least one **example from the tests** (real argument values).
- [ ] Captured real **config defaults**, **error strings**, and any **API response** you'll show.
- [ ] Recorded **`path:line` provenance** for every fact you intend to publish.
- [ ] Identified which facts are **drift-prone** (versions, limits, defaults) for cross-linking.

## Step 5 checklist (truth verified)
Before declaring finished:
- [ ] Every fenced **example was executed**; the shown output is the **actual** output.
- [ ] Doctests / executable snippets **pass** (or the manual run is dated against a commit).
- [ ] Every **signature matches** the current declaration; no invented params.
- [ ] **Responses/fixtures are real and redacted** (values masked, shape intact).
- [ ] **Screenshots/diagrams** are captured-for-real **or** carry an explicit placeholder.
- [ ] **Zero fabrications**; every unverifiable claim carries a `<!-- VERIFY -->` marker.
- [ ] **No silent gaps** — `git grep -n 'VERIFY\|PLACEHOLDER' docs/` returns only intended flags.
