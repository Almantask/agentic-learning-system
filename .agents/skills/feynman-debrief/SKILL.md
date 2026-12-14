---
name: feynman-debrief
description: >-
  Conducts a brief post-reading, post-talk, or post-audiobook Feynman interview
  where the user explains ideas in their own words while the agent probes blind spots,
  then distills earned atomic notes into 03 Concepts/. Use after the user finishes
  an audiobook chapter, talk, article, or study session, or asks to process 00 Inbox/.
---

# Feynman Debrief & Concept Distillation Skill

Turn passive reading, watching, or audiobook listening into durable mental models while enforcing the vault's anti-collector's-fallacy firewall.

## Workflow

1. **Prompt Plain-Language Explanation (3–5 minutes):**
   - Ask the user: *"In your own words, what were the 1–2 sharpest ideas from what you just listened to / read, and when would they actually change a decision you make?"*
2. **Curious Peer / Skeptic Probe (1–2 rounds):**
   - Play a sharp colleague who asks one pointed follow-up:
     - Expose hidden assumptions (*"Why wouldn't the opposite work in a 30-person engineering org?"*).
     - Test boundary conditions (*"Where does this framework break down?"*).
     - Ask for a concrete cross-domain example (linking code architecture ↔ leadership/marketing/history/worldbuilding).
3. **Run Contradiction Check & Quote Anchor:**
   - If specific source passages stood out, invoke `quote-anchor` to store the full verbatim paragraph + page/timestamp in `04 Sources/Quotes/`.
   - Search `03 Concepts/` for overlapping or conflicting claims; if an existing note disagrees, follow `contradiction-radar` to add an `Author Tension` callout.
4. **Distill Earned Note into `03 Concepts/`:**
   - Create or update `03 Concepts/<Concept Name>.md` using `90 Templates/Concept Template.md`:
     - Set `tags` (`concept`, plus `mental-model` when transferable across domains), `domain`, `topic`, `status: active`, `mastery: 2`, `last_reviewed: YYYY-MM-DD`, and `next_review` (`+3 days` from today in `YYYY-MM-DD` format).
     - Transclude any anchored source paragraphs via `![[Quote Note#^quote-id]]`.
     - Populate `## Visual Metaphor & Sketchnote Anchor` by invoking the `image-generator` subagent in a **Studio Ghibli** style depicting a **full, cohesive Fantasy / RPG (Role-Playing Game) (D&D (Dungeons & Dragons) universe) scene** with **full, real characters using tangible physical objects/gear** that clearly illustrate the concept—with **zero text, labels, or banners inside the image**—saving to `99 Attachments/<concept-slug>-mnemonic.png`, embedding `![[<concept-slug>-mnemonic.png|520]]`, adding a brief relevance explanation (**max 3 sentences**) right below it, and setting `visual_anchor` in frontmatter.
5. **Update the Matching Syllabus (`01 Curricula/`):**
   - Add any topic the user raised to `## Topics From My Sessions` (see `AGENTS.md` rule 7), update the next step of existing rows, and tick a module only when the evidence it names exists.
6. **Validation:**
   - Verify `next_review` is valid `YYYY-MM-DD` so `00 Home/Learning Tracker.base` computes `days_until_review` without errors.
7. **Motivation Brief:**
   - Ask for the motivation brief and log it in `00 Home/Motivation Log.md` (see `AGENTS.md` rule 8).
8. **Kingdom Update:**
   - Update the kingdom with the `visualize-progress` skill, part A (see `AGENTS.md` rule 9).
