"""Static checks for Growth Study 001 V4.

This validates the structured study contract only. It does not import bpy,
execute Blender, inspect meshes, or certify visual quality.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SPEC = ROOT / "SCENE_SPEC_V4.json"

data = json.loads(SPEC.read_text(encoding="utf-8"))

assert data["project"] == "GEEHUB Growth Study 001"
assert data["version"] == 4
assert data["status"]["blender_execution"] == "not_run"
assert data["status"]["visual_acceptance"] == "pending"

stages = data["inherits"]["growth_stages"]
assert [stage["name"] for stage in stages] == ["REST", "WARM", "BUILD", "MAX"]
assert [stage["value"] for stage in stages] == [0.0, 0.28, 0.62, 1.0]

views = {view["name"] for view in data["comparison_views"]}
assert {"FRONT", "SIDE", "REAR", "THREE_QUARTER", "ANATOMY_DETAILS"} <= views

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

assert len(data["acceptance_gates"]) == 8
assert "no Blender execution or render inspection is claimed by this specification" in (
    " ".join(data["provenance"]["limitations"])
)

print("PASS: V4 anatomy study specification is valid.")
print("NOTE: Blender execution, mesh deformation, rendering, and visual acceptance remain untested.")
