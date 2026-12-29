"""Static source checks for the GEEHUB procedural Blender builder.

Run with ordinary CPython. This validates Python syntax and expected rig/action
structure; it does not import bpy or claim Blender runtime validation.
"""
from __future__ import annotations

import ast
from pathlib import Path

SCRIPT = Path(__file__).with_name("geehub_growth_study_v2.py")
source = SCRIPT.read_text(encoding="utf-8")
compile(source, str(SCRIPT), "exec")
tree = ast.parse(source, filename=str(SCRIPT))

functions = {
    node.name
    for node in tree.body
    if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef))
}
required_functions = {
    "build_rig",
    "build_ik_control_objects",
    "add_limb_ik_constraints",
    "build_video6_pose_action",
    "animate_run_away",
    "animate_growth",
    "build_appendage_digits",
    "save_and_render",
    "main",
}
missing = sorted(required_functions - functions)
if missing:
    raise SystemExit(f"Missing required builders: {missing}")

required_source_tokens = (
    'f"CTRL_{label}.{side}"',
    '("Hand_IK", f"hand_{side}"',
    '("Elbow_Pole", f"pole_{side}"',
    'f"CTRL_Foot_IK.{side}"',
    'f"CTRL_Knee_Pole.{side}"',
    "arm_ik",
    "leg_ik",
    "VIDEO6_POSE — reference matched hand targets",
    "RUN_AWAY — turn, gait, and retreat",
    "APPENDAGE_DIGITS — replaceable geometry",
    "CAM_Video6",
    "AUTO_CLAMPED",
    "ik.use_location = True",
    "ik.use_rotation = False",
    "VIDEO6_POSE_STUDY",
    "Video6 Torso Reset",
    "Video6 Toe Reset",
)
missing_tokens = [token for token in required_source_tokens if token not in source]
if missing_tokens:
    raise SystemExit(f"Missing required rig/action tokens: {missing_tokens}")

# Growth must cover the major connected silhouette transitions, not only the
# long limb bones. This checks declared driver coverage, not the resulting
# deformation; Blender pose/render review remains a separate validation gate.
gain_assignment = next(
    node for node in tree.body
    if isinstance(node, ast.Assign)
    and any(isinstance(target, ast.Name) and target.id == "GROWTH_GAINS"
            for target in node.targets)
)
growth_gains = ast.literal_eval(gain_assignment.value)
required_growth_bones = {
    "spine", "pelvis", "neck",
    "clavicle.L", "clavicle.R",
    "upper_arm.L", "upper_arm.R",
    "forearm.L", "forearm.R",
    "thigh.L", "thigh.R",
    "calf.L", "calf.R",
}
missing_growth_bones = sorted(required_growth_bones - growth_gains.keys())
if missing_growth_bones:
    raise SystemExit(
        f"Growth driver coverage is missing bones: {missing_growth_bones}"
    )
invalid_gains = {
    name: gain for name, gain in growth_gains.items()
    if not isinstance(gain, (int, float)) or not 0.0 < gain <= 0.5
}
if invalid_gains:
    raise SystemExit(f"Growth gains must be numeric and within (0, 0.5]: {invalid_gains}")

growth_loop = next(
    (node for node in ast.walk(tree)
     if isinstance(node, ast.For)
     and isinstance(node.target, ast.Tuple)
     and len(node.target.elts) == 2
     and isinstance(node.target.elts[0], ast.Name)
     and node.target.elts[0].id == "bone_name"
     and isinstance(node.target.elts[1], ast.Name)
     and node.target.elts[1].id == "gain"),
    None,
)
if growth_loop is None:
    raise SystemExit("Growth gains are not iterated as bone drivers.")

main = next(
    node for node in tree.body
    if isinstance(node, ast.FunctionDef) and node.name == "main"
)
main_calls = {
    node.func.id
    for node in ast.walk(main)
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name)
}
required_calls = {
    "build_rig",
    "build_character",
    "animate_growth",
    "animate_run_away",
    "build_video6_pose_action",
}
if not required_calls.issubset(main_calls):
    raise SystemExit(
        f"main() does not call all build stages: {sorted(required_calls - main_calls)}"
    )

print(f"PASS: {SCRIPT.name} compiles; rig/action stages and growth-driver coverage are present.")
print("NOTE: Blender evaluation, pole angles, joint deformation, and render checks are separate.")
