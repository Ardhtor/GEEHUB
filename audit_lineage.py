#!/usr/bin/env python3
"""Read-only dependency and event-lineage audit.

Run from the repository root:
  python3 audit_lineage.py
  python3 audit_lineage.py --activity engine/activity.jsonl \
      --target engine/state.json --target hub/image-jobs.json

Writes LINEAGE-AUDIT.md and LINEAGE-AUDIT.json. A passing result is
necessary, not sufficient: rebuild into a temporary file and diff before
replacing any canonical data.
"""
import argparse
import json
from collections import Counter
from pathlib import Path

DEFAULT_TARGETS = (
    "engine/state.json",
    "hub/agent-reaction-history.json",
    "hub/image-jobs.json",
)
ID_KEYS = {
    "id", "eventId", "event_id", "jobId", "job_id",
    "reactionId", "reaction_id", "uid", "uuid",
}
# "event" is deliberately excluded: in this log it is often descriptive text.
TYPE_KEYS = ("type", "kind", "action", "eventType", "event_type")


def walk(node, path="", keys=None, scalars=None, ids=None):
    """Collect normalized key paths, scalar values, and identifier values."""
    if keys is None:
        keys, scalars, ids = Counter(), set(), set()
    if isinstance(node, dict):
        for key, value in node.items():
            child = f"{path}.{key}" if path else key
            keys[child] += 1
            if key in ID_KEYS and isinstance(value, (str, int)):
                ids.add(str(value))
            walk(value, child, keys, scalars, ids)
    elif isinstance(node, list):
        for item in node:
            walk(item, path + "[]", keys, scalars, ids)
    elif isinstance(node, str) and len(node) > 300:
        scalars.add(node[:300])
    else:
        scalars.add(json.dumps(node, sort_keys=True))
    return keys, scalars, ids


def pct(part, whole):
    return round(100.0 * part / whole, 1) if whole else None


def audit_activity(path):
    types, malformed, total = Counter(), 0, 0
    keys, scalars, ids = Counter(), set(), set()
    with Path(path).open(encoding="utf-8", errors="replace") as stream:
        for raw in stream:
            line = raw.strip()
            if not line:
                continue
            total += 1
            try:
                event = json.loads(line)
            except json.JSONDecodeError:
                malformed += 1
                continue
            if isinstance(event, dict):
                for key in TYPE_KEYS:
                    if key in event and event[key] is not None:
                        types[str(event[key])] += 1
                        break
            walk(event, "", keys, scalars, ids)
    return {
        "path": str(path), "events": total, "malformed": malformed,
        "types": types, "keys": keys, "scalars": scalars, "ids": ids,
    }


def audit_target(path, activity):
    target_path = Path(path)
    if not target_path.is_file():
        return {"path": str(path), "missing": True}

    data = json.loads(target_path.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        return {"path": str(path), "error": "expected a JSON object"}

    collection = "jobs" if isinstance(data.get("jobs"), list) else (
        "events" if isinstance(data.get("events"), list) else None
    )
    records = data.get(collection, []) if collection else []
    record_keys, record_values, record_ids = Counter(), set(), set()
    for record in records:
        walk(record, "", record_keys, record_values, record_ids)

    root = dict(data)
    if collection:
        root.pop(collection, None)
    root_keys, root_values, _ = walk(root)

    activity_keys = set(activity["keys"])
    record_field_hits = set(record_keys) & activity_keys
    root_field_hits = set(root_keys) & activity_keys
    record_id_hits = record_ids & activity["ids"]
    record_id_hits.update(
        value for value in record_ids
        if json.dumps(value) in activity["scalars"]
    )
    record_value_hits = record_values & activity["scalars"]
    root_value_hits = root_values & activity["scalars"]

    record_field_pct = pct(len(record_field_hits), len(record_keys))
    record_id_pct = pct(len(record_id_hits), len(record_ids))
    record_value_pct = pct(len(record_value_hits), len(record_values))
    root_field_pct = pct(len(root_field_hits), len(root_keys))
    root_value_pct = pct(len(root_value_hits), len(root_values))

    record_scores = [
        score for score in (record_field_pct, record_id_pct, record_value_pct)
        if score is not None
    ]
    record_passes = bool(record_scores) and min(record_scores) >= 90
    root_scores = [
        score for score in (root_field_pct, root_value_pct)
        if score is not None
    ]
    root_passes = not root_scores or min(root_scores) >= 90

    if record_passes and root_passes:
        verdict = "candidate: rebuild into a temporary file and diff"
    elif record_passes:
        verdict = "partial: record collection is covered; root state is not"
    else:
        verdict = "not reconstructable from activity.jsonl as it stands"

    return {
        "path": str(path), "bytes": target_path.stat().st_size,
        "collection": collection, "records": len(records),
        "record_field_coverage_pct": record_field_pct,
        "record_field_paths": len(record_keys),
        "record_fields_only_in_target": sorted(set(record_keys) - activity_keys)[:60],
        "record_id_overlap_pct": record_id_pct, "record_ids": len(record_ids),
        "record_value_coverage_pct": record_value_pct,
        "record_scalar_values": len(record_values),
        "root_field_coverage_pct": root_field_pct,
        "root_fields_only_in_target": sorted(set(root_keys) - activity_keys)[:60],
        "root_value_coverage_pct": root_value_pct,
        "root_scalar_values": len(root_values),
        "verdict": verdict,
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--activity", default="engine/activity.jsonl")
    parser.add_argument("--target", action="append", dest="targets")
    args = parser.parse_args()

    activity = audit_activity(args.activity)
    results = [audit_target(path, activity)
               for path in (args.targets or DEFAULT_TARGETS)]

    lines = [
        "# LINEAGE-AUDIT", "",
        f"Activity: `{args.activity}` — {activity['events']} lines, "
        f"{activity['malformed']} malformed, "
        f"{len(activity['types'])} recognized event types.",
        "", "## Event types",
    ]
    lines += [f"- `{kind}`: {count}"
              for kind, count in activity["types"].most_common(40)]

    for result in results:
        lines += ["", f"## {result['path']}"]
        if result.get("missing"):
            lines.append("- MISSING")
            continue
        if result.get("error"):
            lines.append(f"- ERROR: {result['error']}")
            continue
        lines += [
            f"- Verdict: **{result['verdict']}**",
            f"- Collection: {result['collection'] or 'none'} "
            f"({result['records']} records)",
            f"- Record field coverage: {result['record_field_coverage_pct']}% "
            f"of {result['record_field_paths']} paths",
            f"- Record ID overlap: {result['record_id_overlap_pct']}% "
            f"of {result['record_ids']} IDs",
            f"- Record scalar coverage: {result['record_value_coverage_pct']}% "
            f"of {result['record_scalar_values']} values",
            f"- Root field coverage: {result['root_field_coverage_pct']}%",
            f"- Root scalar coverage: {result['root_value_coverage_pct']}%",
        ]
        if result["record_fields_only_in_target"]:
            lines.append("- Record fields absent from activity:")
            lines += [f"  - `{field}`"
                      for field in result["record_fields_only_in_target"]]
        if result["root_fields_only_in_target"]:
            lines.append("- Root fields absent from activity:")
            lines += [f"  - `{field}`"
                      for field in result["root_fields_only_in_target"][:30]]

    lines += [
        "", "Long strings over 300 characters are compared by prefix only.",
        "Coverage is a necessary-condition check, not proof of semantic "
        "reconstruction. Passing still requires a temporary rebuild and diff.",
    ]
    report = "\n".join(lines) + "\n"
    Path("LINEAGE-AUDIT.md").write_text(report, encoding="utf-8")
    Path("LINEAGE-AUDIT.json").write_text(json.dumps({
        "activity": {
            "path": activity["path"], "events": activity["events"],
            "malformed": activity["malformed"],
            "types": dict(activity["types"]),
        },
        "targets": results,
    }, indent=2) + "\n", encoding="utf-8")
    print(report)


if __name__ == "__main__":
    main()
