import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { deflateSync } from "node:zlib";
import {
  mkdir, mkdtemp, readFile, readdir, rm, writeFile
} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { addBridgeFrameSet, createBridgeManifest } from "./bridge-manifest.js";
import { decodeRgbaPng, encodeRgbaPng } from "./rgba-png.js";
import { decodeBinaryMaskPng } from "./mask-pixels.js";
import {
  estimateFixedCameraRegistrationFromFiles,
  readCameraRegistrationArtifact
} from "./camera-registration-files.js";
import { buildTemporalScenePlateFromFiles } from "./scene-plate-files.js";
import { composeGrowthFrameSequenceFiles } from "./sequence-file-compositor.js";
import { cameraRegistrationChecksum } from "./camera-registration.js";
import { renderGrowthFrameFiles } from "./frame-file-renderer.js";

const WIDTH = 128;
const HEIGHT = 96;
const FPS = 2;
const SOURCE_CHECKSUM = "c".repeat(64);
const OPTIONS = {
  maxPixels: WIDTH * HEIGHT,
  estimatorOptions: {
    sampleStep: 4,
    minSamples: 24,
    maxSamples: 2000,
    minPatchStd: 2,
    maxMedianDescriptorError: 0.5,
    minTranslationImprovement: 0.04,
    minTranslationImprovementRatio: 0.15
  }
};

const digest = bytes => createHash("sha256").update(bytes).digest("hex");

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const name = Buffer.from(type, "ascii");
  const output = Buffer.alloc(12 + data.length);
  output.writeUInt32BE(data.length, 0);
  name.copy(output, 4);
  data.copy(output, 8);
  output.writeUInt32BE(crc32(output.subarray(4, 8 + data.length)), 8 + data.length);
  return output;
}

function encodeBinaryMask(width, height, pixels) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 0;
  const raw = Buffer.alloc((width + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (width + 1)] = 0;
    Buffer.from(pixels).copy(raw, y * (width + 1) + 1, y * width, (y + 1) * width);
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", header),
    pngChunk("IDAT", deflateSync(raw)),
    pngChunk("IEND", Buffer.alloc(0))
  ]);
}

function makeTexture() {
  const data = new Uint8Array(WIDTH * HEIGHT * 4);
  for (let y = 0; y < HEIGHT; y += 1) {
    for (let x = 0; x < WIDTH; x += 1) {
      const value = (x * 37 + y * 53 + (x * y * 11) % 97) % 256;
      const offset = (y * WIDTH + x) * 4;
      data[offset] = value;
      data[offset + 1] = (value * 3 + 17) % 256;
      data[offset + 2] = (value * 7 + 31) % 256;
      data[offset + 3] = 255;
    }
  }
  return data;
}

function shiftImage(data, dx, dy) {
  const shifted = new Uint8Array(data.length);
  for (let y = 0; y < HEIGHT; y += 1) {
    for (let x = 0; x < WIDTH; x += 1) {
      const sourceX = x - dx;
      const sourceY = y - dy;
      if (sourceX < 0 || sourceX >= WIDTH || sourceY < 0 || sourceY >= HEIGHT) continue;
      const sourceOffset = (sourceY * WIDTH + sourceX) * 4;
      const targetOffset = (y * WIDTH + x) * 4;
      shifted.set(data.subarray(sourceOffset, sourceOffset + 4), targetOffset);
    }
  }
  return shifted;
}

function shiftMask(pixels, dx, dy) {
  const shifted = new Uint8Array(pixels.length);
  for (let y = 0; y < HEIGHT; y += 1) {
    for (let x = 0; x < WIDTH; x += 1) {
      const sourceX = x - dx;
      const sourceY = y - dy;
      if (sourceX < 0 || sourceX >= WIDTH || sourceY < 0 || sourceY >= HEIGHT) continue;
      shifted[y * WIDTH + x] = pixels[sourceY * WIDTH + sourceX];
    }
  }
  return shifted;
}

function makeMasks(dx = 0, dy = 0) {
  const body = new Uint8Array(WIDTH * HEIGHT);
  const face = new Uint8Array(WIDTH * HEIGHT);
  for (let y = 20; y < 76; y += 1) {
    for (let x = 44; x < 84; x += 1) body[y * WIDTH + x] = 255;
  }
  for (let y = 24; y < 42; y += 1) {
    for (let x = 56; x < 72; x += 1) {
      body[y * WIDTH + x] = 0;
      face[y * WIDTH + x] = 255;
    }
  }
  return {
    body: shiftMask(body, dx, dy),
    face: shiftMask(face, dx, dy)
  };
}

async function withFixture(run, { movingCamera = false } = {}) {
  const directory = await mkdtemp(path.join(os.tmpdir(), "geehub-camera-files-"));
  try {
    const dropboxRoot = path.join(directory, "dropbox");
    const mediaDirectory = path.join(dropboxRoot, "GEEHUB", "Segmentation");
    const frameDirectory = path.join(directory, "extracted");
    await mkdir(mediaDirectory, { recursive: true });
    await mkdir(frameDirectory);
    const base = makeTexture();
    const sidecarFrames = [];
    const indexFrames = [];
    const inputFrameDigests = [];

    for (let offset = 0; offset < 3; offset += 1) {
      const frame = 10 + offset;
      const timeSeconds = offset / FPS;
      const cameraDx = movingCamera && offset > 0 ? 2 : 0;
      const cameraDy = movingCamera && offset > 0 ? -1 : 0;
      const subjectDx = [-40, 0, 40][offset];
      const sourceBytes = encodeRgbaPng({
        width: WIDTH,
        height: HEIGHT,
        data: movingCamera ? shiftImage(base, cameraDx, cameraDy) : base
      });
      const sourceName = "frame-" + String(frame).padStart(9, "0") + ".png";
      await writeFile(path.join(frameDirectory, sourceName), sourceBytes);
      inputFrameDigests.push(digest(sourceBytes));

      const masks = makeMasks(subjectDx + cameraDx, cameraDy);
      const bodyBytes = encodeBinaryMask(WIDTH, HEIGHT, masks.body);
      const faceBytes = encodeBinaryMask(WIDTH, HEIGHT, masks.face);
      const bodyName = "body-" + frame + ".png";
      const faceName = "face-" + frame + ".png";
      await writeFile(path.join(mediaDirectory, bodyName), bodyBytes);
      await writeFile(path.join(mediaDirectory, faceName), faceBytes);
      const bodyUri = "dropbox://GEEHUB/Segmentation/" + bodyName;
      const faceUri = "dropbox://GEEHUB/Segmentation/" + faceName;

      sidecarFrames.push({
        frame,
        timeSeconds,
        bodyMask: {
          uri: bodyUri, width: WIDTH, height: HEIGHT,
          checksum: digest(bodyBytes), excludesFace: true
        },
        faceMask: {
          uri: faceUri, width: WIDTH, height: HEIGHT,
          checksum: digest(faceBytes), protectsIdentity: true
        }
      });
      indexFrames.push({
        frame,
        timeSeconds,
        sourceTimestampSeconds: 10 + timeSeconds,
        sourceTimeFromOriginSeconds: timeSeconds,
        file: sourceName,
        sha256: digest(sourceBytes)
      });
    }

    const sequenceId = "camera-file-sequence-001";
    const sidecar = {
      schema: "geehub.frame-set-evidence",
      schemaVersion: 1,
      role: "segmentation",
      sourceAssetId: "source-camera-file-test",
      sequenceId,
      firstFrame: 10,
      lastFrame: 12,
      frameCount: 3,
      width: WIDTH,
      height: HEIGHT,
      fps: FPS,
      pixelSemanticsVerified: false,
      frames: sidecarFrames
    };
    const sidecarBytes = Buffer.from(JSON.stringify(sidecar, null, 2) + "\n");
    const sidecarUri = "dropbox://GEEHUB/Segmentation/segmentation-sidecar.json";
    await writeFile(path.join(mediaDirectory, "segmentation-sidecar.json"), sidecarBytes);

    const manifest = addBridgeFrameSet(createBridgeManifest({
      projectId: "camera-file-test",
      source: {
        id: "source-camera-file-test",
        name: "synthetic-camera-test.mp4",
        uri: "dropbox://GEEHUB/Media/synthetic-camera-test.mp4",
        duration: 8,
        width: WIDTH,
        height: HEIGHT,
        checksum: SOURCE_CHECKSUM,
        immutable: true
      }
    }), {
      id: "segmentation-camera-file-test",
      role: "segmentation",
      uri: sidecarUri,
      firstFrame: 10,
      lastFrame: 12,
      frameCount: 3,
      width: WIDTH,
      height: HEIGHT,
      fps: FPS,
      checksum: digest(sidecarBytes),
      metadata: { sequenceId, pixelSemanticsVerified: false }
    });
    const manifestPath = path.join(directory, "bridge-manifest.json");
    await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n");

    const index = {
      schema: "geehub.source-frame-index",
      schemaVersion: 1,
      sourceAssetId: manifest.source.id,
      sourceChecksum: SOURCE_CHECKSUM,
      sequenceId,
      firstFrame: 10,
      lastFrame: 12,
      format: { width: WIDTH, height: HEIGHT, fps: FPS, frameCount: 3 },
      derivation: {
        schema: "geehub.source-frame-extraction",
        schemaVersion: 1,
        method: "ffmpeg-image2-png",
        sourceUri: manifest.source.uri,
        sourceChecksum: SOURCE_CHECKSUM,
        streamIndex: 0,
        avgFrameRate: "2/1",
        timestampBasis: "best_effort_timestamp_time",
        timestampOriginSeconds: 10,
        timestampToleranceSeconds: 0.001,
        probedFrameCount: 40,
        extractedFrameCount: 3,
        ffmpegVersion: "ffmpeg synthetic fixture",
        ffprobeVersion: "ffprobe synthetic fixture",
        sourceUnchangedAfterExtraction: true
      },
      frames: indexFrames
    };
    const indexPath = path.join(frameDirectory, "source-frame-index.json");
    await writeFile(indexPath, JSON.stringify(index, null, 2) + "\n");
    await run({
      directory, dropboxRoot, mediaDirectory, frameDirectory,
      manifest, manifestPath, index, indexPath, sidecar,
      sidecarPath: path.join(mediaDirectory, "segmentation-sidecar.json"),
      outputPath: path.join(directory, "camera-registration.json"),
      inputFrameDigests
    });
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

const runRegistration = fixture => estimateFixedCameraRegistrationFromFiles({
  manifestPath: fixture.manifestPath,
  segmentationFrameSetId: "segmentation-camera-file-test",
  sourceFrameIndexPath: fixture.indexPath,
  dropboxRoot: fixture.dropboxRoot,
  outputPath: fixture.outputPath,
  options: OPTIONS
});

test("measures the actual indexed PNGs and writes a manifest-bound camera artifact", async () => {
  await withFixture(async fixture => {
    const result = await runRegistration(fixture);
    assert.equal(result.status, "written");
    assert.equal(result.registration.status, "verified");
    assert.equal(result.cameraRegistrationIndependentlyVerified, true);
    assert.equal(result.sourceFrameDerivationVerified, false);
    assert.equal(result.registration.fileEvidence.status, "verified");
    assert.equal(result.registration.fileEvidence.frames.length, 3);
    assert.equal(result.registration.fileEvidence.sourceFramesVerifiedAgainstIndex, true);
    assert.equal(result.registration.fileEvidence.maskFilesVerifiedAgainstSidecar, true);
    assert.equal(result.registration.checksum, cameraRegistrationChecksum(result.registration));
    const readBack = await readCameraRegistrationArtifact(fixture.outputPath);
    assert.equal(readBack.registration.checksum, result.registration.checksum);
    assert.equal(readBack.sha256, result.artifactSha256);
    const receipt = JSON.parse((await readFile(result.receiptPath)).toString("utf8"));
    assert.equal(receipt.schema, "geehub.camera-registration-file-receipt.v1");
    assert.equal(receipt.cameraRegistration.sha256, result.artifactSha256);
    assert.equal(receipt.inputs.sourceFrameIndex.sha256, digest(
      await readFile(fixture.indexPath)
    ));
    assert.deepEqual(fixture.inputFrameDigests, result.registration.fileEvidence.frames.map(
      item => item.sourceFrame.sha256
    ));
  }, { movingCamera: false });
});

test("records measured translation as unverified instead of claiming a fixed camera", async () => {
  await withFixture(async fixture => {
    const result = await runRegistration(fixture);
    assert.equal(result.registration.status, "unverified");
    assert.equal(result.registration.mode, "unverified");
    assert.equal(result.cameraRegistrationIndependentlyVerified, false);
    assert.equal(result.registration.frames[1].measurement.reason, "camera-translation-detected");
    assert.deepEqual(result.registration.frames[1].measurement.estimatedTranslation, { x: 2, y: -1 });
    const readBack = await readCameraRegistrationArtifact(fixture.outputPath);
    assert.equal(readBack.registration.status, "unverified");
  }, { movingCamera: true });
});

test("refuses to build a temporal scene plate from measured camera motion", async () => {
  await withFixture(async fixture => {
    const camera = await runRegistration(fixture);
    assert.equal(camera.registration.status, "unverified");
    const outputDirectory = path.join(fixture.directory, "must-not-be-created");
    await assert.rejects(buildTemporalScenePlateFromFiles({
      manifestPath: fixture.manifestPath,
      segmentationFrameSetId: "segmentation-camera-file-test",
      sourceFrameIndexPath: fixture.indexPath,
      cameraRegistrationPath: fixture.outputPath,
      dropboxRoot: fixture.dropboxRoot,
      outputDirectory
    }), {
      code: "scene-plate-camera-evidence-mismatch"
    });
    await assert.rejects(readdir(outputDirectory), { code: "ENOENT" });
  }, { movingCamera: true });
});

test("rejects a source PNG changed after its frame index was written", async () => {
  await withFixture(async fixture => {
    const sourcePath = path.join(fixture.frameDirectory, fixture.index.frames[0].file);
    const bytes = await readFile(sourcePath);
    bytes[bytes.length - 1] ^= 1;
    await writeFile(sourcePath, bytes);
    await assert.rejects(runRegistration(fixture), {
      code: "camera-registration-source-frame-checksum-mismatch"
    });
  });
});

test("rejects a mask whose bytes differ from the registered segmentation sidecar", async () => {
  await withFixture(async fixture => {
    const uri = fixture.sidecar.frames[0].bodyMask.uri;
    const maskPath = path.join(fixture.dropboxRoot, "GEEHUB", uri.slice("dropbox://GEEHUB/".length));
    const bytes = await readFile(maskPath);
    bytes[bytes.length - 1] ^= 1;
    await writeFile(maskPath, bytes);
    await assert.rejects(runRegistration(fixture), {
      code: "camera-registration-mask-checksum-mismatch"
    });
  });
});

test("rejects a segmentation sidecar changed after manifest registration", async () => {
  await withFixture(async fixture => {
    await writeFile(fixture.sidecarPath, (await readFile(fixture.sidecarPath)).toString("utf8") + " ");
    await assert.rejects(runRegistration(fixture), {
      code: "camera-registration-sidecar-checksum-mismatch"
    });
  });
});

test("refuses an existing artifact path without replacing its contents", async () => {
  await withFixture(async fixture => {
    await writeFile(fixture.outputPath, "preserve");
    await assert.rejects(runRegistration(fixture), {
      code: "camera-registration-output-exists"
    });
    assert.equal((await readFile(fixture.outputPath)).toString("utf8"), "preserve");
  });
});

test("recomputes the persisted evidence checksum when an artifact is read", async () => {
  await withFixture(async fixture => {
    const result = await runRegistration(fixture);
    const record = JSON.parse((await readFile(fixture.outputPath)).toString("utf8"));
    record.fileEvidence.frames[0].sourceFrame.sha256 = "d".repeat(64);
    await writeFile(fixture.outputPath, JSON.stringify(record, null, 2) + "\n");
    await assert.rejects(readCameraRegistrationArtifact(fixture.outputPath), {
      code: "camera-registration-artifact-invalid"
    });
    assert.ok(result.artifactSha256);
  });
});

test("rejects a source-index timestamp that differs from its registered segmentation frame", async () => {
  await withFixture(async fixture => {
    fixture.index.frames[1].timeSeconds += 0.1;
    await writeFile(fixture.indexPath, JSON.stringify(fixture.index, null, 2) + "\n");
    await assert.rejects(runRegistration(fixture), {
      code: "camera-registration-frame-lineage"
    });
  });
});
 
test("rebuilds and persists a scene plate from the exact camera-registered source and mask files", async () => {
  await withFixture(async fixture => {
    const camera = await runRegistration(fixture);
    const result = await buildTemporalScenePlateFromFiles({
      manifestPath: fixture.manifestPath,
      segmentationFrameSetId: "segmentation-camera-file-test",
      sourceFrameIndexPath: fixture.indexPath,
      cameraRegistrationPath: fixture.outputPath,
      dropboxRoot: fixture.dropboxRoot,
      outputDirectory: path.join(fixture.directory, "scene-plate")
    });
    assert.equal(result.status, "complete");
    assert.equal(result.repairStatus, "ready-for-composite");
    assert.equal(result.readyForComposite, true);
    assert.equal(result.cameraRegistrationIndependentlyVerified, true);
    assert.equal(result.sourceFrameDerivationVerified, false);
    assert.equal(result.pixelSemanticsVerified, false);
    assert.equal(result.cameraRegistrationArtifactSha256, camera.artifactSha256);
    const receipt = JSON.parse((await readFile(result.receiptPath)).toString("utf8"));
    assert.equal(receipt.cameraRegistrationIndependentlyVerified, true);
    assert.equal(receipt.cameraRegistration.artifactSha256, camera.artifactSha256);
    assert.equal(receipt.sourceEvidence.schema, "geehub.scene-plate-source-evidence.v1");
    assert.equal(receipt.sourceEvidence.frames.length, 3);
    assert.equal(receipt.sourceEvidence.sourceFrameDerivationVerified, false);
    assert.equal(receipt.sourceEvidence.pixelSemanticsVerified, false);
    assert.equal(receipt.files.plate.sha256, digest(await readFile(
      path.join(result.outputDirectory, "scene-plate.png")
    )));
  });
});

test("refuses a mask changed after camera measurement", async () => {
  await withFixture(async fixture => {
    await runRegistration(fixture);
    const maskUri = fixture.sidecar.frames[0].bodyMask.uri;
    const maskPath = path.join(
      fixture.dropboxRoot, "GEEHUB", maskUri.slice("dropbox://GEEHUB/".length)
    );
    const bytes = await readFile(maskPath);
    bytes[bytes.length - 1] ^= 1;
    await writeFile(maskPath, bytes);
    await assert.rejects(buildTemporalScenePlateFromFiles({
      manifestPath: fixture.manifestPath,
      segmentationFrameSetId: "segmentation-camera-file-test",
      sourceFrameIndexPath: fixture.indexPath,
      cameraRegistrationPath: fixture.outputPath,
      dropboxRoot: fixture.dropboxRoot,
      outputDirectory: path.join(fixture.directory, "rejected-plate")
    }), { code: "scene-plate-mask-evidence-mismatch" });
    await assert.rejects(readFile(path.join(fixture.directory, "rejected-plate")), { code: "ENOENT" });
  });
});

test("requires the camera-registration receipt to match the persisted artifact", async () => {
  await withFixture(async fixture => {
    await runRegistration(fixture);
    const receiptPath = fixture.outputPath + ".receipt.json";
    const receipt = JSON.parse((await readFile(receiptPath)).toString("utf8"));
    receipt.cameraRegistration.sha256 = "f".repeat(64);
    await writeFile(receiptPath, JSON.stringify(receipt, null, 2) + "\n");
    await assert.rejects(buildTemporalScenePlateFromFiles({
      manifestPath: fixture.manifestPath,
      segmentationFrameSetId: "segmentation-camera-file-test",
      sourceFrameIndexPath: fixture.indexPath,
      cameraRegistrationPath: fixture.outputPath,
      dropboxRoot: fixture.dropboxRoot,
      outputDirectory: path.join(fixture.directory, "rejected-receipt")
    }), { code: "scene-plate-camera-evidence-mismatch" });
  });
});

test("refuses a measured moving camera before creating a scene plate", async () => {
  await withFixture(async fixture => {
    await runRegistration(fixture);
    await assert.rejects(buildTemporalScenePlateFromFiles({
      manifestPath: fixture.manifestPath,
      segmentationFrameSetId: "segmentation-camera-file-test",
      sourceFrameIndexPath: fixture.indexPath,
      cameraRegistrationPath: fixture.outputPath,
      dropboxRoot: fixture.dropboxRoot,
      outputDirectory: path.join(fixture.directory, "moving-camera-plate")
    }), { code: "scene-plate-camera-evidence-mismatch" });
  }, { movingCamera: true });
});


async function writeFrameRendererBatchFixture(fixture) {
  const batchDirectory = path.join(fixture.directory, "batch");
  await mkdir(batchDirectory);
  const indexBytes = await readFile(fixture.indexPath);
  const sidecarBytes = await readFile(fixture.sidecarPath);
  const index = JSON.parse(indexBytes.toString("utf8"));
  const sidecar = JSON.parse(sidecarBytes.toString("utf8"));
  const batchFrames = [];

  for (let offset = 0; offset < index.frames.length; offset += 1) {
    const indexed = index.frames[offset];
    const segmented = sidecar.frames[offset];
    const bodyMaskPath = path.join(
      fixture.dropboxRoot,
      decodeURIComponent(segmented.bodyMask.uri.slice("dropbox://".length))
    );
    const faceMaskPath = path.join(
      fixture.dropboxRoot,
      decodeURIComponent(segmented.faceMask.uri.slice("dropbox://".length))
    );
    const sourcePath = path.join(fixture.frameDirectory, indexed.file);
    const bodyMask = decodeBinaryMaskPng(await readFile(bodyMaskPath));
    const faceMask = decodeBinaryMaskPng(await readFile(faceMaskPath));
    const sourcePoints = [];
    const vertexIds = [];
    const triangles = [];
    const triangleIds = [];
    const vertexByPoint = new Map();
    const addVertex = (x, y) => {
      const key = x + "," + y;
      if (vertexByPoint.has(key)) return vertexByPoint.get(key);
      const index = sourcePoints.length;
      vertexByPoint.set(key, index);
      sourcePoints.push({ x, y });
      vertexIds.push("v-" + x + "-" + y);
      return index;
    };
    // Keep every mesh cell wholly inside the registered foreground. The
    // protected-face aperture is deliberately left out of the deformation mesh.
    for (let y = 0; y + 2 < index.format.height; y += 2) {
      for (let x = 0; x + 2 < index.format.width; x += 2) {
        let foreground = true;
        for (let dy = 0; dy <= 2 && foreground; dy += 1) {
          for (let dx = 0; dx <= 2; dx += 1) {
            const pixel = (y + dy) * index.format.width + x + dx;
            if (bodyMask.pixels[pixel] !== 255 || faceMask.pixels[pixel] === 255) {
              foreground = false;
              break;
            }
          }
        }
        if (!foreground) continue;
        const topLeft = addVertex(x, y);
        const topRight = addVertex(x + 2, y);
        const bottomRight = addVertex(x + 2, y + 2);
        const bottomLeft = addVertex(x, y + 2);
        triangles.push([topLeft, topRight, bottomRight], [topLeft, bottomRight, bottomLeft]);
        triangleIds.push("t-" + x + "-" + y + "-a", "t-" + x + "-" + y + "-b");
      }
    }
    assert.ok(triangles.length > 0);
    const planName = "frame-" + indexed.frame + ".plan.json";
    const planPath = path.join(batchDirectory, planName);
    const plan = {
      schema: "geehub.growth-deformation-frame",
      schemaVersion: 1,
      status: "ready-for-render",
      renderable: true,
      frame: indexed.frame,
      timeSeconds: indexed.timeSeconds,
      topologyId: "d".repeat(64),
      vertexIds,
      triangleIds,
      triangles,
      sourcePoints,
      targetPoints: sourcePoints.map(point => ({ ...point }))
    };
    const planBytes = Buffer.from(JSON.stringify(plan, null, 2) + "\n");
    await writeFile(planPath, planBytes, { flag: "wx" });
    const rendered = await renderGrowthFrameFiles({
      sourcePath,
      bodyMaskPath,
      protectedFaceMaskPath: faceMaskPath,
      planPath,
      outputPath: path.join(batchDirectory, "frame-" + indexed.frame + ".body.png")
    });
    assert.ok(rendered.raster.coveredPixels > 0);
    batchFrames.push({
      frame: indexed.frame,
      timeSeconds: indexed.timeSeconds,
      sourceFrame: { file: indexed.file, sha256: indexed.sha256 },
      bodyMaskSha256: rendered.inputs.bodyMask.sha256,
      protectedFaceMaskSha256: rendered.inputs.protectedFaceMask.sha256,
      deformationPlanSha256: rendered.inputs.deformationPlan.sha256,
      output: {
        file: rendered.output.file,
        sha256: rendered.output.sha256,
        byteLength: rendered.output.byteLength
      },
      receipt: {
        file: path.basename(rendered.receiptPath),
        sha256: rendered.receiptSha256
      },
      coveredPixels: rendered.raster.coveredPixels,
      renderedTriangles: rendered.raster.renderedTriangles
    });
  }

  const tools = {
    ffmpeg: "synthetic fixture; no source extraction executed",
    ffprobe: "synthetic fixture; no source probe executed"
  };
  const batchReceipt = {
    schema: "geehub.growth-frame-batch-receipt.v1",
    status: "complete",
    jobId: "synthetic-e2e-" + index.sequenceId,
    manifestId: fixture.manifest.id,
    manifestRevision: fixture.manifest.revision,
    sourceAssetId: index.sourceAssetId,
    sourceChecksum: index.sourceChecksum,
    sequenceId: index.sequenceId,
    sourceFrameIndex: {
      file: path.basename(fixture.indexPath),
      sha256: digest(indexBytes)
    },
    firstFrame: index.firstFrame,
    lastFrame: index.lastFrame,
    frameCount: index.frames.length,
    allFramesAccountedFor: true,
    sourceFramesUnmodified: true,
    sourceFrameDerivationVerified: false,
    sourceFramePixelsRevalidated: false,
    sourceFrameDerivationVerification: {
      schema: "geehub.source-frame-derivation-verification.v1",
      status: "synthetic-fixture-unverified",
      sourceChecksum: index.sourceChecksum,
      streamIndex: null,
      timestampBasis: index.derivation.timestampBasis,
      timestampOriginSeconds: index.derivation.timestampOriginSeconds,
      probedFrameCount: null,
      extractedFrameCount: index.frames.length,
      pixelMatchedFrameCount: null,
      extractionTools: tools,
      verificationTools: null
    },
    registeredSidecars: {
      segmentation: {
        frameSetId: "frame-sequence-" + index.sequenceId + "-segmentation",
        checksum: digest(sidecarBytes)
      }
    },
    pixelSemanticsVerified: false,
    frames: batchFrames
  };
  const batchReceiptPath = path.join(batchDirectory, "sequence.receipt.json");
  await writeFile(batchReceiptPath, JSON.stringify(batchReceipt, null, 2) + "\n", { flag: "wx" });
  return { batchReceiptPath, batchDirectory };
}

test("rejects promoted source-verification flags when the derivation receipt remains synthetic", async () => {
  await withFixture(async fixture => {
    const camera = await runRegistration(fixture);
    const plate = await buildTemporalScenePlateFromFiles({
      manifestPath: fixture.manifestPath,
      segmentationFrameSetId: "segmentation-camera-file-test",
      sourceFrameIndexPath: fixture.indexPath,
      cameraRegistrationPath: fixture.outputPath,
      dropboxRoot: fixture.dropboxRoot,
      outputDirectory: path.join(fixture.directory, "forged-scene-plate")
    });
    const batch = await writeFrameRendererBatchFixture(fixture);
    const receipt = JSON.parse((await readFile(batch.batchReceiptPath)).toString("utf8"));
    // Deliberately forge the summary booleans while retaining the synthetic
    // derivation record. The compositor must inspect the evidence object too.
    receipt.sourceFrameDerivationVerified = true;
    receipt.sourceFramePixelsRevalidated = true;
    await writeFile(batch.batchReceiptPath, JSON.stringify(receipt, null, 2) + "\\n");
    const outputDirectory = path.join(fixture.directory, "forged-composite");
    await assert.rejects(composeGrowthFrameSequenceFiles({
      batchReceiptPath: batch.batchReceiptPath,
      sourceFrameIndexPath: fixture.indexPath,
      segmentationSidecarPath: fixture.sidecarPath,
      scenePlateDirectory: plate.outputDirectory,
      outputDirectory,
      dropboxRoot: fixture.dropboxRoot
    }), { code: "sequence-composite-source-derivation-invalid" });
    await assert.rejects(readdir(outputDirectory), { code: "ENOENT" });
    assert.equal(camera.registration.status, "verified");
  });
});

test("carries one measured camera record through file-backed plate construction and sequence composition", async () => {
  await withFixture(async fixture => {
    const sourceBefore = await Promise.all(fixture.index.frames.map(item =>
      readFile(path.join(fixture.frameDirectory, item.file))
    ));
    const maskPaths = fixture.sidecar.frames.flatMap(item => [
      path.join(fixture.dropboxRoot, decodeURIComponent(item.bodyMask.uri.slice("dropbox://".length))),
      path.join(fixture.dropboxRoot, decodeURIComponent(item.faceMask.uri.slice("dropbox://".length)))
    ]);
    const masksBefore = await Promise.all(maskPaths.map(file => readFile(file)));

    const camera = await runRegistration(fixture);
    assert.equal(camera.registration.status, "verified");
    assert.equal(camera.cameraRegistrationIndependentlyVerified, true);

    const plate = await buildTemporalScenePlateFromFiles({
      manifestPath: fixture.manifestPath,
      segmentationFrameSetId: "segmentation-camera-file-test",
      sourceFrameIndexPath: fixture.indexPath,
      cameraRegistrationPath: fixture.outputPath,
      dropboxRoot: fixture.dropboxRoot,
      outputDirectory: path.join(fixture.directory, "scene-plate")
    });
    assert.equal(plate.readyForComposite, true);
    assert.equal(plate.cameraRegistrationIndependentlyVerified, true);
    assert.equal(plate.sourceFrameDerivationVerified, false);
    assert.equal(plate.pixelSemanticsVerified, false);

    const batch = await writeFrameRendererBatchFixture(fixture);
    const outputDirectory = path.join(fixture.directory, "composited-sequence");
    const result = await composeGrowthFrameSequenceFiles({
      batchReceiptPath: batch.batchReceiptPath,
      sourceFrameIndexPath: fixture.indexPath,
      segmentationSidecarPath: fixture.sidecarPath,
      scenePlateDirectory: plate.outputDirectory,
      outputDirectory,
      dropboxRoot: fixture.dropboxRoot
    });

    assert.equal(result.status, "complete");
    assert.equal(result.compositionStatus, "complete-sequence");
    assert.equal(result.frameCount, fixture.index.frames.length);
    assert.equal(result.allFramesAccountedFor, true);
    assert.equal(result.readyForAssembly, true);
    assert.equal(result.readyForExport, false);
    assert.equal(result.sourceFrameDerivationVerified, false);
    assert.equal(result.sourceFramePixelsRevalidated, false);
    assert.equal(result.cameraRegistrationIndependentlyVerified, true);
    assert.equal(result.cameraRegistrationVerificationInheritedFromScenePlateReceipt, true);
    assert.equal(result.pixelSemanticsVerified, false);
    assert.equal(result.protectedFacePixelsPreserved, true);
    assert.equal(result.counts.unresolvedPixels, 0);

    for (let offset = 0; offset < result.frames.length; offset += 1) {
      const item = result.frames[offset];
      assert.equal(item.readyForAssembly, true);
      assert.equal(item.counts.unresolvedPixels, 0);
      const source = decodeRgbaPng(sourceBefore[offset]);
      const outputBytes = await readFile(path.join(outputDirectory, item.file));
      const output = decodeRgbaPng(outputBytes);
      assert.equal(digest(outputBytes), item.sha256);
      assert.deepEqual(Buffer.from(output.data), Buffer.from(source.data));
      const bodyMaskPath = path.join(
        fixture.dropboxRoot,
        decodeURIComponent(fixture.sidecar.frames[offset].bodyMask.uri.slice("dropbox://".length))
      );
      const faceMaskPath = path.join(
        fixture.dropboxRoot,
        decodeURIComponent(fixture.sidecar.frames[offset].faceMask.uri.slice("dropbox://".length))
      );
      const bodyMask = decodeBinaryMaskPng(await readFile(bodyMaskPath));
      const faceMask = decodeBinaryMaskPng(await readFile(faceMaskPath));
      for (let pixel = 0; pixel < bodyMask.pixels.length; pixel += 1) {
        const start = pixel * 4;
        if (faceMask.pixels[pixel] === 255) {
          assert.deepEqual(
            Array.from(output.data.subarray(start, start + 4)),
            Array.from(source.data.subarray(start, start + 4))
          );
        } else if (bodyMask.pixels[pixel] === 255) {
          assert.deepEqual(
            Array.from(output.data.subarray(start, start + 4)),
            Array.from(source.data.subarray(start, start + 4))
          );
        }
      }
      const frameReceipt = JSON.parse((await readFile(
        path.join(outputDirectory, item.receiptFile)
      )).toString("utf8"));
      assert.equal(frameReceipt.cameraRegistrationIndependentlyVerified, true);
      assert.equal(frameReceipt.sourceFrameDerivationVerified, true);
      assert.equal(frameReceipt.sourceFramePixelsRevalidated, true);
      assert.equal(frameReceipt.protectedFacePixelsPreserved, true);
      assert.equal(frameReceipt.unresolvedPixelsExplicit, true);
      assert.equal(frameReceipt.inputFilesModified, false);
      assert.equal(frameReceipt.outputCreatedExclusively, true);
      assert.equal(frameReceipt.pixelSemanticsVerified, false);
    }

    const sequenceBytes = await readFile(result.receiptPath);
    assert.equal(digest(sequenceBytes), result.receiptSha256);
    assert.deepEqual(await Promise.all(fixture.index.frames.map(item =>
      readFile(path.join(fixture.frameDirectory, item.file))
    )), sourceBefore);
    assert.deepEqual(await Promise.all(maskPaths.map(file => readFile(file))), masksBefore);
  });
});

test("rejects a mask changed after camera measurement and scene-plate construction before sequence output", async () => {
  await withFixture(async fixture => {
    await runRegistration(fixture);
    const plate = await buildTemporalScenePlateFromFiles({
      manifestPath: fixture.manifestPath,
      segmentationFrameSetId: "segmentation-camera-file-test",
      sourceFrameIndexPath: fixture.indexPath,
      cameraRegistrationPath: fixture.outputPath,
      dropboxRoot: fixture.dropboxRoot,
      outputDirectory: path.join(fixture.directory, "scene-plate")
    });
    const batch = await writeFrameRendererBatchFixture(fixture);
    const changedMask = path.join(
      fixture.dropboxRoot,
      decodeURIComponent(fixture.sidecar.frames[2].bodyMask.uri.slice("dropbox://".length))
    );
    const bytes = await readFile(changedMask);
    bytes[bytes.length - 1] ^= 1;
    await writeFile(changedMask, bytes);
    const outputDirectory = path.join(fixture.directory, "rejected-sequence");
    await assert.rejects(composeGrowthFrameSequenceFiles({
      batchReceiptPath: batch.batchReceiptPath,
      sourceFrameIndexPath: fixture.indexPath,
      segmentationSidecarPath: fixture.sidecarPath,
      scenePlateDirectory: plate.outputDirectory,
      outputDirectory,
      dropboxRoot: fixture.dropboxRoot
    }), { code: "sequence-composite-mask-digest-mismatch" });
    await assert.rejects(readFile(outputDirectory), { code: "ENOENT" });
  });
});

test("keeps a file-backed scene-plate pixel unresolved when one of two temporal donors is translucent", async () => {
  await withFixture(async fixture => {
    const pixelX = 8;
    const pixelY = 50;
    const pixel = pixelY * WIDTH + pixelX;
    const donorFrame = fixture.index.frames[1];
    const sourcePath = path.join(fixture.frameDirectory, donorFrame.file);
    const sourceBytes = await readFile(sourcePath);
    const source = decodeRgbaPng(sourceBytes);
    source.data[pixel * 4 + 3] = 254;
    const changedBytes = encodeRgbaPng(source);
    await writeFile(sourcePath, changedBytes);

    donorFrame.sha256 = digest(changedBytes);
    fixture.index.frames[1] = donorFrame;
    await writeFile(fixture.indexPath, JSON.stringify(fixture.index, null, 2) + "\n");

    const camera = await runRegistration(fixture);
    assert.equal(camera.registration.status, "verified");

    const plate = await buildTemporalScenePlateFromFiles({
      manifestPath: fixture.manifestPath,
      segmentationFrameSetId: "segmentation-camera-file-test",
      sourceFrameIndexPath: fixture.indexPath,
      cameraRegistrationPath: fixture.outputPath,
      dropboxRoot: fixture.dropboxRoot,
      outputDirectory: path.join(fixture.directory, "translucent-donor-plate")
    });
    assert.equal(plate.readyForComposite, false);
    assert.equal(plate.repairStatus, "partial");

    const provenance = await readFile(path.join(plate.outputDirectory, "donor-provenance.bin"));
    const recordOffset = pixel * 7;
    assert.equal(provenance.readInt32LE(recordOffset), -1);
    assert.equal(provenance.readUInt16LE(recordOffset + 4), 1);
  });
});

