# Windows executable plan

## Final deliverable

The intended release is a native Windows x64 application named **GAY GRAND THEFT AUTO**. The browser build remains the fast iteration target; it is not the final deliverable. The release should install and launch like a normal desktop game, open directly into the city, and work offline after installation.

The first packaged release should include an installer EXE, a portable build for testing, durable local save data, and no requirement to open a terminal or browser manually.

## Recommended technology

Use **Tauri 2** as the desktop shell around the existing HTML/CSS/JavaScript game.

- Keep the current canvas renderer and interaction code while the game is still a 2D vertical slice.
- Move simulation data out of the page into versioned JSON files under the game assets.
- Use a small Rust host layer for durable file access, save slots, export/import, application identity, and future native integrations.
- Keep the game playable without a network connection. No account, server, or telemetry should be required.
- Build Windows x64 first. Do not add macOS/Linux packaging until the Windows build is stable.

Tauri is preferred over Electron for the initial release because the game does not need a bundled Chromium runtime or Node integration. If later 3D rendering, modding, or platform requirements make that tradeoff unsuitable, revisit the shell before expanding native dependencies.

## Desktop experience

On launch, show the game directly. A small title screen may offer Continue, New Session, Settings, and Credits, but must not become a launcher full of chores.

Desktop requirements:
- Windowed and borderless-fullscreen modes, sensible default resolution, resize-aware canvas.
- Keyboard and controller input, with remappable controls.
- Pause on focus loss; simulation time pauses rather than advancing invisibly while the app is in the background.
- Adjustable audio, display scale, text size, and camera sensitivity.
- Autosave at safe checkpoints plus manual save slots.
- Save migration with explicit version numbers and backup before migration.
- A visible way to export or back up a save; no cloud account required.
- No browser address bar, browser storage dependency, or developer console in the release build.

## Persistence model

The current browser localStorage save is prototype scaffolding only. Replace it with a versioned local profile:

- profile.json: settings, selected avatar, current save slot.
- saves/slot-01/state.json: fast-load snapshot.
- saves/slot-01/activity.jsonl: append-only record of consequential actions.
- saves/slot-01/backups/: rotating pre-migration and periodic backups.

Each event should record a stable event ID, schema version, in-world timestamp, actor, action, location, affected entities, state changes, and the simulation rule or player input that caused it. Snapshots accelerate loading; the event stream preserves history. The local single-player build must not pretend to have synchronized world state.

## Build and release pipeline

The release process should be repeatable from a clean checkout:

1. Install pinned Node, Rust, and Tauri toolchain versions.
2. Run formatting, static checks, and automated simulation tests.
3. Build the web assets.
4. Run the Tauri Windows release build.
5. Produce the installer EXE and a portable test artifact.
6. Launch the packaged build on a clean Windows environment.
7. Verify first launch, save/load, export/import, window resizing, keyboard/controller input, offline operation, and upgrade from the previous save schema.
8. Record version, commit SHA, build date, artifact hashes, and test results in the release notes.

Use a signed installer for public distribution once a code-signing identity is available. Until then, clearly identify unsigned test builds; do not imply that Windows SmartScreen warnings indicate malware or that the build is signed.

## Milestones

### 1. Playable desktop shell
Package the existing city prototype without changing its game rules. Confirm the window, input, offline launch, and save path.

### 2. Free-flowing city simulation
Replace the mandatory-feeling objective chain with optional discoveries and invitations. Add spontaneous encounters, resident-to-resident activity, flexible schedules, and meaningful accept/decline/reschedule behavior. Missing an invitation never damages a relationship.

### 3. Persistent world
Move people, places, routines, events, and relationships into data files. Add event inscription and save migration. Make the same simulation rules run in browser preview and desktop build.

### 4. Full city
Expand neighborhoods, interiors, vehicles, training, food, home customization, work, nightlife, and community events. Add controller support and audio before content scale makes the input and presentation layers expensive to change.

### 5. Release candidate
Stabilize performance, accessibility, save integrity, installer behavior, and clean-machine testing. Only call it a release when the actual EXE has been built and tested.

## Definition of done

The project is not complete merely because a web page runs or a packaging configuration exists. The final handoff requires a real Windows EXE, a reproducible build path, a tested installer, durable saves, and a verified playable session from a clean installation. Until those artifacts exist, describe the game as a prototype in development.
