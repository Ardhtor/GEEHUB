# GAY GRAND THEFT AUTO

A playable, top-down open-city social sandbox for GEEHUB. This is an original fictional game prototype, not a depiction of actual people or private relationships.

## Play

Open [the game](./index.html) in a browser, or serve the repository root locally with `python3 -m http.server 8000` and visit `/games/gay-grand-theft-auto/`.

## Current vertical slice

- Explore a compact city map with five districts and venues.
- Move with WASD or arrow keys; hold Shift to run.
- Interact with residents and locations using E.
- Enter or exit the car with F.
- Meet residents with daily routines; the in-world clock advances while the city continues around you.
- Build familiarity through repeat encounters, earn cash, and revisit locations.
- Save a local browser session or export a JSON activity log.

## World direction

Read [World and Simulation Direction](./WORLD_AND_SIMULATION.md) for the conflict-free design invariant, city life, relationships, training, homes, work, events, progression, and free-flowing play.

## Windows desktop release

The final target is a Windows x64 desktop game with a proper installer EXE, portable test build, offline play, and durable local saves. The browser version is the current development preview, not the final product. Read [Windows Executable Plan](./BUILD_AND_PACKAGING.md) for the Tauri 2 desktop architecture, persistence model, build pipeline, and release criteria. No EXE has been built or tested yet.

## Design boundary

The city, residents, dialogue, and encounters are fictional. The X handles @CumPassionately, @tyleraledbetter, and @andrewpsim remain research references only; they are not silently converted into game characters or evidence of personal relationships. The world can later use consented character submissions and clearly sourced public creative material.

## Current development boundary

This first slice establishes movement, interaction, locations, a lightweight social loop, and portable session records. It does not yet implement combat, police systems, multiplayer, real-time backend inscription, or a full 3D city. Keep future work cumulative and preserve the playable base.
