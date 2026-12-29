#!/usr/bin/env python3
"""Add a reusable pose-and-growth control rig to a GEEHUB Blender character.

Run:
  blender --background --python engine/blender_hyperphysique_rig.py -- \
    --blend production/generated/blender/JOB/scene.blend \
    --output production/generated/blender/JOB/rigged_character.blend

This first-pass rig is designed for the articulated-part character produced by
blender_image_generator.py. It creates a pose armature, bone-parents the
corresponding body parts while preserving their world transforms, and adds
animatable growth controls to the armature data block.
"""
from __future__ import annotations
import argparse
from pathlib import Path
import sys
import bpy
from mathutils import Vector

def arguments():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument("--blend", required=True, help="Existing character .blend file")
    p.add_argument("--output", required=True, help="Destination rigged .blend file")
    return p.parse_args(argv)

# Bone endpoints use the generator's approximately 2.2-unit standing figure.
BONES = {
    "root": ((0, 0, .60), (0, 0, 1.05), None),
    "spine": ((0, 0, .78), (0, 0, 1.48), "root"),
    "chest": ((0, 0, 1.35), (0, 0, 1.68), "spine"),
    "neck": ((0, 0, 1.66), (0, 0, 1.84), "chest"),
    "head": ((0, 0, 1.84), (0, 0, 2.20), "neck"),
    "upper_arm.L": ((-.36, 0, 1.48), (-.62, 0, 1.12), "chest"),
    "forearm.L": ((-.62, 0, 1.12), (-.60, 0, .52), "upper_arm.L"),
    "hand.L": ((-.60, 0, .52), (-.60, 0, .34), "forearm.L"),
    "upper_arm.R": ((.36, 0, 1.48), (.62, 0, 1.12), "chest"),
    "forearm.R": ((.62, 0, 1.12), (.60, 0, .52), "upper_arm.R"),
    "hand.R": ((.60, 0, .52), (.60, 0, .34), "forearm.R"),
    "thigh.L": ((-.16, 0, .62), (-.18, 0, .25), "root"),
    "shin.L": ((-.18, 0, .25), (-.18, 0, .06), "thigh.L"),
    "foot.L": ((-.18, 0, .06), (-.18, -.20, .04), "shin.L"),
    "thigh.R": ((.16, 0, .62), (.18, 0, .25), "root"),
    "shin.R": ((.18, 0, .25), (.18, 0, .06), "thigh.R"),
    "foot.R": ((.18, 0, .06), (.18, -.20, .04), "shin.R"),
    # Non-deforming end controls make limb posing accessible through IK.
    "hand_ik.L": ((-.60, 0, .52), (-.60, 0, .72), "root"),
    "hand_ik.R": ((.60, 0, .52), (.60, 0, .72), "root"),
    "foot_ik.L": ((-.18, -.20, .04), (-.18, -.20, .24), "root"),
    "foot_ik.R": ((.18, -.20, .04), (.18, -.20, .24), "root"),
}

def object_center(obj):
    """Return an object's world-space bounding-box center."""
    corners = [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
    return sum(corners, Vector()) / len(corners)


def derive_bones(scene):
    """Fit the skeleton to explicit generator anchors, with mesh-center fallback."""
    meshes = [obj for obj in scene.objects if obj.type == "MESH"]
    anchors = {
        obj.name[len("HP_ANCHOR "):].lower(): obj
        for obj in scene.objects if obj.name.startswith("HP_ANCHOR ")
    }

    def point(name, prefixes=None, side=None, fallback=None):
        anchor_name = (name + (" " + side if side else "")).lower()
        if anchor_name in anchors:
            return anchors[anchor_name].location.copy()
        if prefixes is not None:
            prefixes = (prefixes,) if isinstance(prefixes, str) else prefixes
            matches = [
                obj for obj in meshes
                if obj.name.lower().startswith(tuple(p.lower() for p in prefixes))
                and (side is None or side_suffix(obj.name) == side)
            ]
            if matches:
                return sum((object_center(obj) for obj in matches), Vector()) / len(matches)
        if fallback is None:
            raise ValueError("Cannot derive rig landmark: %s (%s)" % (name, side))
        return Vector(fallback)

    pelvis = point("pelvis", "Glute", fallback=(0, 0, .53))
    torso = point("torso", "Torso /", fallback=(0, 0, 1.12))
    upper_chest = point("chest", "Upper chest", fallback=(0, 0, 1.49))
    neck = point("neck", "Neck", fallback=(0, 0, 1.76))
    head = point("head", "Head /", fallback=(0, 0, 2.04))
    head_obj = next((o for o in meshes if o.name.lower().startswith("head /")), None)
    head_radius = max((head_obj.dimensions.z * .5) if head_obj else .20, .08)
    layout = {
        "root": (tuple(pelvis), tuple(torso), None),
        "spine": (tuple(pelvis), tuple(upper_chest), "root"),
        "chest": (tuple(upper_chest), tuple(neck), "spine"),
        "neck": (tuple(neck), tuple(head), "chest"),
        "head": (tuple(head), tuple(head + Vector((0, 0, head_radius * 1.8))), "neck"),
    }
    for side, sign in (("L", -1), ("R", 1)):
        shoulder = point("shoulder", "Deltoid", side, (sign * .43, 0, 1.47))
        elbow = point("elbow", "Upper arm", side, (sign * .56, 0, .91))
        wrist = point("wrist", "Forearm", side, (sign * .59, 0, .47))
        hand = point("hand", "Hand", side, (sign * .60, 0, .39))
        hip = point("hip", "Glute", side, (sign * .15, 0, .53))
        knee = point("knee", "Thigh", side, (sign * .18, 0, .24))
        ankle = point("ankle", "Calf", side, (sign * .18, 0, .055))
        foot = point("foot", "Foot", side, (sign * .18, -.10, .035))
        layout.update({
            "upper_arm." + side: (tuple(shoulder), tuple(elbow), "chest"),
            "forearm." + side: (tuple(elbow), tuple(wrist), "upper_arm." + side),
            "hand." + side: (tuple(wrist), tuple(hand), "forearm." + side),
            "thigh." + side: (tuple(hip), tuple(knee), "root"),
            "shin." + side: (tuple(knee), tuple(ankle), "thigh." + side),
            "foot." + side: (tuple(ankle), tuple(foot), "shin." + side),
            "hand_ik." + side: (tuple(hand), tuple(hand + Vector((0, 0, .18))), "root"),
            "foot_ik." + side: (tuple(foot), tuple(foot + Vector((0, 0, .18))), "root"),
        })
    return layout

def make_armature(bone_layout=None):
    bone_layout = bone_layout or BONES
    bpy.ops.object.select_all(action="DESELECT")
    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
    rig = bpy.context.object
    rig.name = "HyperPhysique_RIG"
    rig.data.name = "HyperPhysique_Skeleton"
    root = rig.data.edit_bones[0]
    root.name = "root"
    root.head, root.tail = bone_layout["root"][0], bone_layout["root"][1]
    for name, (head, tail, parent) in bone_layout.items():
        if name == "root":
            continue
        bone = rig.data.edit_bones.new(name)
        bone.head, bone.tail = head, tail
        if parent:
            bone.parent = rig.data.edit_bones[parent]
            bone.use_connect = False
        if name.endswith("_ik"):
            bone.use_deform = False
    bpy.ops.object.mode_set(mode="OBJECT")
    rig.show_in_front = True
    rig.data.display_type = "OCTAHEDRAL"

    # Hand and foot targets let users pose the limbs by moving one control.
    for side in ("L", "R"):
        arm_ik = rig.pose.bones["forearm." + side].constraints.new("IK")
        arm_ik.name = "Arm IK " + side
        arm_ik.target = rig
        arm_ik.subtarget = "hand_ik." + side
        arm_ik.chain_count = 2
        arm_ik.use_stretch = False

        leg_ik = rig.pose.bones["shin." + side].constraints.new("IK")
        leg_ik.name = "Leg IK " + side
        leg_ik.target = rig
        leg_ik.subtarget = "foot_ik." + side
        leg_ik.chain_count = 2
        leg_ik.use_stretch = False
    return rig

def side_suffix(name):
    lower = name.lower().strip()
    if lower.endswith("-1"): return "L"
    if lower.endswith("1"): return "R"
    return None

def bone_for_object(name):
    n = name.lower()
    side = side_suffix(name)
    if n.startswith(("head", "hair")): return "head"
    if n.startswith("neck"): return "neck"
    if n.startswith(("upper arm", "biceps", "triceps", "deltoid")):
        return ("upper_arm." + side) if side else "chest"
    if n.startswith("hand"):
        return ("hand." + side) if side else "chest"
    if n.startswith("forearm"):
        return ("forearm." + side) if side else "chest"
    if n.startswith("foot"):
        return ("foot." + side) if side else "root"
    if n.startswith(("calf", "shin")):
        return ("shin." + side) if side else "root"
    if n.startswith(("thigh", "quadriceps")):
        return ("thigh." + side) if side else "root"
    if n.startswith(("pectoral", "upper chest", "lat", "abdominal", "abdominal definition")):
        return "chest"
    if n.startswith("torso"): return "spine"
    if n.startswith(("glute", "shorts", "waistband")): return "root"
    return None

def attach_to_bone(obj, rig, bone_name):
    world = obj.matrix_world.copy()
    obj.parent = rig
    obj.parent_type = "BONE"
    obj.parent_bone = bone_name
    obj.matrix_world = world

def add_growth_controls(rig):
    controls = {
        "overall_growth": (1.0, .8, 2.6, "Global physique scale"),
        "shoulder_breadth": (1.0, .75, 2.2, "Shoulder and deltoid breadth"),
        "chest_mass": (1.0, .75, 2.4, "Pectoral and upper-chest mass"),
        "arm_mass": (1.0, .75, 2.5, "Upper-arm and forearm mass"),
        "leg_mass": (1.0, .75, 2.2, "Thigh and calf mass"),
        "back_mass": (1.0, .75, 2.3, "Lat and upper-back mass"),
        "core_mass": (1.0, .75, 2.2, "Torso and abdominal mass"),
        "neck_mass": (1.0, .75, 2.0, "Neck thickness"),
        "glute_mass": (1.0, .75, 2.2, "Glute mass"),
    }
    for key, (default, low, high, description) in controls.items():
        rig[key] = default
        rig.id_properties_ui(key).update(
            default=default, min=low, max=high, description=description)
    rig.data["rig_version"] = "1.5"
    rig.data["rig_notes"] = "Growth controls live on the armature object so Blender drivers can target them. Move hand_ik and foot_ik pose bones to pose limbs. Version 1.3 adds core, neck, and glute controls. Version 1.4 derived landmarks from mesh bounds; version 1.5 prefers explicit anatomical anchors emitted by the generator."
    return controls

def drive_growth(obj, rig, control, axes=(0, 1, 2)):
    # Drivers replace scale values, so multiply the authored neutral scale
    # rather than overwriting it with the slider value.
    for axis in axes:
        base_scale = float(obj.scale[axis])
        curve = obj.driver_add("scale", axis)
        driver = curve.driver
        driver.type = "SCRIPTED"
        var = driver.variables.new()
        var.name = "growth"
        var.type = "SINGLE_PROP"
        var.targets[0].id = rig
        var.targets[0].data_path = '["%s"]' % control
        driver.expression = "(%.9g) * growth" % base_scale

def drive_overall_growth(rig):
    # The global control scales the armature and its bone-parented parts once.
    for axis in range(3):
        curve = rig.driver_add("scale", axis)
        driver = curve.driver
        driver.type = "SCRIPTED"
        variable = driver.variables.new()
        variable.name = "growth"
        variable.type = "SINGLE_PROP"
        variable.targets[0].id = rig
        variable.targets[0].data_path = '["overall_growth"]'
        driver.expression = "growth"

def main():
    args = arguments()
    source = Path(args.blend).resolve()
    destination = Path(args.output).resolve()
    if not source.is_file():
        raise FileNotFoundError("Input .blend not found: %s" % source)
    bpy.ops.wm.open_mainfile(filepath=str(source))
    bone_layout = derive_bones(bpy.context.scene)
    rig = make_armature(bone_layout)
    add_growth_controls(rig)

    attached = []
    skipped = []
    for obj in list(bpy.context.scene.objects):
        if obj == rig or obj.type != "MESH":
            continue
        bone_name = bone_for_object(obj.name)
        if bone_name and bone_name in rig.data.bones:
            attach_to_bone(obj, rig, bone_name)
            attached.append(obj.name)
        else:
            skipped.append(obj.name)

    # Growth groups are intentionally explicit and inspectable.
    groups = {
        "shoulder_breadth": (("deltoid",), (0,)),
        "chest_mass": (("pectoral", "upper chest"), (0, 1, 2)),
        "arm_mass": (("upper arm", "biceps", "triceps", "forearm"), (0, 1, 2)),
        "leg_mass": (("thigh", "quadriceps", "calf"), (0, 1, 2)),
        "back_mass": (("lat",), (0, 1, 2)),
        "core_mass": (("torso", "abdominal"), (0, 1, 2)),
        "neck_mass": (("neck",), (0, 1, 2)),
        "glute_mass": (("glute",), (0, 1, 2)),
    }
    for control, (prefixes, axes) in groups.items():
        for obj in bpy.context.scene.objects:
            if obj.type == "MESH" and obj.name.lower().startswith(prefixes):
                drive_growth(obj, rig, control, axes=axes)

    drive_overall_growth(rig)

    destination.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    rig.select_set(True)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.wm.save_as_mainfile(filepath=str(destination))
    print("HYPERPHYSIQUE_RIG_RESULT=" + str({
        "status": "RIGGED_REVIEW_REQUIRED",
        "rig": rig.name,
        "bones": len(rig.data.bones),
        "bone_fit": "EXPLICIT_ANATOMICAL_ANCHORS_WITH_FALLBACKS",
        "anatomical_anchors": sum(1 for obj in bpy.context.scene.objects if obj.name.startswith("HP_ANCHOR ")),
        "attached_meshes": len(attached),
        "skipped_meshes": skipped,
        "growth_controls": [key for key in rig.keys() if key in ("overall_growth", "shoulder_breadth", "chest_mass", "arm_mass", "leg_mass", "back_mass", "core_mass", "neck_mass", "glute_mass")],
        "output": str(destination),
    }))

if __name__ == "__main__":
    main()
