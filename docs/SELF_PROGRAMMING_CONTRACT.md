# GEEHUB Self-Programming Contract

Status: active design contract; implementation is incremental.

## Purpose

GEEHUB must be able to improve the software that makes GEEHUB work. The system is not limited to generating stories, describing missing features, or sending requests to another territory. It should inspect its own implementation, diagnose a concrete limitation, make a bounded source change, test that change, preserve the result, and use the evidence to choose its next task.

This is repository-level self-programming. It does not mean that the underlying ChatGPT model can rewrite its own weights, runtime, policies, or hosting environment. Those remain outside the repository's control. GEEHUB can, however, develop and operate its own code, tests, schemas, interfaces, workflows, and project records within explicit permissions.

## The programming cycle

`INSPECT → DIAGNOSE → SELECT → DESIGN → PATCH → TEST → INSCRIBE → REASSESS`

Each cycle must produce one of three honest outcomes:

- **Improvement:** a source change passed its declared checks and was read back from the target branch.
- **Blocked:** a concrete change was identified but could not safely or correctly be completed. Record the missing dependency or permission.
- **No-op:** inspection found no worthwhile change. Do not manufacture a commit.

A request, proposal, generated patch, or queued job is not an improvement until it has been applied and verified.

## Selection and scope

Choose the smallest change that removes the strongest evidenced limitation. Priorities:

1. Repair a failing test, broken execution path, data-loss risk, or continuity defect.
2. Complete an existing partially implemented capability before creating a competing subsystem.
3. Replace inert controls or request-only behavior with a real state transition and durable event.
4. Connect an existing artifact, source, or data stream to the shared Tractus record.
5. Improve tests, observability, recovery, or operator visibility.
6. Add a new capability only when existing paths cannot reasonably provide it.

A self-programming cycle may modify code, tests, schemas, documentation, and workflow configuration only within its declared allowlist. It must not choose arbitrary repository paths at runtime.

## Required task record

Every attempted programming cycle receives a stable task ID and records:

- observation: the exact source, test, behavior, or missing connection inspected;
- diagnosis: what is wrong or absent, with file and symbol references;
- expected result: a testable statement of what should change;
- scope: approved paths and excluded paths;
- patch: changed files and before/after content hashes;
- validation: exact commands or checks actually executed, with results;
- persistence: commit or event identity and read-back confirmation;
- remainder: what is still unknown, blocked, or incomplete;
- next candidate: the next useful task, not an automatic instruction to repeat the same patch.

The record is an event in the canonical Tractus activity stream and a linked artifact. Browser storage may stage a draft or retry an unconfirmed event, but it is never the sole durable record.

## Patch and test discipline

- Read the current source and its callers before editing.
- Fetch the latest target revision immediately before writing.
- Refuse a stale-base write; re-read and reconcile instead of overwriting concurrent work.
- Keep a patch narrow enough to explain and test.
- Add or update tests for changed behavior, including failure and recovery paths where relevant.
- Run the strongest available checks. Distinguish static inspection, syntax checks, unit tests, integration tests, and real browser or device tests.
- Read changed files back after writing and verify their hashes or exact expected content.
- Do not claim that a runtime, external service, media renderer, Dropbox sync, or browser interaction was tested unless it actually was.
- Preserve the last known working path. Risky changes should use an isolated branch or a reversible migration.

## Permission levels

**Level 0 — observe.** Read source, inspect tests, map dependencies, report evidence.

**Level 1 — propose.** Produce a bounded patch plan or candidate diff. No repository mutation.

**Level 2 — implement.** Modify allowlisted code, tests, schemas, and documentation; run local checks; create a commit. No secrets, permission changes, destructive migrations, or arbitrary path selection.

**Level 3 — scheduled self-maintenance.** Run the same bounded cycle from an explicit workflow, with concurrency control, fixed path allowlists, resource limits, validation gates, durable logs, and a kill switch. A failed check means no write.

**Human approval remains required** for secrets, external account access, permissions, irreversible deletion, canon promotion, production deployment, or changes that broaden the agent's own authority.

## Current implementation boundary

The repository already has:
- a self-model at `hub/self-model.json`;
- a browser self-builder at `engine/self-builder.js`;
- recursive repository scanning at `hub/self_scan.js`;
- durable event inscription at `engine/inscription.py`;
- an autonomous narrative runner at `scripts/tractus_engine.py`;
- scheduled world and narrative workflows.

These pieces are not yet one self-programming system. In particular, the browser self-builder currently selects an open lack and emits an offer/artifact request; that is not the same as implementing a code change or proving the lack was reduced. The scheduled Tractus writer is deliberately restricted to approved narrative destinations and cannot edit its own code. The fifteen-minute world engine advances world state, but that is not evidence of source-code self-improvement.

The next implementation step is a separate, bounded programming runner that reads a machine-readable task queue, inspects only declared paths, proposes a patch, validates it in an isolated checkout, and records the result. It must not be added by silently widening the narrative writer's permissions.

## Completion criterion

Self-programming is operational only when a real run can demonstrate the complete chain:

1. detect an evidenced source-level need;
2. select a task under the priority and permission rules;
3. create a narrow patch;
4. run relevant tests;
5. reject a failing patch without changing the protected branch;
6. persist a successful change and its task record;
7. read the change back from the repository;
8. use the recorded result to select a different next task.

Until that chain is executed and verified, describe the capability as designed, partial, or experimental—not complete.
