"""Blender-side smoke test for GEEHUB regional transformation controls.

Run with:
  blender --background --factory-startup --python engine/video/tests/test_regional_growth_blender.py
"""
import os
import sys
import unittest

import bpy

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from engine.video.rigged_character import build_rigged_character


class RegionalGrowthRigTest(unittest.TestCase):
    def setUp(self):
        bpy.ops.object.select_all(action="SELECT")
        bpy.ops.object.delete(use_global=False)

    def test_region_profile_creates_independent_bone_curves(self):
        keyframes = [
            {"frame": 1, "regions": {
                "chest": 0.0, "shoulders": 0.0, "back": 0.0,
                "arms": 0.0, "quadriceps": 0.0, "lower_body": 0.0,
            }},
            {"frame": 48, "regions": {
                "chest": 0.9, "shoulders": 0.25, "back": 0.4,
                "arms": 0.3, "quadriceps": 0.8, "lower_body": 0.6,
            }},
            {"frame": 96, "regions": {
                "chest": 1.0, "shoulders": 0.7, "back": 0.75,
                "arms": 0.65, "quadriceps": 1.0, "lower_body": 0.85,
            }},
        ]
        mesh, rig = build_rigged_character(
            name="Regional Growth Test",
            animate=True,
            start_frame=1,
            end_frame=96,
            growth_ceiling=1.6,
            growth_keyframes=keyframes,
        )
        self.assertIsNotNone(mesh)
        self.assertIsNotNone(rig.animation_data)
        action = rig.animation_data.action
        paths = {curve.data_path for curve in action.fcurves}
        expected = {
            'pose.bones["chest"].scale',
            'pose.bones["clavicle.L"].scale',
            'pose.bones["spine"].scale',
            'pose.bones["upper_arm.L"].scale',
            'pose.bones["thigh.L"].scale',
            'pose.bones["shin.L"].scale',
        }
        self.assertTrue(expected.issubset(paths), "Missing regional bone animation curves")
        for curve in action.fcurves:
            self.assertGreaterEqual(len(curve.keyframe_points), 3)
        self.assertEqual(bpy.context.scene.frame_end, 96)


if __name__ == "__main__":
    unittest.main()
