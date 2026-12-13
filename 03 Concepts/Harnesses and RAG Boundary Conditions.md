---
title: "Harnesses and RAG Boundary Conditions"
date: "2026-12-13"
tags:
  - concept
  - mental-model
  - rag
  - agents
domain: "AI Engineering"
topic: "Agentic Harness Architecture"
status: active
mastery: 2
visual_anchor: "99 Attachments/harnesses-and-rag-boundary-conditions-mnemonic.png"
last_reviewed: "2026-12-13"
next_review: "2026-12-16"
---

# Harnesses and RAG Boundary Conditions

## Core Mechanism (Feynman Explanation)

> **In my own words (calibrated):**
> Use **RAG (Retrieval-Augmented Generation)** when the corpus is large, noisy, or mutating—hitting **cost, TTFT (Time To First Token) latency, or attention dilution** well before 1M tokens (often ~100k–200k noisy tokens)—or when you need **ACLs (Access Control Lists)** to enforce who can retrieve what.
> Otherwise, a **cached prompt** is enough for static, high-signal sets. Even without vector RAG, organize context using **structured metadata partitioning** (`service=X`, `owner=Y`, numbered folders), and combine metadata/lexical search with semantic or agentic drill-down when you need true **hybrid** retrieval.

- **Agent Harness:** The deterministic runtime, orchestration, and state-management wrapper around a stateless LLM (Large Language Model)—owning context assembly, tool execution/sandboxing, retries/timeouts, and prefix ordering.
- **KV (Key-Value) Prompt Caching & Prefix Stability:** Inference providers cache precomputed KV attention states for an *identical token prefix* over a short TTL (Time-To-Live) (e.g., 5–60 min). Static context (e.g., 60k-token RFCs (Request for Comments)) must sit **before** mutating context (e.g., live incident threads) so dynamic updates don't bust the cache on every turn.
- **Structured Data vs. Unstructured Corpora:** Structured tabular data belongs behind deterministic SQL (Structured Query Language) or API (Application Programming Interface) queries; RAG targets unstructured/semi-structured text (docs, Slack threads, PDFs (Portable Document Formats)) where a `WHERE` clause isn't enough.
- **Metadata Partitioning vs. Hybrid Search:** Grouping by `service`, `owner`, or Obsidian folders is **metadata filtering** (zero-infra partitioning). **Hybrid search** combines **lexical/metadata** (`grep`, BM25 (Best Matching 25), `service=X`) with **semantic** retrieval (vector embeddings or agentic drill-down), merged via reranking such as RRF (Reciprocal Rank Fusion).

## Visual Metaphor & Sketchnote Anchor

![[harnesses-and-rag-boundary-conditions-mnemonic.png|520]]

At the calm wooden desk, the tactician's permanently clamped field-atlas represents a static **cached prompt prefix** always ready in the working window without re-searching. At the wrought-iron gate, the armored key-bearing gatekeeper checking the courier's red wax seal before releasing just a handful of scrolls illustrates **ACL (Access Control List)-gated RAG (Retrieval-Augmented Generation)** inside an agent harness—keeping the towering, constantly mutating archive in the background from drowning the quiet desk in noise.

## Primary Source Paragraphs

- Synthesized from [[2026-12-13 Harnesses and RAG Architecture Lab]] and linked to [[Skills vs Agents]].

## Author Tensions & Boundary Conditions

> [!warning]- Boundary Tension: Prompt Stuffing (+ Caching) vs. RAG Retrieval
> - **Cached Prompt Wins:** Static working sets fitting comfortably in the high-accuracy zone (< ~100k tokens) where you need **holistic cross-document synthesis** and zero chunking/recall loss.
> - **RAG / Two-Stage Harness Retrieval Wins:** Unstructured corpora > ~100k–200k noisy tokens, **frequently mutating** data (which busts KV caching), strict **RBAC (Role-Based Access Control) / ACL** enforcement, or high-QPS (Queries Per Second) localized lookups.
> - **"You Never Know" vs. Spurious Correlation:** Stuffing 200 live incident threads from unrelated services causes attention dilution and tempts the LLM to hallucinate causal links. Fix it with **two-stage progressive disclosure**: inject a compact index (~1 line per incident), then fetch full threads only for the target service and plausible upstream/downstream suspects.

## Cross-Domain Bridges

- **Engineering / Architecture parallel:** A **static config/binary loaded into L1/L2 cache** at startup (cached prompt prefix) vs. **indexed database pagination + RBAC middleware** for live mutating events (two-stage RAG + ACLs).
- **Leadership / PM (Product Management) parallel:** Giving every engineer the **static engineering handbook** on day one (cached prefix) vs. expecting everyone to read **every Slack channel company-wide** every morning instead of reading a daily digest index and drilling into relevant incident threads (two-stage retrieval).

## Active Recall & Transfer Prompts

> [!question]- Prompt 1: Why does putting a 24h live incident feed *before* 60k static RFCs break prompt caching?
> KV prompt caching keys on an **exact token prefix**. Any mutation at the start of the prompt invalidates the cached KV tensors for everything that follows, forcing full prefill recomputation on every request.

> [!question]- Prompt 2: How does an Obsidian vault act as a "zero-infra RAG index," and when does it break?
> Numbered folders (`00 Inbox/`, `03 Concepts/`, `04 Sources/`), `[[wikilinks]]`, and YAML (YAML Ain't Markup Language) frontmatter encode trust level, graph edges, and metadata filters directly in plain text for `grep` + whole-file reads. It breaks when you ingest large binary PDFs/books into `04 Sources/`, exceed ~500–1,000 concepts needing cross-domain analogy discovery, or move to a headless chat UI (User Interface) without filesystem tools.
