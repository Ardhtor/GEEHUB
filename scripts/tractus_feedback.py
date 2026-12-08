#!/usr/bin/env python3
"""Append explicit user feedback for Tractus preference calibration."""
from __future__ import annotations

import argparse
import json
import uuid
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LEDGER = ROOT / "engine" / "preference_feedback.jsonl"
POLARITIES = ("like", "dislike", "correction")
SCOPES = ("global", "project", "character", "scene", "medium")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--polarity", choices=POLARITIES, required=True)
    parser.add_argument("--signal", required=True, help="Specific preference signal or correction.")
    parser.add_argument("--scope", choices=SCOPES, default="global")
    parser.add_argument("--source", default="conversation")
    parser.add_argument("--artifact", default="")
    parser.add_argument("--quote", default="", help="Optional short user-authored phrase.")
    args = parser.parse_args()

    signal = args.signal.strip()
    if len(signal) < 8:
        parser.error("--signal must contain at least 8 non-whitespace characters.")
    record = {
        "feedback_id": "preference-feedback-" + uuid.uuid4().hex[:16],
        "created_at": datetime.now(timezone.utc).isoformat(),
        "source": args.source.strip() or "conversation",
        "artifact": args.artifact.strip() or None,
        "polarity": args.polarity,
        "signal": signal,
        "scope": args.scope,
        "evidence_quote": args.quote.strip() or None,
        "proposed_profile_effect": None,
    }
    LEDGER.parent.mkdir(parents=True, exist_ok=True)
    with LEDGER.open("a", encoding="utf-8") as stream:
        stream.write(json.dumps(record, ensure_ascii=False, separators=(",", ":")) + "\n")
    print(record["feedback_id"])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
