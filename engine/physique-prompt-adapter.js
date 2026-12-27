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

  const selectedSources = Array.isArray(referenceSources) ? referenceSources.filter(source => source && source.id && source.name) : [];
  const sourceText = selectedSources.map(source => [
    `Reference ${source.name} (${source.id}) — selected comparison only; never replace the target character's identity.`,
    section("Selected modelling focus (requires visual verification)", source.modellingFocus),
    section("Distinctive visual signature (curatorial lens; verify against media)", source.appealProfile?.visualSignature),
    section("Presence and appeal lens (curatorial lens; verify against media)", source.appealProfile?.presenceLens),
    section("How to transfer the reference", source.appealProfile?.sourceUse),
    section("Evidence status", source.reviewStatus || source.status || "unreviewed"),
    "Reference media has not been loaded into this image model by the prompt adapter."
  ].filter(Boolean).join("\n")).join("\n\n");

  const referenceMetadata = selectedSources.map(source => ({
    id: source.id,
    name: source.name,
    reviewStatus: source.reviewStatus || source.status || "unreviewed",
    appealProfile: source.appealProfile || null,
    sourceLinks: (Array.isArray(source.sourceLinks) ? source.sourceLinks : [])
      .filter(link => link && link.url)
      .map(link => ({kind: link.kind || "", label: link.label || "", url: link.url})),
    assetRecords: (Array.isArray(source.assetRecords) ? source.assetRecords : [])
      .filter(asset => asset && asset.url)
      .map(asset => ({
        assetId: asset.assetId || "",
        mediaType: asset.mediaType || "",
        title: asset.title || "",
        url: asset.url,
        reviewStatus: asset.reviewStatus || "unreviewed"
      }))
  }));

  const growthText = growthState
    ? [
        section("Requested growth change", growthState.changes),
        section("Preserve unchanged", growthState.invariants),
        section("Stage", growthState.stage)
      ].filter(Boolean).join(". ")
    : "";

  const prompt = [
    "Create one finished, intentional image. Follow the supplied scene and camera direction. Build a coherent, attractive adult man rather than a generic bodybuilding body.",
    "Treat face and expression, physique and silhouette, bearing and posture, movement, grooming and styling, and overall presence as distinct but coordinated design dimensions. Do not reduce appeal to muscle size.",
    "Do not average references into a generic composite. Select specific traits from each reference, preserve their distinct signatures, and keep the target character identity authoritative.",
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
      referenceSourceIds: selectedSources.map(source => source.id),
      referenceAssetIds: referenceMetadata.flatMap(source => source.assetRecords.map(asset => asset.assetId).filter(Boolean)),
      referenceSources: referenceMetadata,
      transferPolicy: profile.transferPolicy,
      reviewRequired: true
    }
  };
}
