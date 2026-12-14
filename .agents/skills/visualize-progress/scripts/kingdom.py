"""Turn study sessions and weekly pings into the state of three kingdoms (stdlib only).

progress-site/data/events.json holds facts only: sessions, pings and finished modules. Missed weeks, damage,
attackers and growth are always recalculated from it, so a session logged late repairs history.
Each event also stores a random seed. The rules decide how much changes; the seed decides what.
"""

from __future__ import annotations

import argparse
from datetime import date
import json
from pathlib import Path
import random
import re
import sys

KINGDOMS = {
    "leadership": ("Leadership", "Leadership Syllabus"),
    "projects": ("Project management", "Project Management Syllabus"),
    "ai": ("AI and prompt engineering", "AI and Prompt Engineering Syllabus"),
}

MAX_WAVES = 5
DAMAGE_PER_MISS = 15  # from the second missed ping in a row
REPAIR_PER_SESSION = 30
MIN_STRENGTH = 10  # the castle can always be rebuilt
MIN_DAYS_BETWEEN_PINGS = 4

# Random prompts for the next invented addition, so that inventions don't drift into a habit.
GROWTH_FORMS = [
    "castle part", "wall or gate", "tower", "building inside the walls", "village", "townsfolk", "garden", "wild nature",
    "creature", "machine", "vehicle", "festival", "weather or light", "giant", "something hidden",
]
THREAT_FORMS = [
    "kind of enemy", "siege machine", "damaged building", "damaged land", "enemy camp", "monster", "omen in the sky",
    "fleeing townsfolk", "sabotage", "blockade",
]
SPARKS = {
    "place": ["sky", "river", "castle walls", "a rooftop", "far hills", "foreground grass", "road to the gate",
              "forest edge", "left field", "right field"],
    "mood": ["comic", "mysterious", "majestic", "tender", "eerie", "mischievous", "solemn", "dreamlike"],
    "motion": ["drifts", "pulses", "assembles itself", "chases something", "unfolds", "orbits", "migrates",
               "appears only now and then", "grows and shrinks", "dances"],
    "material": ["glass", "moss", "paper", "copper", "ice", "bone", "cloth", "starlight", "coral", "clay", "smoke"],
}


def fresh_kingdom() -> dict:
    return {"strength": 100, "waves": 0, "growth": 0, "streak": 0, "repelled": 0, "lastChange": "start",
            "growthSeeds": [], "seed": 0, "population": 120, "morale": 60, "history": []}


def between(seed: int, low: int, high: int) -> int:
    """A varied amount that stays the same each time the log is replayed."""
    return random.Random(seed).randint(low, high)


def happiness(morale: int, motivation: list[dict], kingdom: str, until: str = "9999") -> int:
    """Two thirds progress, one third how the last three motivation entries ended (1 to 5)."""
    scores = [m["end"] for m in motivation if m["date"] < until and m["kingdom"] in (None, kingdom)][-3:]
    if not scores:
        return morale
    return round(morale * 2 / 3 + (sum(scores) / len(scores) - 1) * 25 / 3)


def replay(events: list[dict], motivation: list[dict] = ()) -> dict:
    """Derive every kingdom from the facts. A missed ping hits all three; a session helps its own."""
    kingdoms = {key: fresh_kingdom() for key in KINGDOMS}
    grown_weeks: set[tuple] = set()
    sessions = [e for e in events if e["type"] == "session"]
    # On a shared date the session goes first, so studying on ping day always counts.
    ordered = sorted(events, key=lambda e: (e["date"], e["type"] == "ping"))
    previous_ping = None
    misses = 0

    def change(key: str, date_: str, kind: str, people: int, morale: int) -> None:
        k = kingdoms[key]
        k["happinessBefore"] = happiness(k["morale"], motivation, key, date_)
        k["population"] += people
        k["populationChange"] = people
        k["morale"] = max(0, min(100, k["morale"] + morale))
        k["lastChange"] = kind
        k["history"].append({"date": date_, "kind": kind, "people": people})

    for event in ordered:
        seed = event.get("seed", 0)
        if event["type"] == "ping":
            if previous_ping and not any(previous_ping <= s["date"] <= event["date"] for s in sessions):
                misses += 1
                for key, k in kingdoms.items():
                    k.update(streak=0, repelled=0, seed=seed)
                    if misses >= 2:
                        k["strength"] = max(MIN_STRENGTH, k["strength"] - DAMAGE_PER_MISS)
                        k["waves"] = min(MAX_WAVES, k["waves"] + 1)
                        change(key, event["date"], "attacked", -(k["population"] * between(seed, 8, 16) // 100), -14)
                    else:
                        change(key, event["date"], "scouts", 0, -6)
            previous_ping = event["date"]
            continue

        if event["type"] == "module":
            kingdoms[event["kingdom"]]["growth"] += 1
            kingdoms[event["kingdom"]]["growthSeeds"].append(seed)
            change(event["kingdom"], event["date"], "proven", between(seed, 20, 120), 6)
            continue

        misses = 0
        for k in kingdoms.values():
            if k["lastChange"] == "scouts":
                k["lastChange"] = "calm"
        key = event["kingdom"]
        k = kingdoms[key]
        k["seed"] = seed
        k["repelled"] = k["waves"]
        k["waves"] = 0
        repaired = k["strength"] < 100
        k["strength"] = min(100, k["strength"] + REPAIR_PER_SESSION)
        success = event["outcome"] == "success"
        k["streak"] = k["streak"] + 1 if success else 0
        week = (key, *date.fromisoformat(event["date"]).isocalendar()[:2])
        grew = success and k["streak"] >= 2 and week not in grown_weeks
        if grew:
            grown_weeks.add(week)
            k["growth"] += 1
            k["growthSeeds"].append(seed)
        kind = "grew" if grew else "repaired" if repaired else "studied"
        people = between(seed, 45, 95) if grew else between(seed, 15, 35) if repaired else between(seed, 4, 12)
        change(key, event["date"], kind, people, 12 if grew else 8 if success else 3)
        k["history"][-1]["repelled"] = k["repelled"]

    waiting = bool(previous_ping) and not any(s["date"] >= previous_ping for s in sessions)
    for key, k in kingdoms.items():
        k["scouts"] = misses == 1
        k["happiness"] = happiness(k.pop("morale"), motivation, key)
        k["happinessChange"] = k["happiness"] - k.pop("happinessBefore", k["happiness"])
        k["history"].reverse()
    return {"kingdoms": kingdoms, "pingWaitingSince": previous_ping if waiting else None}


def read_motivation(root: Path, events: list[dict]) -> list[dict]:
    """Scores from the motivation log, oldest first. An entry linked to a logged session counts for
    that session's kingdom; any other entry counts for all three."""
    path = root / "00 Home/Motivation Log.md"
    if not path.exists():
        return []
    kingdom_of = {e["note"]: e["kingdom"] for e in events if e.get("note")}
    entries = []
    for block in re.split(r"^### ", path.read_text(encoding="utf-8"), flags=re.M)[1:]:
        day = re.match(r"\d{4}-\d\d-\d\d", block)
        score = re.search(r"\*\*Motivation:\*\*\s*(?:[1-5]\s*(?:→|->)\s*)?([1-5])\b", block)
        link = re.search(r"\[\[([^\]|#]+)", block.splitlines()[0])
        if day and score:
            entries.append({"date": day.group(), "end": int(score.group(1)),
                            "kingdom": kingdom_of.get(link.group(1).strip()) if link else None})
    return sorted(entries, key=lambda e: e["date"])


def sync_modules(root: Path, events: list[dict]) -> None:
    """Keep one module event for each ticked syllabus module. Syllabi can gain modules at any time."""
    for key, (_, name) in KINGDOMS.items():
        text = (root / "01 Curricula" / f"{name}.md").read_text(encoding="utf-8")
        ticked = len(re.findall(r"^- \[[xX]\] \*\*", text, flags=re.M))
        logged = [e for e in events if e["type"] == "module" and e["kingdom"] == key]
        for event in logged[ticked:]:
            events.remove(event)
        for _ in range(ticked - len(logged)):
            events.append({"type": "module", "date": date.today().isoformat(), "kingdom": key, "seed": new_seed()})


def load(root: Path) -> list[dict]:
    path = root / "progress-site/data/events.json"
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else []


def build(root: Path, events: list[dict]) -> dict:
    sync_modules(root, events)
    result = replay(events, read_motivation(root, events))
    for key, (title, _) in KINGDOMS.items():
        result["kingdoms"][key]["title"] = title
        result["kingdoms"][key]["additions"] = [
            p.relative_to(root / "progress-site").as_posix()
            for p in sorted((root / "progress-site/additions" / key).glob("*.js"))
        ]
    result["updated"] = date.today().isoformat()
    data = root / "progress-site/data"
    data.mkdir(parents=True, exist_ok=True)
    (data / "events.json").write_text(json.dumps(events, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    (data / "kingdom-data.js").write_text(
        "// Generated by kingdom.py. Do not edit.\nwindow.KINGDOM_DATA = "
        + json.dumps(result, indent=2, ensure_ascii=False) + ";\n", encoding="utf-8")
    return result


def unlogged_sessions(root: Path, events: list[dict]) -> list[str]:
    logged = {e.get("note") for e in events}
    return [p.stem for p in sorted((root / "02 Sessions").glob("*.md")) if p.stem not in logged]


def new_seed() -> int:
    return random.SystemRandom().randrange(1, 10_000)


def iso_date(value: str) -> str:
    return date.fromisoformat(value).isoformat()


def main(argv: list[str] | None = None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[4])
    sub = parser.add_subparsers(dest="command", required=True)
    s = sub.add_parser("session", help="record a finished session, or correct one already recorded")
    s.add_argument("--kingdom", choices=KINGDOMS, required=True)
    s.add_argument("--topic", required=True)
    s.add_argument("--outcome", choices=["success", "partial"], required=True)
    s.add_argument("--learned", required=True, help="one sentence, kept in the log")
    s.add_argument("--note", default="", help="session note name, without .md")
    s.add_argument("--date", type=iso_date, default=date.today().isoformat())
    p = sub.add_parser("ping", help="record that the weekly study ping was sent")
    p.add_argument("--date", type=iso_date, default=date.today().isoformat())
    sub.add_parser("build", help="rebuild the site from the log")
    args = parser.parse_args(argv)

    events = load(args.root)
    message = "Rebuilt."
    if args.command == "session":
        note = args.note.removesuffix(".md")
        if note and not (args.root / "02 Sessions" / f"{note}.md").exists():
            parser.error(f"no session note called {note!r} in 02 Sessions")
        entry = {"type": "session", "date": args.date, "kingdom": args.kingdom, "topic": args.topic,
                 "outcome": args.outcome, "learned": args.learned, "note": note}

        def same(e: dict) -> bool:
            if e["type"] != "session" or e["kingdom"] != args.kingdom:
                return False
            return e["note"] == note if note else (e["date"], e["topic"]) == (args.date, args.topic)

        replaced = next((e for e in events if same(e)), None)
        entry["seed"] = replaced["seed"] if replaced else new_seed()
        events = [e for e in events if not same(e)] + [entry]
        message = "Session corrected." if replaced else "Session recorded."
    elif args.command == "ping":
        day = date.fromisoformat(args.date)
        if any(e["type"] == "ping" and abs((day - date.fromisoformat(e["date"])).days) < MIN_DAYS_BETWEEN_PINGS
               for e in events):
            message = "Ping skipped: one was already recorded this week."
        else:
            events.append({"type": "ping", "date": args.date, "seed": new_seed()})
            message = "Ping recorded."

    events.sort(key=lambda e: e["date"])
    result = build(args.root, events)
    keys = ("strength", "waves", "growth", "streak", "scouts", "population", "happiness", "lastChange")
    threatened = args.command == "ping" and any(v["waves"] or v["scouts"] for v in result["kingdoms"].values())
    spark = {"form": THREAT_FORMS if threatened else GROWTH_FORMS, **SPARKS}
    print(json.dumps({
        "message": message,
        "pingWaitingSince": result["pingWaitingSince"],
        "kingdoms": {n: {k: v[k] for k in keys} for n, v in result["kingdoms"].items()},
        "spark": {k: random.SystemRandom().choice(v) for k, v in spark.items()},
        "unloggedSessions": unlogged_sessions(args.root, events),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
