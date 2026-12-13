---
name: contradiction-radar
description: >-
  Scans existing vault concepts and commonplace quotes for opposing or nuanced
  disagreements when ingesting new material, creating Author Tension blocks with
  exact page and timestamp citations. Use when adding new concepts/quotes, comparing
  authors, or auditing a domain for conflicting schools of thought.
---

# Contradiction & Debate Radar Skill

Prevent generic "averaged-out" notes by preserving sharp disagreements between serious thinkers across software architecture, AI, leadership, PM, marketing, and strategy.

## Workflow

1. **Search Vault for Competing Claims:**
   - Search `03 Concepts/` and `04 Sources/Quotes/` by topic, tags, and related keywords before finalizing a new concept or source synthesis.
2. **Classify the Relationship:**
   - **Complementary:** Link normally via `[[wikilinks]]`.
   - **Direct Disagreement or Trade-Off Axis:** Do **not** overwrite the older note or blend them into vague advice (*"it depends"*). Trigger an **Author Tension** synthesis.
3. **Record Dual-Cited `Author Tension` Block:**
   - For any video or online source cited in an `Author Tension` block, verify the URL is live and accessible via the `browser` subagent first (never link unverified or unavailable videos).
   ```markdown
   > [!warning] Author Tension: <Axis of Debate>
   > - **Position A ([[Source A]], Ch. X, p. Y):** <Core claim + embedded or linked ^quote-id>
   > - **Position B ([[Source B]], [▶ MM:SS–MM:SS](url)):** <Counter-claim + embedded or linked ^quote-id>
   > - **Boundary Conditions:** <When Position A dominates vs. when Position B dominates>
   ```
4. **Prompt Learner Synthesis:**
   - Ask the user to state the **switching variable** (e.g., team size, system latency/consistency budget, market maturity, trust level) that flips the right choice from Position A to Position B, and record their rule inside `Boundary Conditions`.
