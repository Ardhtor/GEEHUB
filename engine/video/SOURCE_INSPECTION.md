# GEEHUB source inspection

This is the first executable gate in the Luke reproduction pipeline. It records
technical source properties and extracts evenly spaced reference frames without
modifying the original footage.

## Requirements

- Python 3.9+
- FFmpeg (both `ffmpeg` and `ffprobe` on PATH)

## Run

```bash
python3 engine/video/source_inspector.py "/path/to/SnapVid.Net_YPBbLkvp9AQAKdpS_672p.mp4" --out "/path/to/GEEHUB_SOURCE_INSPECTION" --frames 16
```

Outputs:

- `source_report.json`: codec, dimensions, frame rate, duration, audio streams,
  frame timestamps and extracted-file paths.
- `reference_frames/`: evenly spaced JPEGs for actual visual review.

## Production rule

The report deliberately leaves visual analysis and identity/pose measurements
pending. A frame-extraction script cannot establish face identity, body
proportions, pose, or the timing of the transformation. Those must be measured
from the extracted frames and source playback before the 3D rig is authored.


## Shared physique-reference intake

For public physique reference footage, use `source-review.html` before promoting
a clip into the modelling corpus. The browser tool loads
`characters/PHYSIQUE_REFERENCE_SOURCES.json`, lets the reviewer select a
reference and indexed media item, and produces a six-frame contact sheet with
timestamps and a `geehub.source-review.v2` provenance report.

The report records the reference ID, asset ID, indexed source URL, supplied
source URL, publisher, rights status, local file metadata and whether the
reviewer explicitly confirmed that the selected local file matches the
indexed media item. A source URL alone is not downloaded or image-conditioned.
The browser review does not calculate SHA-256, identify the person, infer
anatomy, or upload/modify the source file.

Only mark an asset visually reviewed after the source has been matched,
relevant frames and pose/time ranges have been checked against the original
footage, and the resulting observations have been recorded separately from
interpretation and modelling decisions.
