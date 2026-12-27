# Production Contract

Status: active contract for the existing GEEHUB production cycle.

## Purpose

Production must yield a concrete result that can be inspected, used, revised, and carried into later work. A description of an intended result, a prompt, a queued job, or a successful function call is not by itself a completed artifact.

The contract extends the existing `scan → observe → ambulate → desire → encounter → transform → produce → persist → remember` cycle. It does not create a second artifact store, event stream, or production subsystem. Existing renderers, creation tools, artifact registries, and Tractus inscription remain authoritative for their respective operations.

## Operation

Conceptually, `produce(context, operation)` resolves relevant inputs and constraints, invokes the appropriate existing producer, and returns an artifact result or a truthful failure.

The operation must:

1. Restore the relevant task state and identify the requested outcome.
2. Resolve source material, identity constraints, dependencies, and permissions.
3. Select and invoke an existing production capability.
4. Capture the actual output and its source lineage.
5. Validate the output at the strongest practical level for its type.
6. Register and persist the artifact through the existing persistence path.
7. Return the artifact record and the confirmed execution and persistence status.
8. Carry the artifact and unresolved work into subsequent task context.

Do not replace an existing producer with a placeholder implementation merely to satisfy this interface.

## Artifact result

A successful production result must identify:

- `artifact_id`: stable identifier for the created artifact.
- `kind`: artifact type, such as body-shape, image, mesh, character, document, scene, code, dataset, or world.
- `content_ref`: resolvable path or resource reference to the actual output.
- `title` or `description`: concise human-readable identification.
- `created_at`: creation timestamp.
- `version`: artifact version or revision identifier.
- `provenance`: source inputs, references, tools, and producing operation.
- `lineage`: prior artifacts or records from which this result derives.
- `validation`: checks performed and their outcomes.
- `persistence`: confirmed storage location and status.

Fields that cannot be established must be omitted or explicitly marked unknown. Never fabricate identifiers, measurements, source records, validation, or persistence receipts.

A minimal conceptual result is:

```js
{
  status: "produced",
  artifact: {
    artifact_id,
    kind,
    content_ref,
    version,
    provenance,
    lineage,
    validation
  },
  persistence: {
    status: "committed",
    location,
    receipt
  }
}
```

This is a contract example, not a claim that a universal `produce()` function or this exact return object is already implemented.

## Persistence and failure

A result is durable only after the configured persistence mechanism confirms it. Distinguish at least:

- `committed`: durable write confirmed and receipt or resolvable location recorded.
- `local-only`: output exists locally or in a configured outbox, but durable commit is unconfirmed.
- `queued`: work has been accepted for later execution; the final artifact does not yet exist.
- `failed`: production or persistence failed; include the actionable error and retain recoverable inputs where possible.

A local-only or queued result must not be described as committed. A failed persistence step must not erase a successfully produced local artifact; retain it in the configured outbox and make the unresolved commit visible.

## Value, ownership, and exchange

An artifact can carry productive value because it has utility, quality, provenance, scarcity, demand, or the capacity to enable further work. Preserve these as distinct observations rather than collapsing them into an arbitrary score.

- **Use value** describes what the artifact enables or improves.
- **Provenance value** describes the credibility and traceability of its origin and development.
- **Exchange value** is a negotiated or observed value in a particular market and context; it is not inferred merely because an artifact exists.
- **Ownership and permissions** describe who may use, modify, license, transfer, or publish the artifact. Creation, possession, attribution, and ownership are not interchangeable.
- **Economic events** such as commissions, sales, licensing, royalties, and transfers require explicit records and authorization. Production alone must not mint currency, claim a sale, or transfer rights.

Value assessments should cite their evidence, context, date, and uncertainty. Do not assign monetary prices by default. If an economy is later connected, it must account for actual transactions and obligations rather than treating every artifact or action as newly created money.

## Continuity

A committed artifact becomes available as input to future work. Later revisions must preserve prior versions and lineage. Derived artifacts must retain links to their source artifacts. Canon, experiments, drafts, and user-owned source material remain distinct under the existing repository and Tractus rules.

## Verification

For every production result, record whether it was:

- executed;
- structurally validated;
- integration-tested;
- visually or runtime verified, where applicable;
- durably persisted.

Report only checks actually performed. The existence of this contract does not prove that a producer, renderer, registry, or storage integration implements it. Implementation must be connected to the existing production path and tested there.

## Governing rule

**Produce something real, preserve how it came to exist, make its status inspectable, and let its actual utility—not an invented number—give it value.**
