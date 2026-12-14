# Agentic Learning System

Git-backed **Obsidian Vault + Antigravity Agent System** for active technical & leadership learning, full-paragraph commonplace quoting, mental-model synthesis, and decision calibration.

**[See the kingdoms](https://almantask.github.io/agentic-learning-system/)** · [Release notes](./CHANGELOG.md)

## How It Helps You Learn

Think of learning to drive: a quiz app is the theory test, which checks whether you remember the rules. This repository is the instructor in the passenger seat, who makes you drive and sees how you handle the road. It is a folder of plain notes with artificial intelligence (AI) tutors, built for one person learning leadership, project management and AI.

- **You do the work:** the tutor handles the routine setup, then leaves the important decision to you, asking one question at a time and holding back the full answer.
- **You get challenged:** even when you think your answer is strong, the tutor pushes back with another question, and when two authors disagree, you work out when each one is right.
- **You prove it:** saved articles never count as learned, and an idea gets its own note only after you explain it in your own words, solve a problem with it, or say where it stops working.
- **You picture it:** each idea note gets an illustrated fantasy scene that acts the idea out, so you have an image to remember as well as words.
- **It comes back:** you meet each idea again after 3 to 45 days, sooner if you struggled, in a realistic new situation.
- **You use it for real:** you can apply an idea to a real decision, write down what you expect and how sure you are, and later check what really happened.
- **You notice what drives you:** a motivation log records what raised or lowered your motivation in each session, and each subject has an animated fantasy kingdom where learning sets off surprise events and long neglect does damage.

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

Each syllabus has a fantasy kingdom. Every time I learn something, something happens there, and nobody knows what until it has happened. Both pictures are previews, not my current progress.

| It can come to this | Or to this |
| :---: | :---: |
| ![A thriving castle with villages, fields and a balloon](./99%20Attachments/kingdom-thriving.png) | ![A ruined castle under attack, with a dragon overhead](./99%20Attachments/kingdom-under-attack.png) |

Only a few things are certain:

- Learning never harms a kingdom, but neglect does in the end.
- Events are big early in a syllabus and get smaller as more of it is finished.
- A finished syllabus leaves a strong castle that never deteriorates, and new topics still grow it.

The rest is rolled at random when a session or weekly ping is logged, and the agent draws something new each time. The motivation log plays a part too.

**View it:** open the [live site](https://almantask.github.io/agentic-learning-system/), or open `progress-site/ai.html`, `leadership.html`, or `projects.html` in a browser. No server is needed. Add `?preview=scouts`, `siege`, `ruin`, `repelled`, `growing`, `thriving`, or `finished` to the address to see other states.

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
