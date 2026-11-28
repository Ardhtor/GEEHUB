#!/usr/bin/env node
import os from "node:os";
import path from "node:path";
import { buildTemporalScenePlateFromFiles } from "../core/scene-plate-files.js";

const usage = [
  "Usage:",
  "  npm run build:scene-plate -- <bridge-manifest.json> <segmentation-frame-set-id> <source-frame-index.json> <camera-registration.json> <new-output-directory>",
  "",
  "The persisted camera-registration artifact and its adjacent receipt must match the current manifest, source index, segmentation sidecar, source PNGs, and mask PNGs.",
  "The worker rebuilds the conservative temporal plate from those exact decoded pixels and writes the plate, coverage mask, unresolved mask, donor ledger, and final receipt.",
  "A verified camera does not verify source-video derivation or anatomical mask semantics.",
  "",
  "Environment:",
  "  GEEHUB_DROPBOX_ROOT  Local Dropbox root (defaults to the standard macOS location)"
].join("\n");

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--help")) {
    process.stdout.write(usage + "\n");
    return;
  }
  if (args.length !== 5) {
    process.stderr.write(usage + "\n");
    process.exitCode = 2;
    return;
  }
  const [manifestPath, segmentationFrameSetId, sourceFrameIndexPath, cameraRegistrationPath, outputDirectory] = args;
  const home = process.env.HOME || process.env.USERPROFILE || os.homedir();
  const dropboxRoot = process.env.GEEHUB_DROPBOX_ROOT ||
    path.join(home, "Library", "CloudStorage", "Dropbox");
  const result = await buildTemporalScenePlateFromFiles({
    manifestPath, segmentationFrameSetId, sourceFrameIndexPath,
    cameraRegistrationPath, dropboxRoot, outputDirectory
  });
  process.stdout.write(JSON.stringify(result, null, 2) + "\n");
}

main().catch(error => {
  process.stderr.write("[GEEHUB SCENE PLATE] " +
    (error.code || "scene-plate-build-failed") + ": " + error.message + "\n");
  process.exitCode = 1;
});
