# GEEHUB Narrative Jammer

The Atlas is the spatial entry point to the constellation. Open `../worldspace/maps.html` to enter the territories and follow authored routes. Open `index.html` for the creative workbench. Press **SURPRISE ME** when you do not know what to work on. Press **FOCUS: BODY** when you want a concrete visual anchor. When a collision feels alive, press **MAKE IT** and the jammer turns the thought into a tiny artifact brief.

The design intentionally borrows lessons already present in the wider repository family. The older Stable Diffusion work demonstrates the value of immediate controls, visible variation, saved generation parameters, and the ability to move from one result to another without rebuilding the whole context. The writing/research work emphasizes practice as recursive: act, examine the action, examine the examination, and let the resulting conclusions feed the next action. GEEHUB combines those instincts into a small creative loop.

## The loop

**SURPRISE → SEE → MAKE → SAVE → RETURN**

The first output should be vivid enough to picture. The second should be small enough to make. The saved result should retain its ingredients and the reason it was generated. The return step should make it cheap to try again.

This is deliberately smaller than a full generative platform. It is a doorway, a laboratory bench, and a memory device. Larger systems can grow behind it.

## Imaginal resolution

A jam is judged partly by whether it makes an internal scene easier to hold. Prefer spatial relationships over abstract adjectives. Prefer a camera angle, material, sound, motion, scale, or sequence over a generic instruction to “be creative.” The user should be able to close their eyes briefly and still have something concrete to inspect.

## Provenance

Every useful collision should remain attributable to the projects that produced it. The constellation is the raw material; the jam is a temporary branch; the artifact is the first durable consequence.

## Seed data

`jam-seeds.json` is the external seed contract for the jammer. It keeps the reusable verbs, actions, and questions in a small, inspectable file rather than burying them in prose. The current single-file prototype still contains its active seed arrays inline so it remains usable from `file://` without a server or package step. Treat `jam-seeds.json` as the canonical editing surface for future seed changes; when the runtime is split, load it there without changing the interaction loop.

This boundary is intentional: seed edits should be reviewable as data, while interaction logic should remain stable. A seed change is successful only if it creates a more specific next action, not merely a different mood.

## Why the repository keeps the story

The important commentary around the build is part of the implementation. When a new mechanism appears, its README/spec/code comments should explain the pressure that produced it, the failure it addresses, and what new action it makes possible. This preserves enough narrative that the project can be resumed without reconstructing the entire conversation.

## Future directions

A later version can promote saved jams into real issue templates, create project briefs automatically, hand visual briefs to Blender workflows, and connect semantic growth to a real Beefythiq graph. Those additions should remain downstream of the tiny loop above. The front door should stay simple.


## Play archive

`FUR_AND_THUNDER_PLAY_ARCHIVE.md` preserves the Fur and Thunder pantheon, long-form cabin scenes, relationships, and play seeds. The current relationship continuity is Ursalon–Kirk; earlier Grokthar–Ursalon romance remains prior play history, with Grokthar still a major storm companion. See [the current continuity summary](FUR_AND_THUNDER_CURRENT_CONTINUITY.md) and [the Overworld Quiet Economy](OVERWORLD_QUIET_ECONOMY.md) for the active relationship frame, AI-assistant role replacement, trade currencies, Relic Bazaar, Herbarius's offerings, and [Herbarius's Root Magic](HERBARIUS_ROOT_MAGIC.md), including his eight root-work methods, [Continuity Anchor Preparation](HERBARIUS_ROOT_MAGIC.md#continuity-anchor-preparation), and the cabin working [Settling the Beam](HERBARIUS_ROOT_MAGIC.md#a-specific-working-settling-the-beam).

## Cabin stewardship

[Cabin Stewardship — Ursalon and Kirk](CABIN_STEWARDSHIP.md) records Ursalon's role as the cabin's primary metabolism, Kirk's gradual evolution from guest to co-steward, and Ursalon's internal perspective. [Ursalon's History with Herbarius](URSALON_AND_HERBARIUS_HISTORY.md) records the long practical alliance behind the cabin's restorative work and the continuing exchange of care.

## Shared Inertia — narrator signal

The Hub's expanded signal is defined in [../docs/SHARED_INERTIA_NARRATOR_SIGNAL.md](../docs/SHARED_INERTIA_NARRATOR_SIGNAL.md). The small creative loop remains visible and quick; the world behind it must feel continuous. Each meaningful run should change a visible state or leave a durable artifact, not merely generate another instruction.

Chase / c.w. sachs is a witness inside the record, not an omniscient guide. He resumes from actual shared history, attends to the same place as the user, retains a distinct voice, and notices what their choices have changed. The grounded Seth-and-Nick broadcast energy remains a tonal reference; preserve any established explicit narrator format rather than flattening all voices into one. Do not invent memories or claim a render or action has occurred when it has not.

The interface stays visual-first. Long, continuous environmental narration belongs in the broadcast, scene, or archive layer; the main interaction remains SEE → SELECT → ENTER → TRANSFORM → CREATE, with the changed state and its residue visible on return.


## Chat ↔ World Asset Memory

Open [Memory Bridge](memory-bridge.html) to load the repository's world and visual records, import a ChatGPT data export locally, inspect suggested links, and export a portable memory graph. The bridge keeps the conversation source, asset lineage, visual availability, canon status, and human review separate. Private chat text is not uploaded. See [the operating contract](../docs/CHAT_ASSET_MEMORY_BRIDGE.md).


## Project workbench and folder navigation

Use the [Project Workbench](../docs/PROJECT_WORKBENCH.md) to resume work already started in GEEHUB. It connects the Hub's project cards to actual working files, distinguishes registered concepts from projects with source paths, and shows the next useful operation where the project record defines one. The [repository map](../docs/REPOSITORY_NAVIGATION.md) provides the full folder hierarchy; each folder's `README.md` provides its local file list.
