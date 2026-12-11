# Hulum's Cave — X video retrieval and inspection

X post text, thumbnails, and mirrored search snippets are discovery evidence only. A video is not inspected until its original moving-image payload has been retrieved and examined.

## Primary source

- Creator timeline: https://x.com/HulumsCave
- Creator media timeline: https://x.com/HulumsCave/media

For each work, capture the exact creator-authored status URL. Confirm that the account is `@HulumsCave`; do not use a third-party mirror as the canonical source. The post URL and downloaded media file must remain separately identifiable.

## Automated intake

Requirements: a current `yt-dlp`, `ffmpeg`, and `ffprobe`.

```bash
python3 -m pip install -U yt-dlp
# Install FFmpeg separately and ensure ffmpeg + ffprobe are on PATH.

python3 engine/video/fetch_hulums_x_video.py \
  "https://x.com/HulumsCave/status/POST_ID" \
  --work-title "CANONICAL WORK TITLE" \
  --output "research/hulums-cave/ingest/WORK_ID"
```

The script accepts only an exact X/Twitter status URL. When retrieval works, it stores the original downloaded video and yt-dlp metadata, computes SHA-256, probes container/video/audio streams, extracts 24 evenly spaced reference frames, and runs the existing temporal analyzer. It writes an `intake-record.json` that keeps post identity, payload identity, and inspection state separate.

If a post is viewable only through an account the operator is authorized to use, an optional local browser-cookie source can be passed with `--cookies-from-browser BROWSER`. Cookies remain local and are not written into the repository. Do not export, upload, or commit browser cookies.

## Fallback when X rejects automated retrieval

X's video endpoints and yt-dlp's extractor can fail or change. If the extractor returns an access/parse error, do not mark the item recovered and do not substitute a thumbnail, mirror, or repost. Use an authorized browser session to obtain the original public media file where the platform allows it, then inspect that local file directly:

```bash
python3 engine/video/source_inspector.py "/path/to/original.mp4" \
  --out "research/hulums-cave/ingest/WORK_ID/inspection" --frames 24

python3 engine/video/analyze_source.py "/path/to/original.mp4" \
  --fps 2 --width 320 \
  --output "research/hulums-cave/ingest/WORK_ID/inspection/temporal_analysis.json"
```

If neither route can retrieve the original payload, record the exact post URL, error, retrieval date, and status as `inaccessible`; do not infer the video from the post text.

## Human review required

The automated report is an intake aid, not the completed analysis. Review the original playback and extracted frames, then create a timestamped annotation covering:

- shot boundaries, holds, cuts, transitions, and total duration;
- camera position/movement, framing, perspective, and environment;
- character identity anchors, poses, expressions, and actual shape changes;
- clothes, surface, lighting, render quality, and visible artefacts;
- audio presence, speech/music/effects, timing, and relation to movement;
- narrative trigger, progression, escalation, and ending.

Compare pose and framing before calling a change “growth”. Record both what is directly visible/audible and any separate engineering hypothesis. Keep the downloaded original immutable; all contact sheets, audio extracts, analysis JSON, and annotations are derivative files.

## Current limitation

The research web connector can identify some X post titles in mirrored search results, but it has not returned the creator's original video bytes or stable post permalinks for the surfaced examples. Therefore no new Hulum's Cave video has been marked directly inspected yet.
