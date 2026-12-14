"""Tests for the replayable Tractus place-activity projection."""
import json
import tempfile
import unittest
from pathlib import Path

from engine.place_activity_projection import apply_projection


class PlaceActivityProjectionTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        root = Path(self.temp.name)
        self.source = root / "activity.jsonl"
        self.output = root / "projections" / "place-activity.json"

    def tearDown(self):
        self.temp.cleanup()

    def append(self, event):
        with self.source.open("a", encoding="utf-8") as handle:
            handle.write(json.dumps(event, sort_keys=True) + "\n")

    def read(self):
        return json.loads(self.output.read_text(encoding="utf-8"))

    def test_incremental_run_and_replay_are_idempotent(self):
        self.append({
            "id": "arrival-001", "type": "ARRIVAL", "region_id": "northgate",
            "occurred_at": "2026-12-13T10:00:00Z", "title": "At Northgate",
            "actor": "luke", "body": "Luke enters the quad.",
        })
        first = apply_projection(self.source, self.output)
        second = apply_projection(self.source, self.output)
        self.assertEqual(first["new_projected_events"], 1)
        self.assertEqual(second["new_projected_events"], 0)
        data = self.read()
        self.assertEqual(len(data["events"]), 1)
        self.assertEqual(data["places"]["northgate"]["event_count"], 1)

    def test_incremental_append_updates_place_summary(self):
        self.append({"id": "e1", "region_id": "northgate", "title": "First"})
        apply_projection(self.source, self.output)
        self.append({"id": "e2", "region_id": "northgate", "title": "Second"})
        self.append({"id": "e3", "place_id": "dining-hall", "title": "Supper"})
        result = apply_projection(self.source, self.output)
        data = self.read()
        self.assertEqual(result["new_projected_events"], 2)
        self.assertEqual(data["places"]["northgate"]["event_count"], 2)
        self.assertEqual(data["places"]["northgate"]["latest_event_id"], "e2")
        self.assertEqual(data["places"]["dining-hall"]["latest_title"], "Supper")

    def test_rebuild_matches_incremental_projection(self):
        self.append({"id": "e1", "region_id": "northgate", "title": "First"})
        self.append({"id": "e2", "region_id": "library", "title": "Second"})
        apply_projection(self.source, self.output)
        incremental = self.read()
        apply_projection(self.source, self.output, rebuild=True)
        rebuilt = self.read()
        self.assertEqual(incremental, rebuilt)

    def test_duplicate_id_with_different_content_fails(self):
        self.append({"id": "same", "region_id": "northgate", "title": "First"})
        apply_projection(self.source, self.output)
        self.append({"id": "same", "region_id": "northgate", "title": "Altered"})
        with self.assertRaisesRegex(ValueError, "Conflicting duplicate"):
            apply_projection(self.source, self.output)

    def test_rewritten_source_prefix_requires_rebuild(self):
        self.append({"id": "e1", "region_id": "northgate", "title": "First"})
        apply_projection(self.source, self.output)
        self.source.write_text(
            json.dumps({"id": "different", "region_id": "northgate"}) + "\n",
            encoding="utf-8",
        )
        with self.assertRaisesRegex(ValueError, "history changed"):
            apply_projection(self.source, self.output)
        apply_projection(self.source, self.output, rebuild=True)
        self.assertEqual(self.read()["events"][0]["event_id"], "different")

    def test_non_place_events_advance_cursor_without_creating_place(self):
        self.append({"id": "focus-001", "type": "OBSERVE", "section": "atlas"})
        result = apply_projection(self.source, self.output)
        self.assertEqual(result["new_projected_events"], 0)
        self.assertEqual(result["processed_source_events"], 1)
        self.assertEqual(result["total_projected_events"], 0)
        data = self.read()
        self.assertEqual(data["cursor"]["line"], 1)
        self.assertEqual(data["places"], {})

    def test_malformed_source_does_not_advance_saved_cursor(self):
        self.append({"id": "e1", "region_id": "northgate"})
        apply_projection(self.source, self.output)
        self.append("{not-json")
        with self.assertRaisesRegex(ValueError, "line 2"):
            apply_projection(self.source, self.output)
        self.assertEqual(self.read()["cursor"]["line"], 1)

    def test_unterminated_final_line_is_rejected(self):
        self.source.write_text('{"id":"partial","region_id":"northgate"}', encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "unterminated final line"):
            apply_projection(self.source, self.output)
        self.assertFalse(self.output.exists())

    def test_recent_event_windows_are_bounded_and_keep_latest_place_activity(self):
        for index in range(510):
            self.append({
                "id": "event-%03d" % index,
                "region_id": "northgate",
                "title": "Event %03d" % index,
                "occurred_at": "2026-12-13T10:00:00Z",
            })
        result = apply_projection(self.source, self.output)
        data = self.read()
        self.assertEqual(result["total_projected_events"], 510)
        self.assertEqual(len(data["events"]), 500)
        self.assertEqual(data["events"][-1]["event_id"], "event-509")
        place = data["places"]["northgate"]
        self.assertEqual(place["event_count"], 510)
        self.assertEqual(len(place["recent_events"]), 8)
        self.assertEqual(place["recent_events"][-1]["event_id"], "event-509")
        self.assertEqual(place["latest_event_id"], "event-509")


if __name__ == "__main__":
    unittest.main()
