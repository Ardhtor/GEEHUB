#!/usr/bin/env python3
"""Validate the canonical axial-hex layer without changing world data."""
from __future__ import annotations

import json
import math
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent
WORLD_PATH = ROOT / "spatial-world.json"


def load_world() -> dict:
    return json.loads(WORLD_PATH.read_text(encoding="utf-8"))


def hex_distance(a: dict, b: dict) -> int:
    dq = int(a["q"]) - int(b["q"])
    dr = int(a["r"]) - int(b["r"])
    return max(abs(dq), abs(dr), abs(dq + dr))


class HexSpatialWorldTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.world = load_world()
        cls.regions = cls.world["regions"]
        cls.by_id = {region["id"]: region for region in cls.regions}
        cls.grid = cls.world["hexGrid"]

    def test_every_region_has_a_unique_integer_axial_cell(self) -> None:
        cells = []
        for region in self.regions:
            self.assertIn("hex", region, region["id"])
            self.assertIs(type(region["hex"]["q"]), int, region["id"])
            self.assertIs(type(region["hex"]["r"]), int, region["id"])
            cells.append((region["hex"]["q"], region["hex"]["r"]))
        self.assertEqual(len(cells), len(set(cells)))

    def test_hex_grid_declares_six_unit_directions(self) -> None:
        directions = self.grid["directions"]
        self.assertEqual(len(directions), 6)
        self.assertEqual(
            {hex_distance({"q": 0, "r": 0}, direction) for direction in directions},
            {1},
        )
        self.assertEqual(
            {(d["q"], d["r"]) for d in directions},
            {(-d["q"], -d["r"]) for d in directions},
        )

    def test_authored_routes_reference_known_regions(self) -> None:
        for start, end in self.world["routes"]:
            self.assertIn(start, self.by_id)
            self.assertIn(end, self.by_id)
            self.assertNotEqual(start, end)

    def test_legacy_normalized_anchors_are_retained(self) -> None:
        for region in self.regions:
            self.assertTrue(math.isfinite(region["x"]))
            self.assertTrue(math.isfinite(region["y"]))
            self.assertGreaterEqual(region["x"], 0)
            self.assertLessEqual(region["x"], 100)
            self.assertGreaterEqual(region["y"], 0)
            self.assertLessEqual(region["y"], 100)

    def test_hex_projection_is_declared_and_compatible(self) -> None:
        self.assertEqual(self.grid["layout"], "pointy-top")
        self.assertEqual(self.grid["coordinateSystem"], "axial")
        self.assertEqual(self.grid["cellSize"], 6)
        self.assertIn("semantic connections", self.grid["adjacencyRule"])
        self.assertIn("unchanged", self.grid["compatibility"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
