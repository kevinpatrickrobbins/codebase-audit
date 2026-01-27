# Antigravity Agent Tools

A collection of advanced agentic tools, skills, and workflows designed for the Antigravity AI coding assistant. This repository provides the foundation for building, auditing, and maintaining complex codebases with high precision and reliability.

## 🚀 Overview

These tools are designed to extend the capabilities of an AI agent, moving beyond simple code generation to structured repository analysis, systematic debugging, and professional-grade implementation planning.

## 🛠️ Repository Structure

### `/skills`

Specialized modular capabilities that define hard rules and protocols for the agent.

- **[evidence-and-inference](./skills/evidence-and-inference/SKILL.md)**: A framework for evidence-based decision making and logical reasoning. Ensures the agent never "hallucinates" state but relies on file-based evidence.
- **[shell-and-output](./skills/shell-and-output/SKILL.md)**: A robust protocol for Windows PowerShell 7.5.4 interaction. Features mandatory output redirection, exit-code verification, and failure-pattern scanning to eliminate "silent success."
- **[tickets-and-logbook](./skills/tickets-and-logbook/SKILL.md)**: A system for managing granular tasks and maintaining a durable log of progress.

### `/workflows`

High-level, multi-step procedures (slash commands) for complex objectives.

- **[gap-analysis](./workflows/kpr/gap-analysis.md)**: Performs a full-system audit across frontend, backend, and persistence layers to identify missing features or broken wiring.
- **[implementation-plan](./workflows/kpr/implementation-plan.md)**: Generates detailed, phased, and ticket-aware execution strategies.
- **[git-commit](./workflows/kpr/git-commit.md)**: Facilitates intentional, scoped, and well-documented commits.
- **[archeological-pass](./workflows/kpr/acheaological-pass-to-roadmap.md)**: Investigates legacy or unfamiliar codebases to reconstruct intent and define a SOTA roadmap.

## 📏 Core Protocols

### The Pipe-First Rule

To overcome the "blind spot" in standard CLI tool outputs, all agents interacting with this repo MUST:

1. Redirect command output to a file (e.g., `command > temp/output.txt`).
2. Read the file content to verify the result.
3. Clean up the temporary file immediately.

### Evidence-Based Execution

No claim about the state of a repository should be made without a corresponding `view_file` or `grep_search` call to provide proof.

## 💻 Tech Stack

- **OS**: Windows
- **Shell**: PowerShell 7+ (Core)
- **Logic**: Agentic workflows defined in Markdown/YAML.

---
*Built for Advanced Agentic Coding.*
