# GravesBeef — DeviantArt Gallery

**Source:** https://www.deviantart.com/gravesbeef/gallery/all  
**Account:** GravesBeef  
**User designation:** Primary user-owned creator/source surface for GEEHUB research  
**Required scope:** Complete public gallery, every paginated result, all visible gallery folders, and scraps where exposed by the platform.

## Collection boundary

This register covers works published by the GravesBeef account. It is distinct from [GravesBeef Favourites](./DEVIANTART_FAVOURITES_SOURCE.md), which records works collected from other artists. Do not merge the two streams: authorship and curation are different relationships.

## Access and verification state

The account page was identified by the user. A complete item-level crawl has not yet been completed or verified. Do not claim that all deviations have been imported until every available page and folder has been traversed and the resulting record count reconciled against the platform's visible totals. Preserve unavailable, deleted, mature-gated, or otherwise inaccessible items as explicit unresolved entries when their existence is independently visible; never fabricate titles or media metadata.

## Required item record

For each deviation, preserve: stable platform deviation ID when available; title; creator/account; canonical URL; publication and update dates when visible; description; tags; media type; folder/collection; mature/access status where exposed; retrieval timestamp; and verification status. Keep original artwork at its source URL unless the user supplies a permitted local copy or the artist grants reuse rights.

## Research and production flow

Source observation → provenance record → visual analysis → relationship to existing characters/worlds → production proposal → accepted canon or clearly labelled experiment.

Visual analysis can cover silhouette, proportions, expression, pose, gesture, clothing, materials, lighting, colour, camera, environment, transformation stages, and implied action. Keep observations distinct from interpretations. Do not infer a real person's identity or biography from an image. Do not assume permission to reproduce, modify, train on, or commercially use third-party artwork.

## Build requirements

- Exhaust pagination rather than sampling the first page.
- Traverse every publicly visible gallery folder and scraps surface.
- Store stable IDs and canonical links; deduplicate by deviation ID, not title.
- Preserve creator attribution and the original description/tags as source metadata.
- Track crawl completeness, page cursors, totals where visible, failures, and last verification time.
- Make re-runs incremental: detect new, edited, deleted, and newly inaccessible items without overwriting prior provenance.
- Keep gallery records separate from favourites records, while allowing cross-links for works appearing in both.
- Feed selected observations into character design, visual canon candidates, worldbuilding, story scenes, and generated production branches without automatically promoting them to canon.

**Current state:** source registered; exhaustive enumeration pending. No claim of completed import is made.
