# GEEHUB Image Worker

The main GEEHUB page supports text-to-image generation and source-conditioned image editing.

With a selected source photograph, RUN submits the image to the configured Automatic1111-compatible `/sdapi/v1/img2img` endpoint. With no source selected, it uses `/sdapi/v1/txt2img`. The car portrait edit preserves the photographed adult man's own face, beard, expression, pose, hands, car interior, window view, light and framing. Its current target uses classic Lou Ferrigno-era heavyweight bodybuilding scale as a physique reference only, exaggerated several times beyond that archetype. The default edit strength is 0.62; the available range is 0.20–0.75.

## Character-aware physique prompting

Character physique data must affect the actual renderer prompt. It is not enough to store a reference atlas beside an unchanged generic prompt.

The source of truth is the character record plus its approved visual references. The ensemble-wide transfer rules live in [the Physique Reference Atlas](../characters/PHYSIQUE_REFERENCE_ATLAS.md). Machine-readable, source-bounded profiles live in [PHYSIQUE_IMAGE_PROFILES.json](../characters/PHYSIQUE_IMAGE_PROFILES.json), and the pure prompt assembler is [physique-prompt-adapter.js](../engine/physique-prompt-adapter.js).

The adapter assembles a prompt from five independent inputs:

1. **Character identity:** the stable face, hair, frame, and identifying details from the record and approved references.
2. **Character-specific physique:** only the proportions and anatomy supported by that character's profile.
3. **Surface details:** natural skin, body hair, and other identity-bearing texture where established.
4. **Scene realization:** camera, pose, lighting, environment, clothing, and activity supplied by the current image brief.
5. **Growth state:** explicit changes and invariants, kept separate from identity and scene.

The profile's confidence status is a hard boundary. A portrait-grounded profile can preserve details visible in its source. A broad-description-only profile must not acquire invented insertions, ratios, or measurements. Unresolved fields become instructions not to invent, rather than prompts for generic bodybuilding anatomy.

Derek Lunsford is the initial shared comparison benchmark, not a universal template. Robert Laskin retains his Chris Bumstead / Mike O'Hearn lineage. Wade Callahan and Reed retain their approved portrait anchors. Michael Brock's compact height and dense build must not be stretched into a tall frame. A profile may use a reference only through its recorded transfer policy.

The adapter returns a positive prompt, a negative prompt, and provenance metadata. The image worker now loads the profile list, exposes a character-profile selector, assembles the selected profile with the current scene instruction, passes both prompt fields to the configured engine, and retains the profile metadata with the image job and inscribed artifact. Leaving the selector at “general image” preserves the existing generic workflow. A generated image remains `REVIEW_REQUIRED` until a human checks identity, silhouette, anatomy, scene coherence, and growth-state fidelity against the record and source reference.

## Chest-dominant growth direction

A user-approved source-conditioned edit establishes an additional visual direction for explicit chest-growth requests: very large, deep, broad, heavily rounded pectorals that become the dominant upper-body feature, while remaining anatomically integrated with the sternum, ribcage and anterior deltoids. The effect is not a pair of detached spheres. Preserve the source subject's face, head scale, expression, hair, skin and body-hair character, accessories, pose, camera and environment unless the brief changes them. In close selfie framing, the chest may occupy much of the foreground without changing the man's identity or making the rest of the body collapse.

This is an opt-in growth emphasis, not a new default physique for every character. `buildPhysiquePrompt` activates it when the growth state explicitly names pecs, pectorals, chest focus or chest hypertrophy, or sets `pectorals: true`. The prompt metadata records `pectoralGrowthEmphasis` so the requested direction can be traced during review. Existing character-specific anatomy and confidence limits still apply; this direction does not authorize invented measurements or overwrite a character's established proportions.

Review the chest for bilateral volume, projection, natural central separation, upper/lower continuity, shoulder integration, and believable attachment. Review identity and scene continuity independently. The approved visual result is a direction reference, not a universal anatomical template.

## Scene-specific art direction

Physique profiles do not define every image's visual language. Scene-specific art direction must also reach the renderer prompt. The [Woodland Colossus illustrated scene direction](visual-continuity/woodland-colossus-scene.md) records a user-supplied target for hand-drawn, ink-outlined muscle-fantasy scenes: exaggerated but connected anatomy, directional body-hair linework, warm skin, deep evergreen surroundings, turquoise water, ordinary environmental objects, and scale established through the relationship between adult figures and their setting.

That document is a scene-specific option, not a global style override. Its high downward-looking camera belongs to the supplied composition; it does not replace the repository's usual human-height horizontal camera preference. The image itself has not been committed by this documentation change, and the direction remains provisional until a source asset and generated result are retained and reviewed. Do not automatically apply this style to unrelated portraits, production projects, or characters.

## Verification boundary

The worker-to-adapter path is wired in code and read back from GitHub. A live browser, local-server, and image-engine run is still required to verify module loading and end-to-end rendering.

## Image Studio

Open `engine/image-studio.html` from the local Hub server at `http://127.0.0.1:8788/engine/image-studio.html`. The page provides a dedicated, quiet workspace around the shared image worker. Its source picker accepts a file selected directly from this PC, including a file in the Windows Temp directory; the file does not need to be copied into the repository first. The selected source is held in the browser for the session and sent to the configured local renderer when a job is run.

The studio currently uses the existing Automatic1111-compatible API. It is a dedicated production surface, not a second renderer implementation; ComfyUI support remains future work.

## Progressive growth chains

All new or revised growth chains should follow the [Phased Physique Growth standard](GROWTH.md#phased-physique-growth): distinct cumulative stages, consistent whole-body development, and preserved identity, pose, camera and source lineage. The existing four-stage percentages below describe the current worker operation only; they are artistic prompt targets relative to the master, not a universal phase schedule or a claim of a measured 5× physical scale. Where a request specifies a larger endpoint, define enough intermediate passes to make that change legible and inspect every returned stage before continuing.

**PROGRESSIVE GROWTH SERIES** creates four cumulative image-to-image stages from a selected master reference. Each successful stage is inscribed before the next begins, and the next stage uses the immediately preceding returned image as its source. The original master is never overwritten. The stage targets are labeled +12%, +28%, +48%, and +70% relative to the master baseline as artistic prompt targets, not measured physical claims.

The prompt keeps identity, face, hair, expression, camera, framing, lighting and setting stable while directing staggered development across shoulder breadth, chest depth, deltoids, arms, torso, hips and legs. It explicitly guards against head shrinkage, torso compression, shortened legs, disproportionate feet and uniform ballooning. These are prompt constraints, not an automatic visual-quality guarantee.

Each generated artifact records its series ID, stage index/count, growth-state focus, source-reference digest and parent artifact ID. The server retains this metadata in the Tractus `RETURN` event so the sequence can be reconstructed as a lineage rather than a loose group of files. The original image and every intermediate result remain separate artifacts. All stages remain `REVIEW_REQUIRED`; successful persistence does not imply visual approval.

**BUILD SCENE SERIES** remains a separate operation: each location variation starts from the same selected baseline and holds physique size constant. Growth chains and scene variation are deliberately independent operations.

## Local run

Run the GEEHUB server from the repository root:

```sh
node server/geehub-server.mjs
```

Open the local Hub at `http://127.0.0.1:8788`. Start the image engine separately at `http://127.0.0.1:7860`, with its API enabled and the browser origin permitted. The source image is selected in the browser and sent to the image engine. When the render returns, the same source bytes are also retained in the local repository under `production/references/`, with a SHA-256 digest and a reference linked to the generated artifact.

## Output and persistence

A render is not considered a durable GEEHUB artifact merely because the image engine returned base64 data.

After a successful render, the worker posts the image to the local `POST /api/geehub/media` endpoint. The endpoint accepts PNG, JPEG or WebP, validates the media signature, enforces a 16 MB file limit, writes the file to `production/generated/`, calculates SHA-256, and inscribes a `RETURN` event through the canonical Tractus inscription path. The event carries the image-job prompt, mode, source-file metadata, retained source-reference path and digest, engine endpoint, generated media path, MIME type, byte count, actual returned-image dimensions and digest. The browser measures the returned image itself rather than copying the source dimensions. The server validates both generated and retained-source media signatures before writing the generated output, preventing a malformed source payload from leaving a misleading output file. The canonical artifact projection and index retain a file reference and integrity metadata; they do not store the image as a data URL.

Image-job offers are also sent through the shared interaction bus. The queue in browser storage is a retryable convenience cache, not the canonical record. Activity events and the artifact ledger are the canonical record.

If the image engine returns an image but the local media endpoint is unavailable, the worker marks the job `RETURNED_LOCAL_ONLY`, keeps a saveable preview, and does not claim that the output was inscribed. If the engine itself is unavailable, the job remains `WAITING_FOR_ENGINE`.

The generated file is durable in the local repository workspace, but it is not automatically committed to GitHub or synchronized to Dropbox. Those transfers remain separate operations and must be verified after delivery.

## Review state

A successful engine response and durable inscription are not visual approval. The worker records `reviewStatus: REVIEW_REQUIRED` and labels the returned image accordingly. A human must compare the result with its retained source and the applicable visual acceptance standard before the asset can be marked `ACCEPTED`. The worker does not claim that it can automatically judge visual fidelity.


## Identity-preserving scene series

The image worker can now produce a set of location variations from one selected source image. Enter one scene location per line and run **BUILD SCENE SERIES**. The worker submits one sequential image-to-image job per location, always using the same original source bytes rather than chaining one generated scene into the next. This keeps the face, body identity, current physique, and surface character anchored to one baseline while allowing the environment, activity, and naturally appropriate camera placement to change.

Each job records its scene name, series ID, position in the series, series length, selected physique profile, and inherited growth state. The generated images still pass through the normal media endpoint and Tractus inscription path. Only confirmed RETURNED_AND_INSCRIBED jobs count as completed scene outputs; an engine failure or local-only preview is not reported as a durable return.

A scene series is deliberately not a growth sequence. Its prompt explicitly holds physique size and proportions constant. To make the subject larger, create or select a new reviewed growth-state image first, then use that image as the source for a new location series. This separates two independent transformations: **growth changes the subject; scene variation changes where and how the subject is encountered.** Keep the prior baseline and every returned scene as separate artifacts.

The series runner requires a selected source image and at least one non-empty location line. It runs sequentially to avoid concurrent jobs competing for the same source or local renderer. The worker code has been updated; end-to-end behavior still requires a local browser/server and image-engine run.


## Native Blender image generation

The dedicated [Blender Image Studio](../engine/blender-image-studio.html) is a native 3D still-image path alongside the existing diffusion image worker. It builds a procedural adult character scene in Blender, exposes independently adjustable overall physique, shoulder span, chest depth, arm mass, leg mass, pose, camera and environment, and produces both a PNG render and an editable `.blend` project.

Run the GEEHUB server with Blender installed on the same machine:

```sh
node server/geehub-server.mjs
```

If Blender is not on `PATH`, set `GEEHUB_BLENDER` to the executable path before starting the server. The studio submits a bounded job to `POST /api/geehub/blender/render`; the server invokes `engine/blender_image_generator.py` in background mode. Each render is retained under `production/generated/blender/<job-id>/`, including `render.png`, `scene.blend`, `job.json` and `render.json`. The server inscribes a `RETURN` event with the render's dimensions, digest, configuration and editable project path.

This first native generator is a procedural anatomy and lighting foundation. It does not yet reproduce a specific person's likeness, import a source photograph as a fitted 3D head, or provide a diffusion-quality text-to-image model. Use the existing image worker for source-conditioned photographic edits. Blender output is always `REVIEW_REQUIRED` until visually inspected. The server endpoint and repository implementation are committed; an actual Blender render still requires Blender installed on the user's machine and has not been claimed as tested here.
