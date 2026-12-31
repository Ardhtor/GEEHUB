#!/usr/bin/env python3
"""Read-only GEEHUB performance integration audit.

Run from the repository root: python3 expedite.py
Only EXPEDITE-REPORT.md is written.
"""
import re
from pathlib import Path

WATCH = (
    "engine/activity.jsonl",
    "engine/state.json",
    "hub/agent-reaction-history.json",
    "hub/image-jobs.json",
)
SERVER = Path("server/geehub-server.mjs")
HELPER = Path("server/geehub-expedite.mjs")


def human(size):
    value = float(size)
    for unit in ("B", "KB", "MB", "GB"):
        if value < 1024:
            return f"{value:.1f}{unit}"
        value /= 1024
    return f"{value:.1f}TB"


def main():
    lines = ["# EXPEDITE-REPORT", "", "## Watched state files"]
    for relative in WATCH:
        path = Path(relative)
        size = human(path.stat().st_size) if path.is_file() else "MISSING"
        lines.append(f"- `{relative}`: {size}")

    source = ""
    lines += ["", "## Server integration checks"]
    for path in (SERVER, HELPER):
        if path.is_file():
            source += path.read_text(encoding="utf-8", errors="replace") + "\n"
        else:
            lines.append(f"- `{path}`: MISSING")

    if source:
        checks = (
            ("whole-file activity read remains", bool(re.search(
                r"readFile\s*\([^)]*activity\.jsonl", source, re.I | re.S))),
            ("bounded tail reader present", "readJsonlTail" in source),
            ("newest-first response ordering present", bool(re.search(
                r"readJsonlTail[\s\S]{0,1200}\.reverse\(\)", source))),
            ("gzip negotiation present", "gzip" in source.lower()),
            ("ETag / 304 handling present", "etag" in source.lower() and "304" in source),
            ("cached JSON reads present", "readJsonCached" in source),
            ("immutable caching scoped to generated media", bool(
                "production/generated/" in source and "immutable" in source.lower())),
        )
        lines += [f"- {name}: {'yes' if passed else 'no'}"
                  for name, passed in checks]

    report = "\n".join(lines) + "\n"
    Path("EXPEDITE-REPORT.md").write_text(report, encoding="utf-8")
    print(report)


if __name__ == "__main__":
    main()
