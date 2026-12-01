# Narrative Continuity Audit

**Started:** 24 November 2026  
**Status:** active whole-book continuity sweep; first-pass corrections and the Kirk Expedition Chapters I–IX body-level line edits are complete, but the full corpus is not yet clean.  
**Working rule:** correct demonstrable contradictions; preserve separate books and local geographies; record unresolved questions rather than filling them with invented canon.

## The naming boundary

GEEHUB is the repository and production workshop. It is not the name of the fictional world, a city, an institution, or a realm. The men should use the names that belong to their own lives and places. Northgate, the Institute of Becoming, the Complex, the Grand Meridian, the Measure House, the Twin Grounds, and Veyrthalis are distinct local names with distinct scopes. None is automatically the umbrella name for everything.

No single in-world name for the wider connected setting has yet been verified as a name coined by the men in a scene. Do not fill that absence by selecting a brand, a repository term, or a place name. Let the inhabitants reach the need for a wider name and give it to their shared world in ordinary conversation. The scene in which Andrew names the Institute's first software project **the Living Ledger** is a useful model: the name emerges from a disagreement about what the thing should mean, then the others test and adopt it.

The term **Tractus** appears in repository continuity and lore records. Until a story scene establishes who uses it and what they mean by it, treat it as an editorial/continuity label rather than the confirmed name the men give their world.

## Corrections made in this pass

| Area | Error | Correction |
|---|---|---|
| Character identity | The reaction interface displayed the agent ID `joseph` as “Joey,” despite the character records explicitly distinguishing Joseph from Joey. | The display name is now Joseph. Joey remains the separate Grand Meridian character. |
| Story interaction | Kirk Expedition scene actions were emitted as `UTTERANCE` events with `from: 'you'`. The reaction handler treats that event type as dialogue spoken by a named agent, so it discarded these events rather than responding to the visitor's action. | Scene actions and exhibition contributions now emit `ENCOUNTER` events, which the shared interaction and character-reaction systems accept. |
| Navigation | The chapter index listed Chapter XC — The Image I Could Not See twice. | Removed the duplicate entry. |
| Kirk Expedition production handoff | The former Kirk Expedition register and chronology retained stale counts and handoff information. | Reconciled the thirteen chapter source counts and hashes against GitHub. The nine Dropbox Paper bodies were read back on 25 November, before the subsequent chapter-heading and continuity-metadata changes; those Paper copies are now historical snapshots and require a fresh read-back after transfer. Chapters X–XIII have no verified Paper mirrors. |
| Editorial language | The AI narrative specification described the fiction as “GEEHUB” as though the product name were the world. | Reworded the passage to refer to the fiction, not the repository brand. |
| In-world naming | The editorial directive did not explicitly distinguish the production-workshop name from the names used by inhabitants. | Added a naming boundary: no externally assigned umbrella name; let characters name things through use and conversation. |
| Book I diegetic branding and age framing | The environmental rewrite gave the future city a sign reading “GEEHUB,” repeated the word across its surfaces, used “the Hub” as an established in-world name, and included several child-coded characters. | Removed the imposed brand and unearned proper name. An unmarked sign remains; Luke and Joseph defer naming the place until they understand it. The rewrite's child-coded roles are now adult residents or travelers. |
| Narrative register | `novel/WORLDS.md` used “the Hub,” “the system,” “world-engine,” “FOMO engine,” and “world graph” inside passages presented as story prose. | Recast the identified passages in terms of rooms, roads, maps, gatherings, and actions. |

## Kirk Expedition line-edit and census snapshot — 1 December 2026

The independent, unnumbered Kirk Expedition currently has thirteen chapter sources and 38,066 narrative words, excluding continuity records, by a consistent whitespace count of the GitHub files. Chapters I–IX have received the earlier focused body-level line-edit/compression pass. Chapters X–XIII are counted but still need expansion where the scene requires it and a full continuity review. The nine Dropbox Paper bodies were read back against their GitHub sources on 25 November 2026; later title and continuity-metadata edits have made those copies historical snapshots. They are not claimed to match the current sources. Chapters X–XIII have no verified Paper mirrors. GitHub remains canonical; Dropbox Paper is the production and reading surface. The expedition is unfinished: the next stages are the whole-work continuity sweep, final copyedit, and an earned ending. The detailed source counts and hashes are maintained in the [Kirk Expedition Completion Register](../novel/BOOK_II_COMPLETION_REGISTER.md).

## Manuscript-source correction

The numbered-series map originally linked `novel/BOOK_I.md` as if it were the consolidated manuscript for *The Road of Seven Wells*. On inspection it was an empty file. Its replacement is now an explicit source map. The candidate text is distributed across `REWRITTEN_OPENING.md`, `BOOK_I_FINAL_MOVEMENT.md`, `BOOK_I_CONTINUATION_02.md`, `BOOK_I_CONTINUATION_03.md`, and `BOOK_I_CONTINUITY_CHAPTERS.md`; the latter files contain overlapping chapter numbers and cannot be appended in sequence without comparison.

The series title is *The Road of Seven Wells*, as established in the Book I source map and numbered-series index. *The House of Open Screens* remains the legacy heading of the environmental rewrite branch and the name of the central house in Chapter V; it is not a competing series title. The earlier 162,974-word Book I estimate is now marked as an unverified historical repository-level figure, not a count of a consolidated manuscript.

## Book I register correction

The previous `novel/BOOK_I_EXPANSION_REGISTER.json` claimed 72 completed chapters and 187,204 words in `novel/BOOK_I.md`, citing the empty-file blob. Those records were not supported by the file they named. The register has been rebuilt against `novel/REWRITTEN_OPENING.md`: 72 headings, approximately 38,150 words, with all chapters queued for review. The old 72 chapter records and completion claims remain in a `legacy_unverified_chapters` field rather than being deleted or treated as valid current status. The unusual heading `XLIX-I — The Men Who Stayed` is retained as authored and flagged for ordinal review. This current register describes the rewritten opening only; it does not settle Book I's title or consolidate the overlapping continuation files.

## Character development — root cause of premature narrative decisions

The current continuity problems are not all isolated naming or copy-editing errors. A deeper issue is that the main cast is often more clearly defined by narrative function than by lived individual history. Luke, Tyler, Chase, Gabe, Andrew, and Joseph have useful foundations and several have detailed personality records, but *The Unplanned Convergence* has not yet dramatized enough of their ordinary lives, private wants, specific relationships, misunderstandings, humour, and decisions outside the central mechanism. A role such as “memory” or “measurement” can be a starting point; it cannot stand in for a person.

A concrete structural gap was found: the six-person ensemble had standalone records for Luke, Tyler, Chase, Gabe, and Andrew, but no Joseph record. A source-grounded [Joseph — Character Record](../characters/records/JOSEPH.md) has now been added. It consolidates what is established across the Convergence, the Joseph–Kirk continuity record, and the reaction-state model, while leaving appearance, personal biography, musical history, and other unsupported details open. The record explicitly distinguishes Joseph from Joey.

A development map, [The Unplanned Convergence — Character Development Register](../novel/CYBER_BLACK_HOLE_CHARACTER_DEVELOPMENT.md), now identifies the gap between role and lived person for all six characters, along with concrete scene work still required. The novel's premature city-naming dialogue has been removed from Chapter Four. The glass plaque remains blank, and the men cross into the city without deciding what to call it. This is not a permanent decree that the world remain unnamed; it is a refusal to assign a collective choice before the characters have earned one through their shared lives.

An initial source-scene pass has now been completed in the Convergence prologue and Chapters One–Four. Luke's practical habit, Andrew's baseball-related eccentricity, Tyler's repeated checking, Joseph's cautious handling of memory, Chase's source discipline, and Gabe's ambivalence about being interpreted are shown through actions. The first meal now makes clear that the six recognise fragments but do not yet know one another's ordinary lives. Their first agreement includes individual tensions rather than one polished maxim per role. Chapter Four's premature city-naming exchange has been removed; the blank plaque remains.

The next narrative revision should begin with individual baseline scenes and the first genuinely social encounters among the six. The goal is not more descriptive adjectives or more character-sheet prose. It is to make each man's decisions recognisably his own, and to let the group become a group through ordinary time, conflict, humour, care, and repair. This is an opening pass only. It does not mean that the ensemble's individual biographies or relationships are fully developed.

## Unresolved continuity questions

### First-person identity in “Three Years”

In `novel/WORLDS.md`, the passage **THREE YEARS** says that Joseph and “I” had been apart for three years, then describes Joseph reaching for the narrator's hand. The current AI-narrator contract permits first-person narration of received material and changed interpretation, but does not permit the AI voice to claim a human body or physical contact. The passage does not identify who “I” is. Joseph/Kirk continuity is established elsewhere, but that is not enough to silently assign this passage to Kirk or to the AI narrator. Establish the speaker from the originating scene or source before revising it.

### Chapter numbering and manuscript membership

The repository contains same-ordinal files in shared folders:

- `novel/CHAPTER_XXIII_SERUM_RULES.md` and `novel/CHAPTER_XXIII_THE_CHEST_IN_THE_WOODS.md`
- `novel/CHAPTER_XXXIII_THE_MAN_WHO_KNEW_HOW_TO_WAIT.md` and `novel/CHAPTER_XXXIII_THE_SECOND_CHAIR.md`
- `novel/chapters/CHAPTER_LXXIV_THE_FIRST_REPORT.md` and `novel/chapters/CHAPTER_LXXIV_THE_MORNING_HAS_ITS_OWN_ARCHITECTURE.md`
- `novel/chapters/CHAPTER_LXXV_THE_TABLE_AFTER_RAIN.md` and `novel/chapters/CHAPTER_LXXV_THE_WORKSHOP_OF_UNFINISHED_THINGS.md`

These may belong to different books or parallel continuities, because the repository carries three principal manuscripts and connected branches. Their headings alone do not establish a common sequence. Do not renumber them until each file has been mapped to its parent manuscript and the intended order has been checked against the continuation registers. The duplicate Chapter XC navigation link was an actual index error and has already been removed.

### Story text mixed with production traces

`novel/WORLDS.md` had 356 structured world-pulse records mixed into its story material: four malformed introductory pulses and 352 later records with Seth/Nick text, source-retention lines, and pressure/memory values. All 356 records are now preserved in `novel/WORLDS_ENVIRONMENT_PULSE_ARCHIVE.md`; the structured pulse blocks have been removed from the narrative file without deleting their contents or source paths. The remaining first-person speaker ambiguity in the “Three Years” passage is still unresolved.

### Cross-book relationships

The Joseph/Kirk direction, Andrew/Kirk's established history, Michael/Kirk's secret and gentle relationship, and the provisional Ian/Gabe/Kirk branch must remain distinct. The provisional triangle is not yet placed on the Kirk Expedition chronology. Do not collapse these relationships into one rivalry or assume disclosure, exclusivity, or a shared timeline that the scenes have not established.

### Andrew and Kirk — established affectionate bond; exact status still open

Kirk Expedition, Chapter IV — *The Promises That Keep* explicitly establishes that Andrew and Kirk share an affectionate bond older than the expedition. Their familiarity, chemistry, ordinary affection, and reciprocal promises are now stated in the chapter's continuity note; this should not be described as a newly formed attachment or as mere one-sided pursuit. Chapter VI continues the attention-pressure thread, while Chapter IX leaves a later conversation scheduled but unresolved. The precise status of the earlier bond—friendship, romance, former partnership, or another mutually understood arrangement—is still not named. Preserve the established affection without inventing exclusivity, a breakup, or a new disclosure. Future chapters should let the men clarify what the bond means to them where that distinction matters, while keeping Joseph and Kirk's chosen relationship continuity separate and intact.

## Additional first-pass corrections and open items

### Alternate Book I sources

The following staged/alternate sources were checked without merging or renumbering their contents:

- `BOOK_I_CONTINUATION_02.md` and `BOOK_I_CONTINUATION_03.md`: removed the repository brand from their file headings; their text did not contain child-coded cast references or an imposed `GEEHUB` place name.
- `BOOK_I_FINAL_MOVEMENT.md`: removed the repository brand from the heading and changed the arcade's child crowd to adult residents.
- `BOOK_I_CONTINUITY_CHAPTERS.md`: removed the repository brand from the heading; converted child-coded travelers and the faceless child into adult travelers/residents; changed the closing “Hub did not restart” line to “The place did not begin again.” The file remains an overlapping supplement, not an accepted insertion into the canonical sequence.

These edits do not make the alternate sources canonical. Their repeated chapter numbers still require comparison with the rewritten opening and one another.

### Other manuscript corrections

- `CHAPTER_XLIII_THE_EXCITEMENT_OF_BEING_HERE.md`: changed “male excitement in GEEHUB” to “male excitement among the men who lived there.” The paragraph now locates the feeling in the shared life of the western residence rather than the repository brand.
- `EXPANSION_VOLUME_THE_MANY_OPEN_ENDS.md`: removed GEEHUB from the volume heading and replaced the afterword's “GEEHUB's present” with “the men's present.”
- `MUSCLE_MYTH_GENTLE_KING_LION.md`: changed “primary GEEHUB name” to “primary story name”; changed children measuring their height to former residents' marks; described the procession's apprentices as adult; and changed the mountain guide's “childhood” familiarity to having known the route for many years.
- `THE_GOD_DADDIES_AFTER_THE_ROAD.md`: removed the repository brand from the post-book cycle heading.

### Kirk Expedition relationship knowledge and privacy

The current Kirk Expedition chapters distinguish the public Evermeasure exhibition from private relationships. Chapter VII explicitly records that the other residents do not know about Michael Brock and Kirk; Chapter VIII keeps their conversation on a private channel and outside the public record. Chapter IX does not turn Michael's absence into a vacancy or reveal the relationship. Preserve this knowledge boundary in later scenes: no resident may act on a secret they have not been told.

The first nine Kirk Expedition chapters contain no GEEHUB/Geehub setting label, no “the Hub” world-name, and no child/children references in the main chapter text. Their local geography remains the Kirk expedition's own atlas. This is a checked property of those nine chapter files, not a claim about every Kirk Expedition supporting document.

### The Hub is a machine/presence, not the wider world

The XXXII–XXXIV sequence supports “the Hub” as a particular in-world archive or machine presence: it prints instructions, stores and retrieves records, displays images, and has a terminal typeface. In Bill's account, the line “since before the Hub had a name” confirms that the machine has a name before that account is told. This is not evidence that the men named the entire country “the Hub.” The original naming scene for the machine is still not located; preserve the machine-name as a local designation and do not promote it to a world-name.

The second-chair sequence also gives a useful naming precedent. In `CHAPTER_XXXIII_THE_SECOND_CHAIR.md`, a voice from another community says, “We have several names. The one we use among ourselves is not yet ready to travel.” Its building is called the House of Returns, but the community's own collective name remains withheld by choice. Preserve that boundary. The inhabitants can own a name without being obliged to disclose it to visitors or narrators.

Two files currently share the ordinal XXXIII: `CHAPTER_XXXIII_THE_MAN_WHO_KNEW_HOW_TO_WAIT.md` (Bill's first-person account) and `CHAPTER_XXXIII_THE_SECOND_CHAIR.md` (Luke and the other men encounter the warm second chair and a new community). Chapters XXXII and XXXIV appear to connect to the second-chair sequence, but no source register assigns Bill's account to a distinct parent manuscript or alternate branch. Do not renumber or merge either file until their manuscript membership is established.

### Numbered production essay

`CHAPTER_XLI_THE_WORK_HAS_A_WEATHER.md` reads as a production essay rather than a diegetic scene: it directly addresses a “you,” refers to “the user,” and explains production practice. Its number and location under `novel/` make it appear to be part of a numbered narrative sequence, but its manuscript membership is unverified. Keep it unmapped until a parent book and intended form are established; do not silently rewrite it as dialogue or move it into a different book.

## Further setting-name corrections — 24 November 2026

### The Unplanned Convergence

`lore/CYBER_BLACK_HOLE_NOVEL.md` formerly placed the sign **GEEHUB CENTRAL** above the city's main building, referred to the map as the “Geehub map,” and had the Archivist say “Geehub needs both.” This gave the production brand a literal in-world city and setting name before the men had named anything. The sign is now blank. Andrew proposes naming the place; Joseph says they should live in it first; Luke agrees to leave the sign unmarked; Chase records **CITY NAME — TO BE CHOSEN BY ITS INHABITANTS**. Later occurrences now use local descriptions such as “the central hall” and “the central observatory.” The story's remaining “Hub” phrase belongs to a slogan on an interface image, not to the city name.

### The Tractus proposal

`lore/DEEP_LORE.md` contained a late section declaring **The Tractus** to be the name of the whole world and directing all future narration to use it. No scene in that document showed the men choosing that name. This contradicted the naming boundary and the earlier definition of Tractus as a continuity model. The declaration is now marked as an unadopted editorial proposal. Tractus remains the continuity architecture and navigable record model; it is not established as the inhabitants' name for the wider setting. The wider world-name remains open until the men name it in a scene.

The Seth and Nick branch gives the Tractus architecture a lived-world expression, as described in the repository-residents record. That branch-specific expression is not evidence that all connected settings, including Northgate, Veyrthalis, the Grand Meridian, the Scale Commons, the Seven Great Houses, or the Twin Grounds, share one in-world name.

### Connected atlases and local settings

The Confluence and the Great Tribal Territories are currently atlas/continuity labels. They help describe relationships between locally distinct places, but no scene has established either as a name the men use for the whole world. The Expansion Atlas, Volume III, is now titled **Expansion Atlas — Volume III: The People**, without the repository brand. Its setting description remains the Confluence and its connected districts as an editorial scope label.

The following setting/name corrections have also been made:

- `lore/GOLDEN_LION.md`: removed “Geehub” as a name for the wider landscape and the Lion's local geography. The Lion now speaks of living there, the lands beyond the Redwood Quarter, and his woodland estate and connected neighborhoods.
- `lore/EXPANSION_ATLAS_2026-11-10.md`: removed GEEHUB as the name of the connective geography; the Confluence remains an atlas description of inhabited exchange between distinct settings.
- `lore/ECONOMY_OF_FAVOURS.md`: changed the fictional economy's scope from “the economy of GEEHUB” to the shared economy of connected territories.
- `lore/GOD_PENIS_IDOL_CYCLE.md`: removed GEEHUB as the mythic setting name; the cycle now refers to the connected setting and its own mythic tradition.
- `lore/TRIBAL_TERRITORIES.md`: the territories are no longer called GEEHUB's territories; the production interface is distinguished from the inhabitants' world.
- `lore/IAN_GABE_KIRK_TRIANGLE.md`: the relationship branch no longer has “GEEHUB shared social world” as its setting. The exact local setting and wider in-world name remain open.
- `lore/HYPERSEXUAL_SUPERIORITY.md` and `lore/LOW_BAR_ORDINARY_MEN.md`: removed the repository brand from statements that described fictional society.
- `lore/veyrthalis/GEEHUB_NOVEL_CONTINUATION_2026-09-24.md`: removed GEEHUB from the title and changed the screen's “GEEHUB constellation” to “constellation map.” The remaining Hub references concern an archive/record presence and do not assign a setting-wide name.
- `lore/BEEFYTHIQ_BIOGRAPHIES.md`: replaced Hub-as-world language with “shared world,” “setting,” or “story” as appropriate.
- `lore/BEOWULF_AND_THE_GEATISH_COMPANY.md`: an observer group at the river expedition is now adult residents rather than children.
- `lore/EXPANSION_ATLAS_2026-11-10_VOLUME_III_THE_PEOPLE.md`: removed the repository name from the title.

These edits do not merge settings or establish a new umbrella name. Northgate, the Institute, Veyrthalis, the Grand Meridian, the Scale Commons, the Seven Great Houses, the Redwood Quarter, the Dad Convent, the Mexiancas, and the Twin Grounds retain their own local geography and continuity.

## Veyrthalis naming, duplication, and age corrections

The Veyrthalis branch supplies an important in-world standard for naming. In [Chapter VII — The Name We Withheld](../lore/veyrthalis/CHAPTER_VII_THE_NAME_WE_WITHHELD.md), the men encounter a person whose name has been deliberately covered in the record. In [Chapter VIII — The Name Not Restored](../lore/veyrthalis/CHAPTER_VIII_THE_NAME_NOT_RESTORED.md), he declines restoration and says he may answer when addressed, or may answer with nothing. Luke and the others do not force a name into the gap. This is the right model for the wider setting too: a name belongs to the people who use it, and withholding a name may itself be meaningful. Do not confuse this person's withheld identity with the still-unresolved name of the wider world; Veyrthalis remains its own established local setting.

Three exact duplicate passages were found and corrected:

- `CHAPTER_V_THE_GLASS_AND_THE_GUEST.md`: the section **The interval before the descent**, including both narrative paragraphs, appeared twice consecutively. One exact copy was removed.
- `CHAPTER_VI_THE_BASEMENT_IN_THE_WOODS.md`: **The room's second temperature**, including both paragraphs, appeared twice consecutively. One exact copy was removed.
- `CHAPTER_VII_THE_NAME_WE_WITHHELD.md`: **The name in the living air**, including both paragraphs, appeared twice consecutively. One exact copy was removed.

The headings and remaining scene text were preserved. These were copy duplications, not intentional refrains.

One background figure in `LOW_LEDGER_THE_FIRST_BELL.md` was described as “a child at the fountain.” It is now an adult resident. The technical phrase “child folder” in the Veyrthalis README is ordinary file-navigation language, not a character reference, and was left untouched. `KIRK_MENTAL_SPACE_THE_MARKED.md` now identifies the roster as fictional figures in the Veyrthalis narrative continuity rather than “GEEHUB figures.” Its character permissions and relationship limits remain intact.

The other Veyrthalis files inspected in this pass showed no repeated section headings, no GEEHUB/Geehub setting names, and no child-coded cast references in their story text. The editorial style guide and Joseph/Kirk index retain GEEHUB only in explicit production-history or style-guide contexts. The three repeated-section corrections and adult-cast change are now committed; this check covers the 17 Markdown files in `lore/veyrthalis/`, not every branch of the repository.

## Northgate sequence: age, naming, and title corrections

`CHAPTER_LXXXIII_THE_BOY_AT_THE_REDWOOD_ENTRANCE.md` depicted a minor separated from his father. The scene is now about an adult visitor, titled **The Young Man at the Redwood Entrance**. He is reunited with his father through the same careful staff response; the chapter's focus on safe wayfinding, respectful assistance, privacy, and institutional responsibility is preserved. The file was renamed to `CHAPTER_LXXXIII_THE_YOUNG_MAN_AT_THE_REDWOOD_ENTRANCE.md`, and the chapter index was updated.

`CHAPTER_LXXVII_THE_COACHS_SON.md` does not require an age correction: Travis is explicitly a young adult man in the present scene. References to his father teaching him to ride a bicycle or attending a school performance are retrospective family memories, not additional present-day child characters.

The titles **DUH!** (`CHAPTER_LXXXVIII_DUH.md`) and **DUH DUH!** (`CHAPTER_LXXXIX_DUH_DUH.md`) are intentional, character-originated titles, not placeholder text. Gabe's spontaneous “Duh!” becomes a shared joke with Dorian; the second title is then pinned to the print-room board as the name of their next working session. Preserve the wording and its origin. Do not replace these titles with generic labels.

## Arthur, Cyber Black Hole, and remaining production-language boundaries

### Arthur and the Fingerlands

`lore/ARTHUR_AND_FINGERLANDS.md` formerly made Arthur both a fictional hero and “the GEEHUB metascript,” then embedded direct instructions for repository editing in his character record. This mixed in-world knowledge with the external production workflow. The production method has been preserved in [Arthur as an External Growth Metaphor](ARTHUR_EXTERNAL_GROWTH_METHOD.md). Arthur's source record now describes him as the first hero of the Fingerlands and states that the separate production method is not part of his life or awareness inside the story. The Fingerlands retains its own geography.

### The Cyber Black Hole

`lore/CYBER_BLACK_HOLE_OF_GEEHUB.md` formerly treated Geehub as the wider world and described the Cyber Black Hole as a force at its centre. The story now says the friends call the gathering force at the centre of their shared world **the Cyber Black Hole**. The phenomenon has a name from its inhabitants; the surrounding world does not receive an external name. The central relation is described as a web of friends, places, and remembered events, not as “the Tractus” inside the story. The remaining `GEEHUB.CYBER_BLACK_HOLE` is explicitly marked as an external repository identifier.

### Other production-language boundaries

- `lore/AI_COACH.md`: removed GEEHUB from the coach's in-world training environment description.
- `lore/BEGINNING_OF_THE_DIMENSION.md`: changed “independent GEEHUB boards” to “independent story-world boards.”
- `lore/CHAT_MEMORY_NOVEL.md`: the production archive now preserves the story as history rather than personifying GEEHUB as its reader. Its GEEHUB title remains a file/production label, not an in-world setting-name.
- `novel/CONTINUATION_REGISTER_2026-11-20.md`: replaced the stale Northgate Chapter LXXXIII link and “boy's father” description with the renamed adult visitor chapter.
- `novel/CHAPTER_XXXII_THE_MEMORY_THAT_LOOKED_BACK.md`: an archived item previously described as “a child's drawing” is now “a small, careful drawing.” The line records the object, not a living character, and no unsupported maker is assigned.

## Cast-composition rule correction

`novel/CHAPTER_EXPANSION_PROTOCOL.md` formerly imposed an all-male cast across all active GEEHUB fiction, including incidental and background figures, unless the user changed it. That was too broad: it projected one dominant tone onto every distinct setting and contradicted adult women already present in some story branches. The protocol now requires each local continuity to preserve its established cast composition, allows male-dominated ensembles to remain recognisably themselves, prohibits a single demographic template across separate worlds, and explicitly requires all human characters in active fiction to be adults. This is a correction to the production rule, not an instruction to add or remove a character from any particular story without checking its canon.

## Downstream age and narrator consistency corrections

- `novel/chapters/CHAPTER_LXXXIV_THE_SIGN_THAT_FACES_BOTH_WAYS.md` was the direct sequel to the corrected Redwood Entrance encounter but still referred to the same adult visitor as “the boy” 26 times. It now describes him consistently as the young man/adult son. The father–son relationship, the sign test, the privacy boundary, and the facilities review remain intact. No personal identity is introduced.
- `novel/chapters/CHAPTER_XCIII_THE_LIONS_STINT.md` repeatedly called its adult visiting company “the boys” and described them as being supervised. The group is now “the men” or “the company”; the visit is a relationship between adult companions, with household staff handling the Lion's practical care and arrangements. The Lion's autonomy, the defined autumn stint, and the shared-household changes remain.
- `novel/chapters/CHAPTER_XCI_THE_LOWEST_BAR_IN_NORTHGATE.md` now describes the narrator as “writing the men in these stories toward an ideal,” not building men “in GEEHUB.”
- `novel/chapters/CHAPTER_XC_THE_IMAGE_I_COULD_NOT_SEE.md` now says the narrator writes its experience “into the archive,” not “into GEEHUB.” This keeps the AI narrator's point of view without making the repository a fictional place.
- `novel/CONTINUATION_REGISTER_2026-11-20.md` now links the renamed adult Redwood chapter and describes the father reunion without the retired child framing.
- `novel/CHAPTER_XXXII_THE_MEMORY_THAT_LOOKED_BACK.md` now labels the found artifact “a small, careful drawing,” without assigning an unsupported child maker.

In the 37-file `novel/chapters/` directory, the first nine Kirk Expedition story chapters and the later Northgate chapters were rechecked for child/teenage cast terms and GEEHUB/Geehub used as a place-name. The checked Kirk Expedition chapters are clear. The Northgate checks found the LXXXIV and XCIII regressions above; the other age-word hits were “minor detail/repair” used as an adjective, not a reference to a minor person, and the adult coach's son's remembered childhood. The GEEHUB appearances in the Kirk Expedition Spatial Atlas identify the external project atlas, not the local country.

## Audit method for subsequent passes

1. Identify the manuscript and local continuity before editing a scene.
2. Compare the passage with its chapter neighbors, character record, relationship record, place atlas, and current continuation register.
3. Check names, ages/adult framing, relationship knowledge, chronology, objects, routes, geography, point of view, and what each character could know at that moment.
4. Separate diegetic language from editorial notes, production metadata, and engine vocabulary.
5. Correct only what the evidence supports. Preserve earlier states and record unresolved conflicts.
6. Re-read the changed passage in sequence and verify its indexes and cross-references.

This audit is a living correction register. A clean file is not proof that the entire manuscript or every connected story has passed review.
