# Agentic Learning System

Git-backed **Obsidian Vault + Antigravity Agent System** for active technical & leadership learning, full-paragraph commonplace quoting, mental-model synthesis, and decision calibration.

**[See the kingdoms](https://almantask.github.io/agentic-learning-system/)** · [Release notes](./CHANGELOG.md)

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
- **Progress Website (`progress-site/`):** One animated kingdom per syllabus. See [Progress Kingdoms](#progress-kingdoms).

## Progress Kingdoms

Each syllabus has a fantasy kingdom that grows when I study and falls under attack when I ignore my weekly ping. Both pictures are previews, not my current progress.

| After steady study | After ignoring the pings |
| :---: | :---: |
| ![A thriving castle with villages, fields and a balloon](./99%20Attachments/kingdom-thriving.png) | ![A ruined castle under attack, with a dragon overhead](./99%20Attachments/kingdom-under-attack.png) |

| What happens | Effect |
| :--- | :--- |
| One weekly ping ignored | Scouts appear in all three kingdoms. No damage. |
| Two or more ignored in a row | Each one damages all three castles, brings more attackers, and makes people flee. |
| A finished session | Drives off that kingdom's attackers and repairs its castle. |
| Two or more successful sessions in a row | That kingdom grows, at most once a week. |
| A syllabus module ticked | That kingdom changes. |

The log decides whether a kingdom grows or falls. What appears is random, and the agent draws something new after each session or ignored ping. Happiness also depends on the motivation log.

**View it:** open the [live site](https://almantask.github.io/agentic-learning-system/), or open `progress-site/ai.html`, `leadership.html`, or `projects.html` in a browser. No server is needed. Add `?preview=scouts`, `siege`, `ruin`, `repelled`, `growing`, or `thriving` to the address to see other states.

**Update it:** the `visualize-progress` skill does this after sessions and pings. To rebuild the pages from the log, or test the rules:

```powershell
python .agents/skills/visualize-progress/scripts/kingdom.py build
python .agents/skills/visualize-progress/scripts/test_kingdom.py
```

**Publish it:** pushing changes to `main` runs [`deploy-kingdoms.yml`](./.github/workflows/deploy-kingdoms.yml), which tests the rules and deploys to GitHub Pages. The learning log is left out of the site, but not out of this repository.

## Weekly Review

An Antigravity automation, **Weekly Learning & Decision Review**, runs on Saturdays at 10:00 (Europe/Vilnius). It records the ping, updates the kingdoms, then starts a review of whatever is due. It lives outside this repository, in `~/.gemini/config/sidecars/weekly-learning-review/`, and has to be switched on in Antigravity's Automations dashboard.

To see what is due at any time:

```powershell
python tools/scan_weekly_review.py
```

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
