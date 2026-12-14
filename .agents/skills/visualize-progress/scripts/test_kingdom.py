"""Run: python .agents/skills/visualize-progress/scripts/test_kingdom.py"""

from datetime import date, timedelta
from pathlib import Path
import tempfile
import unittest

from kingdom import KINGDOMS, read_motivation, replay, sync_modules


def ping(day, seed=0):
    return {"type": "ping", "date": day, "seed": seed}


def study(day, kingdom="ai", outcome="success", seed=0):
    return {"type": "session", "date": day, "kingdom": kingdom, "outcome": outcome, "seed": seed}


PINGS = [ping(d) for d in ("2027-01-04", "2027-01-11", "2027-01-18", "2027-01-25")]
SEEDS = range(300)


class Rules(unittest.TestCase):
    def test_one_missed_ping_only_brings_scouts(self):
        ai = replay(PINGS[:2])["kingdoms"]["ai"]
        self.assertEqual((ai["scouts"], ai["strength"], ai["waves"]), (True, 100, 0))

    def test_each_further_miss_does_harm_whatever_the_seed(self):
        for seed in SEEDS:
            pings = [{**p, "seed": seed + i} for i, p in enumerate(PINGS)]
            second, third = (replay(pings[:n])["kingdoms"]["ai"] for n in (3, 4))
            self.assertGreaterEqual(second["waves"], 1)
            self.assertLess(second["strength"], 100)
            self.assertLess(third["strength"], second["strength"])
            self.assertLess(third["happiness"], 60)

    def test_learning_always_helps_an_attacked_kingdom_whatever_the_seed(self):
        before = replay(PINGS)["kingdoms"]["ai"]
        for seed in SEEDS:
            for outcome in ("success", "partial"):
                k = replay(PINGS + [study("2027-01-26", outcome=outcome, seed=seed)])["kingdoms"]
                self.assertTrue(k["ai"]["waves"] < before["waves"] or k["ai"]["strength"] > before["strength"])
                self.assertGreater(k["ai"]["happiness"], before["happiness"])
                self.assertGreaterEqual(k["leadership"]["waves"], 1)

    def test_learning_never_hurts_any_kingdom(self):
        for seed in SEEDS:
            for k in replay([study("2027-01-04", seed=seed)])["kingdoms"].values():
                self.assertEqual((k["strength"], k["waves"]), (100, 0))
                self.assertGreaterEqual(k["population"], 120)
                self.assertGreaterEqual(k["happiness"], 60)

    def test_the_same_learning_can_turn_out_many_ways(self):
        def outcomes(events):
            return [replay(events(seed))["kingdoms"]["ai"] for seed in SEEDS]
        learned = outcomes(lambda s: [study("2027-01-04", seed=s)])
        self.assertEqual({k["lastChange"] for k in learned}, {"grew", "folk", "joy", "echo"})
        self.assertGreater(len({(k["growth"], k["population"], k["happiness"]) for k in learned}), 150)
        missed = outcomes(lambda s: PINGS[:2] + [ping("2027-01-18", s)])
        self.assertEqual({k["lastChange"] for k in missed}, {"attacked", "ruined", "exodus"})
        self.assertGreater(len({(k["strength"], k["foes"], k["population"]) for k in missed}), 150)

    def test_learning_counts_for_the_kingdom_it_belongs_to(self):
        for key in KINGDOMS:
            k = replay([study("2027-01-04", kingdom=key)])["kingdoms"]
            self.assertEqual([n for n in k if k[n]["streak"]], [key])

    def test_the_same_things_stay_broken_until_everything_is_repaired(self):
        pings = [{**p, "seed": 10 + i} for i, p in enumerate(PINGS)]
        for seed in SEEDS:
            k = replay(pings + [study("2027-01-26", seed=seed)])["kingdoms"]["ai"]
            self.assertEqual(k["seed"], 12)
            self.assertEqual(len(k["history"]), 4)
            latest = k["history"][0]
            self.assertEqual([latest[f] for f in ("strength", "foes", "waves", "built", "happiness")],
                             [k["strength"], k["foes"], k["waves"], k["growth"], k["happiness"]])

    def test_replaying_the_log_gives_the_same_kingdom(self):
        events = PINGS + [study("2027-01-26", seed=77)]
        self.assertEqual(replay(events), replay(events))

    def test_study_anywhere_stops_further_damage(self):
        k = replay([PINGS[0], study("2027-01-05"), *PINGS[1:3]])["kingdoms"]
        self.assertEqual(k["leadership"]["waves"], 0)

    def test_late_logged_session_repairs_history(self):
        self.assertEqual(replay(PINGS + [study("2027-01-12")])["kingdoms"]["ai"]["strength"], 100)

    def test_cramming_counts_for_less_than_steady_study(self):
        def people(days):
            return sum(replay([study(d, seed=s + i) for i, d in enumerate(days)])["kingdoms"]["ai"]["population"] for s in SEEDS)
        self.assertGreater(people(["2027-01-04", "2027-01-11", "2027-01-18"]), people(["2027-01-04", "2027-01-05", "2027-01-06"]))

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
        weeks = [study((start + timedelta(weeks=i)).isoformat(), seed=i) for i in range(120)]
        self.assertGreater(replay(weeks)["kingdoms"]["ai"]["growth"], 40)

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
            self.assertEqual(len(first), 2)
            self.assertEqual(len(replay(events)["kingdoms"]["ai"]["history"]), 2)
            (root / "01 Curricula/Leadership Syllabus.md").write_text("- [ ] **1. A.**\n", encoding="utf-8")
            sync_modules(root, events)
            self.assertFalse([e for e in events if e["kingdom"] == "leadership"])

    def test_changes_shrink_as_the_syllabus_fills_up(self):
        def at(progress):
            total = [0] * 5
            for seed in SEEDS:
                k = replay([{**p, "seed": seed, "progress": {"ai": progress}} for p in PINGS])["kingdoms"]["ai"]
                g = replay([{**study("2027-01-04", seed=seed), "progress": progress}])["kingdoms"]["ai"]
                for i, v in enumerate((100 - k["strength"], k["foes"], 120 - k["population"], g["population"] - 120,
                                       sum(c["size"] for c in g["changes"]))):
                    total[i] += v
            return total
        early, middle, late = at(0), at(.5), at(.95)
        for a, b, c in zip(early, middle, late):
            self.assertGreater(a, b)
            self.assertGreater(b, c)
            self.assertGreater(c, 0)

    def test_finished_kingdom_is_restored_and_never_deteriorates_but_still_grows(self):
        done = {"type": "complete", "date": "2027-01-25", "kingdom": "ai", "modules": 3}
        more = [ping(d) for d in ("2027-02-01", "2027-02-08", "2027-02-15")]
        k = replay(PINGS + [done] + more)["kingdoms"]
        self.assertEqual((k["ai"]["strength"], k["ai"]["waves"], k["ai"]["scouts"], k["ai"]["happiness"]), (100, 0, False, 100))
        self.assertLess(k["leadership"]["strength"], 100)
        later = replay(PINGS + [done] + more + [study("2027-02-16"), study("2027-02-17")])["kingdoms"]["ai"]
        self.assertEqual(later["growth"], 2)

    def test_completion_survives_new_topics_but_not_unticking(self):
        with tempfile.TemporaryDirectory() as folder:
            root, events = Path(folder), []
            (root / "01 Curricula").mkdir()

            def write(text):
                for _, name in KINGDOMS.values():
                    (root / "01 Curricula" / f"{name}.md").write_text(text, encoding="utf-8")
                sync_modules(root, events)
                return sum(e["type"] == "complete" for e in events)

            self.assertEqual(write("- [x] **1. A.**\n- [ ] **2. B.**\n"), 0)
            self.assertEqual(write("- [x] **1. A.**\n- [x] **2. B.**\n"), 3)
            self.assertEqual(write("- [x] **1. A.**\n- [x] **2. B.**\n- [ ] **3. C.**\n"), 3)
            self.assertEqual(write("- [x] **1. A.**\n- [ ] **2. B.**\n- [ ] **3. C.**\n"), 0)

    def test_castle_never_disappears(self):
        pings = [ping(f"2027-{m:02}-{d:02}") for m in range(1, 8) for d in (1, 8, 15, 22)]
        ai = replay(pings)["kingdoms"]["ai"]
        self.assertEqual((ai["strength"], ai["waves"]), (10, 5))


if __name__ == "__main__":
    unittest.main()
