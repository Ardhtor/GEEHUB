# Tractus Interest-Based Content Engine

**Status:** initial ranking core implemented; source ingestion and live feed presentation remain separate integration work.

## Purpose

Deliver a changing stream of content that is likely to interest the user, while preserving room for discovery. This is a content recommender, distinct from the creative initiative selector in `docs/TRACTUS_PREFERENCE_ENGINE.md`.

## Pipeline

1. **Collect candidates.** Source adapters may supply links, posts, videos, images, articles, archive entries, music, and GEEHUB artifacts. Each candidate should include a stable ID, title, source, topics/tags, entities, medium, publication date, provenance URL, and a quality estimate.
2. **Normalize.** Convert tags and source identifiers to a consistent form. Keep original source metadata and URLs intact.
3. **Score.** `engine/interest-recommender.mjs` scores preference overlap, preferred-source affinity, content quality, freshness, novelty, exploration, and explicit negative/positive feedback.
4. **Diversify.** A greedy reranker reduces consecutive repetition of the same topic or source. This prevents one strong interest from swallowing the entire feed.
5. **Explain.** Every ranked item includes its score components and short reasons, so recommendations can be inspected and corrected.
6. **Learn.** `makeFeedback` records explicit actions. `applyExplicitFeedback` adjusts a profile only from records marked `explicit_user_action`. Passive scrolling, dwell time, and silence are not preference evidence.

## Ranking model

The initial weighted score is:

`0.44 preference + 0.12 source affinity + 0.14 quality + 0.12 freshness + 0.08 novelty + 0.10 exploration + feedback adjustment`

The result is clamped to [0, 1]. Preference overlap is computed across tags, topics, entities, and terms, with confidence and scope weighting. Freshness decays exponentially with a configurable half-life. The diversity pass subtracts a small repetition penalty from topics and sources already selected in the current batch.

These weights are starting parameters, not a claim of calibrated predictive accuracy. Tune them against explicit feedback and held-out examples. Keep hard constraints (adult-only contexts where applicable, provenance, privacy, blocked sources, and user corrections) outside the score so no high score can override them.

## Feedback contract

Supported explicit actions: `save`, `more`, `less`, `dismiss`, `not_interested`, `follow_source`, and `open`. Opening is neutral; it does not mean approval. A dismissal or “not interested” is negative evidence. A saved item or “more” is positive evidence. Feedback records include candidate ID, tags, source, timestamp, polarity, and an explicit-evidence marker.

The ranking core does not collect browsing telemetry, fetch external sources, publish content, or persist data by itself. The host application owns ingestion, storage, and presentation. This separation keeps the algorithm testable and the user's data practices visible.

## Integration contract

A source adapter returns candidate objects; the host calls `rankContent(candidates, profile, options)`; the UI displays the ordered results and offers the explicit feedback actions above. Store feedback append-only in the existing Tractus event/inscription path and update the profile as a derived, versioned projection. Do not overwrite source observations with inferred tags.

## Verification

Run:

`node --test engine/test-interest-recommender.mjs`

The tests cover preference ranking, source affinity, exploration, explicit negative feedback, immutability, and exclusion of dismissed items.
