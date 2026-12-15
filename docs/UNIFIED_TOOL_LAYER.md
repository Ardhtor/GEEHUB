# Unified Workbench

The home page work surface is a command runner, not a catalogue of capabilities. A command calls the existing executable layer, awaits its completion where possible, and reports returned state.

## Commands

- **Research and make a visual** reads the current repository world, runs the corpus scry, builds a provenance-aware prompt, awaits the existing image worker, and reads back the worker's job record. The image worker remains responsible for rendering, media persistence, artifact registration, and Tractus inscription. Its returned status is reported as-is; a queued or local-only image is not described as complete.
- **Inspect current world** reads world, project, spatial, state, and recent activity sources independently.
- **Continue the scene** invokes the existing live interlocutor.
- **Advance the world** invokes one explicit autonomy tick and the optional sensation response.
- **Inscribe an observation** sends a user observation through the shared interaction bus and reports its current inscription status.

## Boundaries

The workbench creates no duplicate world state, image queue, artifact ledger, or event stream. Existing executables remain authoritative for their own work. Repository JSON and Tractus activity are read as separate sources. Local browser job records are used only to verify the image worker's returned job state. A missing local engine or media API remains a visible failure, not a simulated success.

The current integration has been statically read back from GitHub. It still requires a live local-server and image-engine run to verify end-to-end behavior.
