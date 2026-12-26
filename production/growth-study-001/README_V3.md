# GEEHUB Growth Study 001 — V4: Anatomical Proportion Study

V4 adds a dedicated anatomical comparison render pipeline to the V3 Growth Club scene. The club remains available in the saved Blender project, while the anatomy render pass hides the set dressing so the rear and side views are not obstructed.

## What's new

- A compact training-club set with midnight-teal flooring, deep-blue wall panels, warm/cyan practical lights, and a neon-style GROWTH CLUB sign.
- A central presentation podium with luminous rings and an animated halo.
- Replaceable set props: a training bench, dumbbell rack, dumbbells, wall bays, stage lamps, and labels.
- Four visual progression markers: REST, WARM, BUILD, MAX.
- A hero camera and a second close-up camera for material and anatomy inspection.
- Two master controls on GROWTH_RIG — master control: growth (0–1) changes the body progression; club_energy (0–2) adjusts the club's lighting intensity through drivers.
- A wider 1600 × 1200 composition and two preview render targets.

## Independent anatomy research

`research_anatomy.py` queries Europe PMC across five anatomy and physique topics, deduplicates by DOI/PMID, and writes a source-linked evidence bundle under `research/`. The curated interpretation and modelling consequences are in `RESEARCH_BRIEF.md`. GitHub Actions refreshes the bundle weekly and supports manual dispatch; newly discovered papers are evidence leads and are not applied automatically to geometry.

Run locally with:

```bash
python research_anatomy.py --output-dir research --page-size 40
```

## Files

- geehub_growth_study_v4.py — V4 Blender scene generator and 20-image comparison render pipeline.
- geehub_growth_study_v3.py — prior V3 Growth Club generator.
- SCENE_SPEC_V3.json — structured scene and control specification.
- ANATOMY_PROPORTION_STUDY_V4.md — V4 anatomical proportion review protocol.
- SCENE_SPEC_V4.json — structured V4 comparison views, landmarks, growth rules, acceptance gates, and render matrix.
- validate_anatomy_study_v4.py — static validator for the V4 study contract.
- README_V3.md — this document.
- geehub_growth_study_v2.py and geehub_growth_study.py — prior versions kept for comparison and fallback.

## Run V4

Target: Blender 4.x. Run the V4 generator from this directory:

```bash
blender --background --python geehub_growth_study_v4.py
```

The generator saves a V4 .blend project and renders 20 PNGs under `renders_v4/`: four stages (REST, WARM, BUILD, MAX) across FRONT, SIDE, REAR, THREE_QUARTER, and ANATOMY_DETAIL views. The five cameras remain fixed across stages. The V4 anatomy pass hides the Growth Club environment props and signage during rendering so they cannot obstruct the rear view; the set remains in the saved scene. A `V4_RENDER_MANIFEST.json` records the stage, frame, growth value, camera, and relative output path for each image. Preview renders use 80% of 1080 × 1350.

Run the static source/specification check with:

```bash
python validate_anatomy_study_v4.py
```

This compiles the generator source and checks the scene specification without importing Blender.

## Controls

Select GROWTH_RIG — master control and inspect its custom properties:
- growth: 0 = rest; 0.28 = warm-up; 0.62 = build; 1 = max.
- club_energy: 0–2 controls key, fill, rim, top, and practical point-light intensities.

The timeline contains named markers at frames 1, 36, 72, and 108. The halo rotates over the timeline. The secondary camera is CAM_GrowthClub_Closeup; the default camera is CAM_GrowthClub_Hero.

## Validation and limitations

The V4 static validator is designed to compile the generator and validate the render-matrix contract. Blender is not available in this authoring environment, so the V4 scene has not yet been executed, rendered, or visually inspected. Geometry, rig behavior, lighting, drivers, and render output remain pending a Blender run.

The body remains a voxel-fused anatomical blockout with heuristic nearest-bone weights. It is not yet a production-quality anatomical mesh and has no corrective shapes, muscle sliding, detailed hands, facial performance, or cloth simulation. The set props and signs are procedural blockouts, not finished assets. The current interaction model is based on Blender custom properties and timeline controls, not a standalone game interface.

## Next pass

1. Execute the V4 generator in Blender and inspect all 20 comparison renders.
2. Correct the largest visible shoulder, elbow, hip, knee, and torso continuity failures.
3. Compare silhouette and landmarks across stages; do not accept growth that distorts limb length or joint placement.
4. Calibrate skin, cloth, and lighting after anatomy and deformation are stable.
5. Update the V4 status and review records only after actual render evidence exists.


## Temporary live sculpture viewer

A local bidirectional viewer is now included:
- production/growth-study-001/blender_live_bridge.py — loopback-only HTTP bridge running inside the open Blender V4 scene.
- production/growth-study-001/viewer/index.html — Three.js viewer with orbit/zoom, growth stages, a continuous growth slider, and club-lighting control.
- production/growth-study-001/LIVE_VIEWER.md — startup and operating instructions.

The Blender scene remains authoritative. The bridge streams evaluated body/clothing mesh geometry to the viewer; viewer controls update the existing GROWTH_RIG master control growth and club_energy properties. Start the bridge from Blender, serve this directory with python -m http.server 8000, then open http://127.0.0.1:8000/viewer/.

This is a local browser viewer, not an embedded ChatGPT 3D runtime. It has not yet been executed in Blender or browser-tested in this environment. The V4 blockout and its deformation limitations remain unchanged.
