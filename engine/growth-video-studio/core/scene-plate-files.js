/**
 * File-backed temporal scene-plate construction from registered source frames.
 * Only a persisted, independently measured fixed-camera artifact whose
 * receipt and original source/mask files still match is admitted.
 */
import { readCameraRegistrationFrameInputsFromFiles } from "./camera-registration-files.js";
import { buildTemporalScenePlate } from "./temporal-scene-plate.js";
import { writeTemporalScenePlateArtifact } from "./scene-plate-artifact.js";

export async function buildTemporalScenePlateFromFiles({
  manifestPath,
  segmentationFrameSetId,
  sourceFrameIndexPath,
  cameraRegistrationPath,
  dropboxRoot,
  outputDirectory,
  fileOptions = {},
  scenePlateOptions = {},
  artifactOptions = {}
} = {}) {
  const input = await readCameraRegistrationFrameInputsFromFiles({
    manifestPath, segmentationFrameSetId, sourceFrameIndexPath,
    cameraRegistrationPath, dropboxRoot, options: fileOptions
  });
  const plate = buildTemporalScenePlate(
    input.frames, input.cameraRegistration, scenePlateOptions
  );
  const artifact = await writeTemporalScenePlateArtifact({
    ...artifactOptions,
    plate,
    cameraRegistration: input.cameraRegistration,
    sourceEvidence: input.sourceEvidence,
    outputDirectory
  });
  return {
    ...artifact,
    cameraRegistrationArtifactSha256: input.cameraRegistrationArtifact.sha256,
    cameraRegistrationReceiptSha256: input.sourceEvidence.cameraRegistrationArtifact.receiptSha256,
    sourceFrameDerivationVerified: false,
    cameraRegistrationIndependentlyVerified: true,
    pixelSemanticsVerified: false,
    totalInputBytes: input.totalInputBytes,
    decodedPixelBytes: input.decodedPixelBytes
  };
}
