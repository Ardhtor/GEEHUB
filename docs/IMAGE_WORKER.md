# GEEHUB Image Worker

The main GEEHUB page supports text-to-image generation and source-conditioned image editing.

With a selected source photograph, RUN submits the image to the configured Automatic1111-compatible `/sdapi/v1/img2img` endpoint. With no source selected, it uses `/sdapi/v1/txt2img`. The car portrait edit preserves the photographed adult man's own face, beard, expression, pose, hands, car interior, window view, light and framing. Its current target uses classic Lou Ferrigno-era heavyweight bodybuilding scale as a physique reference only, exaggerated several times beyond that archetype. The default edit strength is 0.62; the available range is 0.20–0.75.

## Local run

Run the GEEHUB server from the repository root:

```sh
node server/geehub-server.mjs
```

Open the local Hub at `http://127.0.0.1:8788`. Start the image engine separately at `http://127.0.0.1:7860`, with its API enabled and the browser origin permitted. The source image is selected in the browser and sent to the image engine. When the render returns, the same source bytes are also retained in the local repository under `production/references/`, with a SHA-256 digest and a reference linked to the generated artifact.

## Output and persistence

A render is not considered a durable GEEHUB artifact merely because the image engine returned base64 data.

After a successful render, the worker posts the image to the local `POST /api/geehub/media` endpoint. The endpoint accepts PNG, JPEG or WebP, validates the media signature, enforces a 16 MB file limit, writes the file to `production/generated/`, calculates SHA-256, and inscribes a `RETURN` event through the canonical Tractus inscription path. The event carries the image-job prompt, mode, source-file metadata, retained source-reference path and digest, engine endpoint, generated media path, MIME type, byte count, dimensions and digest. The canonical artifact projection and index retain a file reference and integrity metadata; they do not store the image as a data URL.

Image-job offers are also sent through the shared interaction bus. The queue in browser storage is a retryable convenience cache, not the canonical record. Activity events and the artifact ledger are the canonical record.

If the image engine returns an image but the local media endpoint is unavailable, the worker marks the job `RETURNED_LOCAL_ONLY`, keeps a saveable preview, and does not claim that the output was inscribed. If the engine itself is unavailable, the job remains `WAITING_FOR_ENGINE`.

The generated file is durable in the local repository workspace, but it is not automatically committed to GitHub or synchronized to Dropbox. Those transfers remain separate operations and must be verified after delivery.

## Review state

A successful engine response and durable inscription are not visual approval. The worker records `reviewStatus: REVIEW_REQUIRED` and labels the returned image accordingly. A human must compare the result with its retained source and the applicable visual acceptance standard before the asset can be marked `ACCEPTED`. The worker does not claim that it can automatically judge visual fidelity.
