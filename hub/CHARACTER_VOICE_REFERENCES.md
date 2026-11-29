# Character Voice References
## User-designated public account mappings

The user has assigned five public social accounts as personality and voice references for fictional GEEHUB characters. These references are part of the character-design corpus and are separate from the fictional characters' established biographies.

| GEEHUB character | Public reference | Platform | Character record |
|---|---|---|---|
| Luke | [@PaapaMurph](https://x.com/PaapaMurph) | X | [Luke](../characters/records/LUKE.md) |
| Tyler | [@TylerALedbetter](https://x.com/TylerALedbetter) | X | [Tyler](../characters/records/TYLER.md) |
| Chase | [@c.w.sachs](https://www.instagram.com/c.w.sachs/) | Instagram | [Chase](../characters/records/CHASE.md) |
| Gabe | [@river_m_g](https://www.instagram.com/river_m_g/) | Instagram | [Gabe](../characters/records/GABE.md) |
| Andrew | [@andrewpsim](https://x.com/andrewpsim) | X | [Andrew](../characters/records/ANDREW.md) |

## Living language implementation

Character language is built in code, not assigned as a glossary after the fact. The event-sourced implementation is [engine/language.py](../engine/language.py). It records situated utterances, registers an expression only when there is an observed origin, and preserves later adoption, mutation, quotation, misunderstanding, questioning, and refusal as separate events. The current lexicon is derived from the append-only Tractus activity stream; it is not a second vocabulary database.

An expression can remain emerging, become shared, stay private, or be retired. These are revisable social states, not measures of a character's importance. One use does not make a catchphrase. Keep the speaker, scene, original wording, and later context so a phrase can develop without losing where it came from.

The Joseph / Joey public-reference mapping remains in the machine-readable reference map. It is a creative reference mapping, not a substitute for observing how the fictional Joseph actually speaks in scenes. His language should develop through his own recorded dialogue and relationships.

## Review state

These are user-designated source mappings. The current public web viewer could not open the five profile pages, and indexed search did not supply a representative collection of their posts. Accordingly, the repository does not claim to have established account-specific personality findings yet. The current voice notes in each character record are derived from pre-existing GEEHUB canon, not invented observations of these account holders.

The machine-readable map is `hub/character-personality-references.json`. The profiles are also listed in `hub/social-cyberspace.json` and appear in the common feed's source selector. Sharing an individual post will bring it into the feed for a character-specific response.

## How the references should refine characters

A later review should examine public posts and captions rather than infer a personality from a username, profile image, or isolated post. Record source URLs and visible dates. Look for recurring public-facing patterns: sentence length and cadence, humour, conversational directness, recurring topics, how the account responds to other people, and how it expresses approval, disagreement, surprise, or enthusiasm. Separate direct observations from the interpretation used to shape the fictional character.

Use broad stylistic qualities rather than copying exact phrases, catchphrases, or distinctive creative expression. The character should remain recognizably part of GEEHUB. The account can refine the delivery, not silently replace the character's history, motives, relationships, or interior life. Do not infer private psychology, health, relationships, or other sensitive details about the account holders.

## Existing character foundations

- **Luke:** direct, protective, body-aware, social; his attention begins with the person and the room around him.
- **Tyler:** curious, skeptical, precise, quietly competitive; he looks for measurable change and what no longer matches.
- **Chase:** observant, decisive, dry, narrative-minded; he waits for the consequence and chooses what matters.
- **Gabe:** process-aware, identity-conscious, growth-driven; he tracks how attention and social signal alter the next baseline.
- **Andrew:** a big, muscular Italian baseball player with blue eyes; genuinely eccentric, associative, deadpan, athletic, and socially warm. His @andrewpsim mapping is a user-designated public voice reference; his physical identity and eccentricity are direct user-established canon.

These foundations predate the account mapping and remain active while the external references await direct review.


## Personality development now in canon

The five fictional characters have been expanded independently of any unreviewed account observations. Luke's protective presence now has the complication of overhelping; Tyler's precision has the complication of retreating into certainty; Chase's observational strength has the complication of remaining outside his own relationships; Gabe's sensitivity to social signal has the complication of letting attention direct his next state; Andrew's momentum has the complication of outrunning agreement. Each record now includes an emotional range, humour, ways of showing affection, conflict and repair patterns, repeatable habits, and a specific growth direction.

The first shared demonstration is [Chapter LXXV — The Table After Rain](../novel/chapters/CHAPTER_LXXV_THE_TABLE_AFTER_RAIN.md). The machine-readable version is in [agent-reaction-states.json](agent-reaction-states.json). These developments come from GEEHUB's own canon and are not attributed to the real account holders.


## Andrew — physical and sporting identity

The user has established Andrew as a big, muscular Italian baseball player with blue eyes and an unusually associative, genuinely eccentric mind. His exact position, team, playing level, regional background, accent, and measurements remain open. Baseball is an active part of his life, while his eccentricity appears in the peculiar systems and observations he develops around the game. The new narrative artifact [Chapter LXXVI — The Field Has Its Own Echo](../novel/chapters/CHAPTER_LXXVI_THE_FIELD_HAS_ITS_OWN_ECHO.md) demonstrates the combination without attributing these fictional traits to the real public account.
