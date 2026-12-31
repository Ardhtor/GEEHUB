# Legacy State Provenance Audit

**Audited:** 2026-12-31  
**Scope:** `engine/state.json`, `hub/agent-reaction-history.json`, and `hub/image-jobs.json`, including their active producers, consumers, and relationship to `engine/activity.jsonl`.

## Finding

These three files are not interchangeable snapshots of one canonical event stream. They contain a mixture of recoverable projections, bounded operational histories, and authored/generated payloads. None should be replaced wholesale from `engine/activity.jsonl` without a dedicated reducer and compatibility tests.

A separate integrity issue was found in the Long Play write order: the runner publishes its state, reaction, queue, recording, and chronicle files before it asks the canonical inscriber to record the crossing. If inscription fails, the visible world can advance without a corresponding canonical event. The current checked-in activity log has no Long Play crossing records, while the Long Play state and queue show cycle 358. This is consistent with that failure mode, although the repository snapshot alone does not establish why those individual inscriptions are absent.

## 1. `engine/state.json`

**Role:** Hybrid world-engine state: pulse history plus current counters, routing state, and Long Play synchronization.

Observed in the audited revision:

- 608 pulse events are stored in `events`.
- `engine/activity.jsonl` contains 608 `world-pulse-*` records. Matching by pulse number gives a one-to-one match for all 608 entries.
- Across the shared fields checked (timestamp, actor, world, region, phase, source, desire state, action, narrative rule, relation, next region, pressure, and memory), the pulse records match exactly.
- The earliest 185 entries in `engine/state.json` predate stable event IDs in that file. The activity stream has stable IDs for the corresponding pulse records, so the activity log is the stronger event identity source.
- The remaining fields are not just duplicate event history: `visits`, `last_visits`, `source_counts`, pressure/memory, active region and phase, next route, scale, breath, and `long_play` are live state/projections.
- `external_events` is a bounded Long Play crossing history, distinct from the 608 world-pulse events.

**Assessment:** The `events` array is reproducible from the pulse records in the activity log, with an explicit compatibility rule for the four earliest legacy records. The rest of the file needs a reducer contract before it can be rebuilt. Do not replace the whole JSON file with a tail of activity records.

## 2. `hub/agent-reaction-history.json`

**Producer:** `engine/long-play-runner.js`.

Each Long Play cycle creates five distinct member responses (Luke, Tyler, Andrew, Joseph, and Chase), including mood, response text, next action, inherited/observed scale, current and previous region, and relation. The file is capped at 500 entries, which represents 100 five-member cycles in the current format. The checked-in range is cycles 259–358.

The response wording is generated from templates in the runner, but the stored response text is itself useful authored output. The activity log currently does not contain the corresponding Long Play crossing records, so the missing history cannot safely be regenerated from that log alone. The five responses should be retained as a bounded reaction projection unless/until each reaction is independently inscribed or a replayable, versioned reaction record is introduced.

**Assessment:** Not safe to discard or rebuild from `activity.jsonl`. Preserve the actual response records and their order.

## 3. `hub/image-jobs.json`

**Producer:** `engine/long-play-runner.js`; consumed by the image worker's canonical-queue synchronization.

The current queue contains 200 jobs, all marked `QUEUED`, covering scheduled image cycles 159–358. Each item carries a prompt, title, creation time, route lineage, and a reference to its source recording. The repository tree contains 358 scheduled recording JSON files, but only 16 corresponding chronicle Markdown files are present in the checked-in tree.

The image worker also maintains a separate browser-local job history in localStorage. Its `syncCanonicalQueue()` function imports canonical queue entries into that local history; it does not mark the JSON queue item complete or reconcile status back to the file. Completed image outputs use the media endpoint and Tractus artifact inscription path, which is a separate record from these scheduled prompts.

**Assessment:** This is an operational prompt backlog with lineage, not a disposable artifact index. All 200 entries being queued means the queue's completion lifecycle is not represented here. Do not rebuild it from generated-image artifacts or delete old entries until queue-consumption and retry semantics are defined.

## 4. Integrity issue: Long Play publishes before inscription

In `engine/long-play-runner.js`, the runner currently writes the recording and chronicle, updates the reaction history, image/render queues, exchange, world state, and `engine/state.json`, and only then calls `engine/inscription.py` for the crossing event. The runner throws if inscription fails, but the preceding writes are already durable.

The checked-in snapshot provides a concrete discrepancy: Long Play state and scheduled image jobs reach cycle 358, while `engine/activity.jsonl` contains no Long Play crossing record or matching scheduled recording ID. This does not prove the exact cause, but it means the current data cannot be treated as if every Long Play state update has a canonical inscription.

**Recommended order for a focused follow-up fix:**

1. Construct the recording, chronicle, queue entries, and occurrence entirely in memory.
2. Inscribe the occurrence through `engine/inscription.py` before publishing any Long Play projections or recording files.
3. Only after a successful receipt, write the recording, chronicle, and derived JSON state.
4. Add a regression test where the inscriber fails and assert that no Long Play projection, recording, or queue entry advances.
5. Add a repair/replay path for the inverse crash window: canonical inscription succeeds, but a subsequent projection write fails. The event ID must make replay idempotent.

This ordering makes the activity log the authority for whether a crossing occurred. It does not by itself make multiple filesystem writes atomic; the idempotent replay step is necessary.

## Migration decision

**No migration or deletion performed.** Keep all three files in place. The pulse-event portion of `engine/state.json` is demonstrably reproducible, but the aggregate world state, bounded member responses, and scheduled image backlog have distinct semantics. The first safe engineering change is to repair Long Play's inscription-before-projection ordering and test both failure windows; only then should projection rebuilds be considered.
