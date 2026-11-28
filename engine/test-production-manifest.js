#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');

const manifestPath = path.join(__dirname, 'production_manifest.json');
const anticipationPath = path.resolve(__dirname, '../docs/ANTICIPATORY_PRESENCE.md');
const discoveryPath = path.resolve(__dirname, '../research/discovery/DISCOVERY_PROTOCOL.md');
const autonomyPath = path.resolve(__dirname, 'world-autonomy.js');
const reactionsPath = path.resolve(__dirname, 'agent-reactions.js');
const consequencePath = path.resolve(__dirname, 'reaction-consequence.js');
const serverPath = path.resolve(__dirname, '../server/geehub-server.mjs');
const artifactRuntimePath = path.resolve(__dirname, '../artifacts/runtime.js');
const exchangeSchemaPath = path.resolve(__dirname, '../hub/exchange.schema.json');
const interactionSpacePath = path.resolve(__dirname, '../hub/interaction-space.json');
const sharedInteractionPath = path.resolve(__dirname, 'shared-interaction.js');
const recordingSpacePath = path.resolve(__dirname, 'recording-space.js');
const imageWorkerPath = path.resolve(__dirname, 'image-worker.js');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const anticipation = fs.readFileSync(anticipationPath, 'utf8');
const discovery = fs.readFileSync(discoveryPath, 'utf8');
const autonomy = fs.readFileSync(autonomyPath, 'utf8');
const reactions = fs.readFileSync(reactionsPath, 'utf8');
const consequence = fs.readFileSync(consequencePath, 'utf8');
const server = fs.readFileSync(serverPath, 'utf8');
const artifactRuntime = fs.readFileSync(artifactRuntimePath, 'utf8');
const exchangeSchema = JSON.parse(fs.readFileSync(exchangeSchemaPath, 'utf8'));
const interactionSpace = JSON.parse(fs.readFileSync(interactionSpacePath, 'utf8'));
const sharedInteraction = fs.readFileSync(sharedInteractionPath, 'utf8');
const recordingSpace = fs.readFileSync(recordingSpacePath, 'utf8');
const imageWorker = fs.readFileSync(imageWorkerPath, 'utf8');

function nonEmptyString(value, label) {
  assert.equal(typeof value, 'string', `${label} must be a string`);
  assert.ok(value.trim(), `${label} must not be empty`);
}

function stringList(value, label) {
  assert.ok(Array.isArray(value) && value.length > 0, `${label} must be a non-empty array`);
  value.forEach((item, index) => nonEmptyString(item, `${label}[${index}]`));
  assert.equal(new Set(value).size, value.length, `${label} must not contain duplicates`);
}

assert.equal(manifest.version, 1, 'Unsupported production manifest version');
nonEmptyString(manifest.mode, 'mode');
nonEmptyString(manifest.persistence, 'persistence');
stringList(manifest.cycle, 'cycle');
stringList(manifest.input_roots, 'input_roots');
stringList(manifest.output_roots, 'output_roots');
nonEmptyString(manifest.artifact_rule, 'artifact_rule');
nonEmptyString(manifest.unfinished_rule, 'unfinished_rule');
nonEmptyString(manifest.canon_rule, 'canon_rule');

assert.ok(manifest.cycle.includes('observe'), 'The production cycle must include character observation');
assert.ok(manifest.cycle.includes('ambulate'), 'The production cycle must include character movement');

const characterActivity = manifest.character_activity;
assert.ok(characterActivity && characterActivity.enabled === true, 'Character activity must be enabled');
for (const field of ['authorship_rule', 'narrative_output_rule', 'continuity_rule', 'persistence_rule', 'canon_rule']) {
  nonEmptyString(characterActivity[field], `character_activity.${field}`);
}
for (const kind of ['observation', 'ambulation']) {
  const activity = characterActivity[kind];
  assert.ok(activity && typeof activity === 'object', `character_activity.${kind} is required`);
  nonEmptyString(activity.rule, `character_activity.${kind}.rule`);
  stringList(activity.writing, `character_activity.${kind}.writing`);
  stringList(activity.event_fields, `character_activity.${kind}.event_fields`);
}
assert.ok(characterActivity.narrative_output_rule.includes('even when no plot-changing event occurs'),
  'Ordinary observation and movement must still produce narrative writing');
assert.ok(characterActivity.persistence_rule.includes('persisted'),
  'Character writing must be persisted with its activity record');
assert.ok(characterActivity.canon_rule.includes('do not become world canon automatically'),
  'Observation and interpretation must not be promoted to canon automatically');

const spiritualInformation = manifest.spiritual_information;
assert.ok(spiritualInformation && spiritualInformation.enabled === true,
  'Spiritual information must be integrated in the production manifest');
nonEmptyString(spiritualInformation.domain, 'spiritual_information.domain');
const userSpiritualInterpretation = spiritualInformation.user_established_interpretation;
assert.ok(userSpiritualInterpretation && userSpiritualInterpretation.category === 'INTERPRETATION',
  "The user's bodybuilding spirituality reading must remain an attributed interpretation");
nonEmptyString(userSpiritualInterpretation.statement, 'spiritual_information.user_established_interpretation.statement');
nonEmptyString(userSpiritualInterpretation.rule, 'spiritual_information.user_established_interpretation.rule');
for (const field of ['visual_research_rule', 'transformation_rule', 'character_writing_rule', 'relationship_rule', 'integration_rule', 'persistence_rule']) {
  nonEmptyString(spiritualInformation[field], `spiritual_information.${field}`);
}
stringList(spiritualInformation.epistemic_categories, 'spiritual_information.epistemic_categories');
for (const category of ['SOURCE', 'EXPERIENCE', 'INTERPRETATION', 'SYNTHESIS', 'SPECULATION', 'PRACTICE']) {
  assert.ok(spiritualInformation.epistemic_categories.includes(category),
    `Spiritual information must preserve the ${category} category`);
}
assert.ok(userSpiritualInterpretation.rule.includes('universally'),
  'The user-established spiritual interpretation must not be universalized');
assert.ok(spiritualInformation.visual_research_rule.includes('observations'),
  'Visual research must separate observed details from spiritual interpretation');
assert.ok(spiritualInformation.character_writing_rule.includes('own vocabulary'),
  'Characters must express spiritual meaning in their own voices');
assert.ok(spiritualInformation.transformation_rule.includes('more than measurement'),
  'Transformation work must preserve meaning beyond physique measurements');

const interactionPersistence = manifest.interaction_persistence;
assert.ok(interactionPersistence && interactionPersistence.endpoint === 'POST /api/geehub/inscribe',
  'Ordinary interface actions must use canonical Tractus inscription');
nonEmptyString(interactionPersistence.retry_queue, 'interaction_persistence.retry_queue');
stringList(interactionPersistence.supported_ui_events, 'interaction_persistence.supported_ui_events');
assert.equal(interactionPersistence.retry_schedule.initial_delay_ms, 5000, 'Inscription retry must begin after five seconds');
assert.equal(interactionPersistence.retry_schedule.maximum_delay_ms, 300000, 'Inscription retry delay must remain bounded');
assert.equal(interactionPersistence.retry_schedule.serialization, 'single in-flight outbox flush', 'Outbox writes must be serialized');
assert.ok(sharedInteraction.includes("fetch('/api/geehub/inscribe'"),
  'The shared interaction bus must call canonical inscription');
assert.ok(sharedInteraction.includes('geehub-inscription-outbox-v1'),
  'Unconfirmed interaction actions must have a retryable outbox');
assert.ok(sharedInteraction.includes('function scheduleInscriptionRetry()'),
  'Failed inscriptions must schedule an automatic retry');
assert.ok(sharedInteraction.includes('Math.min(300000,5000*Math.pow(2,Math.min(retryAttempt,6)))'),
  'Inscription retries must use bounded exponential backoff');
assert.ok(sharedInteraction.includes('if(flushing)return;') && sharedInteraction.includes('flushing=false;'),
  'Only one outbox flush may run at a time');
assert.ok(sharedInteraction.includes('if(readInscriptionOutbox().length)scheduleInscriptionRetry()'),
  'Unsent outbox events must remain scheduled until confirmed');
assert.ok(sharedInteraction.includes("window.addEventListener('online',flushInscriptionOutbox)"),
  'Pending inscriptions must flush immediately when connectivity returns');
assert.ok(recordingSpace.includes('recording:packet') && recordingSpace.includes("type:'ARRIVAL'"),
  'Spatial selection and recording must retain full state in Tractus events');
assert.ok(recordingSpace.includes('function recordControlChange(control,value)'),
  'Meaningful recording-control changes must be captured as they happen');
for (const control of ['subject', 'scale', 'intent']) {
  assert.ok(recordingSpace.includes(`recordControlChange('${control}'`),
    `Recording ${control} changes must create interaction events`);
}
assert.ok(recordingSpace.includes("artifact_kind:'recording-control-change'") &&
  recordingSpace.includes('recording_context:{map_id:map.id,region_id:selected.id'),
  'Control-change events must retain their spatial and recording context');

const mediaOutput = manifest.media_output;
assert.ok(mediaOutput && mediaOutput.endpoint === 'POST /api/geehub/media',
  'Image output must have a durable media endpoint');
assert.equal(mediaOutput.max_file_bytes, 16777216, 'Media output size limit must remain explicit');
stringList(mediaOutput.accepted_types, 'media_output.accepted_types');
assert.ok(mediaOutput.failure_rule.includes('RETURNED_LOCAL_ONLY'),
  'A preview without a media file and inscription receipt must not be called durable');
assert.ok(server.includes('url.pathname==="/api/geehub/media"'),
  'The live server must implement the media persistence route');
assert.ok(server.includes('createHash("sha256")'),
  'The media route must calculate a SHA-256 digest');
assert.ok(imageWorker.includes("fetch('/api/geehub/media'"),
  'The image worker must save returned renders through the media endpoint');
assert.ok(imageWorker.includes('RETURNED_AND_INSCRIBED') && imageWorker.includes('RETURNED_LOCAL_ONLY'),
  'The image worker must distinguish durable results from local-only previews');
assert.ok(artifactRuntime.includes('mediaPath ? {'),
  'Browser artifact records must retain media references without embedding image bytes');

const execution = manifest.execution;
assert.ok(execution && typeof execution === 'object', 'execution configuration is required');
assert.equal(execution.instance_model, 'single-persistent-instance', 'GEEHUB must use one persistent task instance');
const expectedLifecycle = [
  'receive',
  'recover_prior_task_state',
  'retrieve_relevant_corpus_and_assets',
  'resolve_shared_contexts',
  'execute_existing_functions',
  'verify_outputs',
  'persist_state_and_artifacts',
  'carry_forward_unfinished_work'
];
assert.deepEqual(execution.task_lifecycle, expectedLifecycle, 'Task lifecycle order changed unexpectedly');
for (const field of ['interface_rule', 'continuity_rule', 'function_rule', 'orchestration_rule', 'state_rule', 'verification_rule', 'navigation_rule', 'context_rule', 'knowledge_state_rule', 'prediction_rule', 'algorithm_rule', 'decision_rule', 'communication_rule', 'learning_rule']) {
  nonEmptyString(execution[field], `execution.${field}`);
}

// Keep the human-readable operating contract aligned with the machine-readable rules.
assert.ok(anticipation.includes('## Information, prediction, and method selection'),
  'Anticipatory Presence must define the instance information and method policy');
assert.ok(anticipation.includes('## Current implementation boundary'),
  'Anticipatory Presence must distinguish specification from deployed capability');
for (const state of ['Known:', 'Available:', 'Inferred:', 'Predicted:', 'Unknown:']) {
  assert.ok(anticipation.includes(state), `Anticipatory Presence must define information state: ${state}`);
}
for (const method of ['semantic retrieval', 'graph traversal', 'trend extrapolation', 'scenario and constraint analysis']) {
  assert.ok(anticipation.includes(method), `Anticipatory Presence must define method selection: ${method}`);
}
assert.ok(anticipation.includes('A prediction is never presented as an observed fact'),
  'Predictions must remain distinct from observed facts');
assert.ok(discovery.includes('## Discovery as part of the active task'),
  'Discovery must begin inside the active task');
assert.ok(discovery.includes('does not perform live internet searches'),
  'Manual discovery intake must not be represented as a live search connector');
assert.ok(execution.prediction_rule.includes('horizon') && execution.prediction_rule.includes('baseline'),
  'Prediction policy must preserve horizon and baseline');
assert.ok(execution.algorithm_rule.includes('simplest adequate method'),
  'Algorithm policy must prefer the simplest adequate method');

const desireSignals = manifest.desire_signals;
assert.ok(desireSignals && typeof desireSignals === 'object', 'desire_signals configuration is required');
assert.equal(desireSignals.event_type, 'DESIRE_SIGNAL', 'Desire must use the shared DESIRE_SIGNAL event type');
stringList(desireSignals.signals, 'desire_signals.signals');
stringList(desireSignals.effects, 'desire_signals.effects');
for (const field of ['response_rule', 'agency_rule', 'persistence_rule']) {
  nonEmptyString(desireSignals[field], `desire_signals.${field}`);
}
assert.ok(desireSignals.signals.includes('arousal'), 'Desire signals must include embodied arousal');
assert.ok(desireSignals.agency_rule.includes('does not establish reciprocity'), 'Desire must not imply reciprocity or consent');
nonEmptyString(desireSignals.failure_rule, 'desire_signals.failure_rule');
assert.ok(desireSignals.persistence_rule.includes('/api/geehub/inscribe'), 'Desire signals must use the canonical inscription endpoint');
assert.ok(desireSignals.failure_rule.includes('local-only'), 'Unconfirmed desire events must remain visibly local-only');
assert.ok(autonomy.includes("fetch('/api/geehub/inscribe'"), 'Browser desire signals must call the canonical inscription endpoint');
assert.ok(server.includes('"DESIRE_SIGNAL"'), 'Server inscription contract must accept DESIRE_SIGNAL');
assert.ok(artifactRuntime.includes('emit({id=null, type'), 'Artifact runtime must preserve the event-linked artifact ID');
assert.ok(exchangeSchema.properties.type.enum.includes('DESIRE_SIGNAL'), 'Exchange schema must allow DESIRE_SIGNAL');
assert.ok(interactionSpace.eventVocabulary.includes('DESIRE_SIGNAL'), 'Shared interaction vocabulary must include DESIRE_SIGNAL');
assert.ok(autonomy.includes("'boner alert':'arousal'"), 'Boner alert must normalize to an arousal signal');
assert.ok(autonomy.includes('{id:signal.id, actor, target, desire:signal'), 'Desire event and signal must share one stable ID');
assert.ok(autonomy.includes('function signalDesire'), 'World autonomy must implement desire-signal handling');
assert.ok(autonomy.includes('signalDesire, state:'), 'World autonomy must expose the desire-signal API');
assert.ok(reactions.includes("event?.type === 'DESIRE_SIGNAL'"), 'Agent reactions must recognize desire signals');
assert.ok(consequence.includes("'DESIRE_SIGNAL'"), 'Desire signals must affect the next reaction consequence');

const maintenance = manifest.maintenance;
assert.ok(maintenance && typeof maintenance === 'object', 'maintenance rules are required');
nonEmptyString(maintenance.scope, 'maintenance.scope');
stringList(maintenance.examples, 'maintenance.examples');
for (const required of ['fix reproducible bugs', 'Add or update tests', 'Maintain manifests']) {
  assert.ok(maintenance.examples.some(example => example.toLowerCase().includes(required.toLowerCase())),
    `maintenance examples must cover: ${required}`);
}
nonEmptyString(maintenance.completion_rule, 'maintenance.completion_rule');
nonEmptyString(maintenance.constraint, 'maintenance.constraint');
assert.match(maintenance.constraint, /single persistent task instance/i,
  'Maintenance must remain inside the single task instance');

console.log('Production manifest structure, task lifecycle, and maintenance examples verified.');
