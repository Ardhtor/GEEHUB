# Tractus Research Note: Preference-Led Autonomous Creation

**Research date:** 2026-12-08  
**Scope:** Methods that can help Tractus choose, create, evaluate, and improve work likely to please one returning user.  
**Status:** Research synthesis and engineering recommendations; not an implementation claim.

## Executive finding

Tractus should not treat personalization as a prompt appended to a writer. The research points toward a pipeline-level system: user-specific memory should influence what the agent notices, which opportunity it selects, what evidence it retrieves, which actions it takes, how it evaluates the result, and how it updates its model after feedback.

The current Tractus preference profile and writer-side review are a useful first layer. They do not yet solve the harder problem: deciding *what is worth doing next*, distinguishing a durable preference from a local request, and measuring whether the resulting work actually pleased the user. The highest-value next step is therefore a preference-aware opportunity selector and a lightweight, evidence-backed evaluation loop—not simply more elaborate generation prompts.

## Findings from external research

### 1. Personalization must affect the whole agent pipeline

Li et al., *A Survey of Personalization: From RAG to Agent* (ACM Transactions on Information Systems, published 2026), describes personalization as extending beyond final response wording. In agent systems it also affects planning, retrieval, reranking, tool choice, execution strategy, and generation. This directly supports making Tractus's preference model available before it chooses a task, not only after a narrative thread has already been selected.

Source: https://doi.org/10.1145/3802586

**Tractus implication:** score candidate work before retrieval and generation. Candidate selection should use preference relevance, continuity value, expected consequence, evidence readiness, freshness, and cost/risk. Then retrieve context specifically for the selected candidate.

### 2. Preferences are multi-dimensional and often implicit

Oh et al., *Comparison-based Active Preference Learning for Multi-dimensional Personalization* (ACL 2025), proposes learning latent preference weights from pairwise comparisons. Its central practical insight is that people may find it easier to choose between two concrete alternatives than to describe an abstract preference profile. It also uses active query selection to reduce the number of comparisons required.

Source: https://aclanthology.org/2025.acl-long.1590/

**Tractus implication:** keep the existing dimensions, but do not assume their provisional weights are correct. When feedback is genuinely needed, offer a concrete A/B comparison between two plausible artifacts or directions. Choose comparisons that resolve an important uncertainty, and do not interrupt the user for low-value distinctions. Do not turn every interaction into a survey.

### 3. Preference memory needs an explicit update loop and drift handling

Liang et al., *Learning Personalized Agents from Human Feedback* (arXiv, 2026), describes continual personalization using explicit per-user memory, grounding actions in retrieved preferences, and integrating post-action feedback to handle changing preferences. The paper also distinguishes pre-action clarification from post-action feedback.

Source: https://arxiv.org/abs/2602.16173

**Tractus implication:** preserve the append-only feedback ledger and separate observed feedback from inferred preference. Add time, scope, confidence, and evidence references to every proposed profile update. A recent explicit correction should outweigh an old weak inference within the same scope, but a local exception should not erase a global preference. Allow preferences to be dormant, context-specific, or revised.

### 4. Long-term preference acquisition should be selective

Wang et al., *Learning What to Ask for Tomorrow: Active Preference Acquisition for Long-Term Personalized Web Agents* (arXiv, October 2026), argues that the value of learning a preference depends on its expected reuse across future tasks, minus the cost and privacy burden of asking. Asking about every unknown preference can be worse than asking nothing.

Source: https://arxiv.org/abs/2610.31107

**Tractus implication:** do not ask the user to specify a complete creative brief before every task. Ask only when the missing information would materially alter several likely future decisions and cannot be inferred safely from existing evidence. Prefer making a reversible, low-risk choice and learning from the user's response.

### 5. Long-context preference following is still unreliable

Zhao et al., *Do LLMs Recognize Your Preferences? Evaluating Personalized Preference Following in LLMs* (ICLR 2025; PrefEval), introduces a benchmark of 3,000 preference/query pairs across 20 topics. The authors report substantial degradation in preference following across long conversational contexts, including when retrieval and prompting methods are used.

Source: https://arxiv.org/abs/2502.09597  
Benchmark: https://prefeval.github.io/

**Tractus implication:** do not rely on a giant context dump as the personalization mechanism. Maintain compact, typed preference records with provenance and scope. Retrieve the few relevant preferences for each candidate. Test retrieval and application separately: remembering a preference is not the same as applying it correctly.

### 6. Personalization can introduce new errors

Dong et al., *When Personalization Meets Reality: A Multi-Faceted Analysis of Personalized Preference Learning* (Findings of EMNLP 2025), argues that evaluation should include adaptability and unintended effects, not only preference match. Its experiments report that personalization can create safety misalignment under some conditions.

Source: https://aclanthology.org/2025.findings-emnlp.916/

**Tractus implication:** hard constraints remain independent of taste weights. A preference signal must not override consent, privacy, provenance, age boundaries, or canon authority. Measure overgeneralization and unwanted repetition as failure modes, not merely low-quality outputs.

## Engineering recommendations for Tractus

### A. Add a preference-aware opportunity queue

Create candidates from real repository state and known open loops: unfinished manuscript consequences, continuity repairs, world systems that are blocking story, source research gaps, visual/reference work, soundtrack cues, and practical engine improvements.

Each candidate should carry:
- `candidate_id` and a stable target path or subsystem;
- task type and relevant project/world;
- source evidence and unresolved question;
- relevant preference signal IDs, not copied preference prose;
- expected user value and continuity/consequence value;
- evidence readiness and estimated effort;
- reversibility and risk;
- reason it is timely now;
- state: proposed, selected, in_progress, review, accepted, rejected, deferred, or blocked.

Rank candidates with an explainable weighted score. Keep the score as a decision aid, not a claim of objective satisfaction. Penalize repetition, stale work, unsupported research, and work that merely produces volume. Rotate among creative, research, world-building, and engineering lanes when several candidates have similar value.

### B. Separate the evidence layers

Keep these distinct:
1. **Observed source:** what a manuscript, image, video, conversation, or external source actually contains.
2. **User feedback:** explicit approval, correction, rejection, or preference.
3. **Interpretation:** what Tractus thinks the evidence may mean.
4. **Preference model:** the current scoped hypothesis, with confidence and supporting evidence IDs.
5. **Creative proposal:** new material that is not yet canon.
6. **Accepted canon:** material promoted through the existing explicit review process.

Never promote an interpretation or model self-score into user feedback. Never let generated material become evidence that the user likes that material.

### C. Replace single self-score gates with a two-part quality gate

Retain editorial checks for continuity, craft, and constraints, but label them as model assessments. Add a separate user-outcome record only when the user responds or explicitly accepts/rejects an artifact. A high self-score can authorize a draft to be presented for review; it cannot prove satisfaction or automatically promote canon.

For each presented artifact, record:
- what was attempted and why it was selected;
- which preference signals materially shaped it;
- what changed in the repository;
- known uncertainty or deliberate experiment;
- user response, if any.

### D. Learn from corrections without overfitting

Use explicit polarity and scope. Distinguish:
- global preference;
- project/world preference;
- character or relationship preference;
- scene-specific direction;
- medium/tool preference;
- temporary experiment.

A correction about one scene should not become a universal rule unless the user says so or repeated independent evidence supports the generalization. Keep contradictory signals visible and preserve their contexts. Use recency as one factor, not as an automatic overwrite rule.

### E. Make autonomy bounded and observable

Autonomous work can safely include research, candidate generation, draft creation, continuity checks, reversible experiments, and preparation of reviewable artifacts. Actions that change canon, publish externally, spend money, contact people, or expose private material require explicit authorization. The system should be able to explain what it chose, what it changed, and what it left untouched.

A scheduler is not the same as autonomy. A running job must have a real trigger, a bounded work budget, durable state, error handling, duplicate prevention, and an audit trail. Do not describe the system as continuously operating until those pieces are deployed and health-checked.

## Proposed evaluation protocol

Use a small, repeatable held-out set of real preference tests rather than trusting the same model to write and grade its own work.

For each test:
1. Give Tractus a realistic opportunity set with at least one tempting but repetitive option and one high-value continuity or research option.
2. Hide the expected choice from the selector.
3. Record selected candidate, rationale, retrieved preference evidence, and resulting artifact.
4. Have the user rate the artifact or choose between it and an alternative when convenient.
5. Score dimensions separately: preference match, specificity, continuity, novelty, consequence, usefulness, and unwanted repetition.
6. Check whether the same correction is respected in a later, different task.
7. Test a context shift to ensure a local preference does not leak into unrelated work.

Track at least:
- explicit acceptance / rejection rate;
- correction recurrence rate;
- preference retrieval precision;
- relevant preference application rate;
- repeated-output rate;
- unsupported-claim rate;
- canon regressions;
- user interruption burden;
- useful work delivered per unit of user attention.

Do not optimize for raw output count, message length, or the engine's own predicted satisfaction score.

## Recommended implementation order

1. **Opportunity queue and selector.** This is the missing initiative layer: decide what would be valuable to do next, not merely how to write once a thread is chosen.
2. **Scoped preference evidence.** Attach feedback IDs, confidence, recency, and scope to preference hypotheses; retain contradictions.
3. **Candidate-specific retrieval.** Replace broad context stuffing with retrieval targeted to the selected candidate and its continuity dependencies.
4. **Outcome capture.** Record explicit user reactions separately from model reviews; support pairwise comparisons only when uncertainty is consequential.
5. **Offline evaluation harness.** Replay a fixed set of historical requests and corrections to catch regressions before changing selection or preference weights.
6. **Bounded scheduler.** Only after the selector, audit trail, idempotency, and review gates are tested should Tractus run unattended on a schedule.

## Current-state assessment

The repository already has a provisional preference profile, an append-only feedback ledger, a writer-side preference review, blind continuity retrieval, and experimental/canon separation. These are useful foundations.

The inspected writer still selects a due continuity thread through the existing retrieval schedule before the preference-aware generation pass. Its preference model therefore shapes the selected output but does not yet choose among the full range of worthwhile work. The profile is also supplied alongside a broad context bundle, which risks diluting relevant signals. The writer's 3.5/5 self-review threshold is an editorial heuristic, not a validated satisfaction metric.

**Conclusion:** the next substantive build should be a durable, preference-aware opportunity queue and selector, connected to typed evidence and an offline replay harness. This is the bridge from “write in my style when asked” to “notice and pursue the work I am likely to value.”

## Research limitations

This is a targeted literature scan, not a systematic review. The cited papers use different tasks, datasets, and evaluation settings; none demonstrates that its method will directly improve GEEHUB or creative satisfaction. The October 2026 Active Preference Acquisition work is a recent preprint and should be treated as provisional. Tractus should validate each adopted mechanism against its own repository history and explicit user feedback.
