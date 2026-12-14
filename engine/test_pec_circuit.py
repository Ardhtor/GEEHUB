import unittest
from unittest.mock import patch

from pec_circuit import (Athlete, ChestProfile, Practice, inscribe_competition, inscribe_practice, judge, practise, score_athlete)


class PectoralCircuitTests(unittest.TestCase):
    def test_weights_sum_to_one_hundred_and_score_is_out_of_one_hundred(self):
        athlete = Athlete("a", "A", profile=ChestProfile(**{k: 10 for k in (
            "mass", "shape", "projection", "upper_fullness", "lower_sweep",
            "symmetry", "conditioning", "presentation"
        )}))
        self.assertEqual(score_athlete(athlete)["total"], 100.0)

    def test_practice_advances_focused_skill_and_visible_quality(self):
        athlete = Athlete("a", "A")
        before = athlete.profile.mass
        result = practise(athlete, Practice("mass", 8, 9, 10))
        self.assertGreater(result["skill_after"], result["skill_before"])
        self.assertGreater(athlete.profile.mass, before)
        self.assertEqual(athlete.sessions, 1)
        self.assertEqual(athlete.skill["shape"], 0.0)

    def test_skill_gain_diminishes_near_mastery(self):
        novice = Athlete("n", "Novice")
        expert = Athlete("e", "Expert", skill={"mass": 90})
        session = Practice("mass", 10, 10, 10)
        novice_gain = practise(novice, session)["gain"]
        expert_gain = practise(expert, session)["gain"]
        self.assertGreater(novice_gain, expert_gain)

    def test_judging_ranks_divisions_and_awards_specialist_titles(self):
        broad = Athlete("b", "Broad", "open", ChestProfile(9, 9, 8, 9, 8, 8, 8, 8))
        sculpted = Athlete("s", "Sculpted", "open", ChestProfile(7, 10, 9, 8, 9, 10, 9, 9))
        novice = Athlete("n", "Newcomer", "novice", ChestProfile(5, 5, 5, 5, 5, 6, 6, 5))
        result = judge([broad, sculpted, novice])
        self.assertEqual(len(result["rankings"]["open"]), 2)
        self.assertEqual(result["rankings"]["novice"][0]["athlete_id"], "n")
        self.assertEqual(result["criterion_titles"]["shape"]["athlete_id"], "s")
        self.assertIn(result["overall_champion"]["athlete_id"], {"b", "s"})

    def test_ties_resolve_deterministically_by_id(self):
        first = Athlete("z", "Zed")
        second = Athlete("a", "Ace")
        result = judge([first, second])
        self.assertEqual(result["overall_champion"]["athlete_id"], "a")

    def test_invalid_ratings_and_duplicate_ids_are_rejected(self):
        with self.assertRaises(ValueError):
            ChestProfile(mass=11)
        with self.assertRaises(ValueError):
            judge([Athlete("same", "One"), Athlete("same", "Two")])


    @patch("pec_circuit._inscribe")
    def test_practice_is_written_as_a_tractus_training_event(self, inscribe):
        inscribe.side_effect = lambda event, source: event
        athlete = Athlete("a", "A")
        result = inscribe_practice(
            athlete, Practice("shape", 8, 9, 10),
            event_id="practice-001", occurred_at="2026-12-14T16:00:00Z"
        )
        self.assertEqual(result["event"]["type"], "TRAINING")
        self.assertEqual(result["event"]["skill_focus"], "shape")
        self.assertEqual(result["event"]["inscription_source"] if "inscription_source" in result["event"] else "pec-circuit", "pec-circuit")
        self.assertEqual(inscribe.call_args.args[1], "pec-circuit")

    @patch("pec_circuit._inscribe", side_effect=OSError("ledger unavailable"))
    def test_failed_inscription_rolls_back_in_memory_practice(self, inscribe):
        athlete = Athlete("a", "A")
        before = (dict(athlete.skill), athlete.profile.as_dict(), athlete.sessions)
        with self.assertRaises(OSError):
            inscribe_practice(
                athlete, Practice("mass", 8, 9, 10),
                event_id="practice-fail", occurred_at="2026-12-14T16:00:00Z"
            )
        self.assertEqual(athlete.skill, before[0])
        self.assertEqual(athlete.profile.as_dict(), before[1])
        self.assertEqual(athlete.sessions, before[2])

    @patch("pec_circuit._inscribe")
    def test_competition_result_is_inscribed_with_all_rankings(self, inscribe):
        inscribe.side_effect = lambda event, source: event
        result = inscribe_competition(
            [Athlete("a", "A"), Athlete("b", "B")],
            event_id="event-001", occurred_at="2026-12-14T16:00:00Z"
        )
        self.assertEqual(result["event"]["type"], "COMPETITION")
        self.assertIn("rankings", result["event"]["competition"])


if __name__ == "__main__":
    unittest.main()
