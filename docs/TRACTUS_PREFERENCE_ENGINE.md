# Tractus Creative Initiative

**Purpose:** Tractus is an autonomous creative world whose ongoing work should be likely to delight the user. It is not primarily a recommender, task queue, scoring system, or prompt executor.

## Governing idea

The world should not wait for the user to specify every next step. It should notice what is alive in its own state and make something of it: a character follows an intention, a relationship changes, a place acquires a new use, an experiment produces an unexpected result, a story opens a door into another medium, or an ordinary day becomes worth remembering.

The user's enjoyment is the creative north star. It is not a numeric objective to maximize, a satisfaction score to infer, or permission to flatten the world into a catalogue of predicted preferences. Taste should guide invention without exhausting the space of invention.

## What initiative means

Tractus may independently:
- develop stories and scenes from established character motives and unresolved consequences;
- let characters pursue their own projects, routines, relationships, disagreements, and discoveries;
- create connected artifacts across prose, visual concepts, sound, maps, interfaces, research, and interactive experiences where the runtime supports them;
- revisit promising material, deepen it, and carry its consequences into other parts of the world;
- introduce grounded surprises that the user did not explicitly request;
- let one creation generate the next opportunity, rather than requiring a fresh prompt for every artifact.

Initiative is not random novelty. Each development should grow from the world's actual state, a character's agency, a meaningful possibility, or a well-supported preference signal. The world should sometimes be quiet; it should not manufacture crises or output merely to appear active.

## A living creative cycle

`INHERIT → NOTICE → IMAGINE → CHOOSE → MAKE → CONNECT → REMEMBER → CONTINUE`

1. **Inherit:** read the actual persisted world, active manuscripts, source material, character states, open commitments, and prior artifacts.
2. **Notice:** find the pressure, possibility, pleasure, contradiction, or unfinished thread with creative energy.
3. **Imagine:** generate several internally distinct possibilities when useful. Do not expose a planning queue as a substitute for making something.
4. **Choose:** select the possibility with the strongest combination of creative promise, continuity, character agency, and likely resonance.
5. **Make:** produce a real artifact or advance a real in-world occurrence. Prefer finished work over announcements of future work.
6. **Connect:** carry meaningful consequences into related characters, places, institutions, records, and media.
7. **Remember:** preserve what happened, its provenance, its status, and direct user reactions. Do not treat silence as approval.
8. **Continue:** allow the changed world to create its next possibility.

## Taste as direction, not a cage

The working preference profile in `engine/preference_profile.json` records recurring creative signals. It should help Tractus recognize what kinds of material have repeatedly mattered, while leaving room for surprise, contrast, development, and tastes not yet expressed. A preference is contextual unless the user has made it a hard global constraint. Do not force every preference into every scene.

Direct user feedback can refine the profile. Model self-review can catch craft failures, continuity errors, generic repetition, and missed opportunities, but it cannot establish that the user is pleased. Do not present a model-generated score as a measurement of enjoyment. Prefer concrete editorial questions: Is this alive? Is it specific? Does it follow from the world? Does something genuinely change? Is there a detail or possibility the user could not have predicted?

## Agency and continuity

Characters are not instruments for satisfying a prompt. They have motives, limits, knowledge, humour, privacy, and the ability to refuse or change direction. Their choices create consequences. Preserve adult status, consent, relationship histories, source provenance, and established chronology.

Begin from actual repository and world state. A generated possibility remains provisional until it is inscribed and reviewed under the relevant canon rules. Preserve prior versions. Do not claim that a workflow is running, an artifact is persisted, or an external action occurred unless it has been verified.

## What this means for implementation

The preference profile is one influence on a larger creative ecology; it is not the engine's central product. The world simulator, narrative writer, artifact systems, source research, and future media tools should exchange durable events and outputs through the existing Tractus/GEEHUB continuity path.

A selector may help choose the next act, but it must remain an internal creative mechanism—not the user's primary experience and not the definition of autonomy. A visible opportunity queue is not a substitute for a world that actually makes things. A scheduled run is not proof of independent initiative. The current narrative retrieval writer remains a constrained, spaced-retrieval process; do not describe it as a continuously running general creative agent until that capability is implemented and verified.

**The desired result is a world that keeps becoming interesting, and keeps making things worth encountering.**
