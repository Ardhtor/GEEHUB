# HyperPhysique Rig

The HyperPhysique rig adds a reusable pose armature and independent growth controls to a Blender character scene produced by the procedural image generator.

## Run

After a character scene has been generated, run:

```bash
blender --background --python engine/blender_hyperphysique_rig.py -- \
  --blend production/generated/blender/JOB/scene.blend \
  --output production/generated/blender/JOB/rigged_character.blend
```

Replace `JOB` with the actual generated job directory. The source scene is opened without modification; the rigged scene is written to the separate output path.

The armature data block exposes `overall_growth`, `shoulder_breadth`, `chest_mass`, `arm_mass`, `leg_mass`, `back_mass`, `core_mass`, `neck_mass`, and `glute_mass` custom properties in Blender's Armature Data properties. Keeping driver inputs on the data block avoids a parent/child dependency cycle. The rig derives its pelvis, torso, chest, neck, head, shoulder, arm, hand, thigh, calf, and foot landmarks from the generated mesh bounds, so it follows characters whose proportions or overall height differ from the default figure. Hand and foot IK target bones provide basic limb posing. The overall control scales the rig and its attached parts together. Regional controls multiply the parts' authored neutral dimensions; shoulder breadth changes horizontal span without inflating deltoid depth or height.

## Verification

Run the Blender-native regression test:

```bash
blender --background --factory-startup --python engine/test_blender_hyperphysique_rig.py
```

The GitHub Actions workflow `Blender HyperPhysique Rig` runs this test when the rig, its test, or its workflow changes.

## Current boundary

This is a first-pass articulated-part rig. Meshes are parented to bones as separate rigid pieces; this is not yet a weighted continuous deformation rig. Hand and foot inverse-kinematics targets are present, but the rig does not yet provide a facial rig, corrective shape keys, or an in-browser rigging control. The test verifies control behavior and bone mapping, not the visual quality of every pose. Treat generated rigged scenes as review-required until a pose/render inspection has been performed.
