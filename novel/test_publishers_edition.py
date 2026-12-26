import unittest

from publishers_edition import (
    apply_decisions,
    paper_snapshot_to_markdown,
    parse_chapters,
    split_paragraphs,
)


class PublisherEditionTests(unittest.TestCase):
    def test_chapter_boundaries_and_long_paragraphs_are_preserved(self):
        source = "## Chapter I — Arrival\n\nA first paragraph.\n\nA second paragraph with more detail.\n\n## Chapter II — Return\n\nThe next movement."
        chapters = parse_chapters(source)
        self.assertEqual([item["heading"] for item in chapters], ["Chapter I — Arrival", "Chapter II — Return"])
        self.assertEqual(len(split_paragraphs(chapters[0]["body_lines"])), 2)

    def test_paper_snapshot_preserves_paragraphs_and_section_provenance(self):
        snapshot = {
            "docId": "id:example",
            "revision": "12",
            "sections": [{"id": "chapter-a", "displayPath": "/Book/Chapter A"}],
            "sectionLines": [
                {"sectionId": "chapter-a", "sectionLine": 0, "markdown": "## Chapter A"},
                {"sectionId": "chapter-a", "sectionLine": 1, "markdown": "First developed paragraph."},
                {"sectionId": "chapter-a", "sectionLine": 2, "markdown": ""},
                {"sectionId": "chapter-a", "sectionLine": 3, "markdown": "Second developed paragraph."},
            ],
        }
        markdown, provenance = paper_snapshot_to_markdown(snapshot)
        chapters = parse_chapters(markdown)
        self.assertEqual(len(split_paragraphs(chapters[0]["body_lines"])), 2)
        self.assertEqual(provenance[0]["section_id"], "chapter-a")
        self.assertEqual(provenance[0]["source_revision"], "12")

    def test_omitting_parent_also_omits_nested_sections(self):
        chapters = [
            {"heading": "Book", "section_id": "book", "display_path": "/Book"},
            {"heading": "Chapter I", "section_id": "chapter-1", "display_path": "/Book/Chapter I"},
            {"heading": "Other Book", "section_id": "other", "display_path": "/Other Book"},
        ]
        included, omitted, review = apply_decisions(chapters, {
            "chapters": {
                "book": {"action": "omit", "reason": "Separate narrative."},
                "other": {"action": "include"},
            }
        })
        self.assertEqual([item["heading"] for item in included], ["Other Book"])
        self.assertEqual([item["heading"] for item in omitted], ["Book", "Chapter I"])
        self.assertEqual(review, [])

    def test_unreviewed_sections_are_not_exported(self):
        chapters = parse_chapters("## Chapter I\n\nFirst.\n\n## Chapter II\n\nSecond.")
        included, omitted, review = apply_decisions(chapters, {
            "chapters": {"1": {"action": "include"}}
        })
        self.assertEqual([item["heading"] for item in included], ["Chapter I"])
        self.assertEqual([item["heading"] for item in review], ["Chapter II"])
        self.assertEqual(omitted, [])

    def test_omission_requires_an_explicit_decision_and_is_recorded(self):
        chapters = parse_chapters("## Chapter I\n\nFirst.\n\n## Chapter II\n\nSecond.")
        included, omitted, review = apply_decisions(chapters, {
            "chapters": {
                "1": {"action": "include"},
                "2": {"action": "omit", "reason": "Does not continue the first chapter."},
            }
        })
        self.assertEqual(len(included), 1)
        self.assertEqual(len(omitted), 1)
        self.assertEqual(omitted[0]["heading"], "Chapter II")
        self.assertEqual(omitted[0]["editorial_reason"], "Does not continue the first chapter.")
        self.assertEqual(review, [])

    def test_invalid_actions_are_rejected(self):
        chapters = parse_chapters("## Chapter I\n\nText.")
        with self.assertRaises(ValueError):
            apply_decisions(chapters, {"chapters": {"1": {"action": "delete"}}})


if __name__ == "__main__":
    unittest.main()
