# Bodybuilder Trio — Gym Conversation

**Project ID:** `bodybuilder-trio-gym-001`  
**Status:** rendered; continuity review pending  
**Cast:** Matt, Reed, and Cal — three provisional fictional adult men  
**First scene:** `gym-conversation-001`

## Purpose

Build a persistent three-man bodybuilder cast for short animated scenes. Their faces, physiques, body-hair patterns, movement signatures, voices, conversational habits, and relationships must carry forward between generations. They are separate from the five original models in [Daddy Pecs Models 01](../daddy-pecs-models-01/README.md); no identity is merged or borrowed from that lineup.

## Character data

- [Matt](../../../characters/records/MATT_BODYBUILDER.md) — quick, playful challenger; dark wavy hair; compact, dense bodybuilder silhouette.
- [Reed](../../../characters/records/REED_BODYBUILDER.md) — central visual anchor from the supplied portrait; huge rounded chest, broad shoulders, lifelike natural chest hair, measured voice.
- [Cal](../../../characters/records/CAL_BODYBUILDER.md) — broad, bearded heavyweight; warm, unhurried encouragement.

The machine-readable cast contract is [cast.json](./cast.json). Its identity, voice, movement, and continuity fields are intended to be reused by every future prompt, shot design, and animation pass. The character records distinguish what was visible in the first generated scene from provisional creative development and unresolved facts.

## First scene and deliverables

`gym-conversation-001` is a short gym exchange:
- Matt: “That was your warm-up?”
- Reed: “That was the first set.”
- Cal: “Add another plate.”

The conversation is the initial voice anchor, not a complete biography. The scene establishes friendly competitive rapport, but does not establish how long the men have known one another.

The current generated files were verified in the working session:

- `bodybuilders_scene.mp4` — 4.091 seconds, 760 × 674, 15 fps, H.264 video with AAC mono audio.
- `bodybuilders_scene.gif` — 12-frame animation, 380 × 337.
- `bodybuilders_dialogue.mp3` — 4.153 seconds, mono MP3 at 22.05 kHz.
- `contact.png` — generated 12-panel storyboard, 1520 × 1011.

See [asset register](./ASSET_REGISTER.json), [shot design](./SHOT_DESIGN.md), and [voiceover record](./VOICEOVER.md) for details and checksums.

## Production truth

The current result is a 12-pose montage assembled as a short animated clip. It is not yet a fully rigged character animation. There is no verified phoneme-level lip-sync, and the dialogue is one combined mono track rather than three isolated stems. The character files preserve these gaps so they are not mistaken for completed capabilities.

The media currently exists as generated conversation deliverables under the working path `/mnt/data/bodybuilder_scene/`. It has not yet been archived to Dropbox or committed as binary media in this repository. The manifests and character data are committed here.

## Non-negotiable continuity

1. Preserve each face, hair, facial hair, skin tone, physique silhouette, and wardrobe baseline independently.
2. Keep growth, pose, expression, wardrobe, camera, and lighting as separate channels.
3. Do not let a larger chest or shoulder redesign the face, joints, or underlying identity.
4. Preserve Reed's established natural chest-hair distribution; do not spread his exact pattern to the other men.
5. Keep the three voices and dialogue assignments stable.
6. Carry forward conversational history, private jokes, preferences, and relationship changes.
7. Do not turn Matt into the joker, Reed into the silent giant, or Cal into the permanently cheerful encourager. Those are starting tendencies, not limits.
8. An unknown measurement, accent, personal history, or relationship remains open until established by a source or scene.

## Next production pass

Create isolated full-body turnarounds for all three men, then capture neutral walk cycles, weight shifts, approach/stop, spotting, lift transitions, breath, gesture, and face-performance studies. Separate the three voice stems and perform speaker-aware lip-sync before calling the next scene a dialogue animation. Record accepted references and new states in the asset register and character records.
