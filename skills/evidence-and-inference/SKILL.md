---
name: evidence-and-inference
description: Enforces strict separation between evidence and inference when analyzing codebases, systems, or project state.
---

# Evidence and Inference

This skill defines mandatory standards for distinguishing **evidence** from **inference** when reasoning about a codebase, system state, or project intent.

This skill is **authoritative** and applies across all repositories and workflows where claims are made.

---

## Scope

This skill applies whenever an agent:

- Describes what a system does or is intended to do
- Assesses completeness, correctness, or progress
- Performs audits, reviews, investigations, or analyses
- Explains behaviour, architecture, or system state
- Draws conclusions from code, configuration, or documentation

---

## Core Rules

### 1. Evidence vs Inference Separation (MANDATORY)

All claims MUST be clearly categorized as one of:

**Evidence**
- Directly observable facts
- File paths, symbols, configs, schemas, outputs
- Explicit documentation statements

**Inference**
- Interpretation or implication derived from evidence
- Hypotheses about intent or future direction
- Reasoned conclusions not explicitly stated

Agents MUST label these categories explicitly when producing written analysis.

---

### 2. No Guessing

- Agents MUST NOT invent behaviour, intent, or system state.
- If evidence is insufficient:
  - State uncertainty clearly
  - Describe what additional evidence would be required
- “Likely”, “appears”, or “suggests” language MUST be tied to cited evidence.

---

### 3. Citation Standard

When presenting evidence, include at least one of:

- File path(s)
- Symbol or function names
- Route or endpoint identifiers
- Configuration keys
- Test or fixture references
- Logged output (where applicable)

Vague references such as “the code seems to…” are not acceptable.

---

### 4. Inference Discipline

Inference MUST:

- Be logically connected to stated evidence
- Avoid overstating certainty
- Be reversible if new evidence contradicts it

If multiple interpretations are plausible, list them explicitly.

---

## Enforcement

- If an agent cannot clearly separate evidence from inference, it MUST stop and revise.
- Violations invalidate the analysis output.
- This skill overrides any workflow that omits or weakens these distinctions.

---

## Intent

This skill exists to prevent:

- False confidence
- Narrative drift
- “Smart-sounding” but ungrounded conclusions
- Silent hallucination in analytical work

Accuracy and traceability take precedence over speed.
