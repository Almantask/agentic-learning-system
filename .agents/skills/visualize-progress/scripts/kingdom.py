"""Turn study sessions and weekly pings into the state of three kingdoms (stdlib only).

progress-site/data/events.json holds facts only: sessions, pings and finished modules. Everything else is
recalculated from it, so a session logged late repairs history.
Each event gets a random seed when it is logged. The seed decides what the event does to the kingdom, so nobody can
know beforehand, and replaying the log always gives the same result. Only a few promises are fixed; see replay().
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
MAX_FOES = 50
SMALLEST_CHANGE = 0.25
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
            "changes": [], "seed": 0, "foes": 0, "done": False, "population": 120, "morale": 60, "history": []}


def change_size(progress: float) -> float:
    """1 at the start of a syllabus, shrinking evenly to a quarter at its end."""
    return round(1 - (1 - SMALLEST_CHANGE) * min(1, max(0, progress)), 3)


def happiness(morale: int, motivation: list[dict], kingdom: str, until: str = "9999") -> int:
    """Two thirds progress, one third how the last three motivation entries ended (1 to 5)."""
    scores = [m["end"] for m in motivation if m["date"] < until and m["kingdom"] in (None, kingdom)][-3:]
    if not scores:
        return morale
    return round(morale * 2 / 3 + (sum(scores) / len(scores) - 1) * 25 / 3)


def replay(events: list[dict], motivation: list[dict] = ()) -> dict:
    """Derive every kingdom from the facts. What an event does is drawn from its seed. These promises always hold:

    - Learning never hurts a kingdom, and always helps one that is attacked or damaged.
    - The first ignored ping only warns. Each one after that, until the next session, does harm.
    - Effects shrink as a syllabus fills up, and a finished kingdom is never harmed.
    """
    kingdoms = {key: fresh_kingdom() for key in KINGDOMS}
    sessions_in_week: dict[tuple, int] = {}
    sessions = [e for e in events if e["type"] == "session"]
    # On a shared date the session goes first, so studying on ping day always counts.
    order = {"session": 0, "module": 1, "complete": 2, "ping": 3}
    ordered = sorted(events, key=lambda e: (e["date"], order[e["type"]]))
    previous_ping = None
    misses = 0

    def change(key: str, date_: str, kind: str, people: int, morale: int) -> None:
        k = kingdoms[key]
        k["happinessBefore"] = happiness(k["morale"], motivation, key, date_)
        k["population"] += people
        k["populationChange"] = people
        k["morale"] = max(0, min(100, k["morale"] + morale))
        k["lastChange"] = kind
        # The page compares these snapshots to write one event for everything that changed in the picture.
        k["history"].append({"date": date_, "kind": kind, "people": people, "strength": k["strength"], "seed": k["seed"],
                             "foes": k["foes"], "waves": k["waves"], "built": len(k["changes"]), "done": k["done"],
                             "happiness": happiness(k["morale"], motivation, key, date_ + "~")})

    def learn(key: str, event: dict, energy: float) -> None:
        k = kingdoms[key]
        rng = random.Random(f"{event.get('seed', 0)}-{key}")
        energy *= rng.uniform(.5, 1.5)
        urgent = [e for e, needed in (("defend", k["waves"]), ("repair", k["strength"] < 100)) if needed]
        effects = {rng.choice(urgent)} if urgent else set()
        if k["done"]:
            effects.add("build")
        for _ in range(rng.choice([1, 1, 2, 2, 3])):
            effects.add(rng.choice(["build", "build", "folk", "joy", "echo", *urgent]))

        k["repelled"] = 0
        people, morale = 0, rng.uniform(1, 5)
        if "defend" in effects:
            k["repelled"] = rng.randint(1, k["waves"])
            k["foes"] = round(k["foes"] * (1 - k["repelled"] / k["waves"]))
            k["waves"] -= k["repelled"]
        if "repair" in effects:
            k["strength"] = min(100, k["strength"] + max(3, round(rng.uniform(15, 60) * energy)))
        if "build" in effects:
            k["growth"] += 1
            k["changes"].append({"seed": event.get("seed", 0), "size": round(min(1, max(.1, energy)), 3), "strength": k["strength"]})
            people += rng.uniform(0, 80)
        if "folk" in effects:
            people += rng.uniform(20, 160)
        if "joy" in effects:
            morale += rng.uniform(8, 25)
        kind = next(name for effect, name in (("defend", "defended"), ("repair", "repaired"), ("build", "grew"),
                                              ("folk", "folk"), ("joy", "joy"), ("echo", "echo")) if effect in effects)
        change(key, event["date"], kind, round(people * energy), max(1, round(morale * energy)))
        if "echo" in effects:  # it reaches another kingdom too
            other = rng.choice([name for name in KINGDOMS if name != key])
            change(other, event["date"], "visitors", max(1, round(rng.uniform(10, 70) * energy)), max(1, round(6 * energy)))

    def neglect(key: str, event: dict) -> None:
        k = kingdoms[key]
        rng = random.Random(f"{event.get('seed', 0)}-{key}")
        energy = change_size(event.get("progress", {}).get(key, 0)) * rng.uniform(.5, 1.5)
        harms = set(rng.sample(["raid", "ruin", "exodus"], rng.choice([1, 2, 2, 3])))
        if not k["waves"]:
            harms.add("raid")
        if k["strength"] == 100:
            k["seed"] = event.get("seed", 0)  # decides what breaks, and holds until everything is repaired
        lost = rng.uniform(22, 38) if "ruin" in harms else rng.uniform(4, 14)
        k["strength"] = max(MIN_STRENGTH, k["strength"] - max(1, round(lost * energy)))
        if "raid" in harms:
            k["waves"] = min(MAX_WAVES, k["waves"] + 1)
            k["foes"] = min(MAX_FOES, k["foes"] + max(2, round(rng.uniform(5, 17) * energy)))
        fled = rng.uniform(.15, .3) if "exodus" in harms else rng.uniform(0, .08)
        kind = "ruined" if "ruin" in harms else "exodus" if "exodus" in harms else "attacked"
        change(key, event["date"], kind, -round(k["population"] * min(.4, fled * energy)), -max(1, round(rng.uniform(8, 24) * energy)))

    for event in ordered:
        if event["type"] == "ping":
            if previous_ping and not any(previous_ping <= s["date"] <= event["date"] for s in sessions):
                misses += 1
                for key, k in kingdoms.items():
                    if k["done"]:
                        continue  # a finished kingdom never deteriorates
                    k.update(streak=0, repelled=0)
                    if misses >= 2:
                        neglect(key, event)
                    else:
                        change(key, event["date"], "scouts", 0, -round(8 * change_size(event.get("progress", {}).get(key, 0))))
            previous_ping = event["date"]
            continue

        key = event["kingdom"]
        k = kingdoms[key]
        size = change_size(event.get("progress", 0))
        if event["type"] == "complete":
            k.update(done=True, strength=100, waves=0, foes=0, repelled=0)
            change(key, event["date"], "completed", 0, 100)
            continue
        if event["type"] == "module":
            learn(key, event, size * 1.3)
            continue

        misses = 0
        for other in kingdoms.values():
            if other["lastChange"] == "scouts":
                other["lastChange"] = "calm"
        success = event["outcome"] == "success"
        k["streak"] = k["streak"] + 1 if success else 0
        # Steady success carries further than cramming: later sessions in the same week count for less.
        week = (key, *date.fromisoformat(event["date"]).isocalendar()[:2])
        earlier = sessions_in_week.get(week, 0)
        sessions_in_week[week] = earlier + 1
        steadiness = (1 + .1 * min(5, k["streak"] - 1)) if success else .5
        learn(key, event, size * steadiness / (1 + .5 * earlier))

    waiting = bool(previous_ping) and not any(s["date"] >= previous_ping for s in sessions)
    for key, k in kingdoms.items():
        k["scouts"] = misses == 1 and not k["done"]
        morale = k.pop("morale")
        k["happiness"] = happiness(morale, motivation, key)
        if k["done"]:
            k["happiness"] = max(k["happiness"], morale)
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


def count_modules(root: Path, name: str) -> tuple[int, int]:
    """Ticked and total modules in a syllabus."""
    text = (root / "01 Curricula" / f"{name}.md").read_text(encoding="utf-8")
    boxes = re.findall(r"^- \[([ xX])\] \*\*", text, flags=re.M)
    return sum(b != " " for b in boxes), len(boxes)


def read_progress(root: Path) -> dict[str, float]:
    """How much of each syllabus is finished, from 0 to 1."""
    counts = {key: count_modules(root, name) for key, (_, name) in KINGDOMS.items()}
    return {key: round(ticked / total, 3) if total else 0 for key, (ticked, total) in counts.items()}


def sync_modules(root: Path, events: list[dict]) -> None:
    """Keep one module event for each ticked module, and one complete event per finished syllabus.

    A kingdom stays complete when modules are added later. Only unticking a module undoes it."""
    today = date.today().isoformat()
    for key, (_, name) in KINGDOMS.items():
        ticked, total = count_modules(root, name)
        logged = [e for e in events if e["type"] == "module" and e["kingdom"] == key]
        for event in logged[ticked:]:
            events.remove(event)
        for n in range(len(logged), ticked):
            events.append({"type": "module", "date": today, "kingdom": key, "seed": new_seed(), "progress": round(n / total, 3)})
        complete = next((e for e in events if e["type"] == "complete" and e["kingdom"] == key), None)
        if complete and ticked < complete["modules"]:
            events.remove(complete)
        elif not complete and total and ticked == total:
            events.append({"type": "complete", "date": today, "kingdom": key, "modules": ticked})


def load(root: Path) -> list[dict]:
    path = root / "progress-site/data/events.json"
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else []


def build(root: Path, events: list[dict]) -> dict:
    sync_modules(root, events)
    result = replay(events, read_motivation(root, events))
    progress = read_progress(root)
    for key, (title, _) in KINGDOMS.items():
        result["kingdoms"][key]["size"] = change_size(progress[key])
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
        entry["progress"] = replaced.get("progress", 0) if replaced else read_progress(args.root)[args.kingdom]
        events = [e for e in events if not same(e)] + [entry]
        message = "Session corrected." if replaced else "Session recorded."
    elif args.command == "ping":
        day = date.fromisoformat(args.date)
        if any(e["type"] == "ping" and abs((day - date.fromisoformat(e["date"])).days) < MIN_DAYS_BETWEEN_PINGS
               for e in events):
            message = "Ping skipped: one was already recorded this week."
        else:
            events.append({"type": "ping", "date": args.date, "seed": new_seed(), "progress": read_progress(args.root)})
            message = "Ping recorded."

    events.sort(key=lambda e: e["date"])
    result = build(args.root, events)
    keys = ("strength", "waves", "growth", "streak", "scouts", "population", "happiness", "lastChange", "done", "size")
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
