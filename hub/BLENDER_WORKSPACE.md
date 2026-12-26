# Blender Workspace

The Blender node is the 3D production arm of GEEHUB.

## Purpose

Use this workspace for:

- character and proportion studies
- sculpt and topology experiments
- pose and silhouette exploration
- scene and lighting studies
- reference-driven modeling
- visual experiments derived from GEEHUB systems
- render-ready presentation scenes

## Connections

`BEEFYTHIQ` supplies transformation rules and escalation logic.

`Growth Canvas` supplies seeds, rules, latency, anomalies, and visual feedback.

`The Complex` supplies continuity, locations, artifacts, and canon.

`Muscle Myth` supplies characters, gods, symbols, and mythic visual motifs.

`BodyLounger Research Archive` supplies historical visual references and provenance links.

## Connector status

The user has indicated that a Blender connector/stand workspace exists on the same profile. Its concrete repository or connector identifier is not currently exposed through the available GitHub search surface, so this file acts as the stable integration point until that identifier is available.

## Operating principle

Do not treat a render as the end product. A useful Blender artifact should feed something back into the constellation: a reusable asset, a scene, a proportion rule, a visual grammar, a canon entry, or a new experiment.


## Native still-image generator

Open [Blender Image Studio](../engine/blender-image-studio.html) from the running GEEHUB server. It is a real Blender background-render workflow, not a browser canvas approximation. The UI sends a constrained scene configuration to `/api/geehub/blender/render`; the server runs `engine/blender_image_generator.py` and retains an editable `.blend` plus PNG and JSON job metadata under `production/generated/blender/`.

The first pass exposes overall physique, shoulder span, chest depth, arm mass, leg mass, pose, camera, environment and output resolution. Its procedural adult figure is a reusable blockout for proportion and presentation studies. It is not a source-fitted likeness rig or a replacement for the existing diffusion image worker. Those paths should remain complementary: diffusion for photographic source edits, Blender for repeatable geometry, camera, lighting, scene continuity and editable 3D assets.

A returned render is a production artifact, not an approved likeness. Keep the review state at `REVIEW_REQUIRED` until the result has been inspected against the source and character profile.
