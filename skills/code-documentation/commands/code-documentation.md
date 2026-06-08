---
description: Produce first-class documentation — author, generate, audit, or maintain docs for any audience and site target
argument-hint: [author|generate|audit|maintain] [--type ...] [--audience ...] [--target path] [--site ...]
---

# Code Documentation

Produce first-class documentation using the `code-documentation` skill — author a new doc, generate docs from code, audit an existing doc set, or maintain docs against drift. Output is publish-ready Markdown or structured content for a chosen doc-site target.

## Arguments

$ARGUMENTS

Parse as any combination of the following, in any order:

- **Action** — `author` (default) / `generate` / `audit` / `maintain`. If absent, ask via `AskUserQuestion`.
- **`--type`** — the artifact to produce (table below). If absent, infer from triage or ask.
- **`--audience`** — `user` / `developer` / `contributor` / `operator` / `evaluator` / `ai-agent`. If absent, infer or ask.
- **`--target`** — path or glob to document or audit (the code, or the docs).
- **`--out`** — where to write the output.
- **`--lang`** — docstring / codegen language; auto-detect from the target if absent.
- **`--site`** — `docusaurus` / `mkdocs` / `sphinx` / `starlight` / `mintlify` / `volume`; auto-detect from repo markers if absent.

### `--type` values

| Value | Artifact |
|---|---|
| `readme` | Project README |
| `api` | API reference (REST/OpenAPI, GraphQL, gRPC) |
| `reference` | Reference doc (lookup-oriented) |
| `docstrings` | In-code docstrings |
| `comments` | Inline code comments |
| `tutorial` | Learning-oriented tutorial |
| `howto` | Task-oriented how-to |
| `explanation` | Concept / architecture explainer |
| `adr` / `rfc` | Decision record / design doc |
| `diagram` | Mermaid / D2 / C4 / Excalidraw diagram |
| `changelog` | Changelog / release notes |
| `runbook` | Operational runbook |
| `help` / `troubleshooting` | End-user help / troubleshooting |
| `llms-txt` / `agents-md` | Machine-readable docs (llms.txt, AGENTS.md) |

### Examples

- `/code-documentation` → fully guided; asks action + type + audience
- `/code-documentation author --type tutorial --audience user` → write a user tutorial
- `/code-documentation generate --type api --target src/api` → API reference from code
- `/code-documentation audit --target docs/` → read-only doc-set audit
- `/code-documentation author --type howto --site volume` → how-to emitted as Volume structured content

---

## Your task

Invoke the `code-documentation` skill and follow its `SKILL.md` workflow exactly. If the skill is not auto-loaded in this session, read `${CLAUDE_PLUGIN_ROOT}/skills/code-documentation/SKILL.md` and proceed.

1. Resolve the **action** (from arguments, or ask).
2. **Triage** audience + Diátaxis mode + `--type` for anything the arguments didn't pin down.
3. Establish **source of truth** from `--target` before writing — never invent signatures, behavior, or screenshots.
4. Read the matching reference under `${CLAUDE_PLUGIN_ROOT}/skills/code-documentation/references/<category>/<module>.md`, draft to its template with the structured frontmatter, then run the quality bar.
5. **Place and wire** the output; honor `--site`. For `audit`, produce a read-only gap/drift report — do not edit docs.
