#!/usr/bin/env python3
"""Retrieve a public X video post and produce a GEEHUB source-inspection package.

Requires yt-dlp, ffmpeg, and ffprobe. The source post URL must be an exact X/Twitter
status URL. This script does not bypass private, deleted, paywalled, or access-
restricted posts. It never stores browser cookies in the project output.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

VIDEO_EXTENSIONS = {".mp4", ".mov", ".m4v", ".mkv", ".webm", ".avi"}


def require_executable(name: str) -> str:
    path = shutil.which(name)
    if not path:
        raise RuntimeError(f"Required executable not found on PATH: {name}")
    return path


def validate_status_url(value: str) -> tuple[str, str]:
    parsed = urlparse(value)
    host = (parsed.hostname or "").lower()
    if host not in {"x.com", "www.x.com", "twitter.com", "www.twitter.com", "mobile.twitter.com"}:
        raise ValueError("Expected an exact public x.com or twitter.com status URL.")
    match = re.search(r"/([^/]+)/status/(\d+)", parsed.path)
    if not match:
        raise ValueError("URL must contain /<account>/status/<numeric-post-id>.")
    return match.group(2), value


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(8 * 1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def locate_video(output_dir: Path) -> Path:
    candidates = [
        p for p in output_dir.iterdir()
        if p.is_file() and p.suffix.lower() in VIDEO_EXTENSIONS
        and not p.name.endswith(".part")
    ]
    if len(candidates) != 1:
        names = [p.name for p in candidates]
        raise RuntimeError(
            f"Expected exactly one downloaded video, found {len(candidates)}: {names}"
        )
    return candidates[0]


def run_json_command(command: list[str]) -> dict:
    completed = subprocess.run(command, check=True, capture_output=True, text=True)
    return json.loads(completed.stdout)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("post_url", help="Exact public X/Twitter status URL containing the video")
    parser.add_argument("--output", type=Path, required=True,
                        help="New output directory for original media and inspection results")
    parser.add_argument("--work-title", default=None,
                        help="Canonical Hulum's Cave work title, if already verified")
    parser.add_argument("--cookies-from-browser", default=None, metavar="BROWSER",
                        help="Optional local browser cookie source for posts your account is authorized to view")
    parser.add_argument("--frames", type=int, default=24,
                        help="Evenly spaced reference frames to extract (default: 24)")
    parser.add_argument("--analysis-fps", type=float, default=2.0,
                        help="Temporal analysis sample rate (default: 2 fps)")
    args = parser.parse_args()

    post_id, post_url = validate_status_url(args.post_url)
    output_dir = args.output.expanduser().resolve()
    if output_dir.exists() and any(output_dir.iterdir()):
        raise RuntimeError(f"Output directory is not empty; refusing to overwrite: {output_dir}")
    output_dir.mkdir(parents=True, exist_ok=True)

    ytdlp = require_executable("yt-dlp")
    require_executable("ffmpeg")
    require_executable("ffprobe")

    download_dir = output_dir / "original"
    download_dir.mkdir(exist_ok=True)
    command = [
        ytdlp, "--no-playlist", "--no-progress", "--write-info-json",
        "--write-thumbnail", "--format", "bestvideo+bestaudio/best",
        "--merge-output-format", "mp4", "--output",
        str(download_dir / "%(id)s.%(ext)s"), post_url,
    ]
    if args.cookies_from_browser:
        command[1:1] = ["--cookies-from-browser", args.cookies_from_browser]

    try:
        subprocess.run(command, check=True)
    except subprocess.CalledProcessError as exc:
        raise RuntimeError(
            "yt-dlp could not retrieve this X post. X may have rejected the request, "
            "the post may be unavailable, or the extractor may need an update. "
            "Do not treat a thumbnail or mirror snippet as the video. For a post you "
            "can view, obtain its public original video through an authorized browser "
            "route, then run engine/video/source_inspector.py on that local file."
        ) from exc

    source = locate_video(download_dir)
    info_path = source.with_suffix(source.suffix + ".info.json")
    if not info_path.is_file():
        alternatives = list(download_dir.glob("*.info.json"))
        info_path = alternatives[0] if len(alternatives) == 1 else None
    info = json.loads(info_path.read_text(encoding="utf-8")) if info_path else {}

    probe = run_json_command([
        require_executable("ffprobe"), "-v", "error", "-show_streams",
        "-show_format", "-of", "json", str(source),
    ])
    video_stream = next(
        (s for s in probe.get("streams", []) if s.get("codec_type") == "video"), None
    )
    if not video_stream:
        raise RuntimeError("Downloaded file has no decodable video stream.")

    inspection_dir = output_dir / "inspection"
    inspector = Path(__file__).resolve().parent / "source_inspector.py"
    analyzer = Path(__file__).resolve().parent / "analyze_source.py"
    subprocess.run([
        sys.executable, str(inspector), str(source),
        "--out", str(inspection_dir), "--frames", str(args.frames),
    ], check=True)

    temporal_path = inspection_dir / "temporal_analysis.json"
    temporal_command = [
        sys.executable, str(analyzer), str(source),
        "--fps", str(args.analysis_fps), "--width", "320",
        "--output", str(temporal_path),
    ]
    temporal_result = subprocess.run(temporal_command, capture_output=True, text=True)
    temporal_status = "generated" if temporal_result.returncode == 0 else "failed"
    if temporal_status == "failed":
        (inspection_dir / "temporal_analysis_error.txt").write_text(
            temporal_result.stderr[-4000:], encoding="utf-8"
        )

    record = {
        "schema": "geehub.hulums-cave.x-video-intake.v1",
        "retrieved_at_utc": datetime.now(timezone.utc).isoformat(),
        "post": {
            "url": post_url,
            "status_id": post_id,
            "post_text_title": info.get("title"),
            "uploader": info.get("uploader"),
            "uploader_id": info.get("uploader_id"),
            "upload_date": info.get("upload_date"),
            "timestamp": info.get("timestamp"),
            "description": info.get("description"),
        },
        "work": {
            "canonical_title": args.work_title,
            "title_status": "user-supplied-or-verified" if args.work_title else "post-title-only",
        },
        "payload": {
            "file": str(source.relative_to(output_dir)),
            "bytes": source.stat().st_size,
            "sha256": sha256_file(source),
            "container": probe.get("format", {}).get("format_name"),
            "duration_seconds": float(probe.get("format", {}).get("duration", 0) or 0),
            "video_codec": video_stream.get("codec_name"),
            "width": video_stream.get("width"),
            "height": video_stream.get("height"),
            "frame_rate": video_stream.get("avg_frame_rate"),
            "audio_streams": [
                {k: s.get(k) for k in ("codec_name", "sample_rate", "channels", "duration")}
                for s in probe.get("streams", []) if s.get("codec_type") == "audio"
            ],
        },
        "inspection": {
            "reference_frames": str((inspection_dir / "reference_frames").relative_to(output_dir)),
            "technical_report": str((inspection_dir / "source_report.json").relative_to(output_dir)),
            "temporal_analysis": str(temporal_path.relative_to(output_dir)) if temporal_status == "generated" else None,
            "temporal_analysis_status": temporal_status,
            "visual_review": "pending-human-review",
            "audio_review": "pending-listening-review",
            "status": "payload-retrieved-and-technical-inspection-generated; not yet visually/audio reviewed",
        },
        "provenance": {
            "creator_account_in_post_metadata": info.get("uploader_id") == "HulumsCave",
            "needs_manual_post_attribution_check": True,
            "warning": "Verify the post is authored by @HulumsCave before adding this payload to the canonical Hulum's Cave corpus.",
        },
    }
    (output_dir / "intake-record.json").write_text(
        json.dumps(record, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(json.dumps({
        "status": "retrieved",
        "post_id": post_id,
        "video": str(source),
        "sha256": record["payload"]["sha256"],
        "duration_seconds": record["payload"]["duration_seconds"],
        "reference_frames": args.frames,
        "temporal_analysis": temporal_status,
        "intake_record": str(output_dir / "intake-record.json"),
        "visual_audio_review": "still required",
    }, indent=2))
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"Hulum's Cave X video intake failed: {exc}", file=sys.stderr)
        raise SystemExit(2)
