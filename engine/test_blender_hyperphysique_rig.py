#!/usr/bin/env python3
"""Blender-runtime regression tests for the HyperPhysique rig.

Run:
  blender --background --python engine/test_blender_hyperphysique_rig.py
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

try:
    import bpy
except ModuleNotFoundError:
    # This suite is discovered by the repository's plain-Python tests too;
    # Blender itself runs the same file in the dedicated rig workflow.
    import unittest
    raise unittest.SkipTest("Requires Blender's bundled Python runtime.")

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from engine import blender_hyperphysique_rig as rig_module  # noqa: E402


def close_vector(actual, expected, label):
    for axis, (got, want) in enumerate(zip(actual, expected)):
        assert math.isclose(got, want, rel_tol=1e-5, abs_tol=1e-6), (
            f"{label} axis {axis}: expected {want}, got {got}"
        )


def make_mesh(name, scale):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    bpy.context.view_layer.update()
    return obj


def main():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    assert rig_module.bone_for_object("Hand -1") == "hand.L"
    assert rig_module.bone_for_object("Hand 1") == "hand.R"
    assert rig_module.bone_for_object("Foot -1") == "foot.L"
    assert rig_module.bone_for_object("Calf 1") == "shin.R"
    assert rig_module.bone_for_object("Quadriceps -1") == "thigh.L"
    assert rig_module.bone_for_object("Abdominal definition 0 -1") == "chest"
    assert rig_module.bone_for_object("Glute -1") == "root"
    assert rig_module.bone_for_object("Neck") == "neck"
    assert rig_module.bone_for_object("Shorts hem 1") == "root"

    rig = rig_module.make_armature()
    for side in ("L", "R"):
        assert "hand_ik." + side in rig.data.bones
        assert "foot_ik." + side in rig.data.bones
        assert rig.pose.bones["forearm." + side].constraints.get("Arm IK " + side)
        assert rig.pose.bones["shin." + side].constraints.get("Leg IK " + side)
    controls = rig_module.add_growth_controls(rig)
    assert set(controls) == {"overall_growth", "shoulder_breadth", "chest_mass", "arm_mass", "leg_mass", "back_mass", "core_mass", "neck_mass", "glute_mass"}
    assert all(key in rig.data for key in controls)
    assert not any(key in rig for key in controls)

    rig_module.drive_overall_growth(rig)
    rig.data["overall_growth"] = 1.25

    deltoid = make_mesh("Deltoid -1", (0.19, 0.17, 0.205))
    rig_module.attach_to_bone(deltoid, rig, "upper_arm.L")
    assert deltoid.parent == rig and deltoid.parent_type == "BONE"
    assert deltoid.parent_bone == "upper_arm.L"
    shoulder_base = tuple(deltoid.scale)
    rig_module.drive_growth(deltoid, rig, "shoulder_breadth", axes=(0,))
    rig.data["shoulder_breadth"] = 1.5

    biceps = make_mesh("Biceps -1", (0.135, 0.13, 0.245))
    rig_module.attach_to_bone(biceps, rig, "upper_arm.L")
    arm_base = tuple(biceps.scale)
    rig_module.drive_growth(biceps, rig, "arm_mass")
    rig.data["arm_mass"] = 1.8

    bpy.context.scene.frame_set(bpy.context.scene.frame_current)
    bpy.context.view_layer.update()
    depsgraph = bpy.context.evaluated_depsgraph_get()
    shoulder_eval = deltoid.evaluated_get(depsgraph)
    arm_eval = biceps.evaluated_get(depsgraph)
    shoulder_actual = tuple(shoulder_eval.matrix_basis.to_scale())
    arm_actual = tuple(arm_eval.matrix_basis.to_scale())
    for obj in (deltoid, biceps):
        for curve in obj.animation_data.drivers:
            assert curve.driver.is_valid, f"Invalid growth driver on {obj.name}"

    rig_eval = rig.evaluated_get(depsgraph)
    close_vector(tuple(rig_eval.scale), (1.25, 1.25, 1.25),
                 "Overall growth must scale the armature")
    close_vector(
        shoulder_actual,
        (shoulder_base[0] * 1.5, shoulder_base[1], shoulder_base[2]),
        "Shoulder breadth must preserve depth and height",
    )
    close_vector(
        arm_actual,
        tuple(value * 1.8 for value in arm_base),
        "Arm growth must multiply, not replace, authored dimensions",
    )

    print("HYPERPHYSIQUE_RIG_TESTS=PASS")
    print("BONES=%d" % len(rig.data.bones))
    print("IK_CONTROLS=4")
    print("CONTROLS=%s" % sorted(controls))
    print("SHOULDER_BASE=%s" % (shoulder_base,))
    print("ARM_BASE=%s" % (arm_base,))


if __name__ == "__main__":
    main()
