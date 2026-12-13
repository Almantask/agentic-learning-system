# /// script
# requires-python = ">=3.10"
# dependencies = [
#   "mcp>=2.0.0,<3.0.0",
#   "youtube-transcript-api>=1.0.0",
# ]
# ///
"""Local Stdio MCP Server exposing full-paragraph YouTube quote & timestamp extraction."""

from __future__ import annotations

from pathlib import Path
import sys

from mcp.server.mcpserver import MCPServer

SCRIPT_DIR = Path(__file__).resolve().parent.parent / ".agents" / "skills" / "quote-anchor" / "scripts"
sys.path.insert(0, str(SCRIPT_DIR))

from fetch_youtube_paragraphs import (  # noqa: E402
    extract_video_id,
    fetch_raw_entries,
    format_obsidian_quote,
    group_into_paragraphs,
    parse_timestamp,
    verify_video_accessible,
)

mcp = MCPServer("youtube-quotes")


@mcp.tool()
def get_youtube_quote_paragraphs(
    video_url_or_id: str,
    search_phrase: str = "",
    around_timestamp: str = "",
    window_seconds: float = 90.0,
    languages: str = "en,lt",
    limit: int = 8,
) -> str:
    """Fetch full verbatim spoken paragraphs from a YouTube video with clickable [MM:SS-MM:SS] links.

    Verifies live public availability first (rejecting unavailable/deleted/private videos).
    You MUST also browse to the video URL with the browser subagent to confirm playback before quoting it.
    Preserves the full contextual paragraph around quotes and highlights search_phrase with ==...==.
    """
    vid = extract_video_id(video_url_or_id)
    meta = verify_video_accessible(vid)
    langs = [x.strip() for x in languages.split(",") if x.strip()]
    entries = fetch_raw_entries(vid, langs)
    paragraphs = group_into_paragraphs(entries)

    if around_timestamp.strip():
        center = parse_timestamp(around_timestamp)
        paragraphs = [
            p
            for p in paragraphs
            if (p["end"] >= center - window_seconds) and (p["start"] <= center + window_seconds)
        ]
    if search_phrase.strip():
        q = search_phrase.lower()
        paragraphs = [p for p in paragraphs if q in p["text"].lower()]

    if not paragraphs:
        return "No matching spoken paragraphs found."

    blocks = [format_obsidian_quote(vid, p, search_phrase, meta) for p in paragraphs[:limit]]
    return "\n\n---\n\n".join(blocks)


if __name__ == "__main__":
    mcp.run()
