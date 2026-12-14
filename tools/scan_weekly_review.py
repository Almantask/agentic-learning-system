"""Deterministic weekly scanner for Agentic Learning System due items (stdlib only)."""

from __future__ import annotations

from datetime import date
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent.parent


def parse_frontmatter(md_path: Path) -> dict[str, str]:
    text = md_path.read_text(encoding="utf-8", errors="replace")
    match = re.match(r"^---\r?\n(.*?)\r?\n---", text, flags=re.DOTALL)
    if not match:
        return {}
    props: dict[str, str] = {}
    for line in match.group(1).splitlines():
        if ":" in line and not line.startswith((" ", "\t", "-")):
            k, v = line.split(":", 1)
            props[k.strip()] = v.strip().strip('"').strip("'")
    return props


def md_files(rel_dir: str) -> list[Path]:
    folder = ROOT / rel_dir
    if not folder.exists():
        return []
    return sorted(p for p in folder.glob("*.md") if p.is_file())


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    today_str = date.today().isoformat()

    due_concepts = []
    unscheduled_concepts = []
    for p in md_files("03 Concepts"):
        fm = parse_frontmatter(p)
        nxt = fm.get("next_review", "")
        entry = {
            "title": fm.get("title") or p.stem,
            "path": str(p.relative_to(ROOT)),
            "domain": fm.get("domain", ""),
            "mastery": fm.get("mastery", ""),
            "next_review": nxt,
        }
        if not nxt:
            unscheduled_concepts.append(entry)
        elif nxt <= today_str:
            due_concepts.append(entry)

    due_decisions = []
    for p in md_files("05 Decisions"):
        fm = parse_frontmatter(p)
        if fm.get("status") == "audited":
            continue
        rev = fm.get("review_date", "")
        if rev and rev <= today_str:
            due_decisions.append(
                {
                    "title": fm.get("title") or p.stem,
                    "path": str(p.relative_to(ROOT)),
                    "domain": fm.get("domain", ""),
                    "confidence": fm.get("confidence", ""),
                    "review_date": rev,
                }
            )

    active_curricula = []
    for p in md_files("01 Curricula"):
        fm = parse_frontmatter(p)
        if "spiral_pass" in fm and fm.get("status", "active") != "archived":
            active_curricula.append(
                {
                    "title": fm.get("title") or p.stem,
                    "path": str(p.relative_to(ROOT)),
                    "spiral_pass": fm.get("spiral_pass", "1"),
                }
            )

    syllabus_text = "\n".join(p.read_text(encoding="utf-8") for p in md_files("01 Curricula"))
    sessions_missing_from_syllabus = [
        str(p.relative_to(ROOT))
        for p in md_files("02 Sessions")
        if not re.search(rf"\[\[{re.escape(p.stem)}(?:\]\]|[#|\\])", syllabus_text)
    ]

    inbox_items = [str(p.relative_to(ROOT)) for p in md_files("00 Inbox")]

    quotes_needing_verbatim = []
    for p in md_files("04 Sources/Quotes"):
        fm = parse_frontmatter(p)
        if fm.get("verbatim_verified", "true").lower() == "false":
            quotes_needing_verbatim.append(
                {
                    "title": fm.get("title") or p.stem,
                    "path": str(p.relative_to(ROOT)),
                    "source_title": fm.get("source_title", ""),
                    "locator": fm.get("locator", ""),
                }
            )

    report = {
        "scan_date": today_str,
        "due_concepts": due_concepts,
        "unscheduled_concepts": unscheduled_concepts,
        "due_decisions": due_decisions,
        "active_curricula": active_curricula,
        "sessions_missing_from_syllabus": sessions_missing_from_syllabus,
        "inbox_items": inbox_items,
        "quotes_needing_verbatim": quotes_needing_verbatim,
    }
    print(json.dumps(report, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
