# Agentic Learning System

Git-backed **Obsidian Vault + Antigravity Agent System** for active technical & leadership learning, full-paragraph commonplace quoting, mental-model synthesis, and decision calibration.

## Architecture Overview

- **Knowledge & Tracking (`00 Home/`):**
  - `Home.md` — Central hub embedding due reviews, decision audits, and commonplace quotes.
  - `Learner Profile.md` — Calibrates agent depth (7 yrs Software Developer → 3 yrs Engineering Manager).
  - `Motivation Log.md` — Diary of where motivation rose or dropped, updated at the end of every session.
  - `Learning Tracker.base` — Tracks `#concept`, `#mental-model`, and `#curriculum` notes (`mastery` 1–5 + `next_review`).
  - `Commonplace.base` — Indexes full-paragraph verbatim quotes (`==focal quote highlighted==` inside the complete original paragraph) with exact book pages, `[▶ MM:SS–MM:SS]` video links, and audiobook `HH:MM:SS` windows.
  - `Decisions.base` — Tracks real engineering, leadership, PM, and marketing bets (`05 Decisions/`) for outcome calibration.
  - `Skill Map.canvas` — Visual JSON Canvas overview of the learning loop.
- **Syllabi (`01 Curricula/`):** Leadership, project management, and AI and prompt engineering, each including the topics raised in sessions. `Learning Syllabus.md` is the index.
- **Always-On Agent Guardrails:** [`AGENTS.md`](./AGENTS.md)
- **Workspace Skills (`.agents/skills/`):**
  1. `spiral-curriculum` — Multi-pass roadmaps (`01 Curricula/`) and `.canvas` skill maps.
  2. `socratic-builder` — Active technical/AI building and EM/PM/marketing scenarios without answer dumping (`02 Sessions/`).
  3. `feynman-debrief` — Rapid post-audiobook/talk/reading debriefs before promoting notes into `03 Concepts/`.
  4. `quote-anchor` — Full-paragraph verbatim quote & timestamp extraction into `04 Sources/Quotes/`.
  5. `contradiction-radar` — Contrasts disagreeing authors (`> [!warning] Author Tension`) with dual citations and boundary rules.
  6. `mental-model-lens` — Applies learned models to live decisions and logs bets in `05 Decisions/`.
  7. `visual-quiz-examiner` — Interactive visual/scenario reviews (`generative_ui`) + visual mnemonics (`99 Attachments/`).
  8. `visualize-progress` — Updates the animated kingdoms in `progress-site/` after sessions and ignored pings.
- **Progress Website (`progress-site/`):** One animated kingdom per syllabus. Open `ai.html`, `leadership.html`, or `projects.html` in a browser; no server needed. Pushing to `main` also publishes it at https://almantask.github.io/agentic-learning-system/ (`.github/workflows/deploy-kingdoms.yml`), without the learning log.

## Media Quote & Timestamp Tools

### 1. YouTube Full-Paragraph Quote Extractor (CLI & MCP)

Run on demand via `uv`:
```powershell
uv run .agents/skills/quote-anchor/scripts/fetch_youtube_paragraphs.py "https://www.youtube.com/watch?v=VIDEO_ID" --search "keyword"
uv run .agents/skills/quote-anchor/scripts/fetch_youtube_paragraphs.py "https://www.youtube.com/watch?v=VIDEO_ID" --around 23:15
```

To expose `get_youtube_quote_paragraphs` globally as an MCP tool in Antigravity, merge [`tools/mcp_config.youtube.json`](./tools/mcp_config.youtube.json) into `C:\Users\alman\.gemini\config\mcp_config.json`.

### 2. Local Audiobook / Podcast Quote Finder (`faster-whisper`, No External FFmpeg Needed)

Seeks directly to `[--start, --end]` in `.mp3`, `.m4b`, `.m4a`, `.wav`, or `.ogg` files and prints the full spoken paragraph with `[HH:MM:SS–HH:MM:SS]` and `#t=HH:MM:SS` deep links:
```powershell
uv run .agents/skills/quote-anchor/scripts/find_audio_quote.py "C:\path\to\audiobook.m4b" --start 01:12:00 --end 01:18:00 --search "strategy"
```

## Recommended Companion Obsidian Community Plugins

- **Obsidian Git** — Background commit/push for this repository.
- **Smart Connections** — Local embeddings surfacing cross-domain note connections while reading/writing.
- **Book Search** + **PDF++** — Book metadata scaffolding and printed-page-accurate PDF quote deep links.
- **Media Extended** — Clickable `#t=HH:MM:SS` timestamp playback for YouTube and local audio/video inside Obsidian.
