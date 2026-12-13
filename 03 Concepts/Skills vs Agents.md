---
title: "Skills vs Agents"
date: "2026-12-12"
tags:
  - concept
  - mental-model
domain: "AI Engineering"
topic: "Agentic Harness Architecture"
status: active
mastery: 2
visual_anchor: "99 Attachments/skills-vs-agents-mnemonic.png"
last_reviewed: "2026-12-12"
next_review: "2026-12-15"
---

# Skills vs Agents

## Core Mechanism (Feynman Explanation)

> **In my own words:**
> Reach for a **skill** when you need to execute a capability, interact with an MCP (Model Context Protocol) server, or encode context-specific standards triggered via YAML (YAML Ain't Markup Language) frontmatter `description`.
> Use an **agent** to specify access boundaries, and a **subagent** to minimize and isolate context specific to the task.

- **Library vs. Process:** A **Skill** (`SKILL.md` + `scripts/` + `references/`) is an in-process shared library (`dlopen`)—it has no execution loop, no private context window, and no security boundary of its own. An **Agent / Subagent** (`agents/<name>.md`) is an isolated OS (Operating System) process/actor (`fork` + IPC (Inter-Process Communication)) with its own `KV-cache (Key-Value cache)`, model tier, and hard harness `ACLs (Access Control Lists)`.
- **Partitioning Rule (`O(M + N)` over `O(M × N)`):** Partition **Agents** along *runtime topology* (tool permissions, sandboxes, parallelism, coupling boundaries) and **Skills** along *domain capability* (checklists, MCP workflows, static-analysis scripts).
- **Hard vs. Soft Boundaries:** Permissions (`tools: [...]`), sandboxes, and wall-clock timeouts belong on the **Agent / Harness**, not inside `SKILL.md` (where constraints are only soft prompt hints).

## Visual Metaphor & Sketchnote Anchor

![[skills-vs-agents-mnemonic.png|520]]

Inside the guild hall, one adventurer strapping a lockpick pouch, potion vials, and spellbook onto his own belt while keeping his sword illustrates **Skills**: in-process capabilities sharing the same context and full ambient authority. Through the archway, scouts leaving their blades behind a chained, padlocked weapon rack and taking sealed wax dispatches down separate forest trails with only a lantern and spyglass illustrates **Subagents**: isolated contexts communicating via explicit `IPC` (Inter-Process Communication) under hard harness `ACLs` (Access Control Lists).

## Primary Source Paragraphs

- Synthesized from [[2026-12-12 Skills vs Agents Architecture Lab]].

## Author Tensions & Boundary Conditions

> [!warning]- Boundary Tension: Co-location vs. Isolation
> - **Co-locate (1 Agent + Multiple Skills):** When domains share tight state coupling (e.g., DB (Database) schema migrations ↔ API (Application Programming Interface) serialization contracts) or multi-turn human nuance, an IPC hop drops critical context.
> - **Isolate (Fan-out Subagents + Mounted Skills):** When raw tool exhaust (15–35 file diffs, web DOMs (Document Object Models)) would rot the parent KV-cache, or when untrusted inputs require hard capability stripping (`tools: [read_file]`).

## Cross-Domain Bridges

- **Engineering / Architecture parallel:** `dlopen()` shared library (in-process, ambient authority, zero IPC overhead) vs. isolated worker process/microservice (private memory, explicit ACLs, serialization cost).
- **Leadership / PM (Product Management) / Marketing parallel:** Handing a diagnostic runbook to a Staff IC (Individual Contributor) already in the war room (Skill) vs. dispatching a scoped RFC (Request for Comments) ticket to an isolated Tiger Team with read-only staging credentials (Subagent).

## Active Recall & Transfer Prompts

> [!question]- Prompt 1: Why can't `SKILL.md` enforce read-only permissions?
> Because a skill executes in-process with the host agent's ambient authority; "never edit files" in `SKILL.md` is a soft prompt instruction, whereas omitting `write_file`/`edit_file` from an agent's `tools` allowlist removes those syscalls from its schema at the harness level.

> [!question]- Prompt 2: What breaks first in (a) 1 agent + 3 skills vs. (b) 3 domain subagents with no skills?
> (a) Context rot / KV-cache dilution causes later changes in a large diff to be skimmed or dropped. (b) Subagents fall back to generic LLM (Large Language Model) training priors instead of org-specific standards and deterministic verification scripts.
