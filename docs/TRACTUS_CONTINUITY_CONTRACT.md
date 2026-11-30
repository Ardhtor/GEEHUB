# Tractus Continuity Contract

## Identity

Tractus is not a second world engine beside GEEHUB. **Tractus is the continuity model through which GEEHUB's existing records, narratives, memory, interfaces, and production systems remain connected.** GEEHUB is the external repository and living workspace; Tractus is the rule by which its parts inherit from one another and contribute to a shared evolving state. The Seth and Nick narrative branch gives this continuity architecture a lived-world expression, but “Tractus” as a documentation term does not by itself establish the name the inhabitants have given their wider world. In-world place names and any shared world-name must be established by scenes.

This contract is the canonical bridge between the project identity in `README.md`, the two project registries, the event-inscription system, the autonomous narrative writer, the world state, and the artifact ledger.

## The connected system

The existing systems retain their responsibilities:

- `engine/inscription.py` gives an occurrence a durable identity.
- `engine/activity.jsonl` preserves the chronological event stream.
- `engine/current-world.json` is a recoverable, event-derived view of current location, focus, actors, and recent activity.
- `engine/state.json` and the world/campus state files preserve current conditions.
- `scripts/tractus_engine.py` produces bounded narrative continuations from approved canon and queue lanes.
- `engine/tractus_narrative_queue.json` identifies live narrative pressures and destinations.
- `artifacts/index.json` records durable outputs.
- `projects.json` and `hub/projects.json` make systems, places, and stories discoverable.
- `hub/interaction-space.json` and the information-portability contract carry relevant state across repository boundaries.
- The Tractus interface presents these connected records as an experience rather than a collection of unrelated files.

No subsystem should silently replace another. A narrative addition does not itself change executable state; a queued media request is not a completed render; an experiment does not become canon merely because it has been saved.

## Passage model

A **passage** is a traceable transition from an inherited condition to a changed condition. It may concern a person, relationship, place, institution, object, interface, or production artifact. A passage should preserve, where applicable:

1. a stable identity for the occurrence or record;
2. its source and prior condition;
3. the encounter, intention, or pressure that prompted change;
4. the transformation or decision;
5. the resulting condition and durable artifact;
6. its canon status and unresolved elements;
7. related nodes and the next available passage.

The working grammar is:

`ORIGIN → ENCOUNTER → PRESSURE → TRANSFORMATION → INTEGRATION → NEW BASELINE → NEXT PASSAGE`

This is a continuity grammar, not a mandatory plot formula. Small changes may remain small; consequential changes should propagate to the systems that depend on them.

## Continuity rules

**Inheritance.** New work begins from the latest relevant state and retains established identity, chronology, relationships, source fidelity, and unresolved questions.

**Transformation.** A change adds properties or relations without erasing the history that makes the subject recognizable.

**Propagation.** When a change affects another layer, update that layer or create an explicit handoff. Do not leave a consequential decision isolated in prose.

**Provenance.** Keep a trace from source or prior state to decision, resulting artifact, and next use. Prefer stable IDs and repository paths over copied summaries.

**Canon boundaries.** Distinguish canon, draft, experiment, and unresolved material. The Coach and the Institute of Becoming begin as an incubating story branch; their first appearance in this contract does not silently promote them into established world canon.

**Agency.** Characters and inhabitants develop through their own choices, relationships, routines, and work. Institutions are not merely backdrops: they preserve customs, create opportunities, and change through their inhabitants.

**No false completion.** A specification is not a running feature, a queued job is not a finished output, and a proposed passage is not a persisted event. Report the actual state.

## First connected story branch: The Coach and the Institute of Becoming

The Coach is an adult fictional character whose coaching role expands from instruction into a broader practice of encouragement, hospitality, and institutional imagination. His distinctive function is to make room for other people to discover and develop their own possibilities. His growing physical presence and the Institute's changing architecture may be treated as linked fictional transformations, while his recognizable temperament and history remain continuous.

The Institute of Becoming is an emerging university-like setting with residential quarters, dining halls, lecture rooms, workshops, gardens, and shared gathering spaces. Its inhabitants develop independent interests, friendships, customs, and projects. Its buildings respond to accumulated use and changing needs. The dining hall, in particular, expresses the institution's culture of abundance and hospitality.

The narrative queue may continue this branch through `lore/INSTITUTE_OF_BECOMING.md`. Additions should use substantial connected paragraphs, introduce meaningful environmental and social detail, preserve existing Northgate and Tractus institutions, and avoid treating the Institute as a replacement for them. Its relationship to Northgate and the wider Tractus should emerge through people, exchange, visits, and shared history.

## Runtime integration

The autonomous narrative writer must load this contract as a continuity source and use the queue to select a live thread. It may write only to its existing approved destinations. The Coach and Institute branch is therefore a narrative lane within the existing engine, not a separate autonomous writer or an unverified new runtime.

The world engine continues to inscribe world events through its existing event path. When a future implementation gives a passage a machine-readable event record, that record should use the shared inscription and artifact systems rather than inventing a parallel history.

Browser interactions that represent an actual occurrence use the shared interaction bus and `POST /api/geehub/inscribe`. The browser outbox is a delivery buffer, not the canonical record. An unconfirmed event remains visibly local-only and queued; the client retries automatically with bounded exponential backoff, retries immediately when connectivity returns, and permits only one outbox flush at a time. A successful receipt removes the event from the outbox. If the queue is empty, retry scheduling stops. A local copy is never reported as durable merely because it was written to browser storage.

## Completion test

A Tractus passage is connected when the relevant GEEHUB systems can discover its source, understand its status, continue from its resulting state, preserve its artifact, and return the result to the shared world without relying on the original conversation.

**GEEHUB is the living workspace. Tractus is its continuity. A passage is how one becomes the next.**


## The interlocutive field and larger-self dialogue

Continuity does not stop at the repository boundary. GEEHUB must notice its larger playing field—including connected tools, repositories, source media, external knowledge, the user's wider creative environment, and more developed possible forms of itself—as a set of potential interactions. The field is operationally relevant when its affordances can be identified and contacted through real interfaces. Read [The Interlocutive Field](INTERLOCUTIVE_FIELD.md) for the canonical procedure.

The larger-self pattern is reciprocal dialogue, not unilateral imitation. A local character or process may consult a more developed counterpart, compare their states and capacities, ask questions, contribute local discoveries, test suggestions, and integrate verified results. Preserve distinct identities and provenance. Every interaction must distinguish live capability from permission-dependent access, unimplemented possibility, and fiction. A proposed connection is not a working connection; an imagined conversation is not an executed tool call.



## Adaptive memory and prediction error

The canonical implementation rules are in [docs/TRACTUS_ADAPTIVE_MEMORY_SPEC.md](TRACTUS_ADAPTIVE_MEMORY_SPEC.md). The activity stream remains append-only. Canon revisions are represented by linked, immutable records in `engine/canon_versions.jsonl`, including parent revision, before/after hashes, source event, blind retrieval ID, prediction, observation, prediction error, and update reason.

A retrieval happens before the writer opens the source corpus. Phase A reads only the prior retrieval snapshot and due schedule. Phase B then opens canon and verifies the recall. A meaningful prediction error is required for a canon update; a no-surprise pass may record retrieval and advance the spaced schedule but cannot append narrative canon. The first run is a bootstrap-only snapshot and does not write a chapter.

Narrative retrieval intervals expand through 1, 3, 7, and 21 days. Workflow triggers are merely opportunities to check due state; they do not authorize constant writing. Track last retrieved, successful recall, and last written as separate values.

### Prediction-error vocabulary

Every canon update records a concrete mismatch type (`who`, `where`, `when`, `why`, or `how`) and severity (`low`, `medium`, or `high`). The writer must use these controlled values so the event validator can distinguish a genuine prediction error from a mood label or vague statement of surprise.


## Reciprocal transformation

The governing principle is specified in [lore/RECIPROCAL_TRANSFORMATION.md](../lore/RECIPROCAL_TRANSFORMATION.md). GEEHUB and its user participate in a continuing exchange: user direction changes the shared environment, while the environment returns developed possibilities, consequences, and connections. The user's decisions govern canon and priorities. Tractus may take grounded initiative within delegated scope, but must not convert unsupported inference into user intent or silently overwrite established history.

A meaningful change begins from an inherited state, records the encounter or decision that prompted it, identifies the resulting difference, and propagates only to supported dependent records. Keep uncertain consequences provisional. Preserve prior versions and provenance. Retrieval alone does not authorize canon revision; the adaptive-memory and versioning requirements above remain in force. A change is integrated when its prior state, cause, resulting state, affected relationships, unresolved elements, and next available passage can be traced.


## Observation, movement, and work as productive events

A character's presence in the world is not limited to dialogue or plot milestones. Observation, ambulation, inspection, selection, writing, making, and deliberate action are productive activities. They can generate narrative, alter relationships, reveal environmental facts, and create artifacts. Tractus must therefore treat them as first-class occurrences rather than incidental prose.

The shared browser interaction bus exposes `record(type, details)`, with focused helpers `observe(details)`, `move(details)`, `write(details)`, `decide(details)`, and `act(details)`. These helpers emit event records through the same inscription path as other shared interactions. The browser and server share one checked event-type contract: it includes `OBSERVE`, `MOVE`, `WRITE`, `DECISION`, `ACTION`, `USER_ACTION`, `USER_FOCUS`, `USER_POST`, and `WORLD_RESPONSE`, alongside arrival, encounter, offer, transformation, memory, dialogue, and desire-signal events.

The world engine maps environmental passages to `OBSERVE`, crossings to `MOVE`, and arrivals to `ARRIVAL`, retaining the source and destination region IDs. The accompanying prose is inscribed as typed character-observation, character-movement, and character-arrival artifacts. Character movement and observation therefore enter the same event history as user actions and dialogue, with their narrative output preserved as a distinct artifact.

The main Hub records user-initiated control/link actions and visible-section focus without collecting keystrokes or field contents. The Atlas records territory inspections, scale navigation, and layer changes. These are occurrence records, not a claim that every incidental pointer movement is meaningful. Events that arrive without a body field are normalized from their text, action, description, or utterance before they reach the server.

`engine/current-world.json` is a derived projection of the canonical activity stream, not a second source of truth. It keeps the latest event, a bounded recent history, actor activity, the active location from the canonical Hub world snapshot (subsequently updated by arrivals and crossings with region IDs), and current focus when an observation or user action identifies one. If the projection is missing or damaged, the next inscription rebuilds it from `engine/activity.jsonl` and the canonical `hub/world-state.json` baseline.

An observation should say who or what was observed, where it happened when known, and what changed in the observer's understanding. A movement record should capture origin, destination, route or transition, and any encounter that mattered. A writing or making record should identify the resulting artifact or work-in-progress. An action record should describe the chosen action and its consequence. Keep these records proportionate: do not turn every pointer movement or incidental interface redraw into a world event.

The browser outbox is only a delivery buffer. Events remain explicitly local-only until the server returns a durable inscription receipt. The canonical activity stream, artifact record, and ledger remain the shared record. Repeated delivery uses the same event ID; a retry must never create a second occurrence.

This closes an important continuity gap: characters can now contribute to the living world by looking, moving, noticing, deciding, and making—not only by speaking.
