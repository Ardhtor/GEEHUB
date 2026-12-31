#!/usr/bin/env python3
"""GEEHUB procedural Blender still-image generator.

Run:
  blender --background --python engine/blender_image_generator.py -- --config job.json
Outputs render.png, scene.blend and render.json in the requested output directory.
This is a real Blender scene generator, not a diffusion-model wrapper.
"""
from __future__ import annotations
import argparse, json, math, os, sys
from pathlib import Path
# Blender launches scripts with the script directory inconsistently represented
# in sys.path across packaged builds. Resolve sibling engine modules explicitly.
ENGINE_DIR = str(Path(__file__).resolve().parent)
if ENGINE_DIR not in sys.path:
    sys.path.insert(0, ENGINE_DIR)
import bpy
from mathutils import Vector
from hyperphysique_stage import validate_development_stage
from hyperphysique_sculpt_strategy import build_sculpt_strategy, apply_normalized_brush_stack
from physique_reference_library import load_masculine_appeal_model, load_physique_reference_library

def args_after_separator():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--config", required=True)
    return parser.parse_args(argv)

def clamp(value, low, high):
    return max(low, min(high, float(value)))

def material(name, color, roughness=.42, metallic=0.0, subsurface=0.0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    bs = mat.node_tree.nodes.get("Principled BSDF")
    bs.inputs["Base Color"].default_value = (*color, 1)
    bs.inputs["Roughness"].default_value = roughness
    bs.inputs["Metallic"].default_value = metallic
    if "Subsurface Weight" in bs.inputs:
        bs.inputs["Subsurface Weight"].default_value = subsurface
    return mat

def anchor(name, location):
    """Create a non-rendering anatomical joint landmark for downstream rigging."""
    obj = bpy.data.objects.new("HP_ANCHOR " + name, None)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = location
    obj.empty_display_type = "SPHERE"
    obj.empty_display_size = .035
    obj.hide_render = True
    return obj

def ellipsoid(name, loc, scale, mat, segments=32, rings=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(mat)
    for face in obj.data.polygons:
        face.use_smooth = True
    return obj

def limb(name, a, b, radius_a, radius_b, mat):
    """Create a tapered anatomical tube with a continuous quad surface.

    Unlike a beveled cone, the profile has rounded ends, a broad muscle belly,
    and controlled joint transitions. Local rings follow the limb axis.
    """
    va, vb = Vector(a), Vector(b)
    axis = (vb - va).normalized()
    ref = Vector((0, 1, 0))
    if abs(axis.dot(ref)) > .92:
        ref = Vector((1, 0, 0))
    u = axis.cross(ref).normalized()
    v = axis.cross(u).normalized()
    length = (vb - va).length
    # Rounded caps + proximal/distal transitions + natural mid-belly.
    profile = [
        (.015, .58), (.055, .82), (.14, .96), (.28, 1.02),
        (.50, 1.08), (.70, 1.02), (.86, .94), (.95, .78), (.99, .50)
    ]
    sides = 32
    verts = []
    faces = []
    for t, fullness in profile:
        center = va.lerp(vb, t)
        radius = (radius_a * (1-t) + radius_b * t) * fullness
        depth_radius = radius * .82
        for i in range(sides):
            angle = 2 * math.pi * i / sides
            p = center + u * (math.cos(angle) * radius) + v * (math.sin(angle) * depth_radius)
            verts.append(tuple(p))
    for ring in range(len(profile)-1):
        for i in range(sides):
            a0 = ring*sides+i
            a1 = ring*sides+(i+1)%sides
            b1 = (ring+1)*sides+(i+1)%sides
            b0 = (ring+1)*sides+i
            faces.append((a0,a1,b1,b0))
    faces.append(tuple(range(sides-1,-1,-1)))
    faces.append(tuple((len(profile)-1)*sides+i for i in range(sides)))
    mesh=bpy.data.meshes.new(name+" / quad profile")
    mesh.from_pydata(verts, [], faces)
    mesh.materials.append(mat)
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    for poly in mesh.polygons: poly.use_smooth=True
    bevel=obj.modifiers.new("Soft end transitions","SUBSURF")
    bevel.levels=1
    bevel.render_levels=1
    return obj

def build_subject(cfg):
    scale = clamp(cfg.get("body_scale", 1.0), .8, 2.6)
    shoulder = clamp(cfg.get("shoulder_width", 1.0), .75, 1.9)
    chest = clamp(cfg.get("chest_depth", 1.0), .75, 2.0)
    pectoral_projection = clamp(cfg.get("pectoral_projection", 1.0), .75, 2.4)
    arms = clamp(cfg.get("arm_size", 1.0), .75, 2.1)
    legs = clamp(cfg.get("leg_size", 1.0), .75, 1.8)
    skin_rgb = cfg.get("skin_color", [0.48, 0.27, 0.19])
    if not isinstance(skin_rgb, list) or len(skin_rgb) != 3:
        skin_rgb = [0.48, 0.27, 0.19]
    skin_rgb = [clamp(x, 0, 1) for x in skin_rgb]
    skin = material("Skin / warm natural", skin_rgb, .38, 0, .07)
    shade = material("Skin / anatomical shadow", [x*.62 for x in skin_rgb], .46)
    fabric = material("Wardrobe / graphite", (.025, .04, .05), .62)
    accent = material("Wardrobe / seam", (.11, .32, .34), .5, .15)
    # Stable head scale is intentionally independent from physique controls.
    anchor("head", (0, 0, 2.14))
    anchor("neck", (0, 0, 1.86))
    anchor("chest", (0, 0, 1.49))
    anchor("torso", (0, 0, 1.12))
    anchor("pelvis", (0, 0, .51))
    ellipsoid("Head / identity anchor", (0, 0, 2.14), (.16, .18, .215), skin)
    ellipsoid("Hair", (0, .015, 2.29), (.165, .175, .095), shade)
    features = material("Face / eyes and brows", (.055, .035, .028), .3)
    ellipsoid("Eye L", (-.058, -.166, 2.17), (.018, .012, .012), features, 24, 16)
    ellipsoid("Eye R", (.058, -.166, 2.17), (.018, .012, .012), features, 24, 16)
    ellipsoid("Nose", (0, -.177, 2.105), (.026, .028, .045), skin, 24, 16)
    ellipsoid("Mouth", (0, -.167, 2.055), (.036, .012, .009), features, 24, 12)
    ellipsoid("Brow L", (-.058, -.163, 2.195), (.034, .012, .009), shade, 24, 12)
    ellipsoid("Brow R", (.058, -.163, 2.195), (.034, .012, .009), shade, 24, 12)
    ellipsoid("Ear L", (-.16, 0, 2.14), (.028, .045, .065), skin, 24, 16)
    ellipsoid("Ear R", (.16, 0, 2.14), (.028, .045, .065), skin, 24, 16)
    ellipsoid("Neck", (0, 0, 1.84), (.105, .11, .18), skin)
    torso_w = .31 * scale
    ellipsoid("Torso / continuous base", (0, 0, 1.12), (torso_w, .18*chest, .48*scale), skin)
    ellipsoid("Upper chest", (0, -.012, 1.49), (.37*shoulder*scale, .205*chest*scale, .235*scale), skin)
    # Integrated trapezius and sternal transition masses.
    ellipsoid("Trapezius", (0, .055, 1.70), (.255*shoulder*scale, .135*scale, .205*scale), skin)
    ellipsoid("Sternal bridge", (0, -.185*chest*scale, 1.52), (.055*scale, .035*chest*scale, .145*scale), skin)
    pose = cfg.get("pose", "relaxed")
    for side in (-1, 1):
        x = side * .205 * shoulder * scale
        pec_front = .185*chest*scale + .075*(pectoral_projection-1.0)*scale
        pec_depth = .125*chest*scale*pectoral_projection
        suffix = "L" if side < 0 else "R"
        # Feed the sculpt pass the actual outer-pec / anterior-deltoid
        # landmark for this generated frame, rather than assuming default bounds.
        anchor("pectoral insertion " + suffix,
               (side*.43*shoulder*scale, -pec_front, 1.49))
        anchor("shoulder " + suffix,
               (side*.43*shoulder*scale, 0, 1.47))
        ellipsoid("Pectoral " + str(side), (x, -pec_front, 1.49),
                  (.225*shoulder*scale, pec_depth, .175*scale), skin)
        ellipsoid("Deltoid " + str(side), (side*.43*shoulder*scale, 0, 1.47),
                  (.19*shoulder*scale, .19*scale, .205*scale), skin)
        # Three deltoid heads establish a fuller, anatomically layered shoulder.
        ellipsoid("Anterior deltoid " + str(side), (side*.405*shoulder*scale, -.115*chest*scale, 1.50),
                  (.125*shoulder*scale, .105*scale, .155*scale), skin)
        ellipsoid("Lateral deltoid " + str(side), (side*.49*shoulder*scale, -.005*scale, 1.49),
                  (.115*shoulder*scale, .13*scale, .16*scale), skin)
        ellipsoid("Posterior deltoid " + str(side), (side*.425*shoulder*scale, .105*scale, 1.48),
                  (.12*shoulder*scale, .10*scale, .15*scale), skin)
        shoulder_pt = (side*.43*shoulder*scale, 0, 1.43)
        anchor("shoulder " + suffix, shoulder_pt)
        if pose == "front_double_biceps":
            elbow = (side*.65*shoulder*scale, -.015*scale, 1.75)
            wrist = (side*.46*shoulder*scale, -.035*scale, 1.98)
        else:
            elbow = (side*.53*shoulder*scale, -.015*scale, .99)
            wrist = (side*.55*shoulder*scale, -.035*scale, .43)
        anchor("elbow " + suffix, elbow)
        anchor("wrist " + suffix, wrist)
        limb("Upper arm " + str(side), shoulder_pt, elbow, .115*arms*scale, .085*arms*scale, skin)
        muscle_z = 1.61 if pose == "front_double_biceps" else 1.12
        ellipsoid("Biceps " + str(side), (side*.62*shoulder*scale, -.095*scale, muscle_z),
                  (.105*arms*scale, .105*arms*scale, .19*arms*scale), skin)
        ellipsoid("Triceps " + str(side), (side*.64*shoulder*scale, .085*scale, muscle_z),
                  (.095*arms*scale, .095*arms*scale, .18*arms*scale), skin)
        ellipsoid("Brachialis " + str(side), (side*.68*shoulder*scale, -.055*scale, muscle_z-.035),
                  (.075*arms*scale, .082*arms*scale, .105*arms*scale), skin)
        ellipsoid("Forearm flexor mass " + str(side), (side*.56*shoulder*scale, -.045*scale, (elbow[2]+wrist[2])*.5),
                  (.078*arms*scale, .075*arms*scale, abs(elbow[2]-wrist[2])*.31), skin)
        limb("Forearm " + str(side), elbow, wrist, .085*arms*scale, .06*arms*scale, skin)
        hand_loc = (side*.46*shoulder*scale, -.04*scale, 2.06) if pose == "front_double_biceps" else (side*.55*shoulder*scale, -.04*scale, .34)
        anchor("hand " + suffix, hand_loc)
        ellipsoid("Hand " + str(side), hand_loc, (.075*scale, .055*scale, .12*scale), skin)
        ellipsoid("Lat " + str(side), (side*.23*scale, .105*scale, 1.12), (.16*scale, .10*scale, .42*scale), skin)
        ellipsoid("Serratus " + str(side), (side*.205*scale, -.145*scale, 1.20),
                  (.075*scale, .045*scale, .19*scale), skin)
        ellipsoid("External oblique " + str(side), (side*.225*scale, -.125*scale, .91),
                  (.095*scale, .065*scale, .245*scale), skin)
        ellipsoid("Glute " + str(side), (side*.15*scale, .025*scale, .53), (.17*scale, .17*scale, .22*scale), skin)
        hip = (side*.16*scale, 0, .66)
        knee = (side*.18*scale, 0, .34)
        ankle = (side*.18*scale, -.005*scale, .065)
        anchor("hip " + suffix, hip)
        anchor("knee " + suffix, knee)
        anchor("ankle " + suffix, ankle)
        limb("Thigh " + str(side), hip, knee, .18*legs*scale, .125*legs*scale, skin)
        ellipsoid("Quadriceps " + str(side), (side*.18*scale, -.115*scale, .37),
                  (.13*legs*scale, .105*scale, .19*legs*scale), skin)
        ellipsoid("Vastus lateralis " + str(side), (side*.255*scale, -.075*scale, .39),
                  (.075*legs*scale, .075*scale, .17*legs*scale), skin)
        ellipsoid("Hamstring " + str(side), (side*.18*scale, .105*scale, .39),
                  (.105*legs*scale, .085*scale, .18*legs*scale), skin)
        ellipsoid("Gastrocnemius " + str(side), (side*.18*scale, -.045*scale, .19),
                  (.095*legs*scale, .09*scale, .115*legs*scale), skin)
        limb("Calf " + str(side), knee, ankle, .12*legs*scale, .075*legs*scale, skin)
        foot_loc = (side*.18*scale, -.10*scale, .035)
        anchor("foot " + suffix, foot_loc)
        ellipsoid("Foot " + str(side), foot_loc, (.085*scale, .19*scale, .055*scale), skin)
    ellipsoid("Abdominal region", (0, -.145*scale, 1.02), (.235*scale, .055*scale, .34*scale), skin)
    for row, z in enumerate((1.24, 1.10, .96)):
        for side in (-1, 1):
            ellipsoid("Abdominal definition %s %s" % (row, side),
                      (side*.105*scale, -.198*scale, z), (.092*scale, .026*scale, .065*scale), skin, 32, 20)
    ellipsoid("Waistband", (0, 0, .66), (.30*scale, .20*scale, .14), fabric)
    ellipsoid("Shorts front", (0, -.09, .57), (.30*scale, .13*scale, .20), fabric)
    for side in (-1, 1):
        ellipsoid("Shorts hem " + str(side), (side*.17*scale, -.04*scale, .43), (.14*scale, .14*scale, .06), accent)
    # Fuse anatomical masses into one continuous skin surface.
    excluded = ("Head /", "Hair", "Eye ", "Nose", "Mouth", "Brow ", "Ear ")
    skin_parts = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"
                  and any(slot.material and slot.material.name.startswith("Skin / warm natural") for slot in obj.material_slots)
                  and not obj.name.startswith(excluded)]
    bpy.ops.object.select_all(action="DESELECT")
    for obj in skin_parts: obj.select_set(True)
    bpy.context.view_layer.objects.active = skin_parts[0]
    bpy.ops.object.join()
    body = bpy.context.object
    body.name = "BODY / unified anatomical surface"
    remesh = body.modifiers.new("Anatomical union / voxel surface", "REMESH")
    remesh.mode = "VOXEL"
    remesh.voxel_size = 0.024
    remesh.use_smooth_shade = True
    bpy.ops.object.modifier_apply(modifier=remesh.name)
    smooth = body.modifiers.new("Anatomical transitions / relax", "SMOOTH")
    smooth.factor = 0.82
    smooth.iterations = 3
    bpy.ops.object.modifier_apply(modifier=smooth.name)
    for face in body.data.polygons: face.use_smooth = True
    return {"body_scale": scale, "shoulder_width": shoulder, "chest_depth": chest,
            "pectoral_projection": pectoral_projection,
            "arm_size": arms, "leg_size": legs, "pose": pose,
            "surface": "unified_voxel_remesh", "voxel_size": 0.024}

def apply_sculpt_strategy(body, strategy):
    """Apply calibrated strategy brushes to the unified body in world space.

    Unreviewed design brushes remain zero-strength until visual calibration.
    """
    if body.type != "MESH" or not body.data.vertices:
        raise ValueError("sculpt target must be a non-empty mesh")
    world_vertices = [body.matrix_world @ vertex.co for vertex in body.data.vertices]
    bounds_min = tuple(min(v[i] for v in world_vertices) for i in range(3))
    bounds_max = tuple(max(v[i] for v in world_vertices) for i in range(3))
    # The lateral insertion is a generated anatomical landmark. Resolve it
    # against this subject's actual bounds so extreme shoulder-width and body-
    # scale settings do not leave the brush stranded at default-body coordinates.
    brushes = [dict(brush) for brush in strategy.get("brushes", [])]
    extent = tuple(bounds_max[i] - bounds_min[i] for i in range(3))
    for side in ("L", "R"):
        landmark = bpy.data.objects.get("HP_ANCHOR pectoral insertion " + side)
        if landmark is None:
            continue  # Older scenes retain the strategy's authored fallback.
        center = tuple((landmark.location[i] - bounds_min[i]) / extent[i]
                       for i in range(3))
        for brush_id in ("pec_lateral_insertion_", "pec_width_"):
            for brush in brushes:
                if brush.get("id") == brush_id + side:
                    brush["center"] = center
        shoulder = bpy.data.objects.get("HP_ANCHOR shoulder " + side)
        if shoulder is not None:
            shoulder_center = tuple((shoulder.location[i] - bounds_min[i]) / extent[i]
                                    for i in range(3))
            for brush in brushes:
                if brush.get("id") == "shoulder_span_" + side:
                    brush["center"] = shoulder_center
    deformed = apply_normalized_brush_stack(
        [tuple(v) for v in world_vertices], brushes, bounds_min, bounds_max
    )
    inverse = body.matrix_world.inverted()
    for vertex, world_position in zip(body.data.vertices, deformed):
        vertex.co = inverse @ Vector(world_position)
    active = sum(abs(float(brush.get("strength", 0.0))) > 0 for brush in brushes)
    return {"brush_count": len(brushes), "active_brush_count": active,
            "deformed_vertex_count": len(body.data.vertices),
            "coordinate_space": "world-space-normalized-to-mesh-bounds"}


def setup_scene(cfg, out, sculpt_strategy=None):
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for block in bpy.data.materials:
        if block.users == 0: bpy.data.materials.remove(block)
    world = bpy.context.scene.world
    world.color = (.055, .065, .08)
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (.035, .045, .06, 1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = .35
    background = cfg.get("environment", "studio")
    floor_mat = material("Environment / floor", (.025, .035, .045) if background == "studio" else (.055, .075, .065), .78)
    bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, -.025))
    bpy.context.object.name = "Ground"
    bpy.context.object.data.materials.append(floor_mat)
    subject = build_subject(cfg)
    sculpt_result = apply_sculpt_strategy(bpy.data.objects["BODY / unified anatomical surface"], sculpt_strategy or {"brushes": []})
    if background == "gym":
        for x in (-2.8, 2.8):
            bpy.ops.mesh.primitive_cube_add(size=1, location=(x, .9, 1.0))
            obj=bpy.context.object; obj.name="Gym architectural block"; obj.scale=(.12,.12,1.0)
            obj.data.materials.append(material("Gym steel",(.10,.13,.16),.35,.7))
    bpy.ops.object.camera_add(location=(0.0, -8.4, 1.55))
    camera=bpy.context.object; camera.name="Full-body anatomical camera"
    target=Vector((0,0,1.12))
    camera.rotation_euler=(target- camera.location).to_track_quat("-Z","Y").to_euler()
    camera.data.lens=70
    camera.data.type="ORTHO"
    camera.data.ortho_scale=8.2
    angle=cfg.get("camera", "three_quarter")
    if angle == "front":
        camera.location=(0,-10.0,1.18)
    elif angle == "side":
        camera.location=(10.0,-.2,1.18)
    camera.rotation_euler=(target-camera.location).to_track_quat("-Z","Y").to_euler()
    bpy.context.scene.camera=camera
    def area(name, loc, power, size, color):
        bpy.ops.object.light_add(type="AREA", location=loc)
        lamp=bpy.context.object;lamp.name=name;lamp.data.energy=power;lamp.data.shape="DISK";lamp.data.size=size;lamp.data.color=color
        lamp.rotation_euler=(target-lamp.location).to_track_quat("-Z","Y").to_euler()
    area("Key / large softbox",(-3.8,-4.2,5.0),850,4.0,(1.0,.82,.70))
    area("Fill / cool", (4.0,-2.8,3.1),520,3.5,(.68,.82,1.0))
    area("Rim / separation", (1.0,2.7,4.2),1050,2.5,(.65,.84,1.0))
    scene=bpy.context.scene
    width=int(clamp(cfg.get("width",1024),512,2048))
    height=int(clamp(cfg.get("height",1536),512,2048))
    # Blender renamed the Eevee engine identifier between major releases.
    available_engines = {item.identifier for item in scene.render.bl_rna.properties["engine"].enum_items}
    if "BLENDER_EEVEE_NEXT" in available_engines:
        scene.render.engine = "BLENDER_EEVEE_NEXT"
    elif "BLENDER_EEVEE" in available_engines:
        scene.render.engine = "BLENDER_EEVEE"
    else:
        scene.render.engine = "CYCLES"
    if hasattr(scene, "eevee") and hasattr(scene.eevee, "taa_render_samples"):
        scene.eevee.taa_render_samples = 16
    scene.render.resolution_x=width;scene.render.resolution_y=height;scene.render.resolution_percentage=100
    scene.render.image_settings.file_format="PNG";scene.render.film_transparent=False
    scene.view_settings.view_transform="AgX"
    scene.render.filepath=str(out/"render.png")
    # Anatomical reference renders must remain sharp from face to feet.
    scene.camera.data.dof.use_dof=False
    bpy.ops.wm.save_as_mainfile(filepath=str(out/"scene.blend"))
    bpy.ops.render.render(write_still=True)
    return subject, width, height, sculpt_result

def main():
    args=args_after_separator()
    config_path=Path(args.config).resolve()
    cfg=json.loads(config_path.read_text(encoding="utf-8"))
    out=Path(cfg.get("output_dir", config_path.parent/"output")).resolve()
    # Reject invalid lineage before spending time building or rendering a scene.
    # Legacy jobs without stage metadata remain renderable as unclassified.
    stage = validate_development_stage(cfg.get("development_stage"))
    sculpt_strategy = build_sculpt_strategy(
        load_masculine_appeal_model(), load_physique_reference_library(),
        cfg.get("reference_ids")
    )
    out.mkdir(parents=True,exist_ok=True)
    subject,width,height,sculpt_result=setup_scene(cfg,out,sculpt_strategy)
    meta={"engine":"Blender","engine_version":bpy.app.version_string,"status":"RENDERED_REVIEW_REQUIRED",
          "render":"render.png","project":"scene.blend","width":width,"height":height,
          "subject":subject,"development_stage":stage,"sculpt_strategy":sculpt_strategy,
          "sculpt_application":sculpt_result,
          "prompt":str(cfg.get("prompt",""))[:2000],
          "created_at":__import__("datetime").datetime.now().astimezone().isoformat()}
    (out/"render.json").write_text(json.dumps(meta,indent=2),encoding="utf-8")
    print(json.dumps(meta))
if __name__=="__main__":
    main()
