/**
 * Tractus character-aware physique prompt adapter.
 *
 * Pure prompt assembly: no network calls, renderer assumptions, or persistence.
 * Pass a profile from ../characters/PHYSIQUE_IMAGE_PROFILES.json and the
 * authoritative character identity/scene data from the caller.
 */

function clean(value) {
  if (Array.isArray(value)) return value.filter(Boolean).join("; ");
  return typeof value === "string" ? value.trim() : "";
}

function section(label, value) {
  const text = clean(value);
  return text ? `${label}: ${text}` : "";
}

export function buildPhysiquePrompt({ character, profile, scene, growthState, referenceSources = [] } = {}) {
  if (!character || !profile) {
    throw new TypeError("character and physique profile are required");
  }
  if (character.id && profile.characterId && character.id !== profile.characterId) {
    throw new Error(`Physique profile mismatch: ${profile.characterId} does not match ${character.id}`);
  }

  const identity = [
    character.name || profile.name,
    clean(profile.identityAnchors),
    clean(character.identityAnchors)
  ].filter(Boolean).join("; ");

  const anatomy = clean(profile.anatomy);
  const surface = clean(profile.surfaceAnchors);
  const sceneText = typeof scene === "string"
    ? scene.trim()
    : clean(scene?.description || scene?.brief);

  const sourceText = (Array.isArray(referenceSources) ? referenceSources : [])
    .filter(source => source && source.id && source.name)
    .map(source => {
      const links = Array.isArray(source.sourceLinks)
        ? source.sourceLinks.map(link => link && link.url ? `${link.label || link.kind || "Source"}: ${link.url}` : "").filter(Boolean).join("; ")
        : "";
      const assets = Array.isArray(source.assetRecords)
        ? source.assetRecords.map(asset => asset && asset.url
          ? `${asset.title || asset.assetId || "Media"}: ${asset.url} [${asset.reviewStatus || "unreviewed"}]`
          : "").filter(Boolean).join("; ")
        : "";
      return [
        `Reference ${source.name} (${source.id}) — use as a selective comparison, not an identity replacement.`,
        section("Selected modelling focus (verify against media)", source.modellingFocus),
        section("Source access", links),
        section("Indexed media pointers (not image-conditioned by this prompt adapter)", assets),
        section("Evidence status", source.reviewStatus || source.status || "unreviewed")
      ].filter(Boolean).join("\n");
    }).join("\n\n");

  const growthText = growthState
    ? [
        section("Requested growth change", growthState.changes),
        section("Preserve unchanged", growthState.invariants),
        section("Stage", growthState.stage)
      ].filter(Boolean).join(". ")
    : "";

  const prompt = [
    "Create one finished, intentional image. Follow the supplied scene and camera direction.",
    section("Character identity — preserve exactly", identity),
    section("Character-specific physique", anatomy),
    section("Character-specific surface details", surface),
    section("Shared physique reference sources — selected comparisons only", sourceText),
    section("Reference transfer policy", profile.transferPolicy),
    section("Scene", sceneText),
    section("Growth state", growthText),
    section("Confidence boundary — do not invent unresolved details", profile.unresolved)
  ].filter(Boolean).join("\n\n");

  const negativePrompt = [
    "generic bodybuilder substitute",
    "identity drift, changed face, changed head proportions",
    "disconnected muscle lumps, impossible insertions, broken joints",
    "plastic skin, waxy skin, triangular lattice, crosshatch surface artifacts",
    "flattened chest in side view, shrinking legs when seated, inconsistent back",
    "unearned extreme conditioning, arbitrary proportions, fabricated anatomical detail",
    "collage, contact sheet, unrelated reference montage, unfinished anatomy study"
  ].join(", ");

  return {
    prompt,
    negativePrompt,
    metadata: {
      characterId: profile.characterId,
      profileStatus: profile.status,
      characterRecord: profile.record,
      sourceBasis: profile.sourceBasis,
      referenceSourceIds: (Array.isArray(referenceSources) ? referenceSources : []).map(source => source?.id).filter(Boolean),
      referenceAssetIds: (Array.isArray(referenceSources) ? referenceSources : []).flatMap(source => Array.isArray(source?.assetRecords) ? source.assetRecords.map(asset => asset?.assetId).filter(Boolean) : []),
      transferPolicy: profile.transferPolicy,
      reviewRequired: true
    }
  };
}
