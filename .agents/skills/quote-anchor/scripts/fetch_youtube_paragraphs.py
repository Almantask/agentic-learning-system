# /// script
# requires-python = ">=3.10"
# dependencies = [
#   "youtube-transcript-api>=1.0.0",
# ]
# ///
"""Fetch full spoken paragraphs with clickable [MM:SS-MM:SS] deep links from YouTube."""

from __future__ import annotations

import argparse
import json
import re
import sys
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, quote_plus, urlparse
from urllib.request import Request, urlopen

from youtube_transcript_api import YouTubeTranscriptApi


def verify_video_accessible(video_id: str) -> dict[str, str]:
    """Check via YouTube oEmbed that the video is publicly live and accessible."""
    watch_url = f"https://www.youtube.com/watch?v={video_id}"
    oembed_url = f"https://www.youtube.com/oembed?url={quote_plus(watch_url)}&format=json"
    req = Request(oembed_url, headers={"User-Agent": "Mozilla/5.0"})
    try:
        with urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8", errors="replace"))
            return {
                "title": data.get("title", "Video Segment"),
                "author": data.get("author_name", ""),
                "watch_url": watch_url,
            }
    except HTTPError as exc:
        raise RuntimeError(
            f"YouTube video '{video_id}' is NOT accessible (HTTP {exc.code}: unavailable, private, or deleted). "
            "Do NOT quote or link this URL."
        ) from exc
    except URLError as exc:
        raise RuntimeError(f"Could not reach YouTube to verify '{video_id}': {exc}") from exc


def extract_video_id(url_or_id: str) -> str:
    raw = url_or_id.strip()
    if re.fullmatch(r"[A-Za-z0-9_-]{11}", raw):
        return raw
    parsed = urlparse(raw)
    if parsed.hostname in {"youtu.be", "www.youtu.be"}:
        vid = parsed.path.lstrip("/").split("/")[0]
        if vid:
            return vid
    if "v" in parse_qs(parsed.query):
        return parse_qs(parsed.query)["v"][0]
    parts = [p for p in parsed.path.split("/") if p]
    if len(parts) >= 2 and parts[0] in {"shorts", "live", "embed"}:
        return parts[1]
    raise ValueError(f"Could not extract YouTube video ID from: {url_or_id}")


def parse_timestamp(ts: str) -> float:
    parts = [float(p) for p in ts.strip().split(":")]
    if len(parts) == 2:
        return parts[0] * 60 + parts[1]
    if len(parts) == 3:
        return parts[0] * 3600 + parts[1] * 60 + parts[2]
    return float(ts)


def format_timestamp(seconds: float) -> str:
    total = max(0, int(seconds))
    h, rem = divmod(total, 3600)
    m, s = divmod(rem, 60)
    return f"{h:02d}:{m:02d}:{s:02d}" if h > 0 else f"{m:02d}:{s:02d}"


def fetch_raw_entries(video_id: str, languages: list[str]) -> list[dict]:
    api = YouTubeTranscriptApi()
    if hasattr(api, "fetch"):
        fetched = api.fetch(video_id, languages=languages)
        return [
            {
                "text": getattr(item, "text", ""),
                "start": float(getattr(item, "start", 0.0)),
                "duration": float(getattr(item, "duration", 0.0)),
            }
            for item in fetched
        ]
    return YouTubeTranscriptApi.get_transcript(video_id, languages=languages)


def group_into_paragraphs(
    entries: list[dict], target_seconds: float = 45.0, max_seconds: float = 75.0
) -> list[dict]:
    paragraphs: list[dict] = []
    buf: list[str] = []
    p_start = 0.0
    p_end = 0.0

    for idx, entry in enumerate(entries):
        text = re.sub(r"\s+", " ", entry["text"]).strip()
        if not text:
            continue
        start = float(entry["start"])
        end = start + float(entry.get("duration", 0.0))

        if not buf:
            p_start = start

        gap = (start - p_end) if buf else 0.0
        buf.append(text)
        p_end = max(p_end, end)
        span = p_end - p_start
        ends_sentence = text.endswith((".", "?", "!"))

        next_gap = 0.0
        if idx + 1 < len(entries):
            next_gap = float(entries[idx + 1]["start"]) - end

        if (span >= target_seconds and ends_sentence) or next_gap >= 2.0 or span >= max_seconds or gap >= 2.5:
            paragraphs.append(
                {
                    "start": p_start,
                    "end": p_end,
                    "text": " ".join(buf),
                }
            )
            buf = []

    if buf:
        paragraphs.append({"start": p_start, "end": p_end, "text": " ".join(buf)})
    return paragraphs


def highlight_match(text: str, query: str) -> str:
    if not query:
        return text
    pattern = re.compile(re.escape(query), re.IGNORECASE)
    return pattern.sub(lambda m: f"=={m.group(0)}==", text)


def format_obsidian_quote(
    video_id: str, para: dict, query: str = "", meta: dict[str, str] | None = None
) -> str:
    start_sec = int(para["start"])
    ts_range = f"{format_timestamp(para['start'])}–{format_timestamp(para['end'])}"
    url = f"https://youtu.be/{video_id}?t={start_sec}"
    body = highlight_match(para["text"], query)
    slug = f"yt-{video_id.lower()}-{start_sec}s"
    header = "Video Segment"
    if meta and meta.get("title"):
        header = (
            f"{meta['title']} — {meta['author']}"
            if meta.get("author")
            else meta["title"]
        )
    return (
        f"> [!quote] {header} ([▶ {ts_range}]({url}))\n"
        f"> {body}\n\n"
        f"^quote-{slug}"
    )


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", help="YouTube URL or 11-character video ID")
    parser.add_argument("--search", default="", help="Case-insensitive phrase to find and highlight")
    parser.add_argument("--around", default="", help="Timestamp (MM:SS or HH:MM:SS) to inspect")
    parser.add_argument("--window", type=float, default=90.0, help="Seconds around --around timestamp")
    parser.add_argument("--lang", default="en,lt", help="Comma-separated language priority list")
    parser.add_argument("--limit", type=int, default=8, help="Max paragraphs to print")
    args = parser.parse_args()

    vid = extract_video_id(args.video)
    meta = verify_video_accessible(vid)
    langs = [x.strip() for x in args.lang.split(",") if x.strip()]
    entries = fetch_raw_entries(vid, langs)
    paragraphs = group_into_paragraphs(entries)

    matched = paragraphs
    if args.around:
        center = parse_timestamp(args.around)
        matched = [
            p
            for p in matched
            if (p["end"] >= center - args.window) and (p["start"] <= center + args.window)
        ]
    if args.search:
        q = args.search.lower()
        matched = [p for p in matched if q in p["text"].lower()]

    if not matched:
        print("No matching spoken paragraphs found.")
        return 0

    for para in matched[: args.limit]:
        print(format_obsidian_quote(vid, para, args.search, meta))
        print("\n---\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
