# Place activity projection

This is the first replayable Tractus projection. The canonical source remains
`engine/activity.jsonl`; the projection is disposable derived state and never
edits the source stream.

Run from the repository root:

```sh
python -m engine.place_activity_projection
python -m unittest engine.test_place_activity_projection -v
```

The default output is `worldspace/place-activity.json`, which the Atlas reads.
It is generated locally, ignored by Git, and is not canon or a replacement for
the event log. Use `--rebuild` to discard the derived view and replay the
complete source:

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

The output retains the latest 500 place-linked events globally and the latest
eight events for each place, while preserving lifetime event counts, latest-event
identity, and fingerprints for every source event. Each projected item includes
its source line. Titles and body excerpts are bounded for the Atlas display; the
canonical source retains the complete event.

The geographic Atlas reads this projection and filters it by the selected
territory. When GitHub Pages is enabled, its deployment workflow builds the
projection from the canonical activity stream before uploading the static site.
A local Atlas can be prepared with the same command. The generated JSON is
intentionally not committed.
