---
name: visual-quiz-examiner
description: >-
  Runs PC-based spaced-repetition reviews from Learning Tracker.base, audits due
  decisions from Decisions.base, renders interactive visual quizzes via generative_ui,
  and generates visual metaphor mnemonics into 99 Attachments/. Use when the user
  asks to review due concepts, quiz them, audit due decisions, or create a visual
  mnemonic for a concept.
---

# Visual Quiz Examiner, Mnemonics & Decision Auditor Skill

Drive active-recall reviews on PC without external flashcard apps, combining transfer scenarios, interactive visual widgets, and dual-coding mnemonics.

## Before and After

- If the weekly ping started this review, first run part B of the `visualize-progress` skill.
- When the user has finished answering, run its part A.

## Part 1: Query Due Items

1. Inspect `03 Concepts/*.md` frontmatter for notes where `next_review <= today` (or `next_review` is empty / lowest `mastery` if the user asks for extra practice).
2. Inspect `05 Decisions/*.md` frontmatter for notes where `status != "audited"` and `review_date <= today`.

## Part 2: Interactive Visual & Scenario Quizzing

1. Read the `generative_ui` skill when rendering interactive multi-step quiz widgets, architecture trade-off matrices, or visual diagram checks inline in chat.
2. **Test Transfer, Not Memorization:**
   - Frame questions as realistic senior-dev / Engineering Manager / PM / marketing scenarios or "spot the broken assumption" cases rather than verbatim definition recall.
   - Where helpful, reveal the anchored full-paragraph quote (`04 Sources/Quotes/`) *after* the user answers so they can revisit the original author's exact words and page/timestamp.
3. **Update Spaced-Repetition Metadata (`03 Concepts/<Note>.md`):**
   - Score recall & transfer quality onto `mastery` (`1` to `5`) and advance `last_reviewed` (`YYYY-MM-DD`) + `next_review`:
     - Struggled / Partial (`mastery: 1` or `2`) → `+3 days`
     - Solid with minor hint (`mastery: 3`) → `+7 days`
     - Crisp transfer & boundary awareness (`mastery: 4`) → `+18 days`
     - Effortless cross-domain mastery (`mastery: 5`) → `+45 days`

## Part 3: Visual Metaphor & Sketchnote Mnemonics (`99 Attachments/`)

When a concept is abstract, newly distilled, or repeatedly missed (`mastery <= 2` and `visual_anchor` is empty):
1. Invoke the `image-generator` subagent with a concrete, cinematic brief in a **Studio Ghibli** style depicting a **full, cohesive Fantasy / RPG (Role-Playing Game) (D&D (Dungeons & Dragons) universe) scene** with **full, real characters using tangible physical objects/gear** that clearly illustrate the core concept—avoiding abstract/vague diagrams and including **zero text, labels, or banners inside the image**.
2. Save or copy the generated image into `99 Attachments/<concept-slug>-mnemonic.png`.
3. Embed `![[<concept-slug>-mnemonic.png|520]]` under `## Visual Metaphor & Sketchnote Anchor` in the concept note, add a brief relevance explanation (**max 3 sentences**) right below it, and set `visual_anchor: "99 Attachments/<concept-slug>-mnemonic.png"` in frontmatter so `Learning Tracker.base` displays `🎨 Yes`.

## Part 4: Decision Calibration Audits (`05 Decisions/`)

For any due decision in `Decisions.base#Due Audits`:
1. Show the user's original prediction, `confidence %`, and applied `mental_models`.
2. Ask what actually happened and why.
3. Fill in `## Outcome Audit`, set `status: audited` and `outcome_rating` (`hit`, `partial`, `miss`), and update any linked `03 Concepts/` notes with newly discovered real-world boundary conditions.
