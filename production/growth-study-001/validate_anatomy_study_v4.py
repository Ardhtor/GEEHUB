"""Static checks for Growth Study 001 V4.

This compiles the generator source without importing Blender. It does not execute
bpy, evaluate the rig, render images, or certify visual quality.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SPEC = ROOT / "SCENE_SPEC_V4.json"
GENERATOR = ROOT / "geehub_growth_study_v4.py"

data = json.loads(SPEC.read_text(encoding="utf-8"))
source = GENERATOR.read_text(encoding="utf-8")
compile(source, str(GENERATOR), "exec")

assert data["project"] == "GEEHUB Growth Study 001"
assert data["version"] == 4
assert data["status"]["blender_execution"] == "not_run"
assert data["status"]["visual_acceptance"] == "pending"

stages = data["inherits"]["growth_stages"]
assert [stage["name"] for stage in stages] == ["REST", "WARM", "BUILD", "MAX"]
assert [stage["value"] for stage in stages] == [0.0, 0.28, 0.62, 1.0]

views = {view["name"] for view in data["comparison_views"]}
expected_views = {"FRONT", "SIDE", "REAR", "THREE_QUARTER", "ANATOMY_DETAILS"}
assert expected_views <= views

required_landmarks = {
    "shoulder_breadth", "ribcage_breadth", "waist_breadth",
    "pelvic_breadth", "chest_projection", "lat_width",
    "quadriceps_sweep", "hamstring_depth", "calf_volume",
    "hand_scale", "foot_scale",
}
assert required_landmarks <= set(data["proportion_landmarks"])

rules = data["growth_rules"]
assert rules["regional_volume_change"] is True
assert rules["uniform_mesh_scaling_as_default"] is False
assert rules["preserve_skeleton_and_identity"] is True
assert rules["separate_pose_camera_lighting_material_from_growth"] is True

for required in (
    "def build_anatomy_cameras():",
    "def render_anatomy_matrix(cameras):",
    '"CAM_V4_FRONT"',
    '"CAM_V4_SIDE"',
    '"CAM_V4_REAR"',
    '"CAM_V4_THREE_QUARTER"',
    '"CAM_V4_ANATOMY_DETAIL"',
    '"V4_RENDER_MANIFEST.json"',
    "scene.frame_set(frame)",
    "bpy.ops.render.render(write_still=True)",
):
    assert required in source, f"Missing generator feature: {required}"

assert len(data["acceptance_gates"]) == 8
print("PASS: V4 JSON specification is valid.")
print("PASS: V4 Blender generator passes Python syntax compilation.")
print("PASS: generator defines five comparison cameras and four-stage render matrix.")
print("NOTE: Blender execution, mesh deformation, rendering, and visual acceptance remain untested.")
