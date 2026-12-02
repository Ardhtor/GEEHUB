"""Tests for the canonical GEEHUB event inscription path."""
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from engine import inscription


class InscriptionTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        root = Path(self.temp.name)
        self.log = root / "activity.jsonl"
        self.artifacts = root / "activity-events"
        self.index = root / "index.json"
        self.current_world = root / "current-world.json"
        self.outbox = root / "dropbox_outbox"
        self.patches = [
            patch.object(inscription, "ACTIVITY_LOG", self.log),
            patch.object(inscription, "ARTIFACT_DIR", self.artifacts),
            patch.object(inscription, "ARTIFACT_INDEX", self.index),
            patch.object(inscription, "CURRENT_WORLD", self.current_world),
            patch.object(inscription, "OUTBOX", self.outbox),
        ]
        for item in self.patches:
            item.start()

    def tearDown(self):
        for item in reversed(self.patches):
            item.stop()
        self.temp.cleanup()

    def event(self):
        return {
            "id": "dialogue-test-001",
            "at": "2026-11-08T18:00:00Z",
            "type": "UTTERANCE",
            "artifact_kind": "dialogue",
            "title": "Joey speaks",
            "body": "The room changes when he answers.",
            "utterance": "The room changes when he answers.",
            "from": "joseph",
            "to": "luke",
        }

    def test_dialogue_is_written_to_all_durable_projections(self):
        result = inscription.inscribe_event(self.event(), "unit-test")
        self.assertEqual(result["status"], "OCCURRED_AND_INSCRIBED")
        artifact = json.loads((self.artifacts / "dialogue-test-001.json").read_text())
        self.assertEqual(artifact["kind"], "dialogue")
        self.assertEqual(artifact["content"], "The room changes when he answers.")
        ledger = json.loads(self.index.read_text())
        self.assertEqual(ledger["artifacts"][0]["id"], "activity-dialogue-test-001")
        self.assertTrue((self.outbox / "dialogue-test-001.json").exists())
        self.assertEqual(len(self.log.read_text().splitlines()), 1)

    def test_generated_media_is_referenced_in_artifact_and_ledger(self):
        event = self.event()
        event.update({
            "id": "image-artifact-test-001",
            "type": "RETURN",
            "artifact_kind": "generated-image",
            "media_path": "production/generated/image-job-test-001.png",
            "media_mime": "image/png",
            "media_sha256": "a" * 64,
            "media_bytes": 1234,
            "media_width": 1028,
            "media_height": 1529,
        })
        inscription.inscribe_event(event, "unit-test")
        artifact = json.loads((self.artifacts / "image-artifact-test-001.json").read_text())
        self.assertEqual(artifact["media"]["path"], event["media_path"])
        self.assertEqual(artifact["media"]["sha256"], event["media_sha256"])
        ledger = json.loads(self.index.read_text())
        self.assertEqual(ledger["artifacts"][0]["media"]["mime"], "image/png")

    def test_media_path_outside_generated_library_is_not_projected(self):
        event = self.event()
        event.update({"media_path": "../private/photo.png", "media_mime": "image/png"})
        inscription.inscribe_event(event, "unit-test")
        artifact = json.loads((self.artifacts / "dialogue-test-001.json").read_text())
        self.assertNotIn("media", artifact)

    def test_duplicate_event_id_is_inscribed_once(self):
        inscription.inscribe_event(self.event(), "unit-test")
        inscription.inscribe_event(self.event(), "unit-test")
        self.assertEqual(len(self.log.read_text().splitlines()), 1)
        ledger = json.loads(self.index.read_text())
        self.assertEqual(len(ledger["artifacts"]), 1)

    def test_unsafe_event_id_is_rejected_before_path_write(self):
        event = self.event()
        event["id"] = "../outside"
        with self.assertRaises(ValueError):
            inscription.inscribe_event(event, "unit-test")
        self.assertFalse(self.log.exists())




    def test_current_world_projection_tracks_focus_and_location_separately(self):
        observed = self.event()
        observed.update({
            "id": "atlas-observe-001",
            "type": "OBSERVE",
            "title": "Observed Veyrthalis",
            "body": "Inspected the map and its authored passages.",
            "region_id": "veyrthalis",
            "map_scale": "WORLD",
        })
        inscription.inscribe_event(observed, "unit-test")
        state = json.loads(self.current_world.read_text(encoding="utf-8"))
        self.assertEqual(state["focus"]["target"], "veyrthalis")
        world_state = json.loads((inscription.ROOT / "hub" / "world-state.json").read_text(encoding="utf-8"))
        expected_location = world_state.get("activeEncounter", {}).get("regionId")
        self.assertEqual(state["current_location"]["id"], expected_location)
        self.assertEqual(state["current_location"]["source"], "hub/world-state.json")

        arrived = self.event()
        arrived.update({
            "id": "atlas-arrival-001",
            "type": "ARRIVAL",
            "title": "Arrived in Veyrthalis",
            "body": "The character entered the territory.",
            "region_id": "veyrthalis",
            "region_name": "Veyrthalis",
        })
        inscription.inscribe_event(arrived, "unit-test")
        state = json.loads(self.current_world.read_text(encoding="utf-8"))
        self.assertEqual(state["current_location"]["id"], "veyrthalis")
        self.assertEqual(state["current_location"]["name"], "Veyrthalis")
        self.assertEqual(state["event_count"], 2)
        self.assertEqual(len(state["history"]), 2)

        moved = self.event()
        moved.update({
            "id": "atlas-move-001",
            "type": "MOVE",
            "title": "Crossed into Northgate Library",
            "body": "The route was crossed and the new location entered.",
            "region_id": "northgate-library",
            "previous_region_id": "veyrthalis",
        })
        inscription.inscribe_event(moved, "unit-test")
        state = json.loads(self.current_world.read_text(encoding="utf-8"))
        self.assertEqual(state["current_location"]["id"], "northgate-library")
        self.assertEqual(state["event_count"], 3)

    def test_current_world_projection_replays_prior_activity_on_first_write(self):
        prior = self.event()
        prior.update({"id": "prior-world-event", "type": "ARRIVAL", "region_id": "northgate"})
        self.log.parent.mkdir(parents=True, exist_ok=True)
        self.log.write_text(json.dumps({
            **prior,
            "occurred_at": prior["at"],
            "inscription": "same-event",
            "inscription_source": "unit-test",
            "status": "OCCURRED_AND_INSCRIBED",
        }) + "\n", encoding="utf-8")
        next_event = self.event()
        next_event.update({"id": "next-world-event", "type": "OBSERVE", "section": "atlas"})
        inscription.inscribe_event(next_event, "unit-test")
        state = json.loads(self.current_world.read_text(encoding="utf-8"))
        self.assertEqual(state["event_count"], 2)
        self.assertEqual([item["id"] for item in state["history"]], ["prior-world-event", "next-world-event"])
        self.assertEqual(state["current_location"]["id"], "northgate")



    def test_current_world_projection_recovers_from_corrupt_json(self):
        prior = self.event()
        prior.update({"id": "prior-projection-event", "type": "ARRIVAL", "region_id": "northgate"})
        self.log.parent.mkdir(parents=True, exist_ok=True)
        self.log.write_text(json.dumps({
            **prior,
            "occurred_at": prior["at"],
            "inscription": "same-event",
            "inscription_source": "unit-test",
            "status": "OCCURRED_AND_INSCRIBED",
        }) + "\n", encoding="utf-8")
        self.current_world.write_text('{"partial":', encoding="utf-8")
        event = self.event()
        event.update({"id": "projection-recovery-001", "type": "OBSERVE", "section": "atlas"})
        inscription.inscribe_event(event, "unit-test")
        state = json.loads(self.current_world.read_text(encoding="utf-8"))
        self.assertEqual(state["latest_event"]["id"], "projection-recovery-001")
        self.assertEqual(state["event_count"], 2)
        self.assertEqual([item["id"] for item in state["history"]], ["prior-projection-event", "projection-recovery-001"])
        self.assertEqual(state["current_location"]["id"], "northgate")

    def test_invalid_canon_update_is_downgraded_to_observation(self):
        event = {
            "event_id": "canon-test-invalid",
            "timestamp": "2026-11-09T18:00:00Z",
            "type": "canon_update",
            "prediction": {"expected": "Luke travels alone"},
            "observation": {"happened": "Berit is already there"},
            "prediction_error": {"present": False},
            "prior_version_id": "canon-luke-014",
            "change": {
                "canon_version_id": "canon-luke-015",
                "what_changed": "Luke has a witness",
                "what_remains": "The northern road",
            },
        }
        result = inscription.inscribe(event, "unit-test")
        self.assertEqual(result["type"], "observation")
        self.assertEqual(result["downgraded_from"], "canon_update")
        self.assertTrue(result["downgrade_reasons"])
        self.assertEqual(json.loads(self.log.read_text().splitlines()[0])["type"], "observation")

    def test_valid_canon_update_is_inscribed(self):
        event = {
            "event_id": "canon-test-valid",
            "timestamp": "2026-11-09T18:00:00Z",
            "type": "canon_update",
            "prediction": {"expected": "Luke travels alone"},
            "observation": {"happened": "Berit is already there"},
            "prediction_error": {"present": True, "type": "who", "severity": "medium"},
            "prior_version_id": "canon-luke-014",
            "change": {
                "canon_version_id": "canon-luke-015",
                "what_changed": "Luke has a witness",
                "what_remains": "The northern road",
            },
            "provenance": {"author": "unit-test"},
        }
        result = inscription.inscribe(event, "unit-test")
        self.assertEqual(result["type"], "canon_update")
        self.assertEqual(result["id"], "canon-test-valid")

if __name__ == "__main__":
    unittest.main()


class SharedInteractionContractTests(InscriptionTests):
    def test_browser_and_server_accept_the_same_inscription_types(self):
        root = Path(__file__).resolve().parents[1]
        browser = (root / "engine" / "shared-interaction.js").read_text(encoding="utf-8")
        server = (root / "server" / "geehub-server.mjs").read_text(encoding="utf-8")
        import re

        browser_start = browser.find("const INSCRIBABLE_TYPES=new Set([")
        server_start = server.find("const sharedEventTypes = new Set([")
        self.assertGreaterEqual(browser_start, 0, "Browser inscription event set is missing")
        self.assertGreaterEqual(server_start, 0, "Server inscription event set is missing")
        browser_end = browser.find("]);", browser_start)
        server_end = server.find("]);", server_start)
        self.assertGreater(browser_end, browser_start)
        self.assertGreater(server_end, server_start)
        browser_types = set(re.findall(r"'([A-Z_]+)'", browser[browser_start:browser_end]))
        server_types = set(re.findall(r'"([A-Z_]+)"', server[server_start:server_end]))
        self.assertEqual(browser_types, server_types)





    def test_hub_and_atlas_controls_are_connected_to_the_recorder(self):
        root = Path(__file__).resolve().parents[1]
        index = (root / "index.html").read_text(encoding="utf-8")
        maps_html = (root / "worldspace" / "maps.html").read_text(encoding="utf-8")
        maps_js = (root / "worldspace" / "maps.js").read_text(encoding="utf-8")
        recorder = (root / "engine" / "user-response-loop.js").read_text(encoding="utf-8")
        interaction = (root / "engine" / "shared-interaction.js").read_text(encoding="utf-8")
        self.assertIn("user-response-loop.js", index)
        self.assertIn("shared-interaction.js", maps_html)
        self.assertIn("recordMapAction('OBSERVE'", maps_js)
        self.assertIn("recordMapAction('NAVIGATE'", maps_js)
        self.assertIn("recordMapAction('ACTION'", maps_js)
        self.assertIn("document.addEventListener('click'", recorder)
        self.assertIn("IntersectionObserver", recorder)
        self.assertIn("type:'USER_FOCUS'", recorder)
        self.assertIn("interactionSequence!==sequence", recorder)
        self.assertIn("document.addEventListener('change'", recorder)
        self.assertNotIn("el.value", recorder)
        self.assertIn("'LOCAL ONLY'", interaction)
        self.assertIn("'INSCRIBED'", interaction)
        self.assertIn("geehub:inscription-result',render", interaction)

    def test_character_observation_and_ambulation_use_shared_event_types(self):
        root = Path(__file__).resolve().parents[1]
        world_engine = (root / "engine" / "world-autonomy.js").read_text(encoding="utf-8")
        self.assertIn("type === 'ATMOSPHERE' ? 'OBSERVE'", world_engine)
        self.assertIn("type === 'CROSSING' ? 'MOVE'", world_engine)
        self.assertIn("type === 'ARRIVAL' ? 'ARRIVAL'", world_engine)
        self.assertIn("region_id:", world_engine)
        self.assertIn("previous_region_id:", world_engine)
        self.assertIn("character-observation-prose", world_engine)
        self.assertIn("character-movement-prose", world_engine)
        self.assertIn("character-arrival-prose", world_engine)

    def test_observation_movement_writing_and_action_events_are_durable(self):
        for event_type in ("OBSERVE", "MOVE", "WRITE", "DECISION", "ACTION", "USER_ACTION", "USER_FOCUS", "USER_POST", "WORLD_RESPONSE"):
            with self.subTest(event_type=event_type):
                event = self.event()
                event.update({
                    "id": "interaction-" + event_type.lower(),
                    "type": event_type,
                    "title": event_type.title(),
                    "body": "A recorded " + event_type.lower() + " event.",
                })
                result = inscription.inscribe_event(event, "shared-interaction-test")
                self.assertEqual(result["status"], "OCCURRED_AND_INSCRIBED")
                saved = json.loads((self.artifacts / (event["id"] + ".json")).read_text(encoding="utf-8"))
                self.assertEqual(saved["lineage"]["event"]["type"], event_type)
