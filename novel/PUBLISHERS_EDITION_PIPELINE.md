# Publisher's Edition Pipeline

The publisher's edition is an editorially selected work, not a complete dump of the source archive. Dropbox Paper is the active reading and editing surface; GitHub holds the repeatable editorial program, standards, source manuscripts, and revision record. They work together through explicit snapshots and verified revisions, not assumed background synchronisation.

## Operating cycle

1. Read the current Dropbox Paper document and record its document ID, title, revision, section IDs, and source lines.
2. Export or save that exact read snapshot as JSON, retaining `docId`, `revision`, the complete `sections` outline, and every `sectionLines` batch. If the Paper read returns an outline because the document is too large, read the remaining section IDs in batches and combine them without changing their order. The tool flags missing section content rather than treating a partial read as a complete audit. Alternatively export the Paper body as Markdown.
3. Run `python3 novel/publishers_edition.py snapshot.json --format paper-json --report editorial-audit.json`. For a Markdown export, omit `--format paper-json`.
4. Read the audit as a map of mechanical issues: paragraph fragmentation, chapter scale, point-of-view profile, repeated phrases, duplicate headings, and opening/closing continuity cues. These flags are prompts for editorial judgment, not automatic verdicts.
5. Run the focused parser tests with `python3 -m unittest discover -s novel -p 'test_publishers_edition.py'`. Decide chapter inclusion only after reading the actual prose in sequence. Record each omission with a reason in a decisions JSON file. The program never removes source text or silently omits a chapter.
6. Produce a separate curated Markdown output with `--decisions decisions.json --output publishers-edition.md --report final-audit.json`.
7. Apply accepted prose and structural changes to Dropbox Paper using the current Paper revision. Re-read the document after each successful mutation and verify the new revision and text. If the revision has changed, re-read and reconcile before applying anything.
8. Update the GitHub manuscript and manifest only after the edited Paper text has been read back and reconciled. Keep excluded source material archived with provenance; do not delete it merely because it is absent from the reading edition.

## Decision file

For Paper snapshots, key decisions by stable `section_id`, not by chapter position. Omitting a parent section also omits its nested descendants in the assembled edition. For Markdown imports, the chapter's one-based position is the fallback key.\n\nThe live decision register is [`publishers_edition_decisions.json`](./publishers_edition_decisions.json). The decisions file is explicit and human-authored:

```json
{
  "chapters": {
    "4": {"action": "omit", "reason": "An alternate narrative branch that does not follow the preceding chapter's events."},
    "5": {"action": "include", "reason": "Continues the established transformation and character arc."}
  }
}
```

Allowed actions are `include`, `omit`, and `review`. Only explicitly included sections are exported. Unspecified sections remain in the review queue and do not enter the publisher's edition; an omitted parent also omits its nested descendants. The chapter number is the chapter's position in the imported source, not its printed chapter numeral.

## Editorial acceptance standard

The prose must carry its own publication quality: sustained and substantial paragraphs where the scene warrants them; controlled paragraph breaks; coherent point of view; distinct, stable character voices; specific physical and environmental action; clear causality; and transitions that arise from what has just happened. Long paragraphs are not a quota. A paragraph should hold a complete movement of attention or action, not become an undifferentiated wall of text.

A chapter earns its place by changing what a character knows, wants, chooses, risks, makes, or understands. It must follow from the preceding movement and create a credible next one. A chapter can be beautifully written and still be excluded if it belongs to another story, contradicts the established progression without a productive transformation, or repeats work already done. A whole book can be omitted from the collection on the same grounds.

## Safety and provenance

- Never overwrite the only source copy.
- Never automatically delete or omit material based on a heuristic score.
- Preserve Dropbox Paper revision and section provenance in every audit.
- Do not call a GitHub copy synchronized until its content has been compared with the current Paper revision.
- Keep editorial notes, audit output, and reader-facing prose separate.
- Do not claim a complete publisher's edition until all included chapters have been read in sequence and the final manuscript has passed a proofread.
