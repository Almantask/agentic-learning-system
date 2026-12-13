---
name: quote-anchor
description: >-
  Extracts and indexes full-paragraph verbatim quotes with focal highlights (==...==)
  and exact Book + Page, Video [▶ MM:SS–MM:SS], or Audiobook Ch + HH:MM:SS deep links
  into 04 Sources/Quotes/ for Commonplace.base. Use whenever capturing, searching,
  or formatting quotes, book page citations, video moments, or audiobook bookmarks.
---

# Full-Paragraph Quote & Timestamp Anchor Skill

Ensure every captured quote preserves **the entire verbatim surrounding paragraph** and an exact primary-source locator so the user can jump back and read or listen themselves.

## Non-Negotiable Quoting Format

1. **Mandatory Pre-Quote Browser Verification (For Every Video & Web Source):**
   - **Never** cite or link a video URL from model memory without checking it live first.
   - Before quoting or sharing any video link, invoke the `browser` subagent to open the exact URL (`https://www.youtube.com/watch?v=...` or timestamped link) and confirm:
     1. The video is **live and playable** (does *not* display *"This video isn't available anymore"*, *"Video unavailable"*, private, or removed).
     2. The **exact title, speaker/channel, and total duration** match what you intend to cite, and the quoted `MM:SS–MM:SS` range exists within the video's real duration.
   - If the video is dead or unavailable, do **not** quote that URL—search for an active upload first and verify it in the browser before proceeding.
2. **Ensure Parent Source Note Exists (`04 Sources/<Source Title>.md`):**
   - Use `90 Templates/Source Template.md` (`tags: [source]`, `media_type`, `author`, `url` — using only the browser-verified URL).
3. **Locate Exact Verbatim Paragraph by Media Type:**
   - **YouTube / Video Talks:** After confirming accessibility in the browser, run the helper script with `uv`:
     `uv run .agents/skills/quote-anchor/scripts/fetch_youtube_paragraphs.py "<verified-youtube-url>" --search "<keyword>"` (or `--around 23:15`)
     *(or call the `youtube-quotes` MCP server)* to pull the complete spoken paragraph and exact `[▶ MM:SS–MM:SS]` deep link.
   - **Local Audiobook / Podcast Files (`.mp3`, `.m4b`, `.m4a`, `.wav`):** Run:
     `uv run .agents/skills/quote-anchor/scripts/find_audio_quote.py "<path-to-audio>" --start 01:10:00 --end 01:20:00 --search "<keyword>"`
     to extract the verbatim spoken paragraph and `[HH:MM:SS–HH:MM:SS]` window without needing external `ffmpeg`.
   - **Books / PDFs / Web Articles:**
     - Web URLs: extract clean text (`defuddle` or fetch) and copy the entire surrounding paragraph verbatim.
     - Local PDFs: reference printed page labels (`Ch. X, p. Y` + `[[Book.pdf#page=Y]]`).
     - Physical book / Audible rough bookmark *without* raw text present: **never invent or paraphrase words inside `> [!quote]`**. Create the quote note with `verbatim_verified: false` and placeholder `[needs-verbatim-extract — open <Source> at <Ch/Page or HH:MM:SS>]` so it surfaces in `Commonplace.base#Needs Verbatim Check`.
4. **Write Quote Note (`04 Sources/Quotes/<Short Quote Title>.md`):**
   - Follow `90 Templates/Quote Template.md`:
   ```markdown
   > [!quote] <Source Title> — <Author> (<Ch. X, p. Y or ▶ MM:SS–MM:SS>)
   > Verbatim opening sentences of the paragraph... ==Exact focal quote sentence(s) highlighted in place== ...remaining verbatim sentences completing the author's original paragraph.

   ^quote-<slug>
   ```
   - Keep `^quote-<slug>` on its own line separated by a blank line below the callout block so `03 Concepts/` notes can transclude the full paragraph with `![[<Short Quote Title>#^quote-<slug>]]`.
5. **Validation:**
   - Confirm external video/web links were **verified live in the browser**, `verbatim_verified` is `true` ONLY when word-for-word source text was verified, and `locator` clearly states `Ch + p.` or `Start–End` timestamp.
