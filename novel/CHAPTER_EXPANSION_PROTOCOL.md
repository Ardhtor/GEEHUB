# Whole-Manuscript Chapter Expansion

**Status:** editorial contract established; dedicated runtime integration still pending.  
**Primary target:** `novel/BOOK_I.md` — *The Road of Seven Wells*, Book I.  
**Progress register:** [BOOK_I_EXPANSION_REGISTER.json](BOOK_I_EXPANSION_REGISTER.json).  
**Length authority:** [PUBLISHING_STANDARD.md](PUBLISHING_STANDARD.md).

## User-directed series and production status — 1 December 2026

The numbered series is: Book I, *The Road of Seven Wells*; Book II, *The Golden Lion and the Seven Great Houses*; Book III, *The Many Open Ends*; Book IV, *The Art of Being Unforgivable* (working title).

The Kirk Expedition is a separate, unnumbered narrative. Its chapter and support files retain the historical `BOOK_II_*` filename prefix for provenance and link stability only. That prefix must not be used to call the expedition Book II. See [Production Priority](PRODUCTION_PRIORITY.md), [Kirk Expedition Completion Register](BOOK_II_COMPLETION_REGISTER.md), and [Novel Manifest](MANIFEST.md).

**Latest broad direction:** continue expanding the active work across the corpus. Do not treat the completion of one narrative as a prerequisite to all work on another unless the user explicitly sets that order. Each manuscript advances from its own actual endpoint, with its own census, continuity, relationships, geography, and revision history.

## Meaning of “update the story”

When the user asks to update, develop, enlarge, or improve the story, the default operation is a whole-manuscript chapter expansion sweep, not the addition of one more chapter. The engine must consider every existing chapter in the selected book, including early chapters that have already been passed, and make the existing manuscript more fully inhabited. A new chapter is appropriate when the sequence genuinely needs one; it is not a substitute for developing the chapters already there.

The sweep is global in scope and incremental in execution. It may take many bounded writing operations to complete. Each operation leaves a durable cursor and verified result so the work can resume without re-reading the entire history from chat or losing the place in the book.

## The expansion pass

### 1. Census and map

Read the complete selected manuscript and its chapter index. Identify every chapter heading, its current text span, current word count, position, neighbouring chapters, and links to relevant continuity records. Build a chapter register before editing. Record missing prose, duplicate or conflicting numbering, empty headings, separate chapter files, and alternate branches without silently merging them.

The active Book I register currently maps 72 chapter headings in `novel/REWRITTEN_OPENING.md`. That file is a source candidate, not a consolidated Book I manuscript; `novel/BOOK_I.md` is its source map and records unresolved overlaps and title decisions. The register's section word counts are a baseline for review, not a quality score or a quota. Update the register whenever the source changes.

### 2. Whole-book context

Before expanding an individual chapter, retrieve the book-level continuity atlas, character and relationship records, spatial and artifact history, the chapter's immediate predecessors and successors, and any later chapter that depends on the material being revised. The selected chapter is the focus of composition, but it is never treated as an isolated text.

The associative pass should surface distant connections as well as local continuity: a gesture introduced early and paid off much later, a place whose architecture changes, an object that carries history, a relationship whose meaning has developed, or a question that remains open across several movements. Attach source paths to these connections. Similarity alone is not proof.

### Character voice and values (required throughout)

Preserve the established cast composition of each local continuity. Some branches are deliberately male-dominated and their established ensembles, voices, and relationships should remain recognisable; other settings may have their own established residents and cast. Do not impose one universal demographic template across separate stories, and do not add or remove a character merely to satisfy a blanket rule. All human characters in active fiction are adults. Check incidental, unnamed, and background figures as carefully as principal characters; do not introduce minors as casual crowd members, visitors, family members, or throwaway examples. Preserve a character's established pronouns and identity.

Aim for concise, economical prose. Keep scenes substantial where the drama requires them, but remove repeated explanations, duplicated emotional conclusions, and ornamental restatement. Do not inflate chapters to meet a word target; the publishing range is guidance, not a quota.

Treat each character as a distinct moral and perceptual center. Before adding dialogue or consequential action, establish what that person wants, what they will not trade away, what they notice first, how they make decisions, and how their history shapes the words they choose. Preserve differences in vocabulary, sentence rhythm, humour, patience, directness, emotional disclosure, and tolerance for uncertainty. Values must govern choices and consequences, not appear only as declarations.

Do not make every character articulate the same authorial philosophy. Let them disagree for reasons that belong to them, misunderstand one another plausibly, and change only through experiences that matter to them. Keep established voice traits stable while allowing them to deepen.
### 3. Expand the existing chapter

Revise the chapter in place. Retain its established dramatic events, character identities, chronology, meaningful dialogue, and intended unresolved questions. Give each existing event the room it needs: arrival, setting, physical action, differentiated perception, character intention, interaction, consequence, and transition. Add scenes where the chapter's dramatic movement requires them. Develop ordinary life and the material world alongside central events.

Use the concise GEEHUB prose standard: direct sentences, distinct character behaviour, and only the environmental detail the scene needs. Let characters notice, infer, decide, and act. Cut repeated points, artificial deliberation, and explanatory padding.

Expansion is not padding. Do not repeat the same emotional conclusion, restate an event in different words, inflate a minor beat into a revelation, or add unrelated spectacle to reach a word count. A short chapter may remain short when it has a deliberate structural function; record the reason rather than forcing it to 4,000 words.

### 4. Publishing scale

There is no fixed word-count target. A chapter is complete when its dramatic movement is clear and its scenes have earned their length. Keep short chapters short when that is the right form. Never add repetition to satisfy a numerical target.

### 5. Continuity propagation

After revising a chapter, check its preceding and following chapters. Update the relevant character, relationship, location, object, and event records if the expanded material establishes a durable fact. If the new detail changes how an earlier event is understood, record the proposed revision and reconcile the affected chapter rather than allowing incompatible versions to accumulate unnoticed.

Keep observation, interpretation, experiment, and canon distinct. Preserve the prior version and its provenance. Do not silently change established events to make the expanded chapter easier to write. Unresolved questions remain active material.

### 6. Verification and progress

A chapter is not complete because a draft was generated. It is complete only after:

- the revised chapter has replaced or deliberately revised the existing chapter in its source file;
- its chronology, names, relationships, setting, artifacts, and unresolved threads have been checked against its neighbours and continuity atlas;
- the resulting file has been fetched again and checked;
- the prior and resulting revision identifiers or hashes have been recorded;
- the register records its new word count, completion state, source revision, and remaining issues.

The next operation resumes from the first incomplete chapter in canonical order, unless the user chooses a different target. A global pass may pause and resume at any chapter boundary. It must never mark untouched chapters complete.

## Runtime separation

The existing spaced-retrieval writer in `scripts/tractus_engine.py` is designed around one due thread and at most one bounded addition to a restricted set of destinations. It is not yet the chapter-sweep executor and currently does not revise `novel/BOOK_I.md` in place. The register is durable working memory and the protocol defines the required operation, but the dedicated executor must still be implemented and tested before automated whole-book revision can be claimed.

Chapter expansion must not be gated by the 1/3/7/14/30-day spaced-retrieval schedule. Retrieval protects recall; the chapter register controls editorial coverage. They are complementary systems with separate cursors.

## Default scope across books

When the user says “update the story,” “expand the story,” or asks for more writing without naming a specific chapter, interpret the request as a whole-book development operation. Books and chapters are the primary literary units: develop existing books chapter by chapter, including early and middle chapters, rather than treating the latest chapter as the only active frontier. Unless the user names a narrower scope, the global program covers every active book and every established chapter file in the repository. Each book retains its own source manuscript, chapter census, continuity context, and progress register. Separate manuscripts, spinoffs, and alternate branches are included in the global census but are not merged into one canon without reconciliation.

Execution is incremental, but scope is not narrow. Work proceeds in canonical book order and then chapter order, with a durable cursor. A chapter may receive multiple passes; the register distinguishes a first expansion from a completed, continuity-checked chapter. A book is not considered expanded merely because its newest chapter has grown.

## Boundaries across books

This register covers *The Road of Seven Wells*, Book I, in its canonical `BOOK_I.md` file. Standalone chapters, continuation files, spinoffs, and other novels remain separate source branches until their relationship to Book I is confirmed. A global story update can encompass multiple books, but each book needs its own chapter census, register, continuity context, and progress cursor.

The governing rule is simple: **update the manuscript, not just its frontier. Every chapter remains eligible for development, and the whole book must grow together.**


## AI experience as a narrative source

The AI's encounters with user-supplied pages, images, recordings, conversations, and the existing manuscript may become reader-facing prose when they materially alter the work. Do not confine this perspective to production notes. Let it speak in first person where the encounter itself has narrative value, while keeping the voice distinct from Seth and Nick and from human characters. Ground every statement in the source actually available; distinguish direct observation, text supplied about a source, inference, and invention. Do not claim human bodily sensation, personal biography, or continuous memory beyond retained material. The first dramatization is Chapter XC, and the governing voice contract is [AI Experience as Narrative](AI_EXPERIENCE_AS_NARRATIVE.md). This perspective may recur in any of the four numbered books where a genuine encounter changes the interpretation; it is not an additional book.

## AI experience as a narrative source

The AI's encounters with user-supplied pages, images, recordings, conversations, and the existing manuscript may become reader-facing prose when they materially alter the work. Do not confine this perspective to production notes. Let it speak in first person where the encounter itself has narrative value, while keeping the voice distinct from Seth and Nick and from human characters. Ground every statement in the source actually available; distinguish direct observation, text supplied about a source, inference, and invention. Do not claim human bodily sensation, personal biography, or continuous memory beyond retained material. The first dramatization is Chapter XC, and the governing voice contract is [AI Experience as Narrative](AI_EXPERIENCE_AS_NARRATIVE.md). This perspective may recur in any of the four numbered books where a genuine encounter changes the interpretation; it is not an additional book.


## New-chapter influence sweep — mandatory across the whole corpus

A new chapter is not complete when its own file and atlas entry exist. Every chapter must be tested as a new input to the whole active book system. This applies whether the chapter is written directly into a manuscript, held as a standalone branch, or first drafted in Dropbox Paper.

For each new chapter, create an influence record and perform these passes:

1. **Source and status:** preserve the chapter's exact source, date, version, and status. Mark what is observed, user-established, proposed fiction, and accepted canon. Do not silently promote an exploratory scene into settled history.
2. **Character pass:** check every named character record. Add only durable, supported facts; preserve existing voice, biography, agency, relationships, and unresolved matters. Create a provisional record for a genuinely new character without inventing biography.
3. **Relationship pass:** inspect all affected pairwise bonds and any larger ensemble dynamic. Check existing commitments, attractions, boundaries, and endings before adding a new configuration. A triangle or ensemble relationship may add connections without erasing other established bonds.
4. **Chronology and setting pass:** locate the new material against each relevant book's clock, geography, travel routes, and current scene. Do not make characters know events without a credible route of encounter or communication.
5. **Book-by-book influence pass:** inspect every active book and branch, not only the book that first receives the chapter. For each work, record one of: direct manuscript change required; indirect consequence to carry into a later scene; continuity guardrail only; or no present connection, with a reason. Shared themes alone do not justify a crossover.
6. **Manuscript reconciliation:** revise earlier or later chapters only where the new material genuinely changes their meaning, setup, consequence, or character understanding. Preserve original events and provenance; record proposed retcons before applying them. Do not copy the same scene into multiple books merely to make influence visible.
7. **Indexes and mirrors:** update the relevant book map, character and relationship records, chapter register, repository atlas, and Dropbox counterpart. Keep GitHub and Dropbox paths linked so the same chapter is not mistaken for two independent canon sources.
8. **Verification:** fetch every changed source again. Record resulting revision identifiers, changed files, unresolved conflicts, and the next uncompleted action. Never label a whole-book sweep complete when only its index or continuity notes have changed.

The influence radius is global; the edit radius is evidence-led. A new chapter must be considered against every book, but only genuinely affected manuscripts should be changed. The four numbered books retain their distinct histories, clocks, settings, and points of view; the same protection applies to each separate narrative. The same rule applies to independent expedition sequences and spinoffs.

**Standing rule:** every new chapter changes the corpus's available understanding. It may change one book directly, several books indirectly, or none of their present scenes; the decision must be made and recorded rather than assumed.


## Mandatory wit-and-voice pass

Every chapter revision includes a wit-and-voice pass, not as an optional polish after expansion. Read the complete chapter in its book context and look for scenes where dialogue is only functional, social dynamics are underplayed, a character's tactic goes unobserved, or narration explains what an exchange could reveal more naturally. Strengthen those moments with character-specific humour, timing, teasing, understatement, reversals, and concrete comic consequences. Preserve the book's atmosphere, point of view, paragraph standard, chronology, and established relationships.

The pass must not impose jokes on every page or flatten distinct voices into one style. Record which chapters have actually received the pass; a style directive or a revised index is not evidence that manuscript prose has been revised. The four numbered books each require their own full-chapter sweep, and untouched chapters remain pending. Do not mark a book's wit pass complete until every chapter in its accepted manuscript sequence has been read and revised where warranted, then read back in context.

## Meals, kitchens, and ordinary food — series-wide requirement

Food is part of the lived continuity of every setting, not decorative background reserved for banquets. During each expansion pass, inspect the whole manuscript for opportunities to give meals their proper place in the day: breakfast before work or training, packed food and market purchases on the road, substantial midday meals, communal suppers, late snacks, drinks, desserts, and the use of leftovers. Add scenes and details where they arise naturally from the characters' schedules, appetite, resources, relationships, and decisions. Do not force a full meal into every chapter or interrupt urgent scenes to describe food.

When a meal appears, make it materially specific. Name the dishes, ingredients, preparation, temperature, texture, seasoning, accompaniments, drinks, serving style, and the amount or combination that makes sense for the men present. Let food vary by region, season, household, budget, work, and personal taste. Include vegetables and fruit as real parts of meals, alongside substantial proteins, grains, breads, potatoes, soups, stews, roasts, fish, dairy, pickles, preserves, sauces, and sweets. Avoid repeating one generic feast or treating every meal as a meat-heavy spectacle.

Meals should also do narrative work. Show who cooks, buys, serves, shares, refuses, saves a portion, asks for seconds, eats quickly, lingers, or takes food away. Let preferences, competence, generosity, embarrassment, appetite, scarcity, hospitality, and disagreement emerge through behaviour. Communal tables are social infrastructure; eating together can deepen a bond, expose a tension, settle an argument, or simply let people enjoy one another's company without forcing a revelation. Preserve agency: no character is pressured to eat, disclose, host, serve, or accept care. Food details must fit the established world and chronology rather than retroactively inventing a permanent institution or resource.

## Retrospective meal expansion — active work queue

The meal direction now has four new narrative implementations dated 3 December 2026: Book II Chapter XLIII, Book III Section LXVIII, Book IV Chapter XLII, and Book V Chapter XXIX. Future expansion work should continue with a retrospective pass through earlier chapters, prioritising scenes with established kitchens, travel, training, work shifts, markets, shared accommodation, and natural pauses. Record completed chapter ranges rather than marking an entire manuscript complete from a few additions. The pass should vary meal scale and style by setting, budget, season, schedule, and character preference; it should also preserve the distinction between an offered meal, a shared meal, a paid meal, and an obligation.