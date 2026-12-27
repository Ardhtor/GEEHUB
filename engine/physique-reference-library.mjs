/**
 * Shared GEEHUB / Tractus physique-reference access layer.
 *
 * Every engine should load the canonical registry through this module rather
 * than maintaining a private list of real-person references.
 */

const REGISTRY_URL = new URL('../characters/PHYSIQUE_REFERENCE_SOURCES.json', import.meta.url);

export async function loadPhysiqueReferenceLibrary({fetchImpl = globalThis.fetch, url = REGISTRY_URL} = {}) {
  if (typeof fetchImpl !== 'function') throw new TypeError('A fetch implementation is required');
  const response = await fetchImpl(url, {cache: 'no-store'});
  if (!response.ok) throw new Error('PHYSIQUE_REFERENCE_SOURCES_HTTP_' + response.status);
  const registry = await response.json();
  if (!registry || !Array.isArray(registry.references)) {
    throw new TypeError('PHYSIQUE_REFERENCE_SOURCES_INVALID');
  }
  const ids = new Set();
  for (const reference of registry.references) {
    if (!reference || typeof reference.id !== 'string' || !reference.id || !reference.name) {
      throw new TypeError('PHYSIQUE_REFERENCE_RECORD_INVALID');
    }
    if (ids.has(reference.id)) throw new Error('PHYSIQUE_REFERENCE_ID_DUPLICATE_' + reference.id);
    ids.add(reference.id);
    if (!Array.isArray(reference.sourceLinks)) reference.sourceLinks = [];
    if (!Array.isArray(reference.assetRecords)) reference.assetRecords = [];
  }
  return registry;
}

export function resolvePhysiqueReferences(registry, ids = []) {
  if (!registry || !Array.isArray(registry.references)) {
    throw new TypeError('A loaded physique reference registry is required');
  }
  const wanted = new Set((Array.isArray(ids) ? ids : [ids]).filter(id => typeof id === 'string' && id));
  return registry.references.filter(reference => wanted.has(reference.id));
}

export function listPhysiqueReferenceAssets(registry, id = null) {
  const references = id == null
    ? registry?.references || []
    : resolvePhysiqueReferences(registry, [id]);
  return references.flatMap(reference => (reference.assetRecords || []).map(asset => ({
    ...asset,
    referenceId: reference.id,
    referenceName: reference.name
  })));
}

export function buildPhysiqueReferenceContext(registry, ids = []) {
  return resolvePhysiqueReferences(registry, ids).map(reference => ({
    id: reference.id,
    name: reference.name,
    modellingFocus: reference.modellingFocus || [],
    appealProfile: reference.appealProfile || null,
    focusProvenance: reference.focusProvenance || '',
    sourceLinks: (reference.sourceLinks || []).map(link => ({
      kind: link.kind || '',
      label: link.label || '',
      url: link.url || ''
    })),
    assetRecords: (reference.assetRecords || []).map(asset => ({
      assetId: asset.assetId,
      mediaType: asset.mediaType,
      title: asset.title,
      url: asset.url,
      publisher: asset.publisher,
      publishedAt: asset.publishedAt || null,
      usefulViews: asset.usefulViews || [],
      reviewStatus: asset.reviewStatus || 'unreviewed'
    })),
    reviewStatus: reference.reviewStatus || reference.status || 'unreviewed'
  }));
}

export const PHYSIQUE_REFERENCE_REGISTRY_URL = REGISTRY_URL.href;

export async function loadMasculineAppealModel({fetchImpl = globalThis.fetch, url = new URL('../characters/MASCULINE_APPEAL_MODEL.json', import.meta.url)} = {}) {
  if (typeof fetchImpl !== 'function') throw new TypeError('A fetch implementation is required');
  const response = await fetchImpl(url, {cache: 'no-store'});
  if (!response.ok) throw new Error('MASCULINE_APPEAL_MODEL_HTTP_' + response.status);
  const model = await response.json();
  if (!model || model.priority !== 'centerpiece' || !Array.isArray(model.dimensions)) {
    throw new TypeError('MASCULINE_APPEAL_MODEL_INVALID');
  }
  return model;
}
