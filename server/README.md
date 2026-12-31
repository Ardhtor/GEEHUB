# GEEHUB live model runtime

This local service serves the repository and exposes three bounded endpoints: `POST /api/geehub/turn` for live dialogue, `POST /api/geehub/inscribe` for durable occurrence writing, and `GET /api/geehub/activity` for the newest inscribed events. The dialogue endpoint adds canonical world and voice context, calls the configured Responses API model, validates the returned speaker, and returns one utterance plus its consequence. The inscription endpoint validates a typed event and passes it to `engine/inscription.py`, the same writer used by the scheduled engines. That writer appends to `engine/activity.jsonl`, updates the recoverable `engine/current-world.json` projection, updates the artifact ledger and activity-event archive, and writes a Dropbox outbox record. The activity endpoint returns the newest records so the shared room can receive cross-session events.

## Run

Use Node.js 20 or later:

```sh
node server/geehub-server.mjs

# Optional: enable live model dialogue as well.
OPENAI_API_KEY=your_api_key GEEHUB_MODEL=your_enabled_model node server/geehub-server.mjs
```

Then open `http://127.0.0.1:8788` for the main hub, or `http://127.0.0.1:8788/hub/index.html` for the Project Atlas and jammer. Keep any API key in the server environment only. It is never sent to the browser or committed to the repository. The service binds to localhost by default. Set `GEEHUB_HOST` deliberately before exposing it to another machine; add authentication and deployment-level rate limits before public hosting.

## Verification

Run the durable inscription regression tests with `python -m unittest engine.test_inscription engine.test_inscription_io engine.test_institute_events`. Run the server performance and HTTP contract tests with `node --test server/geehub-expedite.test.mjs`, and check server syntax with `node --check server/geehub-server.mjs && node --check server/geehub-expedite.mjs`. The activity tests compare the tail reader against the previous newest-first response on a synthetic log larger than 1.1 MB and verify that filtered reads preserve the latest visible events when legacy backfill rows are appended. The repository validation workflow also checks the live browser scripts, server syntax, data indexes, and Tractus continuity tests on commits.

## Boundaries

The dialogue endpoint generates one line per request. No pretend offline dialogue is produced when the model is unavailable.

The main Hub loads the shared interaction bus and user-response recorder. User-initiated links and controls, visible-section focus, Atlas place inspection, map-scale navigation, layer changes, common-feed posts, and world responses use the same inscription endpoint. The browser and server event-type allow-lists are checked for parity by the engine test suite. The recorder does not collect keystrokes or field contents. Events with text/action/description/utterance but no body are normalized before submission.

`engine/current-world.json` is a derived projection, not a competing event log. It is initialized from the existing activity stream and the current Hub world snapshot, then updated incrementally under the same inscription lock. If the projection is missing or malformed, the next successful inscription rebuilds it from the canonical activity stream and `hub/world-state.json`.

The inscription endpoint accepts `{ "event": { "id": "...", "at": "ISO-8601", "type": "...", "title": "...", "description": "..." } }`. The event must include a stable ID, valid occurrence timestamp, and type. The canonical Python writer appends the activity stream, creates the event artifact, updates the artifact ledger, and stages the artifact in `dropbox_outbox/`. Repeated IDs do not append a second activity row or duplicate the ledger entry. The server does not itself push a Git commit or upload to Dropbox; those remain separate persistence/delivery steps.

The hub jammer now attempts this endpoint when it saves a jam. If the hub is opened from GitHub Pages or another static host without the local API, it keeps a browser-local draft and explicitly labels it `BROWSER DRAFT ONLY`; it does not claim that the occurrence was inscribed. Run the hub through this local server to use the durable path. The server binds to localhost by default. Add authentication and deployment-level rate limits before exposing it beyond the local machine.
