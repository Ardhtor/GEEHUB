#!/usr/bin/env python3
"""Tests for the shared cross-engine physique-reference registry."""
from __future__ import annotations

import sys
import unittest
from pathlib import Path

ENGINE_DIR = Path(__file__).resolve().parent
if str(ENGINE_DIR) not in sys.path:
    sys.path.insert(0, str(ENGINE_DIR))

from physique_reference_library import (
    build_physique_reference_context,
    list_physique_reference_assets,
    load_physique_reference_library,
    load_masculine_appeal_model,
    resolve_physique_references,
)


class PhysiqueReferenceLibraryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.registry = load_physique_reference_library()

    def test_masculine_appeal_model_is_the_central_design_objective(self):
        model = load_masculine_appeal_model()
        self.assertEqual(model["priority"], "centerpiece")
        dimension_ids = {item["id"] for item in model["dimensions"]}
        self.assertTrue({"face", "physique", "bearing", "movement", "presence", "appeal"}.issubset(dimension_ids))
        pectorals = next(item for item in model["dimensions"] if item["id"] == "physique")["pectorals"]
        anatomy_ids = {part["id"] for part in pectorals["anatomicalStructure"]}
        self.assertTrue({"clavicular-head", "sternocostal-head", "lower-costal-fullness", "lateral-pec-insertion", "sternal-cleavage"}.issubset(anatomy_ids))

    def test_registry_has_unique_source_ids(self):
        ids = [reference["id"] for reference in self.registry["references"]]
        self.assertGreaterEqual(len(ids), 11)
        self.assertEqual(len(ids), len(set(ids)))
        self.assertTrue(all(reference["assetRecords"] for reference in self.registry["references"]))

    def test_resolves_multiple_references_in_registry_order(self):
        selected = resolve_physique_references(
            self.registry, ["derek-lunsford", "pete-hartin"]
        )
        self.assertEqual(
            [reference["id"] for reference in selected],
            ["pete-hartin", "derek-lunsford"],
        )

    def test_unknown_reference_is_not_silently_ignored(self):
        with self.assertRaises(KeyError):
            resolve_physique_references(self.registry, ["not-a-real-reference"])

    def test_context_carries_source_links_and_asset_provenance(self):
        context = build_physique_reference_context(self.registry, ["pete-hartin"])
        self.assertEqual(len(context), 1)
        self.assertEqual(context[0]["id"], "pete-hartin")
        self.assertTrue(context[0]["sourceLinks"])
        self.assertTrue(context[0]["assetRecords"])
        self.assertTrue(context[0]["assetRecords"][0]["url"])
        self.assertEqual(context[0]["assetRecords"][0]["reviewStatus"], "indexed-not-visually-reviewed")

    def test_asset_listing_keeps_reference_lineage(self):
        assets = list_physique_reference_assets(self.registry, "pete-hartin")
        self.assertTrue(assets)
        self.assertTrue(all(asset["referenceId"] == "pete-hartin" for asset in assets))


if __name__ == "__main__":
    unittest.main()
