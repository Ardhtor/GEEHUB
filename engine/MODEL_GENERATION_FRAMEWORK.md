# GEEHUB Model Generation Framework

**Status:** Active production architecture  
**Purpose:** Turn GEEHUB's source material, user-approved references, and authored world continuity into a cumulative system for generating coherent characters, transformations, scenes, and finished media.

## Core idea

GEEHUB is generating models, not merely collecting references or producing isolated images. A model is a reusable representation of a subject, process, environment, or experience that can drive further generation. The five model families below are connected, but remain separately inspectable and improvable.

## The five connected model families

### 1. Character models

Represent a persistent adult character across poses, scenes, transformations, and media. Preserve identity and recognizable continuity while allowing substantial changes in scale, mass, proportion, posture, expression, clothing, and bearing. Store distinct character identity, visual references, approved traits, variation range, and continuity constraints separately. A character model is not a single attractive image or a generic body preset.

### 2. Transformation models

Represent change as a continuous process rather than a before/after substitution. Track baseline, trigger, progression, changing proportions and mass, pose and balance adaptation, environmental feedback, escalation, and any new stable state. The model must preserve subject identity through the change and support intermediate states, not only endpoint silhouettes. Transformation timing and causal structure belong in the model alongside geometry.

### 3. Scene models

Represent a place as a persistent, explorable environment with spatial layout, materials, lighting, camera possibilities, objects, sound, atmosphere, and meaningful interactions. Scenes should support action and discovery; they are not decorative backdrops. A scene model can be reused while its events, camera choreography, and occupants vary.

### 4. Experience models

Represent what an event is like from the perspectives of the people undergoing and witnessing it. Include attention, anticipation, surprise, uncertainty, reactions, social dynamics, agency, consent, and the way the environment registers consequences. Distinct characters should not collapse into one generic audience reaction. Experience models connect physical events to narrative meaning and behavior.

### 5. Production models

Represent the reusable means of turning the other model families into reliable outputs: rigs, deformation systems, procedural geometry, animation controls, camera and lighting setups, sound, compositing, render settings, and export paths. Keep source assets, derived assets, model definitions, production manifests, and final renders linked by provenance. A production model is successful when it can be reused and tested, not merely when a one-off render looks convincing.

## How the families connect

A character model enters a scene model. A transformation model changes that character over time. An experience model describes how the event is perceived and answered by the participants. A production model renders and records the event. The result becomes a new artifact that can be evaluated and, where useful, used to improve the models that produced it.

This is a feedback system:

1. Gather source material and establish provenance.
2. Extract observations without silently turning interpretation into fact.
3. Build or revise reusable model definitions.
4. Generate a scene, sequence, or media artifact from those models.
5. Evaluate identity continuity, transformation continuity, spatial coherence, experiential legibility, and production quality.
6. Preserve the artifact, its inputs, its settings, its evaluation, and the model revisions that follow.

## Evidence and provenance boundaries

Keep these categories distinct in records:

- **Original source:** creator-posted media, user-provided reference, or other identifiable original.
- **Source observation:** what can actually be seen or heard, with timestamps or image references where possible.
- **Interpretation:** an explanation or design reading derived from observations.
- **GEEHUB model:** an authored reusable abstraction built from selected evidence and design decisions.
- **Generated artifact:** a new image, animation, scene, model file, or other output produced by GEEHUB.

Historical Hulum's Cave material is a central source lineage for studying sustained transformation, character continuity, staging, sound, and production grammar. It is not a license to claim knowledge of private rigs or to attribute GEEHUB-generated work to the original creator. The Hulum's Cave corpus remains the source record; this framework describes GEEHUB's own generative architecture.

User-supplied references from other sources remain separate from Hulum's Cave works unless independent provenance establishes a relationship. A reference can inform a GEEHUB model without becoming evidence about the historical creator.

## Generation and evaluation principles

- Preserve recognizable character identity across substantial physical change.
- Generate intermediate states and continuous motion, not only endpoint comparisons.
- Treat full-body development, balance, posture, expression, and movement as a coordinated system.
- Make environments spatially coherent and responsive to events.
- Give witnesses and participants distinct reactions grounded in their character models.
- Keep agency and consent legible in the authored experience.
- Prefer reusable controls and manifests over one-off prompt tricks.
- Record what was actually generated, tested, inspected, or committed; never report an intended operation as completed.
- Keep model versions and source lineage traceable so improvements do not erase earlier evidence or authored decisions.

## First executable model contracts

The first model records now exist as machine-readable artifacts:

- `engine/video/schemas/character-model.schema.json` defines persistent adult character identity, body regions and variation ranges, rig binding, continuity requirements, provenance, and evaluation.
- `engine/models/characters/adult-bodybuilder-foundation.json` is the first reusable character specification, bound to the existing `build_rigged_character` entry point.
- `engine/video/schemas/transformation-model.schema.json` defines a timed sequence of semantic stages with per-region intensity, pose adaptation, environment response, and identity policy.
- `engine/models/transformations/progressive-bodybuilder-escalation.json` is the first transformation specification, linked to the character model.

These are prototype specifications, not validated 3D assets. The transformation record explicitly identifies the current integration gap: `rigged_character.py` still applies a coarse uniform growth pass and does not yet consume per-region intensity. The first integration now exists in `engine/video/rigged_character.py`: semantic region intensities map to chest, clavicle, spine, arm, thigh, and shin bone groups and can be supplied as timed keyframes. A Blender-side smoke test has been added. This is a first-pass bone-scale driver, not yet a validated muscle-volume deformation system; joint and silhouette quality still require an actual Blender render review.

## Practical artifact structure

Each production should link its model inputs and outputs through a manifest. A useful minimum record includes:

- character model identifiers and versions;
- transformation model identifier, stages, and timebase;
- scene model identifier and environment assets;
- experience beats and participant roles;
- production model, rig/renderer versions, and settings;
- source and derived asset identities with provenance;
- output artifact paths, checksums where applicable, and evaluation notes.

The existing production manifests, timeline schemas, provenance schema, asset register, and Blender/video tools remain the implementation layer. This framework connects them conceptually; it does not replace their contracts or schemas.

## Relationship to the Hulum's Cave research

The Hulum's Cave historical corpus supplies evidence for the transformation and production dimensions in particular: long-form progression, persistent identity, environmental staging, serial scenarios, sound, and the relationship between WIP and final work. Directly inspected media should improve the relevant GEEHUB models through timestamped observations. Archive titles, forum comments, creator statements, and technical hypotheses must retain their own evidence labels.

The five model families are GEEHUB's production framework, not a claim that Hulum's Cave used this exact taxonomy.

## Completion standard

A model-generation iteration is complete when it leaves a durable, inspectable result: a created or revised model, a generated artifact, a validated manifest, or a clearly recorded experiment and its outcome. Conversation-only descriptions do not count as production completion.
