---
name: Shell & Output (PowerShell 7.5.4)
description: Deterministic CLI execution on Windows PowerShell 7.5.4 with reliable output capture, exit-code verification, and failure-pattern scanning.
version: 1.0.0
platform:
  os: windows
  shell: pwsh
  powershell_version: "7.5.4"
entrypoints:
  module: scripts/ShellOutput.psm1
  runner: scripts/run-logged.ps1
---

# Shell & Output Skill (PowerShell 7.5.4)

## Purpose
Ensure all CLI work is deterministic and verifiable on Windows PowerShell 7.5.4:
- Never assume success from missing/empty output
- Always capture stdout+stderr to a log file
- Always check exit codes and scan for failure indicators
- Avoid grep and CMD-only syntax
- Avoid chaining meaningful commands

## Preconditions
- PowerShell: 7.5.4
- OS: Windows
- Repo root is current working directory unless otherwise stated

## Hard Rules
1) No “silent success”
   - Never conclude success from “no output” in the chat UI.
   - All meaningful commands must use the output capture protocol.
   - All meaningful shell commands MUST be executed via Invoke-LoggedCommand from scripts/ShellOutput.psm1. Direct invocation is prohibited.

2) Output Capture Protocol (required)
   - Create ./temp if missing
   - Redirect stdout+stderr to ./temp/<log>.txt
   - Wait briefly (default 500ms; increase for heavy commands)
   - Read the log file
   - Use exit code + failure scan to decide success/failure
   - Summarize command, exit code, and key log lines

3) Searching
   - Never use `grep`.
   - For command output logs use `Select-String`.
   - For repo content searches prefer the agent’s repo search tool; avoid shell pipelines.

4) No tool invocations inside shell command strings.

5) Quoting and paths
   - Always quote paths that might contain spaces.
   - Use Join-Path and `./temp` for logs.

6) Chaining policy (PS 7.5.4)
   - Do not chain meaningful commands.
   - Run one meaningful command at a time with a dedicated log.

## Required Outputs for each meaningful command
- command string executed
- log path
- exit code
- whether failure patterns were detected
- short excerpt of relevant log lines (especially on failure)

## PowerShell Implementation
- Import module: `Import-Module ./global_skills/shell-output-ps754/scripts/ShellOutput.psm1`
- Use `Invoke-LoggedCommand` for most cases
- Use `Assert-LoggedSuccess` to fail fast



