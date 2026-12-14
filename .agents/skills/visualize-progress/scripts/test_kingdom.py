"""Run: python .agents/skills/visualize-progress/scripts/test_kingdom.py"""

from datetime import date, timedelta
from pathlib import Path
import tempfile
import unittest

from kingdom import KINGDOMS, read_motivation, replay, sync_modules


def ping(day):
    return {"type": "ping", "date": day}


def study(day, kingdom="ai", outcome="success"):
    return {"type": "session", "date": day, "kingdom": kingdom, "outcome": outcome}


PINGS = [ping(d) for d in ("2027-01-04", "2027-01-11", "2027-01-18", "2027-01-25")]


class Rules(unittest.TestCase):
    def test_one_missed_ping_only_brings_scouts(self):
        ai = replay(PINGS[:2])["kingdoms"]["ai"]
        self.assertEqual((ai["scouts"], ai["strength"], ai["waves"]), (True, 100, 0))

    def test_second_miss_attacks_and_third_is_worse(self):
        self.assertEqual([(k["strength"], k["waves"]) for k in (
            replay(PINGS[:3])["kingdoms"]["ai"], replay(PINGS)["kingdoms"]["ai"])], [(85, 1), (70, 2)])

    def test_study_repels_and_repairs_only_its_own_kingdom(self):
        k = replay(PINGS + [study("2027-01-26")])["kingdoms"]
        self.assertEqual((k["ai"]["waves"], k["ai"]["repelled"], k["ai"]["strength"]), (0, 2, 100))
        self.assertEqual((k["leadership"]["waves"], k["leadership"]["strength"]), (2, 70))

    def test_study_anywhere_stops_further_damage(self):
        k = replay([PINGS[0], study("2027-01-05"), *PINGS[1:3]])["kingdoms"]
        self.assertEqual(k["leadership"]["waves"], 0)

    def test_late_logged_session_repairs_history(self):
        self.assertEqual(replay(PINGS + [study("2027-01-12")])["kingdoms"]["ai"]["strength"], 100)

    def test_growth_needs_a_streak_and_is_capped_weekly(self):
        days = ["2027-01-04", "2027-01-05", "2027-01-06", "2027-01-07"]
        self.assertEqual(replay([study(days[0])])["kingdoms"]["ai"]["growth"], 0)
        self.assertEqual(replay([study(d) for d in days])["kingdoms"]["ai"]["growth"], 1)
        self.assertEqual(replay([study(d) for d in days + ["2027-01-12"]])["kingdoms"]["ai"]["growth"], 2)

    def test_partial_session_defends_but_breaks_the_streak(self):
        ai = replay(PINGS + [study("2027-01-26", outcome="partial")])["kingdoms"]["ai"]
        self.assertEqual((ai["waves"], ai["streak"], ai["growth"]), (0, 0, 0))

    def test_population_and_happiness_follow_progress(self):
        calm, grown, hit = (replay(e)["kingdoms"]["ai"] for e in (
            [], [study("2027-01-04"), study("2027-01-05")], PINGS))
        self.assertGreater(grown["population"], calm["population"])
        self.assertLess(hit["population"], calm["population"])
        self.assertGreater(grown["happiness"], calm["happiness"])
        self.assertLess(hit["happiness"], calm["happiness"])

    def test_motivation_moves_happiness_where_it_belongs(self):
        low = {"date": "2027-01-04", "end": 1, "kingdom": "ai"}
        k = replay([], [low])["kingdoms"]
        self.assertEqual((k["ai"]["happiness"], k["leadership"]["happiness"]), (40, 60))
        self.assertEqual(replay([], [{**low, "end": 5, "kingdom": None}])["kingdoms"]["leadership"]["happiness"], 73)

    def test_reads_motivation_log(self):
        with tempfile.TemporaryDirectory() as folder:
            log = Path(folder) / "00 Home/Motivation Log.md"
            log.parent.mkdir()
            log.write_text("> ### 2020-01-01 · example\n> - **Motivation:** 2 → 4\n## Entries\n"
                           "### 2027-01-05 · [[Lab]]\n\n- **Motivation:** 2 → 4\n- **Rose:** x\n"
                           "### 2027-01-04 · a walk\n\n- **Motivation:** 3\n", encoding="utf-8")
            self.assertEqual(read_motivation(Path(folder), [{"note": "Lab", "kingdom": "ai"}]), [
                {"date": "2027-01-04", "end": 3, "kingdom": None}, {"date": "2027-01-05", "end": 4, "kingdom": "ai"}])

    def test_growth_has_no_limit(self):
        start = date(2027, 1, 4)
        weeks = [study((start + timedelta(weeks=i)).isoformat()) for i in range(61)]
        self.assertEqual(replay(weeks)["kingdoms"]["ai"]["growth"], 60)

    def test_modules_follow_the_syllabus_as_it_changes(self):
        with tempfile.TemporaryDirectory() as folder:
            root, events = Path(folder), []
            (root / "01 Curricula").mkdir()
            for _, name in KINGDOMS.values():
                (root / "01 Curricula" / f"{name}.md").write_text("- [x] **1. A.**\n- [x] **2. B.**\n- [ ] **3. C.**\n", encoding="utf-8")
            sync_modules(root, events)
            first = [e for e in events if e["kingdom"] == "ai"]
            sync_modules(root, events)
            self.assertEqual([e for e in events if e["kingdom"] == "ai"], first)
            self.assertEqual(replay(events)["kingdoms"]["ai"]["growth"], 2)
            (root / "01 Curricula/Leadership Syllabus.md").write_text("- [ ] **1. A.**\n", encoding="utf-8")
            sync_modules(root, events)
            self.assertFalse([e for e in events if e["kingdom"] == "leadership"])

    def test_castle_never_disappears(self):
        pings = [ping(f"2027-{m:02}-{d:02}") for m in range(1, 8) for d in (1, 8, 15, 22)]
        ai = replay(pings)["kingdoms"]["ai"]
        self.assertEqual((ai["strength"], ai["waves"]), (10, 5))


if __name__ == "__main__":
    unittest.main()
