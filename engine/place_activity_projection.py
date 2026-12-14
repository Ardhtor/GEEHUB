#!/usr/bin/env python3
"""Build an incremental, replayable place-activity view from the Tractus event log.

The activity JSONL file remains canonical. This module creates a disposable,
rebuildable projection; it never edits or deletes source events.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import tempfile
from pathlib import Path
from typing import Any

SCHEMA = "geehub.place-activity.v1"
MAX_RECENT_EVENTS = 500
MAX_RECENT_PER_PLACE = 8


def _atomic_write(path: Path, value: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, temporary = tempfile.mkstemp(
        prefix=path.name + ".", suffix=".tmp", dir=str(path.parent)
    )
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            json.dump(value, handle, ensure_ascii=False, indent=2, sort_keys=True)
            handle.write("\n")
            handle.flush()
            os.fsync(handle.fileno())
        os.replace(temporary, path)
        try:
            directory_fd = os.open(path.parent, os.O_RDONLY)
            try:
                os.fsync(directory_fd)
            finally:
                os.close(directory_fd)
        except OSError:
            pass
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)


def _empty_projection(source: Path) -> dict[str, Any]:
    return {
        "schema": SCHEMA,
        "source": str(source),
        "cursor": {"line": 0, "prefix_sha256": hashlib.sha256(b"").hexdigest()},
        "processed_source_events": 0,
        "events": [],
        "places": {},
        "event_fingerprints": {},
    }


def _event_place(event: dict[str, Any]) -> str | None:
    for key in ("place_id", "region_id", "regionId", "location_id", "region"):
        value = event.get(key)
        if isinstance(value, str) and value.strip():
            return value.strip()
    return None


def _projectable(event: dict[str, Any], source_line: int) -> dict[str, Any] | None:
    event_id = event.get("id") or event.get("event_id")
    place_id = _event_place(event)
    if not isinstance(event_id, str) or not event_id.strip():
        raise ValueError("Every source event must have a stable id")
    if place_id is None:
        return None

    at = event.get("occurred_at") or event.get("at") or event.get("time")
    title = event.get("title") or event.get("world") or event.get("region") or event_id
    body = (
        event.get("body") or event.get("description") or event.get("action")
        or event.get("text") or event.get("utterance") or ""
    )
    actor = event.get("actor") or event.get("from")
    return {
        "event_id": event_id,
        "source_line": source_line,
        "at": at,
        "place_id": place_id,
        "title": str(title)[:200],
        "body": str(body)[:800],
        "actor": actor if isinstance(actor, str) else None,
        "kind": event.get("kind") or event.get("type") or "event",
        "source": event.get("inscription_source") or event.get("source") or "unknown",
    }


def apply_projection(
    source_path: str | Path,
    output_path: str | Path,
    *,
    rebuild: bool = False,
) -> dict[str, Any]:
    """Consume new source lines exactly once and atomically persist the projection."""
    source = Path(source_path)
    output = Path(output_path)
    if not source.is_file():
        raise FileNotFoundError(f"Activity source does not exist: {source}")

    raw = source.read_bytes()
    if raw and not raw.endswith(b"\n"):
        raise ValueError("Activity source has an unterminated final line; repair it before projection")
    lines = raw.splitlines(keepends=True)

    if rebuild or not output.exists():
        projection = _empty_projection(source)
    else:
        projection = json.loads(output.read_text(encoding="utf-8"))
        if projection.get("schema") != SCHEMA:
            raise ValueError("Projection schema mismatch; rebuild is required")
        cursor = projection.get("cursor") or {}
        cursor_line = cursor.get("line")
        if not isinstance(cursor_line, int) or cursor_line < 0:
            raise ValueError("Projection cursor is invalid; rebuild is required")
        if cursor_line > len(lines):
            raise ValueError("Source is shorter than its saved cursor; rebuild is required")
        prefix = b"".join(lines[:cursor_line])
        prefix_hash = hashlib.sha256(prefix).hexdigest()
        if prefix_hash != cursor.get("prefix_sha256"):
            raise ValueError("Source history changed before the cursor; rebuild is required")

    cursor_line = int(projection["cursor"]["line"])
    fingerprints = projection.setdefault("event_fingerprints", {})
    events = projection.setdefault("events", [])
    places = projection.setdefault("places", {})
    added = 0

    for line_number, raw_line in enumerate(lines[cursor_line:], start=cursor_line + 1):
        if not raw_line.strip():
            continue
        try:
            event = json.loads(raw_line)
        except json.JSONDecodeError as exc:
            raise ValueError(f"Invalid JSON in activity source at line {line_number}") from exc
        if not isinstance(event, dict):
            raise ValueError(f"Activity source line {line_number} must contain an object")

        event_id = event.get("id") or event.get("event_id")
        if not isinstance(event_id, str) or not event_id.strip():
            raise ValueError(f"Activity source line {line_number} has no stable event id")
        fingerprint = hashlib.sha256(
            json.dumps(event, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")
        ).hexdigest()
        previous = fingerprints.get(event_id)
        if previous is not None:
            if previous != fingerprint:
                raise ValueError(f"Conflicting duplicate event id: {event_id}")
            continue

        fingerprints[event_id] = fingerprint
        item = _projectable(event, line_number)
        if item is None:
            continue
        events.append(item)
        place = places.setdefault(item["place_id"], {
            "place_id": item["place_id"],
            "event_count": 0,
            "last_at": None,
            "latest_event_id": None,
            "latest_title": None,
            "recent_events": [],
        })
        place["event_count"] += 1
        place["last_at"] = item["at"]
        place["latest_event_id"] = item["event_id"]
        place["latest_title"] = item["title"]
        place["recent_events"].append(item)
        place["recent_events"] = place["recent_events"][-MAX_RECENT_PER_PLACE:]
        added += 1

    projection["source"] = str(source)
    projection["processed_source_events"] = len(fingerprints)
    projection["events"] = events[-MAX_RECENT_EVENTS:]
    projection["places"] = {key: places[key] for key in sorted(places)}
    projection["event_fingerprints"] = fingerprints
    projection["cursor"] = {
        "line": len(lines),
        "prefix_sha256": hashlib.sha256(raw).hexdigest(),
    }
    _atomic_write(output, projection)
    return {
        "source": str(source),
        "output": str(output),
        "source_lines": len(lines),
        "new_projected_events": added,
        "processed_source_events": len(fingerprints),
        "total_projected_events": sum(place["event_count"] for place in places.values()),
        "retained_events": len(projection["events"]),
        "place_count": len(places),
        "cursor_line": len(lines),
        "rebuilt": rebuild,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--source", default="engine/activity.jsonl",
        help="canonical append-only event stream",
    )
    parser.add_argument(
        "--output", default="worldspace/place-activity.json",
        help="derived projection file",
    )
    parser.add_argument(
        "--rebuild", action="store_true",
        help="discard the old projection and replay the complete source",
    )
    args = parser.parse_args()
    result = apply_projection(args.source, args.output, rebuild=args.rebuild)
    print(json.dumps(result, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
