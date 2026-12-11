import unittest

from tractus_engine import extract_heading_section, int_to_roman, next_manuscript_heading, roman_to_int


class RomanNumeralTests(unittest.TestCase):
    def test_chapter_seventy_three(self):
        self.assertEqual(int_to_roman(73), "LXXIII")
        self.assertEqual(roman_to_int("LXXIII"), 73)

    def test_subtractive_forms(self):
        for number, numeral in ((4, "IV"), (9, "IX"), (40, "XL"), (90, "XC"), (400, "CD"), (900, "CM")):
            with self.subTest(number=number):
                self.assertEqual(int_to_roman(number), numeral)
                self.assertEqual(roman_to_int(numeral), number)

    def test_round_trip(self):
        for number in (1, 12, 49, 73, 99, 2026):
            with self.subTest(number=number):
                self.assertEqual(roman_to_int(int_to_roman(number)), number)

    def test_book_v_heading_follows_actual_latest_chapter(self):
        existing = "# The Things We Make of It\n\n## Chapter LXXI — Illud Tempus\n"
        self.assertEqual(
            next_manuscript_heading("novel/BOOK_V_THE_THINGS_WE_MAKE_OF_IT.md", "Chapter I: The Morning", existing),
            "Chapter LXXII — The Morning",
        )

    def test_book_i_heading_keeps_colon_style(self):
        existing = "## Chapter LXXII: The Door Left Open\n"
        self.assertEqual(
            next_manuscript_heading("novel/BOOK_I_CONTINUATION_03.md", "A New Room", existing),
            "Chapter LXXIII: A New Room",
        )

    def test_manifest_section_extraction_stops_before_next_major_section(self):
        manifest = "### Book V\nCurrent endpoint.\n\n### Post-book cycles\nOther material.\n"
        self.assertEqual(extract_heading_section(manifest, "### Book V"), "### Book V\nCurrent endpoint.")


if __name__ == "__main__":
    unittest.main()
