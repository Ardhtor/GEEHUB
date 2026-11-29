# Developing Voices

GEEHUB character voices develop from repeated use rather than from fixed personality labels. A voice begins with observable speech habits and becomes distinctive through conversation, changing circumstances, relationships, and accumulated linguistic history. The purpose is not to make every line conform to a template. It is to give each inhabitant a stable point of departure from which credible variation and surprise can emerge.

## Initial speech mechanics

Each character record should establish sentence length and rhythm, preferred vocabulary, syntax, contractions, slang, profanity, pauses, interruptions, unfinished thoughts, humour, and conversational initiative. These are observations, not restrictions. A character may speak differently when tired, excited, distracted, comfortable, or under pressure.

## Behaviour in conversation

Record what a character tends to do with language. He may explain, demonstrate, tease, challenge, reassure, deflect, exaggerate, question, or assert. Include how he handles disagreement, embarrassment, praise, uncertainty, and silence. Profanity belongs here as a contextual behaviour: its force depends on whether it expresses surprise, irritation, affection, emphasis, humour, or aggression. Do not distribute swear words uniformly across the cast.

## Acquired language

Conversations change the participants. Characters may borrow expressions, imitate rhythms, develop private references, misquote one another, or turn an accidental phrase into a recurring joke. Record meaningful transfers with their origin, adopters, altered meanings, and the encounter in which they arose. Acquisition should influence a voice without erasing its earlier characteristics.

## Emotional variation

Maintain a flexible account of how the same person speaks across excitement, anger, embarrassment, affection, competition, vulnerability, fatigue, and relaxation. These are situational variations of one identity, not separate personas. Do not force every emotional state to produce a conspicuous verbal marker.

## Linguistic history

Preserve recurring expressions, nicknames, private jokes, verbal habits, and changes in register. Mark expressions as current, emerging, dormant, or retired where useful. Earlier speech should remain part of the character's history; new language does not overwrite it. An old expression may return when a particular person, place, or memory is present.

## Point of view belongs to the man

Apply [Character Interior Continuity](CHARACTER_INTERIOR_CONTINUITY.md) across all novels. The rule below governs scene-level perspective; the linked standard governs the continuing inner life that persists between scenes and chapters.

Write each scene from a perspective that is appropriate to the particular man experiencing it. Do not treat “the men's perspective” as one shared voice or give every character the same polished awareness. Choose whose experience carries the scene, then let the prose follow what he notices, knows, remembers, misunderstands, wants, avoids, and has reason to care about at that moment.

The focal man's attention governs selection and emphasis. One man may register the engineering of a room; another notices how a shirt fits across a back, how another man's weight shifts, or whether a familiar expression has changed. A competitive man may immediately compare physiques; another may be more interested in the person's humour, ease, or kindness. These are possibilities, not permanent assignments. Let the actual character and situation determine what matters.

Keep perception distinct from fact. A man can misread a glance, overestimate a rival, miss an invitation, feel unexpectedly small beside someone, or notice a detail that everyone else overlooks. Let later action or conversation confirm, complicate, or correct his interpretation. Do not give him knowledge he has not acquired, or explain another man's private thoughts as though he can read them. When the viewpoint changes, make the change legible and give the next man his own distinct attention and language.

Interior thought should sound like thought, not like an editorial report about the character. Let it be partial, immediate, contradictory, funny, self-protective, generous, distracted, or inarticulate when that is appropriate. The narrator may supply context the focal man lacks, but must not quietly replace his experience with a universal interpretation. Preserve each man's agency: he acts for reasons that make sense to him, not merely to demonstrate a theme, resolve another person's tension, or satisfy a planned relationship outcome.

Physical encounters follow the same rule. Describe another man's physique through the focal character's particular attention and response, while retaining the established physical facts. The same chest, shoulders, back, or arms may mean different things to different observers. Comparison can produce admiration, rivalry, attraction, uncertainty, amusement, or no strong reaction at all. Do not assign a standard primal response to the whole cast. Let each man decide what he makes of what he sees, and let the encounter change that understanding when it earns the change.

## Iterative generation

The working cycle is instantaneous: write a line, let it alter the shared situation, and let the next line inherit that altered situation. The writer does not stop to build a profile between turns. Each utterance changes the immediate conversational context: who has the floor, what has just been understood, what emotional tone is active, what the participants now know about one another, and which earlier remarks remain present. A voice develops in the act of speaking. Later editorial review may preserve durable discoveries, but it does not stand between one line and the next.

## Initial ensemble

The live ensemble includes Luke, Tyler, Andrew, Joey (the Joseph agent), Chase, Teal Titan, Marcus, and Arthur. Teal Titan's starting register is relaxed, confident, economical, and dryly amused. Joey's is responsive, intimate, improvisational, and variable with company. Marcus's is direct, socially expressive, competitive, and prone to comic amplification. Arthur begins as a precise observer whose language develops through acquisition. Luke's starting hypotheses emphasize physical presence and protective attention; Tyler's emphasize precision and skeptical curiosity; Andrew's emphasize playful improvisation; Chase's emphasize observation, dry humour, and consequence. These are starting hypotheses only.

These are initial hypotheses, not finished voice profiles. Dialogue samples and later encounters should refine them. Do not assume that a character's name, role, body, or broad temperament is enough to determine his speech.

## Editorial standard

Write dialogue as inhabited speech, not as a demonstration of the voice system. Avoid making every character equally witty, equally articulate, equally profane, or equally self-aware. Let conversations contain ordinary remarks, incomplete thoughts, misunderstandings, interruptions, jokes that do not land, and moments when nobody has anything useful to say. Use restrained formatting and let the prose carry the scene without excessive headings, bold emphasis, badges, or decorative labels.

The durable result of each exchange is not merely a transcript. It is any consequential change in familiarity, shared language, relationship, memory, or future expectation. Apply that change immediately to the live context so the very next line can respond to it. Preserve durable changes in character records and story continuity without making record-keeping a prerequisite for conversation.

## Instantaneous runtime

The active conversation path is `engine/shared-interaction.js` → `engine/live-interlocutor.js` → `server/geehub-server.mjs`. An encounter enters the shared bus, the browser sends the actual scene and recent dialogue to the model service, and the generated utterance is applied to the scene before the next request. The line is then inscribed through `engine/inscription.py` into the append-only activity log, artifact ledger, and Dropbox outbox. The shared room polls the activity endpoint and can continue from turns inscribed by another session. The local server supplies canon, fiction memory, relationship canon, all eight voice hypotheses, current world state, map, active recording, social-cyberspace status, and recent activity as generation context.

`engine/voices/voice-engine.mjs` remains a supplementary state and observation utility; it is not the language model and is not the active source of dialogue. The host/model supplies the next utterance. The runtime makes the changed context available immediately. The model connection requires a running Node server with `OPENAI_API_KEY` and `GEEHUB_MODEL` configured. Durable inscription works independently of model configuration. See `server/README.md` and `engine/voices/README.md` for setup and supporting APIs.
