---
title: "2026-12-12 Skills vs Agents Architecture Lab"
date: "2026-12-12"
tags:
  - session
  - agents
  - architecture
session_mode: socratic
curriculum: "[[AI and Prompt Engineering Syllabus]]"
sources: []
---

# 2026-12-12 Skills vs Agents Architecture Lab

## Objective

- **Focus question:** Partition an automated **PR (Pull Request) Architecture & Security Review** system across **Agents (Subagents)**, **Skills**, **Rules**, and **Scripts** for a 15–35 file PR spanning backend services, Terraform IaC (Infrastructure as Code), and auth middleware—covering **PostgreSQL migrations**, **IAM (Identity and Access Management) / Terraform blast radius**, and **API (Application Programming Interface) backward compatibility**.
- **Core trade-offs under test:**
  1. Where to draw **process/isolation boundaries** (subagents) vs. **in-process procedural boundaries** (skills).
  2. Failure modes of collapsing into **1 agent + 3 skills** vs. **3 domain subagents with no skills**.

## Active Reasoning & Pushback

> [!question] Your Turn — Write Your Reply Below
> 1. **Topology:** Where do you draw the **subagent** boundaries vs. the **skill** (and **script** / **rule**) boundaries across the 15–35 file diff (backend services, Terraform IaC, auth middleware)?
> 2. **Failure modes:** What breaks first in **(a)** 1 agent + 3 skills, and **(b)** 3 domain subagents with no skills?

- **My initial explanation / hypothesis:**
	- For different domain: infra, domain logic, security, database - I will spawn a separate code review sub-agent (I won't define a new agent per each)
	- I will have a skill for code-review which manages spawning different agents per unique domain.
	- Separately, I will have a skill for postgrseql, security, infra, domain rules, etc- with instructions how to work in those different context. I won't reference them in code review, because their description should be enough to pick them up.
	- In the code review skill, I will specify a time limit for max run time for each sub-agent review. Exceeding it gives a warning in the summary. A failed run gives an error in the summary - all for that subdomain.
- **Blind spots or edge cases uncovered:**
  > [!question] Socratic Pushback — Round 2 (Write Your Reply Below)
  > Strong instinct avoiding `O(M × N)` agent sprawl (one generic review subagent fanned out per domain) and designing for partial-failure degradation. Two mechanical edges to pressure-test—plus Question 2 from above:
  > 1. **Soft prompt vs. harness enforcement:** You put the subagent's **max runtime** inside the `code-review` `SKILL.md`, and left domain skill loading to **description matching** alone. Where can both of those silently fail in production (e.g., a hung subagent, or a SQL migration that also alters `GRANT` / RLS (Row-Level Security) permissions)?
  > 2. **Cross-cutting coupling & Q2:** If each subagent reviews its own domain shard, who catches a breaking change *between* a database column drop and backend API serialization? And what breaks first in **(a)** 1 agent + 3 skills vs. **(b)** 3 domain subagents with no skills?

For code review, each skill should have a permissions specified to be read only and run tests, check static anlysis but nothing more.
Run 1 subagent for both domain and db checks - both need to be consistent.
1 agent 3 skills reduces the quality due to higher context. So some changres may be neglected.
3 domain subagentents with no skills will give generic feedback, which may be not what you want.

- **Senior Trade-off & Boundary Synthesis:**
  - **Coupling boundary wins over org chart:** Merging **domain logic + DB (Database)** into *one* subagent frame preserves shared context for schema↔API (Application Programming Interface) contract checks, while keeping **Infra/Terraform** and **Security** isolated.
  - **Context dilution vs. generic priors:** `1 agent + 3 skills` fails via context rot (later diffs get skimmed); `3 agents + 0 skills` fails via generic LLM (Large Language Model) priors instead of org-specific checklists and deterministic static-analysis scripts.
  - **Final nuance — Permissions & Timeouts belong on the Agent/Harness, not the Skill:** Because a skill runs in-process with ambient authority, putting *"read-only + run tests only"* or *"max runtime = 60s"* inside `SKILL.md` is only a soft prompt hint. Hard enforcement belongs on the **subagent definition** (tool allowlist omitting `write_file`/`edit_file`, plus sandboxed test/lint commands) and the **orchestration layer** (`run_workflow` / harness timeout).

## Outputs

- [ ] Full-paragraph quotes extracted to `04 Sources/Quotes/`
- [x] Earned concepts distilled or updated in [[Skills vs Agents]] (`03 Concepts/`)
- [ ] Real-world bet logged in `05 Decisions/` (if applicable)

---

## Reference Model (Pre-Synthesis)

> [!note] Source vs. Concept Firewall
> Saved here as reference theory for this lab. It moves into `03 Concepts/` only after completing the Socratic boundary test / Feynman debrief in your own words.

### Core Distinction: Library vs. Process

- **Skill = Dynamically Linked Library (`dlopen`):** Inert procedural knowledge, reference docs, and helper scripts mounted **in-process** into whichever agent is already running. It has **no execution loop, no context window, no model, and no security boundary of its own**.
- **Agent / Subagent = OS (Operating System) Process / Actor (`fork` + IPC (Inter-Process Communication)):** An independent **execution and isolation boundary** with its own control loop, private context window (`KV-cache (Key-Value cache)`), model tier, workspace/sandbox scope, and hard tool `ACLs (Access Control Lists)`—communicating with its caller strictly by message passing.

### Harness Stack Layers

| Layer | Primitive | Systems Equivalent | Lifecycle & Scope |
| :--- | :--- | :--- | :--- |
| **Invariants** | **Rules** (`AGENTS.md`, `.cursor/rules`) | Kernel / middleware policy | Always-on (or file-glob triggered) constraints injected into prompt prefix. Defines *what must always/never hold*. |
| **Syscalls** | **Tools & MCP (Model Context Protocol) Servers** | Device drivers / I/O syscalls | Atomic read/mutate capabilities (`read_file`, SQL query, GitHub API). Knows *how to execute one call*, not *how to run a 6-step workflow*. |
| **Libraries** | **Skills** (`skills/<name>/SKILL.md`) | `dlopen()` shared library + CLI (Command-Line Interface) scripts | Lazily loaded domain runbooks + deterministic `scripts/`. Teaches an active agent *how* to orchestrate tools for a specific job. |
| **Processes** | **Agents / Subagents** (`agents/<name>.md`) | Isolated actor / worker process | Separate reasoning loop, private context window, explicit tool allowlist, routable model (`flash` vs. `pro`), parallelizable. |
| **Packages** | **Plugins** (`plugin.json`) | Container image / `.deb` package | Distribution & lifecycle unit bundling related skills, subagents, rules, hooks, and MCP servers under one toggle. |

### Context-Window Physics: Static Bloat vs. Runtime Exhaust

- **Skills solve Static Prompt Bloat (3-Tier Progressive Disclosure):**
  1. *Tier 1 — Boot Index (~40 tokens/skill):* Only YAML (YAML Ain't Markup Language) frontmatter (`name` + `description`) enters the system prompt.
  2. *Tier 2 — Procedural Graph (`SKILL.md`):* Loaded into context only when the active task semantically matches the description.
  3. *Tier 3 — Leaf Assets & Deterministic Offload (`references/`, `scripts/`):* Bulky schemas stay on disk until needed, and brittle parsing runs outside LLM (Large Language Model) token generation.
  - *Trade-off:* Everything a skill reads or prints stays appended to the **parent's** KV-cache.
- **Subagents solve Runtime Execution Exhaust (Garbage Collection by Process Exit):**
  - Reading 30 files or scraping 6 pages can generate 90k tokens of intermediate noise for a 400-token answer. A subagent absorbs that exhaust in an ephemeral child frame, returns the 400-token synthesis over IPC, and exits—leaving the parent's attention budget intact.

### Five Hard Architectural Divergences

1. **State Continuity vs. Serialization Loss:** Skills share memory with zero handoff loss (ideal for nuanced multi-turn dialogue). Subagents start cold; anything omitted from `Prompt` is lost.
2. **Ambient Authority vs. Capability Sandboxing:** A `SKILL.md` rule like *"don't edit files"* is a soft prompt instruction under the host's ambient authority. Subagents enforce hard harness ACLs (e.g., read-only `research`, sandboxed `browser`, isolated `share`/`branch` workspaces).
3. **Concurrency & Compute Routing:** Skills run `O(1)` serially on the parent model. Subagents enable `O(N)` parallel fan-out and heterogeneous model routing (frontier coordinator + `flash` workers).
4. **Activation Mechanics:** Skills self-trigger via semantic description matching (prone to routing collisions if descriptions overlap). Subagents are explicitly dispatched (`invoke_subagent` / `run_workflow`).
5. **Combinatorial Scaling (`O(M + N)` vs. `O(M * N)`):** Partition **Agents** along *runtime topology* (permissions, sandboxes, model tiers, parallelism) and **Skills** along *domain capability* (repeatable workflows, schemas, scripts) to avoid `M × N` agent sprawl (OOP (Object-Oriented Programming) inheritance explosion).

### Socio-Technical Parallel (Conway's Law Lens)

- **Mounting a Skill** = handing a battle-tested incident runbook + CLI to the Staff IC (Individual Contributor) *already in the war room*. Zero handoff latency, 100% shared tacit context—but serial cognitive load and full production credentials.
- **Spawning a Subagent** = dispatching a scoped RFC (Request for Comments) / ticket to an isolated Tiger Team with read-only staging credentials. Upfront specification tax and lost implicit room context—but protects the lead's bandwidth, bounds blast radius, and scales concurrently.

### Production Anti-Patterns

- **"Subagent-itis" (Microservice Envy):** Splitting tightly coupled local reasoning across multiple agents and paying 3× prefill latency + serialization loss.
- **The Context-Bomb Skill:** Running a skill in-process that dumps 40 diffs or 10 web scrapes into the parent's KV-cache.
- **Prompt-Only Sandboxing:** Ingesting untrusted external input via an in-process skill on a shell-enabled agent instead of isolating it in a capability-dropped subagent.

### Concrete Permission Boundary Example

#### 1. Soft Prompt (Inside `SKILL.md` — No Hard Enforcement)

A skill's YAML frontmatter only accepts `name` and `description`. Any permission rule lives in the markdown body as prose:

```markdown
---
name: pg-migration-review
description: Review PostgreSQL migrations for lock safety and backward compatibility.
---

# PostgreSQL Migration Review

## Constraints
- **Read-only:** Never modify or create files.
- **Commands:** Only run `sqlfluff lint` or `pytest`; do not run `git push` or destructive shell commands.
```

- **Runtime reality:** The skill mounts into the active agent with ambient authority. If the host holds `write_file`, `edit_file`, and unrestricted `run_command`, those tools remain in its schema and can still be triggered by context drift or prompt injection inside a PR diff/comment.

#### 2. Hard Harness ACL (Inside `agents/code-reviewer.md` + Settings)

An agent definition binds an explicit `tools` allowlist at the harness level:

```markdown
---
name: code-reviewer
description: Read-only code reviewer that inspects diffs and runs static analysis/tests.
subagent: true
mainAgent: false
tools: [read_file, run_command]
---

You are a strict code reviewer. Inspect the assigned files, run static analysis
or tests as needed, and return structured findings.
```

- **Runtime reality:**
  1. **Tool-schema stripping:** Omitting `write_file` and `edit_file` removes them from the subagent's tool schema completely—it cannot emit a file-edit call.
  2. **Command & filesystem boundary:** Pair `run_command` with Antigravity's **Terminal Sandbox** and **Command Allowlist** (or use a read-only `research` subagent with no `run_command` or network access).
- **Rule of thumb:** Put *what to check* in `SKILL.md`, and put *what tools/blast radius are physically allowed* in `agents/<name>.md` + sandbox settings.
