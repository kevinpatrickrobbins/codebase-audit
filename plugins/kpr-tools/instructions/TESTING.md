# Test where it is cheap; push rarely

CI minutes are limited and a failed push costs a full run. This applies to every project, every session and every sub-agent.

- **Day to day, only run tests for what changed** (developer, 2026-10-26). Every commit, wave, ticket and agent step runs the scoped typecheck and the tests of the files and packages it changed, nothing more. Never the full suite in day-to-day work, and never move it to a schedule (nightly or otherwise) instead.
- **Before any push to a shared branch (`main`, `deploy`, etc.):** run the repo's quick pre-push check once, on the final state. Find it in the repo's `AGENTS.md` / `CLAUDE.md`, a `check` or `pre-push` script, or a `.githooks/pre-push` / `.husky/pre-push` hook. If none exists, run scoped typecheck + lint + the tests of the changed packages. A red result is fixed locally; never push it to find out.
- **Full suites** (isolation, integration, production build, end-to-end) are not part of day-to-day work. A repo rule that asks for them per batch, per wave or per commit is overridden by the line above.
- **Push rarely:** every push to `main` can start a full CI run. Batch work and push once per task or run, not after every change. Docs-only changes don't need the check.
- **Never bypass a hook** (`--no-verify`) to get a push through.

## Process & Resource Guardrails (Windows Anti-Freeze Protocol)

- **Zero Watch Mode**: NEVER run test runners or compilers in watch mode (`--watch`, `vitest watch`, `tsc -w`, `jest --watch`). Always use one-shot runs (`vitest run`, `jest --watchAll=false`).
- **Worker Thread Caps**: On multi-core Windows hosts, parallel subagents running unconstrained worker pools will saturate CPU and freeze the machine. Always cap worker threads:
  - Vitest: `--poolOptions.threads.maxThreads=2`
  - Jest: `--maxWorkers=2 --forceExit`
  - Next.js: respect `NEXT_CPU_COUNT=4`
- **No Detached Dev Servers**: Never leave `npm run dev`, `vite`, or `next dev` running in background shells without deterministic teardown.
- **Clean Child Process Trees**: Ensure child processes (`node.exe` / `esbuild.exe`) are cleanly terminated when finishing a wave or worktree.

