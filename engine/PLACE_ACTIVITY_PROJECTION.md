# Place activity projection

This is the first replayable Tractus projection. The canonical source remains
`engine/activity.jsonl`; the projection is disposable derived state and never
edits the source stream.

Run from the repository root:

```sh
python -m engine.place_activity_projection
python -m unittest engine.test_place_activity_projection -v
```

The default output is `engine/projections/place-activity.json`. It is generated
locally and should not be treated as canon or committed as a replacement for the
event log. Use `--rebuild` to discard the derived view and replay the complete
source:

```sh
python -m engine.place_activity_projection --rebuild
```

Each projection stores its source-line cursor and SHA-256 of the consumed source
prefix in the same atomic JSON write as the projected data. A later run verifies
that prefix before consuming appended lines. If the source was edited or
truncated behind the cursor, incremental processing stops and asks for an
explicit rebuild. An unterminated final JSONL record is rejected.

Stable event IDs are fingerprinted. An identical repeated ID is ignored; the
same ID with different content is an error. Events without a place locator are
still fingerprinted and advance the cursor, but do not create place activity.
Place identity is read only from explicit `place_id`, `region_id`,
`regionId`, `location_id`, or `region` fields; the projection does not
guess locations.

The output contains an ordered event list and per-place counts/latest-event
summaries. It is suitable for a later Hub surface to read directly, rather than
maintaining a second hand-edited place history.

This first increment does not yet connect a browser surface, run against the
production event stream, or establish a scheduled projection service. Those
remain separate acceptance gates.
