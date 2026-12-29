# HyperPhysique Blender Rig

This is the first reusable pose-and-growth rig for GEEHUB's procedural Blender character.

## Build

Start from a character scene produced by `engine/blender_image_generator.py`:

```bash
blender --background --python engine/blender_hyperphysique_rig.py -- \
  --blend production/generated/blender/JOB/scene.blend \
  --output production/generated/blender/JOB/rigged_character.blend
```

Open the resulting file in Blender. Select `HyperPhysique_RIG`. Pose the named armature bones in Pose Mode. Move `hand_ik.L/R` and `foot_ik.L/R` to pose the arms and legs with two-bone IK. The armature data block's custom properties expose `overall_growth`, `shoulder_breadth`, `chest_mass`, `arm_mass`, `leg_mass`, `back_mass`, `core_mass`, `neck_mass`, and `glute_mass`.

## Scope and limitations

The current Blender image generator builds a character from separate anatomical meshes. This rig preserves that construction and bone-parents the parts, rather than pretending the parts are one deformation-ready skin. Growth sliders drive the scale of their assigned mesh groups, including separate torso/abdominal, neck, and glute controls; the overall slider scales the complete rig. This is useful for posing and staged proportion studies, but it is not yet a production skinning rig: joint-volume preservation, continuous skin deformation, facial controls, fingers, IK/FK switching, and corrective shape keys remain future work. Inspect the output in Blender before using it as a final animation asset.

Version 1.5 adds explicit, non-rendering anatomical anchors to the procedural generator. The rig now uses those anchor coordinates for the pelvis, torso, chest, neck, head, shoulders, elbows, wrists, hands, hips, knees, ankles, and feet. This is more accurate than using the centers of limb meshes, which are segment centers rather than joint positions. Mesh-bound centers and fixed coordinates remain fallbacks for older or incomplete scenes. These anchors describe the generator's authored joint locations; they are not inferred from a scanned body surface, and they do not solve continuous skin deformation or joint-volume preservation.


## Validate

Run the isolated Blender-runtime regression check:

```bash
blender --background --python engine/test_blender_hyperphysique_rig.py
```

It constructs a small test rig and verifies left/right bone mapping, explicit joint anchors on a translated/taller synthetic body, arm and leg IK constraints, bone parenting, and that growth drivers multiply authored dimensions without changing unrelated axes. The current environment has no Blender executable, so this test is committed but has not been run here.
