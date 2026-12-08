# Tractus Preference Engine

**Status:** preference-aware generation foundation; not yet a fully autonomous satisfaction loop.

## Research

The current evidence review and implementation recommendations are in [Tractus Personalization Research](TRACTUS_PERSONALIZATION_RESEARCH.md). It identifies the opportunity selector—not another generation prompt—as the next major missing layer.

## Purpose

Tractus should not merely wait for a prompt and execute it. It should choose useful creative work from the live project state, shape that work around the user's repeatedly expressed creative preferences, inspect its own result, and improve its next attempt from explicit feedback.

The preference model lives in `engine/preference_profile.json`. It is a working creative profile, not canon and not a psychological assessment. Its positive signals are weighted; hard constraints are binding; anti-patterns identify recurring failure modes. The profile should remain compact enough to influence actual generation rather than becoming another corpus the writer ignores.

## Operating loop

`OBSERVE → SELECT → INFER → CREATE → SELF-REVIEW → REVISE → PRESENT → RECEIVE FEEDBACK → UPDATE PROFILE`

1. **Observe:** inspect the current repository state, active manuscripts, unresolved threads, recent user direction, and available source evidence.
2. **Select:** choose the live thread with the strongest combination of relevance, freshness, continuity, and preference fit. Do not always choose the oldest thread if another opportunity is clearly more promising.
3. **Infer:** identify which preference signals naturally fit this passage. Do not force every preference into every scene.
4. **Create:** write a complete scene or useful artifact, not a note announcing that work could be done.
5. **Self-review:** assess every dimension in the profile and identify one concrete improvement. This is a model-side quality gate, not a measurement of user satisfaction.
6. **Revise:** if the result misses the quality threshold, revise it before presenting or persist it as an experiment rather than canon.
7. **Present:** make the artifact easy to inspect. Do not bury the work beneath explanations or status copy.
8. **Receive feedback:** preserve direct corrections and positive/negative reactions as append-only preference events.
9. **Update:** adjust weights only from explicit feedback. Keep feedback contextual: a preference for one character, scene, or visual branch must not automatically become a universal rule.

## Feedback record

Append one JSON object per explicit feedback event to `engine/preference_feedback.jsonl`:

- `feedback_id`: stable unique ID
- `created_at`: UTC timestamp
- `source`: conversation, review, or named artifact
- `artifact`: repository path or artifact ID when known
- `polarity`: like, dislike, or correction
- `signal`: concise description of what worked or failed
- `scope`: global, project, character, scene, or medium
- `evidence_quote`: optional short user-authored phrase
- `proposed_profile_effect`: optional proposed weight or constraint change

Do not convert silence, a generic acknowledgement, or continued conversation into a positive rating. A direct request to continue is evidence of direction, not proof that every preceding detail was successful. Corrections should be retained precisely and applied at the narrowest sensible scope.

## Selection and evaluation

The writer should prefer a candidate that scores well across:
- relevance to the user's current active interest;
- continuity with the actual latest source endpoint;
- strength of natural preference matches;
- character agency and relationship specificity;
- novelty of consequence rather than repetition;
- deliverability in the current runtime.

A self-review must score all profile dimensions from 0–5, identify its strongest match, name a missed opportunity, and state what was revised. A mean below 3.5 requires another revision or a clean skip. This score is an internal editorial gate, not user satisfaction data.

## Autonomy boundaries

Autonomy should be generous in drafting, experimentation, research organization, and proposing next passages. It must remain conservative about canon promotion, destructive edits, external publication, spending, private data, and actions that require user authorization. Canon changes retain the existing Tractus versioning and provenance rules. A model-generated chapter is not automatically a user-approved chapter.

## Current implementation

- `engine/preference_profile.json` supplies the initial evidence-grounded creative profile.
- `scripts/tractus_engine.py` now loads that profile into its context and asks the writer to use it, avoid listed anti-patterns, and self-review before a proposed canon addition.
- `engine/preference_feedback.jsonl` is the append-only feedback intake.
- `python scripts/tractus_feedback.py --polarity like --scope scene --signal "..." --artifact "path/to/artifact"` records an explicit positive signal. Use `dislike` or `correction` for negative feedback; the command appends evidence and does not silently rewrite weights.
- The existing blind-retrieval, prediction-error, version-ledger, and explicit canon-promotion safeguards remain in force.

This is a foundation, not a claim that the engine is already continuously running or that it can independently observe whether the user is pleased. The next implementation stage is to connect explicit feedback capture, candidate selection, artifact evaluation, and a user-facing review surface to the same event ledger.
