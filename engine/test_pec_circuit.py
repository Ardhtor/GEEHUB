import unittest

from pec_circuit import Athlete, ChestProfile, Practice, judge, practise, score_athlete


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


if __name__ == "__main__":
    unittest.main()
