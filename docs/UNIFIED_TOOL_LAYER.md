# Unified Tool Layer

The home page is a composition root, not a monolithic application. Its script stack already contains separate executable layers for world state, interaction/inscription, corpus research, image production, conversation, recording, sensation, autonomy, and self-construction.

## Unified task tools

`engine/unified-tools.js` exposes `window.GEEHUB_UNIFIED_TOOLS` with a discoverable registry, dependency checks, a read-only world inspection, and user-triggered task executors.

| Tool | Existing executable layers composed | Effect |
|---|---|---|
| Inspect world | repository JSON + Tractus activity API | Read-only world/project/actor/event snapshot |
| Research corpus | `GEEHUB_CORPUS_SCRY.process` | Refresh repository corpus signals |
| Create visual | `GEEHUB_IMAGE_WORKER` + production return path | Submit an original image job; worker owns generation and persistence |
| Preview motion | `GEEHUB_VIDEO_FORGE.preview` | Start the existing procedural motion preview; does not claim a rendered export |
| Continue scene | `GEEHUB_LIVE_INTERLOCUTOR.next` | Continue the active conversation |
| Advance world | `GEEHUB_WORLD_AUTONOMY.tick` + `GEEHUB_SENSATION.run` | One explicit world step and sensory response |
| Build strongest lack | `GEEHUB_SELF.run` | Execute the current highest-priority open need |
| Inscribe observation | `GEEHUB_INTERACTION.record` | Send an observation through the shared durable inscription path |

## Integration rules

- Compose existing engines; do not create shadow copies of their state or production queues.
- Discover dependencies at runtime. A missing executable disables only the tool that requires it.
- Mutating operations run only after a direct user action in the home surface.
- Read-only inspection reports each source independently and does not merge unavailable data into invented defaults.
- Image generation delegates to the existing image worker, which owns job state, media persistence, and Tractus return handling.
- Observation recording delegates to the shared interaction bus, which owns validation, inscription, retry and outbox behavior.
- A submitted or queued operation is not reported as completed. Tool results preserve the executor's actual status.
- Local browser state remains a cache or work queue; canonical event history remains the append-only Tractus activity stream.

## Current boundary

The unified layer is a task-level adapter over the existing browser executables. It does not silently launch local Python/Blender processes, start external providers, or claim that a remote worker is online. Those operations remain with their existing server/worker services and their own health checks.
