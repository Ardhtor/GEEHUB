#!/usr/bin/env node
'use strict';

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {loadPhysiqueReferenceLibrary, loadMasculineAppealModel, resolvePhysiqueReferences, listPhysiqueReferenceAssets, buildPhysiqueReferenceContext} from './physique-reference-library.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const registryPath = path.join(root, 'characters/PHYSIQUE_REFERENCE_SOURCES.json');
const profilesPath = path.join(root, 'characters/PHYSIQUE_IMAGE_PROFILES.json');
const adapterPath = path.join(root, 'engine/physique-prompt-adapter.js');
const workerPath = path.join(root, 'engine/image-worker.js');
const sourceReviewPath = path.join(root, 'engine/video/source-review.js');
const riggedCharacterPath = path.join(root, 'engine/video/rigged_character.py');

const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
const profiles = JSON.parse(fs.readFileSync(profilesPath, 'utf8'));
const adapterSource = fs.readFileSync(adapterPath, 'utf8')
  .replace(/^export function buildPhysiquePrompt/m, 'function buildPhysiquePrompt')
  .replace(/^export function buildMasculineAppealDirective/m, 'function buildMasculineAppealDirective');
const sandbox = {};
vm.runInNewContext(adapterSource + '\nglobalThis.__buildPhysiquePrompt = buildPhysiquePrompt; globalThis.__buildMasculineAppealDirective = buildMasculineAppealDirective;', sandbox);
const buildPhysiquePrompt = sandbox.__buildPhysiquePrompt;
const buildMasculineAppealDirective = sandbox.__buildMasculineAppealDirective;

test('shared reference registry has unique stable IDs and usable source links', () => {
  const ids = registry.references.map(item => item.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.length >= 11);
  for (const reference of registry.references) {
    assert.ok(reference.name);
    assert.ok(reference.sourceLinks.some(link => /^https:\/\//.test(link.url)), reference.id);
    assert.ok(Array.isArray(reference.assetRecords));
    assert.ok(reference.assetRecords.length >= 1, reference.id);
    for (const asset of reference.assetRecords) {
      assert.ok(asset.assetId);
      assert.ok(/^https:\/\//.test(asset.url), asset.assetId);
      assert.ok(asset.reviewStatus, asset.assetId);
      assert.equal(asset.retrievedAt, null, asset.assetId);
      assert.equal(asset.visualReviewAt, null, asset.assetId);
    }
  }
});


test('masculine appeal is a first-class centerpiece in every image mode', async () => {
  const model = JSON.parse(fs.readFileSync(path.join(root, 'characters/MASCULINE_APPEAL_MODEL.json'), 'utf8'));
  assert.equal(model.priority, 'centerpiece');
  assert.ok(model.dimensions.some(item => item.id === 'face'));
  assert.ok(model.dimensions.some(item => item.id === 'bearing'));
  assert.ok(model.dimensions.some(item => item.id === 'presence'));
  const directive = buildMasculineAppealDirective(model);
  assert.match(directive, /PRIMARY DESIGN OBJECTIVE/);
  assert.match(directive, /not only in a flexed bodybuilding pose/);
  assert.match(directive, /SIGNATURE PECTORAL ANATOMY/);
  assert.match(directive, /Heavy rounded lower-pec volume/);
  const loaded = await loadMasculineAppealModel({
    fetchImpl: async () => ({ok: true, json: async () => model})
  });
  assert.equal(loaded.schema, model.schema);
});

test('character profile catalogue remains separate from real-person source registry', () => {
  assert.ok(Array.isArray(profiles.profiles));
  assert.ok(profiles.profiles.length > 0);
  assert.ok(registry.references.every(reference => reference.id && reference.name));
  assert.ok(profiles.profiles.every(profile => profile.characterId));
});

test('prompt adapter carries selected reference guidance and source IDs', () => {
  const reference = registry.references.find(item => item.id === 'pete-hartin');
  const result = buildPhysiquePrompt({
    character: {id: 'prototype', name: 'Existing Body Prototype'},
    profile: {
      characterId: 'prototype',
      name: 'Existing Body Prototype',
      identityAnchors: ['preserve target identity'],
      anatomy: ['existing unified body prototype'],
      surfaceAnchors: ['continuous realistic skin'],
      transferPolicy: 'Use only selected traits; preserve the prototype.',
      unresolved: ['exact measurements remain unknown']
    },
    scene: 'Neutral full-body turnaround',
    referenceSources: [reference]
  });
  assert.match(result.prompt, /Pete Hartin/);
  assert.match(result.prompt, /dense heavyweight musculature/);
  assert.match(result.prompt, /face and expression, physique and silhouette, bearing and posture/);
  assert.match(result.prompt, /has not been loaded into this image model/);
  assert.deepEqual(Array.from(result.metadata.referenceSourceIds), ['pete-hartin']);
  assert.deepEqual(Array.from(result.metadata.referenceAssetIds), reference.assetRecords.map(asset => asset.assetId));
  assert.equal(result.metadata.referenceSources[0].sourceLinks[0].url, reference.sourceLinks[0].url);
  assert.match(result.negativePrompt, /identity drift/);
});

test('image worker loads and passes the shared registry into prompt assembly', () => {
  const worker = fs.readFileSync(workerPath, 'utf8');
  assert.match(worker, /physique-reference-library\\.mjs/);
  assert.match(worker, /buildMasculineAppealDirective/);
  assert.match(worker, /masculineAppealModel/);
  assert.match(worker, /state\\.referenceSources/);
  assert.match(worker, /referenceSources: state\\.referenceSources\\.filter/);
  assert.match(worker, /getReferenceAssets/);
});

test('shared access module resolves records, assets and compact engine context', async () => {
  const loaded = await loadPhysiqueReferenceLibrary({
    fetchImpl: async () => ({ok: true, json: async () => registry})
  });
  const selected = resolvePhysiqueReferences(loaded, ['pete-hartin', 'derek-lunsford']);
  assert.deepEqual(selected.map(item => item.id), ['pete-hartin', 'derek-lunsford']);
  assert.ok(listPhysiqueReferenceAssets(loaded, 'pete-hartin').length >= 1);
  const context = buildPhysiqueReferenceContext(loaded, ['pete-hartin']);
  assert.equal(context[0].id, 'pete-hartin');
  assert.ok(context[0].assetRecords.length >= 1);
  assert.equal(context[0].appealProfile.classification, 'curatorial-design-lens-not-verified-observation');
});

test('source review intake binds local frame samples to the shared registry', () => {
  const review = fs.readFileSync(sourceReviewPath, 'utf8');
  assert.doesNotThrow(() => new Function(review));
  assert.match(review, /PHYSIQUE_REFERENCE_SOURCES\.json/);
  assert.match(review, /geehub\.source-review\.v2/);
  assert.match(review, /local_file_match_confirmed/);
  assert.match(review, /frames_sampled/);
});

test('Blender rig stores selected source lineage without applying unreviewed geometry', () => {
  const rig = fs.readFileSync(riggedCharacterPath, 'utf8');
  assert.match(rig, /physique_reference_library/);
  assert.match(rig, /reference_ids=None/);
  assert.match(rig, /physique_reference_context/);
  assert.match(rig, /masculine_appeal_context/);
  assert.match(rig, /pec\\.clavicular/);
  assert.match(rig, /pec\\.sternocostal/);
  assert.match(rig, /pec\\.lower_costal/);
  assert.match(rig, /pec\\.lateral_insertion/);
  assert.match(rig, /pectorals\\.L/);
  assert.match(rig, /load_masculine_appeal_model/);
  assert.match(rig, /physique_reference_media_loaded.*False/);
});
