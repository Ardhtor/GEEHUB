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

The armature data block exposes `overall_growth`, `shoulder_breadth`, `chest_mass`, `arm_mass`, `leg_mass`, `back_mass`, `core_mass`, `neck_mass`, and `glute_mass` custom properties in Blender's Armature Data properties. The Blender Image Studio also exposes `pectoral_projection` as an independent generator input: it increases the pectorals' front-to-back depth and forward placement without using shoulder width as a substitute. This is a shape-generation control, not a live rig driver. Keeping driver inputs on the data block avoids a parent/child dependency cycle. The rig derives its pelvis, torso, chest, neck, head, shoulder, arm, hand, thigh, calf, and foot landmarks from the generated mesh bounds, so it follows characters whose proportions or overall height differ from the default figure. Hand and foot IK target bones provide basic limb posing. The overall control scales the rig and its attached parts together. Regional controls multiply the parts' authored neutral dimensions; shoulder breadth changes horizontal span without inflating deltoid depth or height.

## Verification

Run the Blender-native regression test:

```bash
blender --background --factory-startup --python engine/test_blender_hyperphysique_rig.py
```

The GitHub Actions workflow `Blender HyperPhysique Rig` runs this test when the rig, its test, or its workflow changes.

## Current boundary

This is a first-pass articulated-part rig. Meshes are parented to bones as separate rigid pieces; this is not yet a weighted continuous deformation rig. Hand and foot inverse-kinematics targets are present, but the rig does not yet provide a facial rig, corrective shape keys, or an in-browser rigging control. The test verifies control behavior and bone mapping, not the visual quality of every pose. Treat generated rigged scenes as review-required until a pose/render inspection has been performed.


## Doll-stage development lineage

The render configured by `production/blender-preview.json` is the canonical **doll-stage base** (`doll-stage-01`). It is the visual and structural starting point for all future HyperPhysique builds, not a disposable mockup.

Every subsequent stage must:
- identify this canonical base with `base_stage_id: doll-stage-01`;
- identify the immediately preceding build with `parent_stage_id` and use a new, ordered `stage_id`;
- refine the existing character cumulatively rather than substitute a new design;
- preserve the character's identity, face, established silhouette, and proportion relationships while adding detail and improving anatomy, surface quality, rigging, posing, and presentation;
- retain the previous stage as a reproducible checkpoint and compare the new render against it.

A stage is not considered a valid continuation if it resets the character, changes its identity, or jumps to a different design. The doll stage remains the canonical reference even as later refinements become more sophisticated.

The generator validates this contract through `engine/hyperphysique_stage.py` before creating a Blender scene. Canonical builds must use `stage_kind: canonical_base`, with both identifiers set to `doll-stage-01` and no parent. Later builds use `stage_kind: refinement`, retain `base_stage_id: doll-stage-01`, and name the immediately preceding stage in `parent_stage_id`. Invalid lineage is rejected before rendering. The preview workflow tests both an accepted refinement and a rejected broken lineage, then checks that the generated `render.json` carries validated stage metadata.

The canonical configuration explicitly sets `preserve_identity`, `preserve_face`, `preserve_silhouette`, `preserve_proportions`, and `refinement_only`. These are production constraints, not render controls: they do not alter the approved Doll Stage 01 image. They govern the direction and review of subsequent builds.
