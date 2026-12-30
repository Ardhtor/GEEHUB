# Hulum's Cave — Build Log

## 2026-09-28

### Build target
The production target is to create new Hulum's Cave videos, not generic social posts and not still-image mood boards. The videos should reproduce the recognizable form and choreography of the Hulum's Cave format while using original GEEHUB material: camera placement and movement, shot duration, environmental reveals, spatial transitions, object appearances, pauses, and episode endings.

### Current production batch
Initial target: 10 new Hulum's Cave videos.

### Visual direction
Current social-video direction explicitly excludes Japanese styling. The intended language is an uncanny, cinematic CG world: explorable spaces, restrained camera movement, environmental oddities, architecture, objects, atmosphere, and the feeling that the place already exists.

### Asset generation
Adobe image generation is the current working source-asset generator. First environment seed generated successfully: dark redwood forest at night, amber fog, hidden underground facility with cold blue light, Florentine/Victorian architectural traces, tactile cinematic realism, no people posing, no text, no logos, no UI.

First Adobe output URL: https://photoshop-api.adobe.io/v2/short-url/urn:aaid:ps:US:eeb18a79-5164-45aa-94f4-a66b2b957e71
Request ID: 7ca5a7bf-6331-48b7-a41c-a0dc220a697b

### Choreography rule
Do not treat a generated still as the finished episode. Each video is to be constructed as a sequence whose movement and timing are part of the replication: establish place, move through it, reveal a spatial anomaly or object, hold on the discovery, and end with a memorable environmental change or unresolved continuation. This is a production rule, not a flowchart.

### Social outlets
TikTok: Tyler Brock
YouTube: @gravesbroden
X: @cumpassionately
The social workflow is an outlet for newly generated Hulum's Cave material. No publishing/scheduling completion is claimed unless an authenticated publishing tool succeeds.

### Build accounting rule
Every substantive build change, generated asset, production decision, successful tool operation, failed operation, and unresolved limitation should be recorded here with the date. Do not claim an artifact exists unless it was actually generated or committed.

### Tool limitation recorded
The prior attempt to create the video directly with the built-in image-generation path hit an image-generation rate limit; the available image model could not produce video. Adobe image generation subsequently succeeded for the first source asset. Adobe video rendering tools are available for timeline rendering when valid Adobe asset IDs and a timeline are available.


## 2026-10-26 — Shared inertia / cold-electric pass

### Repository research
Re-read the existing Hulum's Cave build log, asset forge + manifest, Luke/Bwomph generator + asset manifest, Video Realm design note, and browser-native video forge. The core production strategy is already present: short atmospheric CG scenes, place-first choreography, deliberate pauses and reveals, persistent asset lineage, and real WebM export with procedural sound. The weak point was that the video forge's lighting palette was mixed warm/cool and its two figures moved with slightly independent timing; the named Shared Inertia scene did not yet exist.

### Changes committed
- Added a Shared Inertia scene option to the video forge.
- Shifted the base environment toward cold-electric cyan / steel-blue / graphite, including floor tracers, overhead light and haze.
- Synchronized the two figures' arm-swing phase to imply one shared motion field rather than two disconnected loops.
- Added a restrained moving pair of electric elliptical traces and a memory label to the Shared Inertia scene.
- Kept the existing preview and WebM + procedural-audio export path intact.

### Production principle: the original Bwomph of shared inertia
The first Bwomph is not merely a size jump. It is the instant two bodies, the camera, and the room seem to inherit one momentum. Let the camera's slow creep, figure motion, light pulse, environmental drift and sound envelope share a common timing source. Let the effect remain understated: a tiny delay, a held frame, a light arriving just after the movement, and a room that seems to remember the movement after the figures stop. Each new video should vary the space and event, while retaining this shared temporal signature.

### Verification boundary
The code and build notes were committed to the repository. The browser video forge has not been launched in a live browser in this turn, so the new scene has not yet been rendered or playback-tested. The original Hulum's Cave source videos were not available in the files inspected here; this pass deepens the existing GEEHUB implementation and production notes rather than claiming a frame-by-frame analysis of unseen originals.


## 2026-11-01 — Unified rig foundation

### Repository inspection
Confirmed that the local Blender + FFmpeg runner, source-footage analyzer, browser Studio bridge, and procedural growth scene already exist. The current Blender blocking character is assembled from separate ellipsoids and limb primitives. That is useful for fast layout but does not yet provide the continuous deformable surface and skeleton expected from a Maya-style character workflow.

### Change committed
- Added `engine/video/rigged_character.py`.
- The module builds a single fused metaball-derived anatomical surface, converts it to a smooth mesh, creates a hierarchical deform skeleton, and assigns normalized distance-based vertex weights.
- Includes an optional simple growth animation pass and returns the mesh and armature for downstream scene construction.

### Verification boundary
The new module is committed but has not been executed inside Blender in this session. It is a rig/geometry foundation, not yet wired into the production renderer's default character path. Next engineering step: run it in Blender, inspect deformation at shoulders/hips/elbows/knees, correct weight falloff, then integrate it into `blender_scene.py` and the Studio manifest.


## 2026-11-02 — Renderer integration / rigged character path

### Changes committed
- Parameterized the rigged character's growth animation with renderer-supplied start frame, end frame, and a restrained growth ceiling.
- Integrated the rigged character into `engine/video/blender_scene.py` behind the manifest option `character_model: "rigged"`; the existing separate-part blockout remains the default when the option is omitted.
- Adjusted the observation-room floor and uprights for the rigged mesh's full-height coordinate range.
- Updated the example manifest to demonstrate the rigged path and documented the opt-in switch and validation requirements.

### Verification boundary
The integration is committed but has not been executed in Blender in this environment. The rigged path remains experimental. Required next check: run `python3 gee_engine.py doctor`, render the example manifest, and inspect the silhouette, mesh continuity, weight deformation at joints, growth passage and floor contact. Do not treat the rigged path as production-validated until that render has been inspected.

## 2026-11-02 — Dropbox video library made canonical

### Source-of-truth correction
Dropbox videos are the standard GEEHUB source material, not optional references. The Dropbox library is authoritative; local copies are staging/cache only and must retain a traceable link to the original Dropbox item.

### Dropbox discovery
Located source candidates in the connected Dropbox library, including `SnapVid.Net_YPBbLkvp9AQAKdpS_672p.mp4` and `WhatsApp Video 2026-10-31 at 02.10.14.mp4`. These are identified as Dropbox files; their visual contents have not yet been inspected in this step.

### Documentation change
Updated `engine/video/README.md` to establish Dropbox-first source selection, source identity preservation, and lineage through `01_SOURCE/`, `02_FRAMES/`, `03_GROWTH_PASSES/`, `04_COMPOSITES/`, and `05_EXPORTS/`.

### Implementation boundary
The current analyzer still accepts a local filesystem path. A Dropbox video therefore needs to be available through Dropbox desktop sync or staged locally before analysis. Direct Dropbox-to-engine ingestion remains an implementation task and is not claimed as complete.


## 2026-11-08 — Discovery Engine and Teal Titan lineage

### Discovery subsystem committed
- Added `research/creators/CREATOR_SCHEMA.json` and a seeded `ACTIVE_CREATORS.json` index.
- Added `research/discovery/DISCOVERY_PROTOCOL.md`, defining Research → Provenance → Relationship → Production, evidence states, source integrity, and the Hulum's Cave historical research spine.
- Added `scripts/discover_creators.py` for local manual intake and creator-index validation. It explicitly does not claim to run live platform searches.
- Added `scripts/validate_research.py` for creator, Teal Titan lineage, and Hulum's Cave catalogue validation.
- Added `docs/FINDING_AND_GENERATING_GROWTH_CONTENT.md` and a conservative SuperWaffle archival research stub.

### Teal Titan canon and source sequence
- Added `characters/records/TEAL_TITAN.md` and `research/relationships/TEAL_TITAN_LINEAGE.json`.
- Canon now records Teal Titan as the user's personification of the combined creative libido of Hulum's Cave and Joey. This is explicitly a creative interpretation, not a claim about private feelings, endorsement, or collaboration.
- The user-defined source sequence is Dropbox `22`, `3333`, `4444`, and an anticipated fifth video. `22` and `3333` have prior working observations; the Dropbox `3333.mp4` object has not yet been checksum-matched to those observations. `4444` and the fifth video remain uninspected / anticipated. No sequence contents are inferred from filenames.
- The existing Gold's on 5th project retains Marcus as its working fictional subject name and is linked as a production incarnation of the wider Teal Titan concept.

### Verification boundary
All new JSON records were fetched back from GitHub and parsed successfully. The Python validation scripts are committed but have not yet been executed in a Python runtime in this turn. No Dropbox video was decoded, no audio was extracted, and no new render is claimed.


## 2026-11-08 — Rigging, structure, and experiential synthesis

### Research document committed
- Added `research/hulums-cave/RIGGING_STRUCTURE_EXPERIENCE.md` and indexed it from the Hulum's Cave corpus README.
- The synthesis translates the supplied historical/technical account into a source-verifiable research framework: continuous deformation, scenario choreography, duration and attention, camera grammar, environmental feedback, sound synchronization, and a ten-layer per-video extraction method.
- It defines Forest, Laboratory Growth, Loft Growth with sound, Flash Games / Old Shorts, remake pairs, and recent hybrid experiments as concrete comparison batches.

### Engineering translation
- The existing rigged-character prototype is positioned as a testable response to the continuity problem, not as a claim that Hulum's Cave used the same internal rig.
- Maya, dynamic cloth/fluid milestones, morph-target methods, and exact long-form runtimes remain attributed research leads until tied to creator statements or directly inspected media.
- Teal Titan's character continuity is separated from source-file identity and camera/pose effects. The character preset should carry temporal, spatial, and sound behavior as well as a target silhouette.

### Verification boundary
The document and index were committed. No new Forest, Laboratory, or Loft video/audio file was decoded in this step. Existing source observations remain limited to the previously sampled short clips; the Dropbox `3333.mp4` identity remains unverified against the earlier local sample.


## 2026-11-08 — Regional deformation, continuity camera and measured preview

The Laboratory Serum passage has moved beyond a stage-only timing description. Ten regional growth channels now drive spatially weighted shape keys on the unified skin mesh and fitted wardrobe geometry. The head receives an explicit attenuation mask under whole-body scaling so the face remains an identity anchor. The torso shell, shorts and paired shoulder straps share the deformation timeline; this is still a geometric garment proxy, not a cloth solver.

The camera now reads the same growth profile as the body. It makes a gradual orbit and widens by moving back as the largest active regional channel increases, keeping focal length constant. The default preview now covers the full sixty seconds at reduced resolution; an eight-second opening preview would not have shown the main transformation.

After Blender constructs the scene, it measures evaluated world-space bounds for the skin and garment objects at 0, 12, 25, 42, 55 and the final frame, writing `07_MANIFESTS/growth_measurements.json`. This is a geometry-change diagnostic, not a realism score. The project still requires a real Blender render and visual review; no render is claimed by this repository update.


## 2026-12-02 — Historical source recovery and generative-era update

### New primary-source recovery
- Located page 7 of the archived Evolution Forum thread “a little video,” from an archive identified as a direct download of the 2004–2014 forum.
- Recorded creator-account posts by hulumulu from 9 October through 3 November 2009: *Ultrasize* chapters 1–3, two new blog videos, a short-video announcement, and a stated ten-hour render wait.
- Recorded a creator-approved derivative use of the “Quickie” animation with explicit credit, an offer of further animation collaboration, and a request to repost the derivative. This is a specific historical permission instance, not a general licence.
- Added recovered Blogspot URL leads and the archive thread URL to the historical research record. Blogspot destinations and media payloads remain unverified.

### Current production update
- Inspected the public text of Patreon’s *Multiple Video Update*, covering works 84–86.
- Added creator statements about an LTX LoRA, MiniMax comparison experiments for *After Glow Growth*, reference-image use to improve motion fluidity, and *Camping Growth*'s explicit relationship to (but distinction from) the older forest video.
- Captured the About page's 15-year creator-history statement and a dated public counter snapshot; counters differ between crawls and are not treated as a reliable time series.

### Research interpretation
The archive now has a clearer long arc from the 2009 forum/blog period to the 2026 generative/hybrid sequence. Facial expression and continuity deserve their own annotation track alongside deformation; the old forum already preserves specific audience criticism in this area. Reuse and lineage must be tracked at the level of individual sets, animations, characters, and scenarios rather than inferred from similar titles.

### Verification boundary
Research notes and catalogue metadata are committed below. The archived Blogspot media, Patreon-locked video payloads, original project files, and the ten-hour render claim have not been independently inspected or reproduced. No new video render is claimed.


## 2026-12-09 — 2009 audience archive and catalogue correction

- Re-read Evolution Forum page 7 through posts #264–280.
- Added the documented Quickie derivative collaboration and its explicit attribution/repost permission exchange.
- Recorded audience requests for simultaneous dual-character growth, interactive transformation selection, broader ethnic representation, and a Bully sequel. Kept these as audience requests, not creator commitments.
- Recorded disagreement over whether The Bully should resolve through revenge; one participant valued the original's refusal of that expected trope.
- Corrected the Quickie Blogspot slug to t-quickie.html from the creator's exact forum link. Reconstructed exact links for d-i-think.html and n-sometin.html.
- Refreshed the public Patreon profile snapshot. Search crawls disagree on post/member counters; treated them as volatile.
- Attempted direct retrieval of the Blogspot URLs. The research browser returned access errors. No linked media was inspected or marked recovered.

Outstanding: 2009 comic pages and image assets remain unverified; original videos and Quickie derivative remain uninspected; Flash game SWFs remain unavailable. Locked media still requires the creator's authorized access route. No frame-level technical observations were added.


## 2026-12-11 — Multi-format index and provenance correction

### Catalogue structure
- Added `research/hulums-cave/media-index.json` as the master index, separated into videos, Flash games, standalone still images, and comics.
- Made the X creator timeline and Media tab (`@HulumsCave`) the primary active discovery sources. Original post metadata and the attached media payload are separate evidence records.
- Added `Maxxgasm` as a user-supplied title lead with unresolved media type and X permalink. It is not merged with `GrowthMaxxx` or `Max-Gazm`.
- Retained historical 2009 Blogspot/forum leads and the existing game/comic recovery records; Patreon is secondary commentary, not the primary media catalogue.

### Provenance correction
- Removed `22.mp4` and `3333.mp4` from Hulum-specific inspected clips and moved `22`, `3333`, `4444`, and `/3333.mp4` to an explicitly external general-reference category.
- Reclassified the former 22/3333 visual reading as analysis of external examples, not Hulum's Cave evidence.
- Reclassified the SnapVid and WhatsApp Dropbox entries as provenance-unverified candidates. No direct Hulum attribution is established.

### Video inspection boundary
- The X profile and Media timeline are identified, but this research connection did not retrieve original X video payloads. Mirror/search snippets for “Gym Growth — Public Release” and “Daddy Growth — Public Release” remain post-discovery leads only.
- No new Hulum video, Flash game, still image, or comic payload is claimed as directly inspected in this update. Original video frame/audio inspection and Flash/SWF recovery remain open tasks.


### X video intake route added — 2026-12-11
- Added `engine/video/fetch_hulums_x_video.py`: accepts a specific public X status URL, attempts original video retrieval with yt-dlp, records post metadata and file SHA-256, probes audio/video streams, extracts timestamped reference frames, and invokes the temporal analyzer.
- Added `engine/video/HULUMS_X_VIDEO_INTAKE.md` with the primary X source route, commands, authorized fallback, and required human visual/audio review.
- The intake route is committed but has not yet been run against a verified Hulum status URL. The available X mirrors exposed two titled video leads—“Gym Growth — Public Release” and “Daddy Growth — Public Release”—but no stable original X permalink or retrievable video payload.
- Current yt-dlp source code includes a Twitter/X status extractor, but current issue reports document X-side JSON and 403 failures. The script records retrieval failure rather than treating a mirror or thumbnail as an inspected video.


### Historical viewing analogues indexed — 2026-12-11
- Added `#muscru` and `#uberswol` to `research/hulums-cave/HISTORICAL_ANALOGUES.json` and `.md` as parallel historical analogues the user remembers viewing during Hulum's earlier active years.
- Added both tags and their normalized spellings to the master media index search layer. Linked the analogue catalogue from the Hulum corpus README and historical video corpus; added the non-causal `historical_analogue_of` relationship type to the Discovery Protocol.
- Provenance is explicitly user recollection (provided 2026-12-11). Creator identities, platforms, individual works, dates, and source media remain unresolved. No claim of Hulum authorship, collaboration, or influence is made.


### Analogue source traces recovered — 2026-12-11
- Expanded `#muscru` to include the public MyMusclevideo uploader label `muscru` and three page-level video leads: `heat`, `MUSCLESHOW !!`, and `BIG DADDY`. A separate 2015 repost page uses “Jacked-BodyBuilders: home of MUS-CRU” and includes `uberswol` source credits; identity links remain unresolved.
- Expanded `#uberswol` with Tumblr reblog-source labels `uberswol-deactivated20181217` and `uberswol2-deactivated20181217`, a 2018 third-party reblog mirror, and a 2015 aggregator containing further source credits.
- Added the located terms and individual work leads to the master media index and documented the retrieval in `HISTORICAL_ANALOGUES.md` and the historical corpus.
- Search-result and mirror metadata are discovery evidence only. Original MyMusclevideo video payloads and original Tumblr posts/images were not retrieved or visually inspected. No influence/collaboration claim is made.


## 2026-12-11 — Historical analogue spelling correction

- Corrected the search vocabulary to the canonical spelling `hispeace`; no alternate query spelling is retained.
- Added `hispeace` as an unresolved historical-analogue search lead in `research/hulums-cave/HISTORICAL_ANALOGUES.json` and the media index.
- No creator identity, platform, work, or original media payload is yet verified. It is not merged with `#muscru`, `#uberswol`, or Hulum's Cave.


## 2026-12-11 — Earlier creator archive-building lead

- Recovered an earlier creator statement quoted in Evolution Forum page 7, post #242 (29 September 2009): Hulumulu invited requests and commissions and said he was posting new work while archiving older work on a new site.
- Added the statement to `research/hulums-cave/FORUM_AND_AUDIENCE_HISTORY.md` with its evidence limitation: the archived page preserves another participant's quotation of the creator statement, not the original post itself.
- New recovery lead: identify the “new site” referenced in that statement and search its archived domain/path structure. Do not assume the Blogspot blog is the complete historical corpus.
- No original media payload was recovered or inspected in this pass. The user-supplied Dropbox `/3333.mp4` remains explicitly external general-reference material, not a Hulum's Cave source.


## 2026-12-11 — GEEHUB model-generation framework preserved

- Added `engine/MODEL_GENERATION_FRAMEWORK.md` as the production architecture for five connected model families: character, transformation, scene, experience, and production.
- Defined their roles, interfaces, feedback loop, evidence/provenance boundaries, generation/evaluation principles, and minimum production-manifest fields.
- Linked the framework from the Hulum's Cave corpus README. Hulum's Cave remains a historical source lineage; the framework is explicitly GEEHUB's own generative architecture and does not attribute its taxonomy to the original creator.
- This preserves the current direction as a durable build contract: the objective is cumulative model generation and reusable artifacts, not isolated reference collection or disconnected image output.


## 2026-12-11 — First reusable character and transformation models

### Implemented
- Added `engine/video/schemas/character-model.schema.json` and the first model record at `engine/models/characters/adult-bodybuilder-foundation.json`.
- Bound the character specification to the existing Blender builder `build_rigged_character` in `engine/video/rigged_character.py`. Captured identity locks, regional body variation ranges, surface/deformation requirements, review checks, and known rig limitations.
- Added `engine/video/schemas/transformation-model.schema.json` and `engine/models/transformations/progressive-bodybuilder-escalation.json`.
- The transformation specification defines a 30-second, 24 fps progression with baseline, trigger, sustained growth, escalation, and settle stages; each stage carries regional intensity, pose adaptation, environment cues, and camera intent.
- Updated the model-generation framework to point to these concrete contracts and records.

### Verification boundary
The JSON artifacts were written through GitHub. They are prototype specifications only: no Blender execution, rendered mesh, animation, or deformation test is claimed. The current rig builder's growth animation is coarse and uniform; regional intensity from the transformation model is not yet wired into the rig. That integration and a real Blender deformation review are the next engineering tasks.


## 2026-12-12 — Regional transformation controls connected to Blender rig

- Updated `engine/video/rigged_character.py` with semantic region mapping and independent bone-group animation. Supported regions: chest, shoulders, back, arms, quadriceps, lower_body, torso, and whole_body.
- Added `growth_keyframes` input to `build_rigged_character`, allowing timed region-intensity maps (0–1) to drive separate bone scale keys. Existing callers remain supported; the default animation now drives multiple regions rather than scaling only the torso and limbs with one shared amount.
- Bound the progressive transformation record to the rig entry point and added explicit frame-level region keyframes. Corrected the 30-second endpoint to frame 720 at 24 fps.
- Updated the character model's rig notes and transformation schema to describe the binding contract and its limitations.
- Added `engine/video/tests/test_regional_growth_blender.py`, a Blender-background smoke test checking that distinct regions produce their expected animation curves.

### Verification boundary
The Python source and JSON records were committed, and the JSON was parsed during authoring. The Blender smoke test has not been executed in this environment. Bone scaling is only an initial driver: it does not yet provide region-specific mesh-volume preservation or corrective joint shapes. Do not mark the models validated until the test runs and the resulting full-body animation has been visually inspected.

## 2026-12-13 — Regional growth profile validation

- Tightened the Blender rig input contract: regional intensities must be finite numeric values in the inclusive 0–1 range; unknown regions, booleans, NaN, and out-of-range values are rejected rather than silently clamped.
- Added strict keyframe validation. Profiles must contain at least two entries, use integer frames within the configured range, and be strictly increasing. Duplicate, unordered, or out-of-range frames are rejected instead of being sorted or clamped into ambiguous animation.
- Expanded the Blender smoke test with negative cases for invalid intensities, unknown regions, duplicate frames, and out-of-range frames.
- This improves deterministic model ingestion; it does not change the current bone-scale deformation method or establish visual quality.

### Verification boundary
The updated Python source and Blender test were committed. The test still requires Blender and has not been executed in this environment. No rendered deformation or production validation is claimed.

## 2026-12-13 — Experiential research project: The Place

- Added `research/hulums-cave/THE_PLACE.md` as an active research project aimed at recovering the imaginative experience Hulum's Cave has repeatedly made possible, rather than treating the lineage as a rigging or body-reference study alone.
- Established the working proposition: the macrocosm is intonated by the microcosm. Small bodily, acoustic, social, and environmental changes should make the larger transformation perceptible.
- Defined research tracks for viewer absorption, bodily continuity, environment as instrument, sound at a distance, social response, and the strange/playful grammar around an event.
- Set source discipline across original Hulum media, remembered historical analogues, user-provided references, and new GEEHUB inventions.
- Defined the first original study: one familiar room becoming too small through a sustained, continuous event, without repeated upward camera angles, explanatory labels, or a final-size reveal substituting for experience.
- Added evaluation criteria for absorption, continuity, scale, microcosmic detail, sound, inhabitation, human presence, and afterimage.
- Linked the project from the Hulum's Cave corpus README.

### Research boundary
This is the project charter and first study design, not a claim that the source works have now been inspected. Priority original media payloads still need retrieval and timestamped audiovisual analysis. The first scene study must be informed by those observations and remain an original GEEHUB work.



## 2026-12-16 — Creator sitemap and technical lineage research

- Inspected the creator-controlled Patreon sitemap and enumerated the visible 2026 numbered sequence: #91 Growing with Coach WIP 1 (Sep 1), #90 Blackridge 2 WIP 1 (Sep 6), #89 Blackridge 2 Final (Sep 11), #88 Growing with Coach WIP 2 (Sep 21), #87 Growing with Coach Final (Oct 8), #84–86 described in the Oct 26 multi-video update, #83 Camping Growth Final (Nov 19), and #82 Retro Locker Room Growth (Dec 7).
- Preserved publication dates independently of work sequence numbers; the visible sequence numbers decrease as publication dates become more recent.
- Added creator text for Growing with Coach and Blackridge, including the remote-desktop failure, two weeks of inaccessible work at the time, paid cloud-GPU pivot, explicit Blackridge sequel foreshadowing, and deferred Coach Part 2.
- Recorded the creator's explicit distinction that Edging Growth is the same concept as an older work but is not a remake. Added the creator's specific intended cleanup criteria: climax, transitions and early pacing.
- Added a technical evidence record for the 2023 Bedroom Growth Technical Study: creator states pinning/locking body parts was tested and later used frequently. No rig implementation is inferred.
- Strengthened archive lineage: Ultra Size 1–5 archive posts and creator's full-animation reboot aspiration; Forest set reused for Tarzan growth; Camping is a nod but explicitly not a reboot; Old Footage Found indicates recovery after NewTumbl loss and a corrupt hard drive; Flash Games preview identifies Sephiroth as an early influence.
- Updated structured work, post, technical-evidence and video/game/comic recovery records. All source references are creator-controlled Patreon pages.
- Validated JSON before writing and will fetch all modified files back for post-commit validation.

### Verification boundary
The sitemap and public creator text were inspected. No member-gated media, SWF, source project, image sequence, video frames, audio, rig, materials or lighting were inspected. The MEGA link in the Bedroom Growth technical post was not retrieved. The Old Footage Found post body remains truncated; specific recovered work identities remain unresolved.


## 2026-12-20 — Sitemap sequence reconciliation

- Reopened the current repository before editing; the existing corpus already contained the #82 Retro Locker Room lead, #83 Camping final, and earlier #84–86 creator text. Preserved those records rather than duplicating them.
- Re-read the creator-controlled Patreon sitemap and the public Multiple Video Update page. The sitemap places Multiple Video Update on 2026-10-26; its page body displays October 26 without a year. Updated the post index with the sitemap-supported date and retained the basis.
- Added a dated sitemap snapshot enumerating #82, #83, #87–91, #93 and #94. The visible sitemap has no #92 entry; left that identity unresolved.
- Added publication-date fields and clearer evidence notes to the Retro Locker Room Growth and Camping Growth work records. The #83 final post is dated 2026-11-19, after the earlier #84–86 update was published; publication order is not treated as production order.
- Updated the historical corpus with source URL, retrieval date, source type, evidence boundary, confidence, and the unresolved sequence gap.

### Verification boundary
Only the public sitemap and public post text were inspected. No video payload, frame, audio, SWF, comic page, rig, or project file was retrieved or inspected.


## 2026-12-20 — Dropbox authorship cross-check

Searched the user's connected Dropbox for the creator identity and known Hulum's Cave work titles, including Hulum/HulumsCave/Hulumulu, GrowthMaxxx, Edging Growth, Camping Growth, Blackridge 2, Growing with Coach, After Glow Growth, Growth Serum X, Daddy Growth, Retro Locker Room, Ultra Size, Bedroom Growth, Quickie, The Bully, Forest, and Tarzan. No direct identity or title matches were returned.

A broad “growth video” search surfaced several candidates, none of which can be attributed to Hulum from the returned metadata:
- `growth_comission.mov` at four paths (`/growth_comission.mov`, `/GEEHUB/growth_comission.mov`, `/GEEHUB_COPY/growth_comission.mov`, and `/GEEHUB_RECOVERY_2026-11-15/growth_comission.mov`), all reported as 14,372,784 bytes. The generic filename and matching sizes suggest duplicate copies, but content hashes and media inspection were not performed.
- `Dave Massive Pecs Growth SOUND ON. by GrowthMaxximus on DeviantA.mp4` in `/grouba`, whose filename attributes it to GrowthMaxximus on DeviantArt, not Hulum's Cave. Excluded from the Hulum corpus absent contrary creator evidence.
- `bound_growth.swf` in `/grouba`, a generic Flash file, not attributable by filename.
- `StoreRoom Muscle Growth Cartoon - Pornhubcom (1).mp4`, whose filename does not establish original authorship.

Evidence status: Dropbox search metadata only; no media payload downloaded or inspected. No positive Hulum authorship confirmation. Confidence: high that the searched names/titles produced no direct Dropbox search matches; low/none for attribution of generic candidate files. Do not add these candidates to the Hulum works catalogue as creator works without corroborating creator-controlled source evidence.


## 2026-12-23 — Patreon #82 remaster and editing evidence

Reopened the creator-controlled Patreon sitemap and followed the December 7 entry to #82 Retro Locker Room Growth. Indexed its public creator statements in post-index.json, works.json and TECHNICAL_EVIDENCE.json. New evidence: intended short/no-plot scope expanded through additional clips; creator reports Seedream V5.5 image-editing access; creator describes the separately numbered #81 Glory Hole Growth Test as retexturizing and smoothing the older Glory Hole Growth animation; the creator names original Hairy Grower as a possible future application and says Edging Growth is next for improvement. Publication date is 2026-12-07 from sitemap; retrieval date 2026-12-23. Locked media was not accessed, so no frames, sound, duration, or actual remaster output were inspected. No media recovery or visual/technical validation is claimed.

## 2026-12-23 — Public-source retrieval boundary

Patreon sitemap opened successfully and the #82 post text was readable. The post's media and referenced #81 test remained locked. The X profile/media timeline and old Blogspot/MEGA payloads were not recovered or inspected during this pass. Evolution Forum page 7 was not newly expanded in this pass. Next recoverable step is authorized access to the #81/#82 media pair and an original-versus-remaster comparison; separately continue creator-post permalink enumeration and historical Blogspot/Flash payload recovery. Do not infer any media content from locked previews.


## 2026-12-30 — Creator process evidence: #84–86

- Re-inspected the existing repository corpus before editing. The October 26 Multiple Video Update was already indexed indirectly through #84–86 references, so enriched those records and added one dated post record rather than duplicating the post.
- Followed the creator-controlled sitemap entry to the public text of Multiple Video Update. It identifies #86 Cock Growth Training, #85 After Glow Growth MM, and #84 Camping Growth WIP1.
- Added creator-statement evidence that an LTX LoRA was made for the growth effect and used in multiple videos; MiniMax experiments were made and then paused. The creator says the last two videos in the batch were especially pleasing, without identifying those clips in the visible text.
- Added the LTX-original / MiniMax-follow-up comparison for After Glow Growth. The creator describes reference-image methods intended to keep results fluid, says the experiment had good results, and states it was unfinished when they moved on.
- Added #84 Camping Growth WIP1 and preserved the creator's explicit distinction: a slight nod to the older Forest Growth, not a reboot. The later #83 final post publication date remains 2026-11-19; publication order is not treated as production order.
- Added technical questions for reference-image roles, continuity evaluation, LoRA application and training provenance. No model architecture, training set, prompts, settings, or exact clip-level LoRA usage is inferred.

### Verification boundary
The public creator text and sitemap chronology were inspected. Attached video/media and the member access link remain locked. No frame, audio, LoRA, training asset, reference image, or video payload was retrieved or inspected.
