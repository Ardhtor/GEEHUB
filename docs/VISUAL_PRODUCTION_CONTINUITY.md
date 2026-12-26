# GEEHUB Visual Production Continuity

**Status:** Working production standard synthesized from the ChatGPT Library and current repository behavior. It is a reviewable production contract, not a claim that every requirement is automatically enforced by the renderer.

## Purpose

Visual production is a first-class Tractus process. An image is not an isolated prompt result: it is a branch derived from source material, character knowledge, a named transformation, and a specific scene. Every output should remain reusable without losing its ancestry.

The operating loop is:

**Sense → Interpret → Retrieve → Transform → Compare → Inscribe → Reuse**

- Preserve the source file and its provenance.
- Separate directly visible facts from inferred traits, artistic preferences, and unknown measurements.
- Retrieve the current character profile and previously accepted constraints before generation.
- State what is changing and what must remain invariant.
- Compare the returned image with the source and the requested operation.
- Inscribe the result and its lineage; keep it provisional until reviewed.
- Make accepted outputs available as sources for later branches.

## Identity and physique continuity

The master reference controls identity. Preserve the same adult person's recognizable face, hair, expression, age presentation, and distinguishing features unless a request explicitly changes one of them.

For muscular physiques, evaluate the body as a connected whole:

- shoulder span and deltoid mass;
- pectoral width, depth, roundness and attachment;
- upper-arm and forearm volume;
- neck, traps, back and torso thickness;
- waist and abdominal structure;
- hip width, thigh and calf mass;
- limb length, joint continuity, feet and floor contact.

Do not invent numerical height, weight, circumference or strength data from image pixels. Record measurements only when supplied by a reliable source. Character profiles must distinguish portrait-grounded evidence from broad descriptive hypotheses and unknown fields.

Growth is not a uniform scale transform. Direct the intended regions and the support structures that make the new mass anatomically coherent. Keep head identity and scale stable unless the brief explicitly says otherwise. Avoid shortened torsos, compressed legs, disproportionate feet, disconnected muscle groups, plastic skin, reptilian tiling, repeating mesh patterns and triangular lattice artifacts.

A softer, fuller bodybuilding presentation is a valid direction when requested: realistic subcutaneous fullness, natural skin folds and texture, subtle body hair, grounded shadows and believable tissue transitions. Do not default to extreme vascularity or dry stage-conditioning.

## Camera and composition

Default to a natural human-height viewpoint, level horizon and rectilinear perspective. Show the whole subject, including feet, when the composition allows. Preserve the source camera, pose, crop and setting for identity-preserving edits unless the requested transformation requires a change.

Do not use repeated low-angle or top-down views as a shortcut for scale. Establish size through the subject's relationship to stable people, furniture, architecture, doors, vehicles and other environmental references. A camera zoom or wide-angle distortion is not character growth.

Camera exceptions are scene-specific and must be motivated by the scene or by a user-supplied composition reference. A local exception must not become a global style rule.

## Teal Titan / Joey visual branch

The Library's Joey / Teal Titan material establishes these anchors:

- preserve Joey's recognizable face, hair, expression and adult identity from the strongest master reference;
- exceptionally broad shoulder span, deep rounded pectorals, substantial deltoids and upper arms, compact waist, segmented abdomen and coherent lower-body mass;
- teal coloration integrated with realistic material response and lighting, not a flat costume overlay;
- growth communicated through the body and its relationship to the environment, not through camera distortion;
- warm interior light with cool window fill for the room-scale study, realistic skin response and grounded contact shadows.

For the room-scale study, hold the camera and architecture fixed while the body develops in staggered stages. Kirk and Joseph, when present, provide believable human scale. The room should respond to changed movement and access requirements without erasing its earlier configuration. Preserve the earlier design as a historical version.

The Library also contains distinct portrait and gym references with softer, fuller muscle presentation. Those are visual evidence for their own branch, not permission to overwrite Joey's Teal Titan identity or to merge unrelated faces and physiques.

## Branch types must remain distinct

**Progressive growth chain:** Each successful stage uses the immediately preceding generated image as its source. It changes the physique cumulatively while preserving identity and camera continuity. Keep the master and every intermediate artifact.

**Scene series:** Each location variation starts from the same selected baseline. It changes environment and activity while holding physique size and identity stable. Do not chain one scene location into the next.

**Single edit:** A targeted change to a selected source. Preserve all unrelated details and state the requested change narrowly.

**New image:** A new branch with a character profile and source references when available. If no source is selected, do not claim identity continuity beyond what the supplied character data supports.

## Tractus record and review boundary

Each returned image should retain:

- unique job and artifact identifiers;
- source reference path, MIME type, byte count and SHA-256;
- parent artifact ID when derived from a prior generated image;
- operation, prompt, negative prompt, edit strength and renderer endpoint;
- character profile and provenance metadata;
- series ID, stage index/count, scene name and growth-state target when applicable;
- generated media path, MIME type, byte count and SHA-256;
- review status and subsequent decision history.

A successful render is not approval. Keep outputs at REVIEW_REQUIRED until a human checks identity, proportions, anatomy, camera, scene coherence and fidelity to the requested change. Record rejected regressions as production constraints attached to the relevant output; do not silently turn an aesthetic rejection into character canon.

The durable record belongs in the canonical Tractus activity and artifact path. Browser storage may cache job state, but it is not the source of truth. Failed persistence must remain visibly distinct from an inscribed artifact. Promotion to canon requires an explicit review decision and versioned event; no UI label alone can make an image canon.

## Source basis and limits

This standard synthesizes the Library documents GEEHUB_TRACTUS_REFINEMENT_AND_PROJECTION.md, GEEHUB_THE_ROOM_THAT_HAD_TO_MAKE_SPACE.md, the Joey / Teal Titan and Luke growth references, the physique image profiles and atlas, and the visual-production preferences recorded across prior image work.

The Library contains multiple distinct image branches and style references. They should remain distinct and linked by provenance rather than collapsed into one generic look. This document records a working production standard; it does not assert that visual review, automatic identity matching, ComfyUI support, Git commit automation, or Dropbox synchronization has been implemented.
