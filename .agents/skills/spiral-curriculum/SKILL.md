---
name: spiral-curriculum
description: >-
  Designs and updates multi-pass spiral learning roadmaps in 01 Curricula/ and
  visual skill maps (.canvas). Use when the user starts learning a new subject,
  asks for a study plan or roadmap, or advances to the next pass of a curriculum.
---

# Spiral Curriculum Skill

Build dependency-ordered, multi-pass learning roadmaps tailored to a learner with **7 years Software Development + 3 years Engineering Management** experience.

## Existing Syllabi

`01 Curricula/Learning Syllabus.md` is the index for three syllabi: leadership, project management, and AI and prompt engineering. Extend the matching one by default; create a separate `01 Curricula/<Topic>.md` only when a topic needs its own three passes, and link it from the index. Any revision must keep every row in `## Topics From My Sessions`.

## Workflow

1. **Anchor & Gap Diagnosis (2–3 targeted questions max):**
   - Check `01 Curricula/` and `03 Concepts/` to see what already exists in the vault.
   - Identify what the user *already knows* from senior dev / EM experience so Pass 1 skips basics and starts at real leverage points.
2. **Design a 3-Pass Spiral Roadmap (`01 Curricula/<Topic>.md`):**
   - Use `90 Templates/Curriculum Template.md` frontmatter (`tags: [curriculum]`, `domain`, `status: active`, `spiral_pass: 1`, `goal`).
   - **Pass 1 (Mental Map & Core Trade-Offs):** Big-picture vocabulary, primary tensions, and 1–2 anchor sources (talk, paper, or book chapters).
   - **Pass 2 (Applied Building or Case Simulation):** A concrete hands-on build (for technical/AI topics) or live organizational/product/marketing scenario lens (for leadership/business topics).
   - **Pass 3 (Edge Cases, Competing Schools & Synthesis):** Failure modes, author contradictions, and a capstone Feynman/transfer challenge.
3. **Update Visual Map (`.canvas`):**
   - Read the `json-canvas` skill if creating or editing `.canvas` files.
   - Add or update a topic node/group on `00 Home/Skill Map.canvas` (or create `01 Curricula/<Topic> Map.canvas` for deep multi-branch topics) so every curriculum stays visually connected.
4. **Validation:**
   - Run `python tools/scan_weekly_review.py` and add a syllabus row for anything listed under `sessions_missing_from_syllabus`.
   - Confirm frontmatter makes the note appear cleanly in `00 Home/Learning Tracker.base#Curricula` and validate any `.canvas` JSON for unique 16-char hex IDs and valid edge references.
