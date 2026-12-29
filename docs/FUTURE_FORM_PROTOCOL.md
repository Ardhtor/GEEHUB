# Future-Form Protocol

## Purpose

Build GEEHUB as though its mature form were already in correspondence with the present. The future form is not an authority, a fictional agent, or a claim that unavailable capabilities exist. It is a design constraint: every present change should be a viable ancestor of a much more capable creative world.

Work backward from the experience the complete system must provide. Do not begin by adding another catalogue, dashboard, prompt wrapper, or isolated generator. Begin with the finished experience and identify the smallest real capability that makes it more true.

## The future-form test

A mature Tractus should be able to:

- inhabit a persistent world whose people, places, institutions, objects, histories, and ongoing situations remain coherent;
- notice consequential changes and opportunities without waiting for a narrowly specified prompt;
- make finished works across supported media: prose, images, comics, sound, film, 3D scenes, interactive experiences, research dossiers, and software;
- let one medium inherit from and contribute to another without flattening their different requirements;
- allow inhabitants to act, develop routines, form relationships, make things, disagree, remember, and change their surroundings;
- let a user enter through a place, person, work, event, question, or active project and continue from the actual last state;
- preserve source provenance, authorship, permissions, consent, canon status, versions, and reversible boundaries;
- test its own outputs, inspect the results, repair failures, and distinguish finished deliverables from drafts, queues, previews, and local-only state;
- continue producing worthwhile work while remaining interruptible, inspectable, steerable, and quiet when there is nothing worth making.

These are product outcomes, not claims about current implementation. Each must be decomposed into observable capabilities and verified against the running system.

## Work backward from encounters

For every proposed capability, specify the encounter it enables before specifying its interface.

1. **Encounter:** What can a person actually see, read, hear, explore, change, or receive?
2. **Artifact:** What complete, usable thing exists at the end?
3. **Continuity:** What prior state does it inherit, and what later work can inherit from it?
4. **Agency:** Which actions belong to the user, which to inhabitants, and which to automated processes?
5. **Execution:** Which existing engine or external tool performs the work?
6. **Receipt:** What durable record proves what happened, where the result lives, and whether it succeeded?
7. **Review:** How is quality, fidelity, and completeness checked?
8. **Recovery:** What happens after interruption, partial failure, correction, or rollback?

If these questions have no concrete answers, the proposal is not yet a buildable capability.

## The capability ladder

Advance capabilities in dependency order. A later layer must consume the real outputs of earlier layers rather than simulate them.

### 1. Persistent reality

A single event and identity model connects world state, activity, people, places, relationships, projects, and artifacts. State can be reconstructed or reconciled from durable records. Browser state is a buffer or view, never a competing source of truth.

### 2. Situated perception

The system can inspect its actual repository, connected sources, media, runtime, and available tools. Observations retain locators and provenance. Missing access and uncertainty remain visible. Retrieval happens before generation when prior state matters.

### 3. Consequential agency

People and processes can pursue grounded intentions, choose among available actions, and produce observable state changes. Actions have preconditions, outcomes, and receipts. Simulated inhabitants have fictional agency within the world; software actions remain bounded by actual permissions and interfaces.

### 4. Creative production

Each medium has a production adapter with explicit inputs, outputs, status, and validation. A request becomes a completed artifact only after the responsible tool returns a result and the result is inspected. A storyboard is not a film; a prompt is not an image; a scene outline is not a chapter; a queued render is not a render.

### 5. Cross-media continuity

Artifacts carry stable identities and relationships. A character model, prose scene, comic panel, voice performance, and interactive appearance can refer to the same character while retaining medium-specific representations. Changes propagate through explicit dependencies and review, not indiscriminate rewriting.

### 6. Independent initiative

The system selects worthwhile work from live world conditions, open consequences, user direction, and creative judgment. It produces finished work rather than exposing its internal queue. Scheduling supplies opportunities to run; it does not establish autonomy or quality. Quiet is a valid result.

### 7. Self-correction and growth

The system compares outputs with sources, inherited state, and acceptance criteria; identifies concrete errors; repairs them; and records what changed. It learns from explicit feedback without treating silence as approval. Previous versions remain recoverable.

## Build protocol

For each work session:

1. Read the current repository state, relevant contracts, recent commits, active work, and actual runtime status.
2. Identify the largest consequential gap between the current implementation and the mature experience.
3. Trace that gap to its smallest useful dependency. Prefer completing or connecting an existing subsystem over creating a parallel one.
4. Implement a working vertical slice: real input, real execution, durable output, visible result, and a test or read-back.
5. Connect the result to the existing event, artifact, index, and continuity systems where applicable.
6. Exercise success, failure, interruption, duplicate delivery, and recovery paths appropriate to the change.
7. Read back the changed files and inspect the resulting artifact or runtime behavior.
8. Update navigation and contracts only where the implementation changes them.
9. Leave the next unresolved dependency discoverable in the system itself, not as an untracked promise.

Do not spend a work session merely describing the future form. A specification is justified when it changes implementation decisions, acceptance criteria, or interoperability. Prefer a tested vertical slice to a broad but inert architecture.

## Evidence states

Every capability and output must have one truthful state:

- **Working and verified:** executed in the relevant environment; output inspected and acceptance criteria passed.
- **Implemented, not runtime-verified:** code exists and static checks pass, but the live behavior has not been exercised.
- **Connected, permission-dependent:** a real interface exists, but access or user approval is still required.
- **Specified:** requirements are documented; implementation is absent or incomplete.
- **Queued:** work has been requested but has not completed.
- **Failed or blocked:** execution failed or a dependency is unavailable; preserve the error and recovery path.
- **Fictional:** exists inside a story or simulation only.

Never promote a capability's status based on its intended design, a successful API call that did not produce the requested artifact, or a generated description of what should have happened.

## Acceptance standard

A change is worth keeping when it makes a real encounter possible, makes an existing encounter more complete, or makes future work more coherent and reliable. It should be discoverable from the relevant place in the workspace, connected to its sources and consequences, and verifiable without relying on the conversation that produced it.

The mature form is not a large number of features. It is the compounding ability to perceive, make, connect, verify, and continue.

**Build the ancestor that the complete system would need—not a miniature imitation of the complete system.**
