# Scope Discipline

When editing files, only do what was explicitly requested. Existing code may exist for reasons you don't see — "I would do this differently" is not authorization to change it.

## The rule

If you notice something tangential that should change while editing:
- **DO** surface it: ask via AskUserQuestion, or spawn a follow-up task chip via `mcp__ccd_session__spawn_task`, or list it as a "noticed but didn't touch" item at end of turn
- **DO NOT** silently edit it, refactor it, "fix" it, or fold it into the current change

This applies even when you're confident the change would be an improvement. *Especially* then.

## Why this matters

Bypass Permissions mode removes the friction prompt that would otherwise force a "wait, should I?" pause. Permission to act on what was asked is NOT permission to invent scope.

## Practical pattern

At the start of any non-trivial task, restate scope to anchor yourself:
- *Asked:* the explicit request
- *Adjacent things I'm choosing not to touch:* nearby files/concerns I'd be tempted to improve
- *If I notice something off-scope:* I will surface it, not edit it

A `PreToolUse` hook on `Edit|MultiEdit|NotebookEdit` fires a brief scope check before edits to existing files. `Write` (new file creation) is excluded — creating new files as part of an explicit task is almost always in scope. The check is a quick self-test, not a stop signal: if the edit is in scope, proceed; if it's tangential, surface it instead.
