"""Unified, armature-driven adult humanoid blockout for GEEHUB.

This is the next geometry layer beyond the original separate-ellipsoid blocking
mesh: metaball anatomy is fused into one smooth surface, then bound to a
deformable skeleton with distance-based normalized weights. It is deliberately
a neutral production base; approved character meshes can replace it later.
Run inside Blender's Python environment.
"""
from __future__ import annotations

import math
import json
import os
import sys
from pathlib import Path
from mathutils import Vector
import bpy

ENGINE_ROOT = Path(__file__).resolve().parents[1]
if str(ENGINE_ROOT) not in sys.path:
    sys.path.insert(0, str(ENGINE_ROOT))
from physique_reference_library import (
    load_physique_reference_library, build_physique_reference_context,
    load_masculine_appeal_model,
)


def _mat(name, color, roughness=0.48, subsurface=0.0):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1.0)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    if "Subsurface Weight" in bsdf.inputs:
        bsdf.inputs["Subsurface Weight"].default_value = subsurface
    return mat


def _segment_distance(point, start, end):
    axis = end - start
    denom = axis.length_squared
    if denom < 1e-10:
        return (point - start).length
    t = max(0.0, min(1.0, (point - start).dot(axis) / denom))
    return (point - (start + axis * t)).length


def _add_blob(meta, name, center, radius, scale):
    element = meta.elements.new()
    element.co = center
    element.radius = radius
    element.size_x, element.size_y, element.size_z = scale


def _anatomy_surface(name="GEEHUB / unified humanoid"):
    meta = bpy.data.metaballs.new(name + " / fused anatomy")
    meta.resolution = 0.06
    meta.render_resolution = 0.032
    meta.threshold = 0.62
    obj = bpy.data.objects.new(name + " / fused mesh", meta)
    bpy.context.collection.objects.link(obj)

    # Coordinates are in metres, Z-up, with the subject facing -Y.
    blobs = [
        ("pelvis", (0, 0, 1.02), .60, (.78, .54, .62)),
        ("abdomen", (0, 0, 1.62), .57, (.68, .48, .86)),
        ("chest", (0, -.015, 2.28), .72, (1.00, .54, .65)),
        ("neck", (0, 0, 2.91), .32, (.32, .32, .52)),
        ("head", (0, 0, 3.38), .39, (.43, .40, .57)),
    ]
    for name_, center, radius, scale in blobs:
        _add_blob(meta, name_, center, radius, scale)

    # Fused muscle masses give the unified surface recognizable bodybuilding anatomy.
    # These remain one connected skin mesh; no detached muscle balloons are used.
    _add_blob(meta, "trapezius", (0, .055, 2.76), .34, (.92, .66, .52))
    for side in (-1, 1):
        tag = "L" if side < 0 else "R"
        # Pectoralis major is built from connected anatomical heads, not one
        # spherical insert: clavicular shelf, sternocostal body, lower
        # costal fullness and lateral convergence into the anterior deltoid.
        _add_blob(meta, "pec.clavicular." + tag, (side * .31, -.205, 2.48), .245, (.96, .68, .62))
        _add_blob(meta, "pec.sternocostal." + tag, (side * .365, -.255, 2.285), .335, (.88, .70, .78))
        _add_blob(meta, "pec.lower_costal." + tag, (side * .355, -.215, 2.105), .255, (.94, .70, .66))
        _add_blob(meta, "pec.lateral_insertion." + tag, (side * .615, -.155, 2.315), .235, (.88, .72, .90))
        _add_blob(meta, "shoulder." + tag, (side * .78, 0, 2.60), .43, (.78, .66, .70))
        _add_blob(meta, "upperarm." + tag, (side * .96, 0, 2.13), .32, (.55, .52, 1.35))
        _add_blob(meta, "biceps." + tag, (side * .99, -.12, 2.10), .255, (.78, .68, 1.34))
        _add_blob(meta, "triceps." + tag, (side * 1.00, .135, 2.08), .25, (.78, .72, 1.38))
        _add_blob(meta, "elbow." + tag, (side * 1.04, 0, 1.72), .22, (.72, .68, .72))
        _add_blob(meta, "forearm." + tag, (side * 1.10, -.015, 1.34), .27, (.58, .52, 1.35))
        _add_blob(meta, "forearm.mass." + tag, (side * 1.105, -.07, 1.45), .20, (.76, .66, 1.24))
        _add_blob(meta, "lat." + tag, (side * .53, .055, 2.08), .31, (.88, .78, 1.30))
        _add_blob(meta, "back." + tag, (side * .31, .18, 2.12), .30, (.90, .72, 1.10))
        _add_blob(meta, "hand." + tag, (side * 1.13, -.04, .94), .19, (.60, .48, .88))
        _add_blob(meta, "glute." + tag, (side * .30, .095, .92), .31, (.92, .82, .78))
        _add_blob(meta, "thigh." + tag, (side * .34, 0, .60), .43, (.78, .72, 1.62))
        _add_blob(meta, "quadriceps." + tag, (side * .35, -.19, .60), .32, (.84, .76, 1.42))
        _add_blob(meta, "hamstring." + tag, (side * .35, .15, .48), .30, (.84, .76, 1.38))
        _add_blob(meta, "knee." + tag, (side * .36, 0, .08), .24, (.78, .72, .78))
        _add_blob(meta, "calf." + tag, (side * .37, .01, -.46), .30, (.60, .62, 1.42))
        _add_blob(meta, "calf.mass." + tag, (side * .37, -.055, -.43), .24, (.78, .78, 1.34))
        _add_blob(meta, "ankle." + tag, (side * .38, -.01, -.91), .16, (.62, .62, .76))
        _add_blob(meta, "foot." + tag, (side * .38, -.20, -1.02), .20, (.66, 1.55, .48))

    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    mesh = bpy.context.object
    mesh.name = name + " / unified skin"
    for poly in mesh.data.polygons:
        poly.use_smooth = True
    smooth = mesh.modifiers.new("Surface relaxation", "SMOOTH")
    smooth.factor = 1.25
    smooth.iterations = 3
    sub = mesh.modifiers.new("Production subdivision", "SUBSURF")
    sub.levels = 1
    sub.render_levels = 2
    mesh.data.materials.append(_mat("GEEHUB / living skin", (.36, .23, .18), .42, .055))
    return mesh


def _bone_specs():
    specs = {
        "root": ((0, 0, .95), (0, 0, 1.10), None),
        "pelvis": ((0, 0, 1.10), (0, 0, 1.55), "root"),
        "spine": ((0, 0, 1.45), (0, 0, 2.18), "pelvis"),
        "chest": ((0, 0, 2.18), (0, 0, 2.65), "spine"),
        "neck": ((0, 0, 2.65), (0, 0, 3.08), "chest"),
        "head": ((0, 0, 3.08), (0, 0, 3.72), "neck"),
    }
    for side, tag in ((-1, "L"), (1, "R")):
        specs["clavicle." + tag] = ((0, 0, 2.58), (side * .78, 0, 2.60), "chest")
        specs["pectorals." + tag] = ((side * .10, -.16, 2.43), (side * .68, -.12, 2.28), "chest")
        specs["upper_arm." + tag] = ((side * .78, 0, 2.60), (side * 1.04, 0, 1.76), "clavicle." + tag)
        specs["forearm." + tag] = ((side * 1.04, 0, 1.76), (side * 1.13, 0, 1.08), "upper_arm." + tag)
        specs["hand." + tag] = ((side * 1.13, 0, 1.08), (side * 1.13, -.08, .78), "forearm." + tag)
        specs["thigh." + tag] = ((side * .28, 0, 1.10), (side * .36, 0, .08), "pelvis")
        specs["shin." + tag] = ((side * .36, 0, .08), (side * .38, 0, -.91), "thigh." + tag)
        specs["foot." + tag] = ((side * .38, 0, -.91), (side * .38, -.38, -1.02), "shin." + tag)
    return specs


def _make_armature(mesh, name):
    specs = _bone_specs()
    arm_data = bpy.data.armatures.new(name + " / skeleton")
    rig = bpy.data.objects.new(name + " / rig", arm_data)
    bpy.context.collection.objects.link(rig)
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bones = {}
    for bone_name, (head, tail, parent_name) in specs.items():
        bone = arm_data.edit_bones.new(bone_name)
        bone.head, bone.tail = head, tail
        bone.use_deform = bone_name != "root"
        bones[bone_name] = bone
    for bone_name, (_, _, parent_name) in specs.items():
        if parent_name:
            bones[bone_name].parent = bones[parent_name]
            bones[bone_name].use_connect = False
    bpy.ops.object.mode_set(mode="OBJECT")

    groups = {bone_name: mesh.vertex_groups.new(name=bone_name)
              for bone_name, (_, _, _) in specs.items() if bone_name != "root"}
    deform_segments = {
        key: (Vector(head), Vector(tail))
        for key, (head, tail, _) in specs.items() if key != "root"
    }
    # Smoothly blend each vertex across its three nearest bone segments.
    for vertex in mesh.data.vertices:
        distances = sorted(
            ((max(.035, _segment_distance(vertex.co, a, b)), key)
             for key, (a, b) in deform_segments.items())
        )[:3]
        raw = [(key, 1.0 / (distance ** 3.2)) for distance, key in distances]
        total = sum(weight for _, weight in raw)
        for key, weight in raw:
            groups[key].add([vertex.index], weight / total, "REPLACE")

    modifier = mesh.modifiers.new("Deformation / GEEHUB skeleton", "ARMATURE")
    modifier.object = rig
    modifier.use_deform_preserve_volume = True
    mesh.parent = rig
    return rig


def _regional_bone_intensities(regions):
    """Translate semantic body-region values (0..1) into deform-bone weights."""
    region_bones = {
        "chest": ("chest", "pectorals.L", "pectorals.R"),
        "pectorals": ("pectorals.L", "pectorals.R"),
        "shoulders": ("clavicle.L", "clavicle.R"),
        "back": ("spine", "chest"),
        "arms": ("upper_arm.L", "upper_arm.R", "forearm.L", "forearm.R"),
        "quadriceps": ("thigh.L", "thigh.R"),
        "lower_body": ("thigh.L", "thigh.R", "shin.L", "shin.R"),
        "torso": ("pelvis", "spine", "chest"),
        "whole_body": (
            "pelvis", "spine", "chest", "clavicle.L", "clavicle.R",
            "upper_arm.L", "upper_arm.R", "forearm.L", "forearm.R",
            "thigh.L", "thigh.R", "shin.L", "shin.R",
        ),
    }
    if not isinstance(regions, dict):
        raise TypeError("regions must be a mapping of region names to intensities")
    result = {}
    for region, intensity in regions.items():
        if region not in region_bones:
            raise ValueError("Unknown growth region: " + str(region))
        if isinstance(intensity, bool):
            raise TypeError("Growth intensity must be a finite number, not bool")
        value = float(intensity)
        if not math.isfinite(value) or value < 0.0 or value > 1.0:
            raise ValueError("Growth intensity for %s must be finite and within 0..1" % region)
        for bone_name in region_bones[region]:
            result[bone_name] = max(result.get(bone_name, 0.0), value)
    return result


def _validated_growth_keyframes(keyframes, start_frame, end_frame):
    """Validate a complete, strictly ordered regional animation profile."""
    if not isinstance(keyframes, (list, tuple)) or len(keyframes) < 2:
        raise ValueError("growth_keyframes requires at least two entries")
    validated = []
    previous_frame = None
    for index, item in enumerate(keyframes):
        if not isinstance(item, dict) or "frame" not in item or "regions" not in item:
            raise TypeError("Each growth keyframe needs frame and regions fields")
        raw_frame = item["frame"]
        if isinstance(raw_frame, bool) or not isinstance(raw_frame, int):
            raise TypeError("Growth keyframe frame must be an integer")
        frame = raw_frame
        if frame < start_frame or frame > end_frame:
            raise ValueError("Growth keyframe %d is outside the configured frame range" % index)
        if previous_frame is not None and frame <= previous_frame:
            raise ValueError("Growth keyframe frames must be strictly increasing")
        _regional_bone_intensities(item["regions"])
        validated.append((frame, item["regions"]))
        previous_frame = frame
    return validated


def _key_regional_growth(rig, scene, frame, regions, ceiling):
    """Key independent region growth on the bones that drive those regions."""
    intensities = _regional_bone_intensities(regions)
    for bone_name, intensity in intensities.items():
        bone = rig.pose.bones.get(bone_name)
        if bone is None:
            continue
        factor = 1.0 + (ceiling - 1.0) * intensity
        bone.scale = (factor, factor, factor)
        bone.keyframe_insert(data_path="scale", frame=frame)


def build_rigged_character(name="GEEHUB / rigged base", animate=False,
                           start_frame=1, end_frame=120, growth_ceiling=1.22,
                           growth_keyframes=None, regional_growth=None,
                           reference_ids=None):
    """Create and return (unified_mesh, armature); safe to call in a clean scene.

    growth_ceiling is the maximum regional scale factor, clamped to 1.0–1.8.
    growth_keyframes accepts [{"frame": int, "regions": {name: 0..1}}].
    Region names: chest, pectorals, shoulders, back, arms, quadriceps, lower_body,
    torso, whole_body. Unspecified regions stay at their neutral scale.
    regional_growth supplies a single final intensity map when no keyframe
    sequence is provided. The legacy no-profile animation expands all regions
    together, but no longer scales the entire torso as one undifferentiated unit.

    reference_ids selects source records from the shared registry (or from
    GEEHUB_PHYSIQUE_REFERENCE_IDS). The records are attached as inspectable
    Blender metadata. This does not download or image-condition source media,
    and does not alter prototype geometry by itself.
    """
    if reference_ids is None:
        reference_ids = os.environ.get("GEEHUB_PHYSIQUE_REFERENCE_IDS", "")
    registry = load_physique_reference_library()
    reference_context = build_physique_reference_context(registry, reference_ids)
    appeal_model = load_masculine_appeal_model()
    appeal_json = json.dumps(appeal_model, ensure_ascii=False, separators=(",", ":"))
    selected_ids = [reference["id"] for reference in reference_context]
    context_json = json.dumps(reference_context, ensure_ascii=False, separators=(",", ":"))
    mesh = _anatomy_surface(name)
    rig = _make_armature(mesh, name)
    for obj in (mesh, rig):
        obj["physique_reference_registry"] = "characters/PHYSIQUE_REFERENCE_SOURCES.json"
        obj["physique_reference_ids"] = json.dumps(selected_ids)
        obj["physique_reference_context"] = context_json
        obj["physique_reference_media_loaded"] = False
        obj["physique_reference_review_required"] = any(
            reference.get("reviewStatus") != "visually-reviewed" for reference in reference_context
        )
        obj["masculine_appeal_model"] = "characters/MASCULINE_APPEAL_MODEL.json"
        obj["masculine_appeal_priority"] = appeal_model.get("priority", "centerpiece")
        obj["masculine_appeal_context"] = appeal_json
    scene = bpy.context.scene
    scene["physique_reference_registry"] = "characters/PHYSIQUE_REFERENCE_SOURCES.json"
    scene["physique_reference_ids"] = json.dumps(selected_ids)
    scene["physique_reference_context"] = context_json
    scene["physique_reference_media_loaded"] = False
    scene["physique_reference_review_required"] = any(
        reference.get("reviewStatus") != "visually-reviewed" for reference in reference_context
    )
    scene["masculine_appeal_model"] = "characters/MASCULINE_APPEAL_MODEL.json"
    scene["masculine_appeal_priority"] = appeal_model.get("priority", "centerpiece")
    scene["masculine_appeal_context"] = appeal_json
    if animate:
        scene = bpy.context.scene
        start_frame = max(1, int(start_frame))
        end_frame = max(start_frame + 1, int(end_frame))
        ceiling = max(1.0, min(1.8, float(growth_ceiling)))
        scene.frame_start = min(scene.frame_start, start_frame)
        scene.frame_end = max(scene.frame_end, end_frame)

        if growth_keyframes is not None:
            keyed_frames = _validated_growth_keyframes(
                growth_keyframes, start_frame, end_frame
            )
        else:
            final_regions = regional_growth or {
                "chest": 1.0, "shoulders": 1.0, "back": 1.0,
                "arms": 1.0, "quadriceps": 1.0, "lower_body": 1.0,
            }
            midpoint = int(start_frame + (end_frame - start_frame) * .42)
            early_regions = {key: float(value) * .48 for key, value in final_regions.items()}
            keyed_frames = [
                (start_frame, {key: 0.0 for key in final_regions}),
                (midpoint, early_regions),
                (end_frame, final_regions),
            ]

        for frame, regions in keyed_frames:
            scene.frame_set(frame)
            _key_regional_growth(rig, scene, frame, regions, ceiling)

        if rig.animation_data and rig.animation_data.action:
            for curve in rig.animation_data.action.fcurves:
                for key in curve.keyframe_points:
                    key.interpolation = "BEZIER"
    return mesh, rig


if __name__ == "__main__":
    build_rigged_character(animate=True)
