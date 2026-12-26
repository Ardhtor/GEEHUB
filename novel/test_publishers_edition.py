import unittest

from publishers_edition import apply_decisions, parse_chapters, split_paragraphs


class PublisherEditionTests(unittest.TestCase):
    def test_chapter_boundaries_and_long_paragraphs_are_preserved(self):
        source = "## Chapter I — Arrival\n\nA first paragraph.\n\nA second paragraph with more detail.\n\n## Chapter II — Return\n\nThe next movement."
        chapters = parse_chapters(source)
        self.assertEqual([item["heading"] for item in chapters], ["Chapter I — Arrival", "Chapter II — Return"])
        self.assertEqual(len(split_paragraphs(chapters[0]["body_lines"])), 2)

    def test_omission_requires_an_explicit_decision_and_is_recorded(self):
        chapters = parse_chapters("## Chapter I\n\nFirst.\n\n## Chapter II\n\nSecond.")
        included, omitted = apply_decisions(chapters, {
            "chapters": {"2": {"action": "omit", "reason": "Does not continue the first chapter."}}
        })
        self.assertEqual(len(included), 1)
        self.assertEqual(len(omitted), 1)
        self.assertEqual(omitted[0]["heading"], "Chapter I")
        self.assertEqual(omitted[0]["editorial_reason"], "Does not continue the first chapter.")

    def test_invalid_actions_are_rejected(self):
        chapters = parse_chapters("## Chapter I\n\nText.")
        with self.assertRaises(ValueError):
            apply_decisions(chapters, {"chapters": {"1": {"action": "delete"}}})


if __name__ == "__main__":
    unittest.main()
