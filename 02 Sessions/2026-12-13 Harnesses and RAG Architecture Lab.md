---
title: "2026-12-13 Harnesses and RAG Architecture Lab"
date: "2026-12-13"
tags:
  - session
  - rag
  - architecture
  - agents
session_mode: socratic
curriculum: "[[AI and Prompt Engineering Syllabus]]"
sources: []
---

# 2026-12-13 Harnesses and RAG Architecture Lab

## Objective

- **Focus question:** Design the retrieval and context-assembly layer inside an **agent harness** for an internal engineering AI (Artificial Intelligence) assistant that must answer questions across two very different corpora:
  1. **Architectural standards:** 20 static RFCs (Request for Comments) totaling ~60k tokens.
  2. **Live production incidents:** PagerDuty alerts and Slack incident threads from the last 24 hours.
- **Core trade-offs under test:**
  1. Where **prompt stuffing (+ KV (Key-Value) prompt caching)** beats **RAG (Retrieval-Augmented Generation)**, and vice versa.
  2. What the **first production failure mode** is at the boundary between the two.
  3. Whether/when a structured Obsidian vault (like `[[Skills vs Agents]]` and `03 Concepts/`) needs vector RAG vs. filesystem-as-an-index.

## Active Reasoning & Pushback

> [!question] Your Turn — Write Your Reply Below
> 1. **Harness Split:** How do you partition the 60k-token RFCs vs. the live 24h incident threads inside the harness—what goes into a cached prompt, what uses RAG (or tool-driven retrieval), and why?
> 2. **First Failure Mode:** Once this ships to engineers, what is the **first failure mode** you expect to hit in production (retrieval, staleness, context rot, permissions, or cost/latency), and how would you guard against it?
> 3. **Vault Boundary:** In your own learning vault, what concrete signal would tell you it is finally time to add a local semantic/hybrid index over `04 Sources/` or `03 Concepts/`?

- **My initial explanation / hypothesis:**
	- I don;t know how cached propmt is different from a prompt. Is it just the prompt repeated, which alreayd had an answer? 
	- 60k token RFC sounds like something that just can be read and reused later on. No rag, just plain old file read. Although same for 24h incident thread - not much overall content.
	- I would use RAG only if there was something way larger, like 1M+ of content.
- **Blind spots or edge cases uncovered:**
	- Retrieval will be rather slow with non-rag approach, reading so many threads may miss some responses. Specify the start and end conversation to add a better contraint on from to reading points. Although it's still non-deterministic.
	- I don't know what semantic/hybrid index is.

  > [!question] Socratic Pushback — Round 2 (Write Your Reply Below)
  > Quick mental-model calibrations on the two terms you flagged, then two boundary-condition questions:
  > - **Prompt Caching ≠ Canned Response:** It caches the model's internal **KV (Key-Value) attention state** for an *identical token prefix* (for a short TTL (Time-To-Live), e.g., 5–60 min), so 100 different questions appended after the 60k-token RFCs (Request for Comments) reuse the precomputed prefix without recomputing it—cutting TTFT (Time To First Token) and input cost while still generating fresh answers.
  > - **Lexical vs. Semantic vs. Hybrid Index:** **Lexical** (BM25 (Best Matching 25) / `grep`) matches exact tokens (`ERR_CONN_REFUSED`); **Semantic** (vector embeddings) matches meaning/paraphrases (*"cascading failure"* ↔ *"retry storm"*); **Hybrid** runs both and merges/reranks them (e.g., via RRF (Reciprocal Rank Fusion)) so you don't lose exact IDs or conceptual matches.
  >
  > **Now push back on your "only use RAG at 1M+ tokens" rule:**
  > 1. **Prefix ordering & mutability:** Even if 24h of Slack/PagerDuty is only 30k tokens (well under 1M), it mutates every minute. In your harness, what breaks if you place the live incidents *before* the 60k RFCs vs. *after* them—and if 195 of 200 live threads are about an unrelated service, why does stuffing all 30k tokens still hurt answer quality?
  > 2. **Bounded tool-use vs. stuffing:** You noted that specifying `start`/`end` time bounds on threads helps, yet reading them sequentially is slow and non-deterministic. How could the **harness** give the model a deterministic **hybrid** way to query incidents *without* either (a) stuffing all 24h of threads into every prompt or (b) building a heavy vector pipeline?
  >
  > **Your Round 2 Reply:**
  > - Incidents should be after the RFC, so that RFC can be chaced as token input.
  > - If threads are all incident-related, it should be included, even if the service is unrelated. You never know.
  > - Regarding question 2 - maybe just organize the threads by service and when inviestigating 1 - look only into that? Is that the hybrid way?

- **Senior Trade-off & Boundary Synthesis:**
  - **Prefix stability wins:** Putting static 60k-token RFCs (Request for Comments) *before* mutating incident data preserves the KV (Key-Value) cache prefix across all queries. Putting anything dynamic at the top busts the cache on every turn.
  - **"You never know" vs. Spurious Correlation (Two-Stage Progressive Disclosure):** Cascading failures *do* cross service boundaries, so blindly filtering to one service can miss upstream causes—*but* stuffing 200 full threads causes attention dilution and tempts the LLM (Large Language Model) to hallucinate causal links between unrelated outages. The production fix is **two-stage retrieval**: inject a compact **index** (1-line summary + `service`, `severity`, `timestamp`, `thread_id` for all 200 incidents, ~3k tokens), then let the harness fetch full threads only for the target service and any plausible upstream/downstream suspects.
  - **Metadata Partitioning vs. Hybrid Search:** Grouping threads by `service` is **structured metadata filtering** (the same zero-infra trick as your Obsidian folders), not hybrid search by itself. **Hybrid** in a harness means combining **metadata/lexical** (`service`, `time_window`, BM25 (Best Matching 25) / `grep` for exact error codes) with **semantic or agentic drill-down** so you catch both `service=checkout` *and* an `auth` thread describing the same symptom in different words.
  

## Outputs

- [ ] Full-paragraph quotes extracted to `04 Sources/Quotes/` (if external sources are added)
- [x] Earned concepts distilled into [[Harnesses and RAG Boundary Conditions]] (`03 Concepts/`, linked to [[Skills vs Agents]])
- [ ] Real-world bet logged in `05 Decisions/` (if applicable)

---

## Reference Model (Pre-Synthesis)

> [!note] Source vs. Concept Firewall
> Saved here as reference theory for this lab. It moves into `03 Concepts/` only after completing the Socratic boundary test / Feynman debrief in your own words.

### 1. Agent Harness
- The deterministic runtime, orchestration, and state-management wrapper around a stateless LLM (Large Language Model).
- Owns: context assembly & budget management, tool execution & sandboxing, control flow (retries, circuit breakers, timeouts), and observability.
- Parallel: test harness / CI/CD (Continuous Integration/Continuous Deployment) pipeline for an amnesiac contractor.

### 2. RAG (Retrieval-Augmented Generation) vs. "Just a Prompt"
- **RAG** = dynamically querying an external data source at inference time and injecting relevant slices into the prompt (includes `grep`, BM25 (Best Matching 25), SQL (Structured Query Language), or vector search).
- **Where RAG wins:** Corpus > context window, frequent data mutation, strict ACL (Access Control List) / RBAC (Role-Based Access Control) filtering, high-volume localized lookups (bounded TTFT (Time To First Token) latency & cost), and avoiding attention dilution ("Lost in the Middle").
- **Where "Just a Prompt" (+ KV caching) wins:** Static working set fitting comfortably in the high-accuracy context zone (< ~50k–100k tokens), holistic cross-document synthesis, and zero retrieval/chunking recall loss.
- **Agentic Hybrid:** Harness gives the model search/grep/read tools so it locates targets via retrieval, then reads whole files/sections.

### 3. Obsidian Vault Organization as a Zero-Infra Index
- Numbered top-level folders (`00 Inbox/`, `03 Concepts/`, `04 Sources/`, `05 Decisions/`) encode epistemic trust and intent directly in the path.
- `[[wikilinks]]` + `^block-id` transclusions form an explicit knowledge graph; YAML (YAML Ain't Markup Language) frontmatter + `.base` views give exact metadata filtering.
- **Inflection points for adding RAG to a vault:** (1) heavy raw PDF (Portable Document Format) / book corpora in `04 Sources/` or `99 Attachments/`, (2) `03 Concepts/` > ~500–1,000 notes needing cross-domain analogy discovery, or (3) a standalone chat UI (User Interface) without filesystem tools.
