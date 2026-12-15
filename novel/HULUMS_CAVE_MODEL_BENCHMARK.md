# Hulum's Cave Model Benchmark — GEEHUB Original Models

**Status:** Active visual and research benchmark  
**Scope:** Original adult male character models, physique research, still-image generation, and growth-sequence generation  
**Authority:** The project owner's instruction that Hulum's Cave is the benchmark. Public creator posts are used only to ground observable workflow claims; inaccessible or member-only material is not treated as inspected.

## Benchmark intent

Hulum's Cave is the quality bar for GEEHUB's growth work. This does not mean copying its characters, designs, scenes, signature compositions, or transformation sequences. It means refusing to settle for a merely muscular-looking still when the task is to create a convincing, recognisable man whose body can grow dramatically and coherently across images and motion.

The benchmark applies to the whole pipeline: reference selection, original model definition, anatomy, silhouette, camera coverage, stage design, image generation, sequence continuity, and review. A striking single frame is not enough if the next frame changes the man's identity, anatomy, proportions, or environment without cause.

## What the benchmark demands

1. **Identity continuity.** Preserve the same adult man's face, hair, skin tone, age presentation, distinguishing features, and manner across every growth stage. Do not solve anatomy failures by changing the person.
2. **Silhouette clarity.** Each model must read immediately from the front, side, and rear. Width, depth, height, limb length, and mass distribution must be distinguishable without labels.
3. **Actual muscular volume.** Muscles must have believable attachment, direction, overlap, and volume. Avoid inflated balloons, pasted-on striations, disconnected muscle plates, triangular lattice artifacts, and generic bodybuilder noise.
4. **Progressive transformation.** Each stage must inherit the previous stage. Growth changes volume and, where the character's arc calls for it, height and reach. It must not be a succession of unrelated body swaps.
5. **Spatial proof.** The world must register the change: clothing seams, chair dimensions, hand scale, doorframes, gym equipment, companions, and eventually ceilings or structural limits. Architecture should respond to the model's actual scale.
6. **Camera coverage.** Build front, three-quarter, side, rear, and full-body views with feet visible. No single top-down or low-angle view may become the default substitute for good anatomy. Use perspective deliberately and keep comparable views consistent across stages.
7. **Presence.** A model is more than measurements. Preserve bearing, posture, expression, composure, gestures, and the way he occupies a room. The most extreme body should still feel like a particular man.
8. **Temporal fluency.** For video or sequential frames, keep the reference identity and environment stable while growth progresses. Avoid flicker, morphing facial features, changing clothing designs, sudden proportion reversals, and unexplained jumps.
9. **Originality.** Use Hulum's Cave as a quality benchmark, not a source of templates to trace. GEEHUB's cast, silhouettes, wardrobe, settings, visual grammar, and growth events must be independently designed.

## GEEHUB model roster — first original studies

These are original model briefs, not depictions of named real bodybuilders. Each is an adult man and a distinct growth subject. Their names are working identifiers and can change as the designs mature.

### GH-M01 — The Chest-Forward Heavyweight

A compact-to-medium-height heavyweight whose defining mass is an enormous, deeply projected chest. The pectorals have substantial thickness from clavicle to lower border, broad sternocostal fullness, a clearly developed upper chest, and a rounded forward plane that remains legible in side view. The chest must integrate into exceptionally wide deltoids, thick arms, a powerful back, and developed legs. The shoulders are deliberately exaggerated in width, not merely raised or rounded. His chest should look heavy because it occupies real depth and changes the relationship between torso, arms, and stance—not because it is covered in arbitrary grooves.

**Growth signature:** chest depth and shoulder span increase together, then the back, arms, waist-to-hip structure, and legs catch up enough to preserve a coherent heavyweight. Later stages may increase height as total mass grows. Clothing and room scale become part of the visual record.

### GH-M02 — The Towering Wide-Frame

A tall adult man with unusually broad clavicular span, expansive deltoids, long arms, and a large ribcage. His visual identity is breadth carried upward into height. He must remain distinct from M01: less chest-first projection, more total frame and vertical presence.

**Growth signature:** shoulder width, upper-back spread, height, and limb length advance in coordinated but not perfectly simultaneous waves. Doorways and ceiling height become increasingly important scale references.

### GH-M03 — The Dense Lower-Body Powerhouse

An adult man whose defining mass is carried through glutes, quadriceps, hamstrings, calves, and a thick, stable trunk. His upper body is still muscular, but the legs dominate the silhouette. He must read as powerful from front, side, and rear—not as a standard upper-body model with oversized thighs pasted on.

**Growth signature:** leg circumference, hip structure, stance width, and height adapt together. Chairs, steps, benches, trouser seams, and floor loading make the changes visible.

### GH-M04 — The Balanced Colossus

An adult man with exceptional whole-body density and no single muscle group monopolising the design. He is the control model for testing whether the generation pipeline can preserve anatomical coherence under extreme total growth.

**Growth signature:** coordinated whole-body hypertrophy with optional height gain. Every stage must preserve the same individual and the same underlying skeletal logic.

## Standard stage ladder

Every model receives a comparable set of stages, even when its individual growth signature differs:

- **S0 — Identity baseline:** complete adult body, neutral stance, full feet and head visible, face and body reference recorded.
- **S1 — Noticeable development:** clear muscularity increase while preserving the baseline proportions and identity.
- **S2 — Heavy development:** substantial volume and width; muscle groups remain individually readable.
- **S3 — Extreme mass:** exaggerated but coherent proportions; the silhouette changes unmistakably from S0.
- **S4 — Mythic scale:** height may increase alongside muscularity; familiar objects and architecture establish scale.
- **S5 — Structural encounter:** the model approaches or exceeds the designed room envelope. Ceiling contact, ceiling penetration, or a ceiling-breaking event is a narrative/visual consequence, not a random crop. The head-through-ceiling image must preserve the full causal read: feet and lower body establish scale, the ceiling is visibly intersected, and the man's identity remains intact.

Stages are not mandatory numerical increments. The sequence must show a clear lineage and meaningful intermediate evidence. If a model skips a stage in a story, the missing transition remains an intentional gap rather than an accidental continuity failure.

## Canonical image set for each stage

- Front neutral full-body, camera at approximately chest height.
- Front three-quarter full-body.
- True side full-body, showing chest depth, back depth, and posture.
- Rear three-quarter or rear full-body.
- Head-and-torso portrait for identity continuity.
- One environmental scale frame with an ordinary object or architectural reference.
- For S4–S5, a wide environmental frame that includes floor, ceiling, and the whole scale relationship.

Keep lens, camera distance, framing, lighting, and pose as consistent as practical when comparing stages. Create additional dramatic angles only after the neutral comparison set exists.

## Research and generation workflow

1. **Reference ledger:** record the source, date, URL or Library reference, view, and exactly what is being observed. Separate real-athlete observations from fictional model requirements. Never attribute a trait to a real person without a source.
2. **Model sheet:** define face identity, height range, skeletal proportions, muscle distribution, silhouette, posture, and distinguishing presence. Keep this record stable as the model grows.
3. **Baseline lock:** establish the S0 views before generating extreme stages. Confirm face, hands, feet, limb count, attachment, and full-body proportions.
4. **Stage progression:** generate adjacent stages from the same model sheet and reference set. Change only the intended growth variables at each step; record any intentional height, pose, wardrobe, or environment change.
5. **Continuity review:** compare face, shoulder span, chest depth, back depth, arm length, waist, pelvis, leg mass, height, and environment across the sequence. Reject identity drift and unexplained anatomical changes.
6. **Motion review:** for video, inspect transitions as well as keyframes. The body must grow through the in-between frames; reference images should support continuity rather than merely decorate prompts.
7. **Originality review:** reject direct recreation of a Hulum's Cave character, shot, distinctive composition, or sequence. Translate the benchmark into original GEEHUB design decisions.
8. **Archive:** preserve accepted source references, prompt/version, generated outputs, stage labels, review notes, and the next intended change together. A model is not established by a prompt alone.

## Acceptance gate

A model or sequence is accepted only when it passes all of the following:

- Same recognisable adult man across the set.
- Distinct silhouette and body distribution, not a reskin of another GEEHUB model.
- Muscular volume reads from multiple angles, including side and rear.
- Shoulder width and chest depth are genuinely dimensional where specified.
- Hands, feet, joints, and muscle attachments remain coherent.
- Growth stages connect without unexplained body swaps or flicker.
- Height gain, room interaction, and ceiling encounters are physically legible when present.
- No default top-down framing; full-body framing includes feet.
- Original GEEHUB identity rather than copied creator material.
- Source provenance and accepted/rejected decisions are recorded.

A visually impressive image that fails identity, anatomy, continuity, or originality is a failed benchmark image. It may be retained as an experiment, but it must not become the canonical model reference.

## Public source notes

- Hulum's Cave identifies its creator practice as creating muscle-growth videos: https://www.patreon.com/hulumscave/about
- In a public 2026 process update, Hulum's Cave describes testing reference images to keep a recurring character fluid across generated video, comparing workflows, and continuing work on a growth scenario: https://www.patreon.com/hulumscave/posts/multiple-video-173400472
- A public 2025 post is titled *Growth Serum X Video WIP 1*: https://www.patreon.com/hulumscave/posts/134297752

Some posts and media are member-locked. This document does not claim to have inspected locked images or videos. The benchmark above combines publicly stated workflow observations with the user's explicit quality direction and GEEHUB's own original design requirements.
