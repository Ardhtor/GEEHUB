# Growth Study 001 — V4 Anatomical Proportion Study

**Status:** study specification; implementation and visual validation pending  
**Target:** Blender 4.x, extending Growth Study 001 V3  
**Purpose:** replace adjective-led growth review with a repeatable, source-bounded anatomical comparison.

## Production question

Can the existing adult male study figure progress from REST through WARM and BUILD to MAX while retaining a coherent human skeleton, connected muscle groups, believable joint transitions, and a consistent full-body silhouette?

This pass studies the physique as a whole. It does not treat one oversized muscle as an isolated object. Chest projection, shoulder breadth, back depth, arm thickness, waist, pelvis, thighs, hamstrings, calves, and limb length must remain legible in relation to one another.

## Evidence rules

- The current V3 mesh is a blockout, not an anatomical authority.
- The Video 6 clip is a pose and timing reference only. It is not a source of body measurements or a calibrated 3D skeleton.
- No real person's exact measurements are inferred from photographs or generated imagery.
- Record observations, estimates, and deliberate creative exaggerations separately.
- Unknown height, skeletal breadth, limb length, circumference, insertion, or muscle depth remains unknown until a source supports it.
- A generated stage is a candidate, not an accepted asset, until it passes visual review.

## Standardized comparison set

Every growth stage must be reviewed with the same neutral pose, camera, lens or orthographic scale, subject placement, lighting, and image crop.

1. **Front:** full head-to-foot view; feet visible; arms held slightly clear of the torso so shoulder, chest, waist, and limb contours can be read.
2. **Side:** full head-to-foot view; neutral head and pelvis; show chest projection, abdominal depth, gluteal contour, thigh depth, and calf profile.
3. **Rear:** full head-to-foot view; show lat width, trapezius, rear deltoids, spinal contour, gluteal and hamstring development, and calf shape.
4. **Three-quarter:** human-height camera, modest turn, enough separation to read chest depth and back width without a dramatic perspective trick.
5. **Anatomical close-ups:** shoulder-to-upper-arm transition, chest-to-shoulder junction, elbow, waist-to-pelvis transition, hip, knee, and calf-to-ankle transition. Close-ups supplement rather than replace the full-body views.

Do not use repeated low-angle or overhead views as the default. Camera height and perspective must not create a false increase in shoulder width, chest depth, or limb mass.

## Proportion record

For each stage, record the following as observed values, qualitative findings, or unresolved items. Ratios are computed only when the relevant landmarks can be measured consistently in the rendered view; they are comparison aids, not claims about real-world body measurements.

| Region | Landmarks and relationship |
|---|---|
| Frame | shoulder breadth, ribcage breadth, pelvic breadth, waist breadth, head-to-body scale, limb lengths |
| Chest | clavicular and sternal fullness, forward projection, lower-pec contour, chest width relative to shoulder breadth |
| Shoulders | deltoid cap width and depth, front/side/rear continuity, shoulder-to-waist relationship |
| Arms | upper-arm and forearm thickness relative to torso, elbow continuity, wrist and hand scale |
| Back | lat width relative to waist, upper-back depth, trapezius and rear-delt continuity, spinal-erector contour |
| Abdomen | abdominal block arrangement, oblique transition, waist depth, ribcage-to-pelvis transition |
| Pelvis and glutes | pelvis width, gluteal projection, hip joint placement, thigh attachment |
| Legs | quadriceps sweep, adductor mass, hamstring depth, knee continuity, calf volume, ankle and foot scale |
| Presentation | stance, balance, muscle fullness, conditioning, symmetry, posture, and the way mass changes bearing |

## Growth-stage comparison

The existing master control remains authoritative: growth runs from 0 to 1, with the current REST (0.00), WARM (0.28), BUILD (0.62), and MAX (1.00) stages.

For each stage:
- Preserve the same base skeleton and character identity.
- Change body volume deliberately and regionally; do not scale the entire mesh uniformly.
- Keep shoulder, elbow, wrist, hip, knee, ankle, hand, and foot landmarks coherent.
- Preserve torso length and limb length unless a separately approved design change explicitly changes them.
- Check that increased mass changes the silhouette and bearing without collapsing the waist, shortening the torso, shrinking the legs, or inflating the head.
- Keep pose, growth state, camera, lighting, and material as separate variables.

## Deformation review

Prioritize the largest structural failures before surface detail:

1. Shoulder girdle and clavicle-to-deltoid connection.
2. Pectoral-to-shoulder and pectoral-to-ribcage continuity.
3. Upper arm, elbow, and forearm transition.
4. Lat and upper-back connection into the waist.
5. Pelvis, glute, and upper-thigh attachment.
6. Quadriceps, hamstring, and knee transition.
7. Calf, ankle, foot, and toe continuity.

The current nearest-bone weights and voxel-fused surface are known heuristics. Do not assume they preserve joint volume. If a joint fails, record the frame, view, and deformation; then revise the geometry, weights, or corrective shapes. Do not hide a failed joint with lighting or camera placement.

## Surface and presentation

The target is a finished, photographic-feeling adult male bodybuilding study, not a collection of disconnected muscle primitives. Skin should retain natural variation and plausible specular response. Muscle definition should follow coherent forms and insertions. Clothing should fit the changing body without intersections or implausible stretching. Use a simple training environment only when it helps judge scale and contact.

Keep the camera around natural human viewing height for the primary comparison. Use neutral, repeatable lighting for anatomy review; a separate look-development pass may explore the Growth Club's teal, blue, cyan, and amber palette.

## Acceptance gates

Each view and stage receives PASS, REVISE, or UNCERTAIN with an evidence frame:

- **Silhouette:** the whole physique reads as one coherent body.
- **Proportion:** shoulders, chest, waist, pelvis, arms, and legs retain deliberate relationships.
- **Joints:** no collapsed, detached, melted, or abruptly pinched transitions.
- **Scale continuity:** head, torso length, limb lengths, hands, and feet remain stable unless explicitly changed.
- **Pose:** stance and balance remain physically readable.
- **Camera:** perspective does not masquerade as anatomical growth.
- **Surface:** skin, muscle, and clothing read as finished materials rather than procedural placeholders.
- **Temporal continuity:** no unintended flicker or shape drift between stages or frames.

A stage cannot be marked ACCEPTED from a JSON specification, source-code check, or single attractive render. Acceptance requires the actual Blender render set and human visual review.

## Required production record

For every generated pass, record:
- study and revision;
- source reference and exact frame/timecode, where applicable;
- growth value and pose;
- view and camera identity;
- render settings and output path;
- observed landmarks and any measured image-space ratios;
- deviations from the prior stage;
- acceptance-gate results and evidence frames;
- unresolved uncertainty and next correction.

## Implementation order

1. Preserve V3 as the prior version and add the V4 study specification.
2. Produce the neutral baseline in all five comparison views.
3. Correct the base anatomy and joint transitions before increasing growth.
4. Render the four growth stages with locked cameras and lighting.
5. Compare corresponding landmarks and silhouette changes.
6. Repair the largest visible discrepancy first.
7. Run Blender, inspect the rendered evidence, and update status only from actual results.

**Current limitation:** this repository connection can update and verify source files, but it does not execute Blender or inspect rendered pixels. Blender execution, mesh deformation, material quality, and final visual acceptance therefore remain pending until the scene is run and reviewed.
