#!/usr/bin/env python3
"""GEEHUB's living language layer.

The activity stream is the source of truth. This module records speech as it
happens and derives a shared lexicon from those events; it does not pre-assign
catchphrases to characters or turn every utterance into a permanent saying.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
ACTIVITY_LOG = ROOT / "engine" / "activity.jsonl"
EVENT_SOURCE = "engine.language"
SAFE_ID = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{0,159}$")


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def stable_id(*parts: str) -> str:
    raw = "\x1f".join(str(part) for part in parts)
    return "lang-" + hashlib.sha256(raw.encode("utf-8")).hexdigest()[:24]


def _text(value: Any, field: str, limit: int = 2000) -> str:
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{field} must be a non-empty string")
    value = value.strip()
    if len(value) > limit:
        raise ValueError(f"{field} exceeds {limit} characters")
    return value


def _append(event: dict[str, Any]) -> dict[str, Any]:
    try:
        from .inscription import inscribe_event
    except ImportError:
        from inscription import inscribe_event
    return inscribe_event(event, source=EVENT_SOURCE)


def _events() -> list[dict[str, Any]]:
    if not ACTIVITY_LOG.exists():
        return []
    records = []
    with ACTIVITY_LOG.open("r", encoding="utf-8") as handle:
        for number, line in enumerate(handle, 1):
            if not line.strip():
                continue
            try:
                event = json.loads(line)
            except json.JSONDecodeError as exc:
                raise ValueError(f"Invalid activity record at line {number}: {exc}") from exc
            if isinstance(event, dict) and str(event.get("type", "")).startswith("language_"):
                records.append(event)
    return records


def record_utterance(
    speaker: str,
    utterance: str,
    *,
    scene_id: str,
    audience: list[str] | None = None,
    context: str = "",
    observed_by: str = "narrative",
    at: str | None = None,
) -> dict[str, Any]:
    """Record a spoken line without deciding whether it becomes shared language."""
    speaker = _text(speaker, "speaker", 120)
    utterance = _text(utterance, "utterance", 4000)
    scene_id = _text(scene_id, "scene_id", 160)
    event_id = stable_id("utterance", scene_id, speaker, utterance, at or "")
    return _append({
        "id": event_id,
        "at": at or utc_now(),
        "type": "language_utterance",
        "artifact_kind": "spoken-utterance",
        "title": f"{speaker}: {utterance[:72]}",
        "utterance_id": event_id,
        "speaker": speaker,
        "utterance": utterance,
        "scene_id": scene_id,
        "audience": sorted(set(audience or [])),
        "context": context.strip(),
        "observed_by": observed_by,
        "action": "Preserve the utterance as conversational evidence; do not promote it automatically.",
    })


def register_expression(
    expression: str,
    origin_event_id: str,
    *,
    meaning: str = "",
    status: str = "emerging",
    at: str | None = None,
) -> dict[str, Any]:
    """Promote an observed utterance into a phrase under development."""
    expression = _text(expression, "expression", 300)
    origin_event_id = _text(origin_event_id, "origin_event_id", 160)
    if status not in {"emerging", "shared", "private", "retired"}:
        raise ValueError("status must be emerging, shared, private, or retired")
    known = {event.get("id") for event in _events()}
    if origin_event_id not in known:
        raise ValueError("origin_event_id must identify an existing language event")
    phrase_id = stable_id("expression", expression.casefold(), origin_event_id)
    return _append({
        "id": stable_id("register", phrase_id, at or ""),
        "at": at or utc_now(),
        "type": "language_expression_registered",
        "artifact_kind": "living-expression",
        "title": expression,
        "phrase_id": phrase_id,
        "expression": expression,
        "origin_event_id": origin_event_id,
        "meaning": meaning.strip(),
        "status": status,
        "action": "Track this expression from its observed origin; later use may change its meaning or status.",
    })


def set_expression_status(
    phrase_id: str,
    status: str,
    *,
    reason: str = "",
    at: str | None = None,
) -> dict[str, Any]:
    """Record a status change without rewriting the phrase's earlier history."""
    phrase_id = _text(phrase_id, "phrase_id", 160)
    if status not in {"emerging", "shared", "private", "retired"}:
        raise ValueError("status must be emerging, shared, private, or retired")
    phrase = next((e for e in _events() if e.get("type") == "language_expression_registered" and e.get("phrase_id") == phrase_id), None)
    if phrase is None:
        raise ValueError("Unknown phrase_id")
    return _append({
        "id": stable_id("status", phrase_id, status, at or ""),
        "at": at or utc_now(),
        "type": "language_expression_status",
        "artifact_kind": "language-status-change",
        "title": f"{phrase.get('expression', phrase_id)}: {status}",
        "phrase_id": phrase_id,
        "status": status,
        "reason": reason.strip(),
        "action": "Record the current social status while preserving the expression's earlier uses and meanings.",
    })


def record_use(
    phrase_id: str,
    speaker: str,
    utterance: str,
    *,
    scene_id: str,
    relation: str = "adoption",
    interpretation: str = "",
    at: str | None = None,
) -> dict[str, Any]:
    """Record a character adopting, adapting, questioning, or declining a phrase."""
    phrase_id = _text(phrase_id, "phrase_id", 160)
    speaker = _text(speaker, "speaker", 120)
    utterance = _text(utterance, "utterance", 4000)
    scene_id = _text(scene_id, "scene_id", 160)
    allowed = {"adoption", "mutation", "quotation", "question", "misunderstanding", "decline"}
    if relation not in allowed:
        raise ValueError("unsupported phrase relation")
    phrase = next((e for e in _events() if e.get("type") == "language_expression_registered" and e.get("phrase_id") == phrase_id), None)
    if phrase is None:
        raise ValueError("Unknown phrase_id")
    return _append({
        "id": stable_id("use", phrase_id, speaker, scene_id, utterance, at or ""),
        "at": at or utc_now(),
        "type": "language_expression_use",
        "artifact_kind": "language-use",
        "title": f"{speaker} uses {phrase.get('expression', phrase_id)}",
        "phrase_id": phrase_id,
        "speaker": speaker,
        "utterance": utterance,
        "scene_id": scene_id,
        "relation": relation,
        "interpretation": interpretation.strip(),
        "action": "Add this situated use to the expression's lineage without overwriting its origin.",
    })


def lexicon(*, include_retired: bool = False) -> list[dict[str, Any]]:
    """Derive current phrase histories from immutable inscription events."""
    events = _events()
    phrases: dict[str, dict[str, Any]] = {}
    for event in events:
        kind = event.get("type")
        phrase_id = event.get("phrase_id")
        if kind == "language_expression_registered":
            phrases[phrase_id] = {
                "phrase_id": phrase_id,
                "expression": event.get("expression", ""),
                "origin_event_id": event.get("origin_event_id"),
                "meaning": event.get("meaning", ""),
                "status": event.get("status", "emerging"),
                "registered_at": event.get("at"),
                "uses": [],
            }
        elif kind == "language_expression_status" and phrase_id in phrases:
            phrases[phrase_id]["status"] = event.get("status", phrases[phrase_id]["status"])
            phrases[phrase_id]["status_history"] = phrases[phrase_id].get("status_history", []) + [{
                "status": event.get("status"),
                "reason": event.get("reason", ""),
                "at": event.get("at"),
                "event_id": event.get("id"),
            }]
        elif kind == "language_expression_use" and phrase_id in phrases:
            phrases[phrase_id]["uses"].append({
                "speaker": event.get("speaker"),
                "utterance": event.get("utterance"),
                "scene_id": event.get("scene_id"),
                "relation": event.get("relation"),
                "interpretation": event.get("interpretation", ""),
                "at": event.get("at"),
                "event_id": event.get("id"),
            })
    result = list(phrases.values())
    if not include_retired:
        result = [item for item in result if item["status"] != "retired"]
    return sorted(result, key=lambda item: item["registered_at"] or "")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    show = sub.add_parser("lexicon", help="derive the current living lexicon")
    show.add_argument("--include-retired", action="store_true")
    args = parser.parse_args()
    if args.command == "lexicon":
        print(json.dumps(lexicon(include_retired=args.include_retired), ensure_ascii=False, indent=2))
        return 0
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
