# /// script
# requires-python = ">=3.10"
# dependencies = [
#   "faster-whisper>=1.1.0",
#   "av>=12.0.0",
#   "numpy>=1.24.0",
# ]
# ///
"""Locate full spoken paragraphs with exact HH:MM:SS timestamps in local audiobook/podcast files."""

from __future__ import annotations

import argparse
from pathlib import Path
import re
import sys

import av
from faster_whisper import WhisperModel
import numpy as np


def parse_timestamp(ts: str) -> float:
    parts = [float(p) for p in ts.strip().split(":")]
    if len(parts) == 2:
        return parts[0] * 60 + parts[1]
    if len(parts) == 3:
        return parts[0] * 3600 + parts[1] * 60 + parts[2]
    return float(ts)


def format_hms(seconds: float) -> str:
    total = max(0, int(seconds))
    h, rem = divmod(total, 3600)
    m, s = divmod(rem, 60)
    return f"{h:02d}:{m:02d}:{s:02d}"


def decode_audio_window(path: Path, start_sec: float, end_sec: float | None) -> tuple[np.ndarray, float]:
    """Decode only [start_sec, end_sec] to 16kHz mono float32 without external ffmpeg.exe."""
    container = av.open(str(path))
    stream = next(s for s in container.streams if s.type == "audio")
    resampler = av.AudioResampler(format="fltp", layout="mono", rate=16000)

    actual_offset = 0.0
    offset_set = False
    if start_sec > 0 and stream.time_base:
        target_pts = int(start_sec / float(stream.time_base))
        container.seek(target_pts, stream=stream, any_frame=False, backward=True)

    chunks: list[np.ndarray] = []
    for frame in container.decode(stream):
        frame_time = float(frame.pts * stream.time_base) if (frame.pts is not None and stream.time_base) else 0.0
        if frame_time + (frame.samples / float(frame.rate or 16000)) < start_sec:
            continue
        if not offset_set:
            actual_offset = max(0.0, frame_time)
            offset_set = True
        if end_sec is not None and frame_time > end_sec:
            break
        for out_frame in resampler.resample(frame):
            arr = out_frame.to_ndarray()
            chunks.append(arr[0] if arr.ndim > 1 else arr)

    for out_frame in resampler.resample(None):
        arr = out_frame.to_ndarray()
        chunks.append(arr[0] if arr.ndim > 1 else arr)

    container.close()
    if not chunks:
        return np.zeros(0, dtype=np.float32), start_sec
    return np.concatenate(chunks).astype(np.float32), actual_offset


def group_segments(segments: list[dict], target_seconds: float = 45.0, max_seconds: float = 75.0) -> list[dict]:
    paragraphs: list[dict] = []
    buf: list[str] = []
    p_start = 0.0
    p_end = 0.0

    for seg in segments:
        text = re.sub(r"\s+", " ", seg["text"]).strip()
        if not text:
            continue
        if not buf:
            p_start = seg["start"]
        buf.append(text)
        p_end = max(p_end, seg["end"])
        span = p_end - p_start
        if (span >= target_seconds and text.endswith((".", "?", "!"))) or span >= max_seconds:
            paragraphs.append({"start": p_start, "end": p_end, "text": " ".join(buf)})
            buf = []

    if buf:
        paragraphs.append({"start": p_start, "end": p_end, "text": " ".join(buf)})
    return paragraphs


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("audio_file", help="Path to local .mp3, .m4b, .m4a, .wav, or .ogg file")
    parser.add_argument("--start", default="00:00:00", help="Window start (MM:SS or HH:MM:SS)")
    parser.add_argument("--end", default="", help="Optional window end (MM:SS or HH:MM:SS)")
    parser.add_argument("--search", default="", help="Case-insensitive phrase to find and highlight")
    parser.add_argument("--model", default="base", help="Whisper model size (tiny, base, small, medium)")
    parser.add_argument("--lang", default="", help="Optional ISO language code (e.g. en, lt)")
    args = parser.parse_args()

    audio_path = Path(args.audio_file).expanduser().resolve()
    if not audio_path.exists():
        print(f"File not found: {audio_path}", file=sys.stderr)
        return 1

    start_sec = parse_timestamp(args.start)
    end_sec = parse_timestamp(args.end) if args.end else None
    audio_np, base_offset = decode_audio_window(audio_path, start_sec, end_sec)
    if audio_np.size == 0:
        print("No audio frames decoded in the requested time window.")
        return 0

    model = WhisperModel(args.model, device="cpu", compute_type="int8")
    raw_segments, _ = model.transcribe(
        audio_np,
        language=args.lang or None,
        vad_filter=True,
    )
    shifted = [
        {
            "start": base_offset + float(s.start),
            "end": base_offset + float(s.end),
            "text": s.text,
        }
        for s in raw_segments
    ]
    paragraphs = group_segments(shifted)

    if args.search:
        q = args.search.lower()
        paragraphs = [p for p in paragraphs if q in p["text"].lower()]

    if not paragraphs:
        print("No matching spoken paragraphs found in window.")
        return 0

    pattern = re.compile(re.escape(args.search), re.IGNORECASE) if args.search else None
    for p in paragraphs:
        ts_start = format_hms(p["start"])
        ts_end = format_hms(p["end"])
        body = pattern.sub(lambda m: f"=={m.group(0)}==", p["text"]) if pattern else p["text"]
        slug = re.sub(r"[^a-z0-9]+", "-", audio_path.stem.lower()).strip("-")
        print(f"> [!quote] {audio_path.stem} ({ts_start}–{ts_end} · `#t={ts_start}`)")
        print(f"> {body}\n")
        print(f"^quote-{slug}-{int(p['start'])}s\n---\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
