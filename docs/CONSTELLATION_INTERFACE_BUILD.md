# Constellation interface — build sequence

## Purpose

Make the Atlas the first spatial entry into GEEHUB. It must connect existing world geography, project records, character presence, routes, artifacts, and unresolved tensions without inventing state that has not been recorded.

The Atlas is the interface. The repository records remain the source of truth.

## Existing sources

- `world.json`: territory identity, normalized world coordinates, descriptions, and source paths.
- `hub/spatial-world.json`: canonical planning coordinates and authored routes.
- `hub/projects.json`: project identity, lifecycle status, summaries, related projects, and source paths.
- `engine/current-world.json`: derived current location, actor event references, latest event, and event history.
- `engine/activity.jsonl`: canonical event history.
- `hub/world-state.json`: current encounter and active recording state.
- `hub/recordings/` and `artifacts/`: existing durable records and artifact residue.
- `docs/ARTIFACT_SYSTEM.md`, `docs/PORTABLE_ARTIFACTS.md`, and `docs/VISUAL_EVIDENCE_LEDGER.md`: existing artifact and provenance contracts.

Do not create a second canonical geography, duplicate the project registry, or treat a derived snapshot as the event ledger.

## Interface contract

The Atlas should expose four connected views:

1. **Territories** — zoomable world and local maps, with authored routes selectable as relationships rather than decorative lines.
2. **Projects** — registry-backed nodes showing lifecycle status, source path, latest linked artifact when one is explicitly linked, and current tension only when recorded.
3. **Presence** — character/event presence derived from durable actor and location records. A character without a location is shown as present in the record but geographically unresolved; never place a character by inference.
4. **Artifacts** — inspectable records with provenance, canon/experiment/dream status, linked characters and places, parent baseline, and a concise next-use statement.

The interface must distinguish canonical state, experiment, proposal, and unknown. Empty fields remain empty. A project status is not a character location; a recent event is not automatically a latest artifact.

## Build order

### Phase 1 — Spatial front door

- Make the Atlas the first navigation entry from the root application.
- Keep the workbench available as a separate route.
- Join `world.json` and `hub/spatial-world.json` by stable territory ID.
- Add a registry-backed territory index for worlds that exist in records but do not yet have authored coordinates. Keep these visible as unmapped rather than fabricating positions.
- Make route selection reveal its endpoints, source note, and whether it is merely open or actually traversed.

### Phase 2 — Project constellation

- Join `hub/projects.json` to territories only through explicit `territory_id` or `territory_ids`; keep `related` as a project-to-project relationship. Do not infer territory links from similar names.
- Show status and source links from the registry.
- Add optional `current_tension` and `latest_artifact_id` only when a source record supports them.
- Make project and territory nodes cross-navigable.

### Phase 3 — Durable presence

- Extend actor state with optional `location_id`, `presence_status`, and `last_event_id`.
- Resolve actor presence from `engine/current-world.json` and the canonical event ledger.
- Display Luke, Joseph, Kirk, the Teller, Ursalon, and other named presences without assigning locations that have not been inscribed.
- Make presence changes trace back to the event that caused them.

### Phase 4 — Artifact ledger and portable handoff

Every substantial artifact should have a stable ID and a self-describing record containing:

- title, type, created/updated timestamps;
- provenance source and source locator;
- status: canon, experiment, draft, or dream;
- linked project, world, place, character, and parent artifact IDs;
- baseline references and visual evidence pairs where relevant;
- one-line `enables_next`;
- payload path(s), with original media kept distinct from derivatives.

Export should produce a portable bundle with a manifest and referenced payloads. Import must validate, deduplicate stable IDs, preserve provenance, and never silently overwrite existing records.

### Phase 5 — Baselines and HIT detection

- Keep append-only baseline history per character/place.
- Link before/after evidence pairs to exact source artifacts.
- Treat HIT as a candidate event when new measured evidence crosses a recorded band or contradicts a prior state.
- Preserve the prior baseline and require confirmation before canon promotion.
- Do not infer measurements from images unless the measurement method and uncertainty are recorded.

### Phase 6 — Attention and interpretive fields

- Represent recognition, desire, memory, loyalty, rivalry, intimacy, and transformation as named relationships and dated events, not scores.
- Let witness/spend actions create durable residue through the shared inscription path.
- Keep spiritual interpretation as a separate, revisable layer: encounter, pattern, comparison, tension, interpretation, practice, memory.
- Interpretation must not silently become canon.

### Phase 7 — Cabin and persistent character territories

- Fur & Thunder, Dad Convent, and the Teal Titan should receive stable territory/presence records linked to their existing source files.
- Cabin sessions may generate artifacts that affect other territories only through explicit, traceable crossings.
- Growth, clothing, access, doorways, and household objects change state only when a scene or experiment records the change.

## Acceptance criteria

- The root application opens with a direct route to the Atlas.
- Every mapped node resolves to a stable source record.
- Every displayed route exists in `hub/spatial-world.json`.
- Unmapped worlds and unlocated characters remain visible without invented coordinates.
- Project status, artifact recency, character location, and current tension are separate fields.
- A character or artifact can be traced back to the event/source that established it.
- Artifact export survives outside the browser and can be re-imported without losing identity or provenance.
- Existing records remain readable if the interactive layer fails.

## Current implementation boundary

The Atlas already draws the authored world regions and routes, and the root navigation exposes it first. The first joined view now loads `world.json`, `hub/spatial-world.json`, `hub/projects.json`, `engine/current-world.json`, and `hub/world-state.json` through `engine/geehub-core.js`. Territory joins use stable IDs; project-to-territory links use only explicit `territory_id` or `territory_ids`, while `related` remains project-to-project. The Atlas exposes project filtering, actor event references, unresolved character locations, and an explicit unmapped-territory count. The project registry currently contains five explicit project-to-territory links; the remaining projects are left unlinked rather than assigned through their cross-project relationships.

The runtime caches repository snapshots in IndexedDB when available and falls back to the last cached snapshot when offline; the Atlas status line identifies when cached data is being used. BroadcastChannel carries Atlas selection and theme changes between open tabs. The Atlas also consumes shared semantic design tokens and supports a persistent light/dark theme. These are progressive enhancements: repository JSON remains authoritative and the page still loads directly from its source files when browser storage APIs are unavailable.

The joined view is an initial implementation, not completion of the full build. Project-to-artifact linkage, durable location resolution, route traversal state, portable artifact bundles, and baseline/HIT comparison remain subsequent work. Character locations are never inferred from their last event reference.
