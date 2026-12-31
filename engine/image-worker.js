/* GEEHUB / IMAGE WORKER
   RUN -> IMAGE JOB -> VISUAL ENGINE -> IMAGE MEMORY.
   Supports both text-to-image and source-conditioned image editing.
*/
(() => {
  const SCRIPT_URL = document.currentScript?.src || location.href;
  let storybookMemory = null;
  const CONFIG = {
    version: 2,
    id: 'geehub-image-worker',
    purpose: 'Create new images or edit a selected source image, then resolve the result into GEEHUB.',
    adapter: 'automatic1111',
    endpoint: 'http://127.0.0.1:7860',
    api: '/sdapi/v1/txt2img',
    editApi: '/sdapi/v1/img2img',
    output: 'data-url',
    defaultEncounter: {
      title: 'CHEST EXPANSION / CAR PORTRAIT',
      tags: ['adult male bodybuilder', 'larger pectorals', 'larger deltoids', 'larger traps', 'photorealistic', 'identity continuity']
    }
  };

  const DEFAULT_EDIT_PROMPT = [
    'Edit the selected photograph of the same adult man; the source photograph, not a new person, remains the identity reference.',
    'Preserve his recognizable face, beard, hair, expression, head size, seated pose, hand placement, car seat, dashboard, window view, daylight, camera angle, framing and perspective.',
    'Use the monumental classic-era heavyweight bodybuilding scale associated with Lou Ferrigno as a physique reference only, but exaggerate the musculature several times beyond that already extreme archetype. Do not copy Lou Ferrigno\'s face or identity; keep the photographed man unmistakably himself.',
    'Make the entire visible upper body several times larger in muscular volume: an enormous, exceptionally broad, deep, thick, round chest with huge projecting pectorals; massive deltoids, towering traps, greatly enlarged upper arms, and a much thicker torso and back.',
    'Let the chest dominate the portrait and fill much more of the available frame. Keep the man seated in the same car and preserve the original camera relationship; the cabin and seat provide scale rather than becoming a different setting.',
    'Keep the head and face at their original scale while the body expands around them. Connect every muscle group with coherent anatomy and believable transitions at shoulders, armpits and upper arms.',
    'Keep natural skin pores and fine body hair; use realistic skin texture without a repeating scale, mesh or reptilian pattern.',
    'Photographic fitness portrait, natural light, nonsexual presentation.'
  ].join(' ');

  const DEFAULT_NEGATIVE_PROMPT = [
    'different person', 'face change', 'beard change', 'expression change',
    'pose change', 'hand deformity', 'extra fingers', 'extra limbs',
    'broken anatomy', 'melted contours', 'reptilian skin', 'mesh texture',
    'camera change', 'background change', 'text', 'watermark', 'poster',
    'infographic', 'sexualized framing'
  ].join(', ');

  const host = document.querySelector('#imageWorker');
  const ART = window.GEEHUB_ARTIFACTS;
  if (!host) return;

  const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const JOBKEY = 'geehub-image-jobs';
  const QUEUE = './hub/image-jobs.json';
  const MAX_SOURCE_BYTES = 15 * 1024 * 1024;
  const state = {
    running: false,
    continuousGrowth: false,
    last: null,
    lastDataUrl: '',
    sourceDataUrl: '',
    sourceName: '',
    sourceBytes: 0,
    sourceWidth: 0,
    sourceHeight: 0,
    prompt: DEFAULT_EDIT_PROMPT,
    profiles: [],
    referenceSources: [],
    referenceLibrary: null,
    referenceLibraryApi: null,
    masculineAppealModel: null,
    buildMasculineAppealDirective: null,
    selectedReferenceIds: [],
    selectedProfileId: '',
    sceneLocations: '',
    buildPhysiquePrompt: null
  };

  async function loadPhysiqueProfiles() {
    if (state.buildPhysiquePrompt) return;
    const [profileResponse, adapter, referenceLibrary] = await Promise.all([
      fetch(new URL('../characters/PHYSIQUE_IMAGE_PROFILES.json', SCRIPT_URL), {cache:'no-store'}),
      import(new URL('./physique-prompt-adapter.js', SCRIPT_URL).href),
      import(new URL('./physique-reference-library.mjs', SCRIPT_URL).href)
    ]);
    if (!profileResponse.ok) throw new Error('PHYSIQUE_PROFILES_HTTP_' + profileResponse.status);
    const data = await profileResponse.json();
    state.profiles = Array.isArray(data.profiles) ? data.profiles : [];
    state.referenceLibraryApi = referenceLibrary;
    state.referenceLibrary = await referenceLibrary.loadPhysiqueReferenceLibrary();
    state.masculineAppealModel = await referenceLibrary.loadMasculineAppealModel();
    state.referenceSources = state.referenceLibrary.references;
    state.buildPhysiquePrompt = adapter.buildPhysiquePrompt;
    state.buildMasculineAppealDirective = adapter.buildMasculineAppealDirective;
    storybookMemory = await import(new URL('./storybook-visual-memory.mjs', SCRIPT_URL).href);
  }

  function readJobs() {
    try {
      const jobs = JSON.parse(localStorage.getItem(JOBKEY) || '[]');
      return Array.isArray(jobs) ? jobs : [];
    } catch {
      return [];
    }
  }

  function saveJobs(jobs) {
    try {
      localStorage.setItem(JOBKEY, JSON.stringify(jobs.slice(0, 20)));
      return true;
    } catch (error) {
      console.warn('GEEHUB could not persist the full image-job history:', error);
      return false;
    }
  }

  function upsertJob(job) {
    const jobs = readJobs();
    const index = jobs.findIndex(item => item.id === job.id);
    if (index >= 0) jobs[index] = job;
    else jobs.unshift(job);
    saveJobs(jobs);
  }

  function promptFor(title, tags) {
    return [
      'Immersive fictional game-world scene.',
      'Adult male bodybuilder, recognizable and continuous.',
      'The subject remains continuous while scale changes are visible through body and surroundings.',
      'Default viewpoint: standing human eye height, level horizon and natural perspective; frame the action as a moment happening in a real place.',
      'Keep companions and useful environmental references in frame when they belong to the scene; show the subject in relation to people and objects rather than isolating him as a hero portrait.',
      'Hold the camera on one side of the scene unless movement or a clearly situated observer motivates a change. No upward or worm-eye view unless the scene explicitly establishes who is looking up from below and why.',
      'Direct in-world scene, not a poster, not an infographic.',
      String(title || CONFIG.defaultEncounter.title) + '.',
      (tags || CONFIG.defaultEncounter.tags).join(', ') + '.'
    ].join(' ');
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('SOURCE_READ_FAILED'));
      reader.onerror = () => reject(new Error('SOURCE_READ_FAILED'));
      reader.readAsDataURL(file);
    });
  }

  function imageDimensions(dataUrl) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve({width:image.naturalWidth, height:image.naturalHeight});
      image.onerror = () => reject(new Error('SOURCE_IMAGE_INVALID'));
      image.src = dataUrl;
    });
  }

  function getEndpoint() {
    try { return localStorage.getItem('geehub-image-endpoint') || CONFIG.endpoint; }
    catch { return CONFIG.endpoint; }
  }

  function setEndpoint(value) {
    try { localStorage.setItem('geehub-image-endpoint', value); }
    catch { /* Endpoint preference is optional; image jobs can still run. */ }
  }

  function rawBase64(dataUrl) {
    const comma = dataUrl.indexOf(',');
    return comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
  }

  function render() {
    const jobs = readJobs();
    const sourcePanel = state.sourceDataUrl
      ? '<img src="' + esc(state.sourceDataUrl) + '" alt="Selected source image"><div class="image-worker-file">' + esc(state.sourceName) + ' / ' + state.sourceWidth + ' × ' + state.sourceHeight + ' / ' + Math.round(state.sourceBytes / 1024) + ' KB</div><button id="clearImageSource" class="image-worker-clear-source" type="button">REMOVE SOURCE</button>'
      : '<span>SELECT A SOURCE IMAGE TO EDIT</span>';
    const resultPanel = state.last?.html || '<span>NO IMAGE RETURNED YET.</span>';

    host.innerHTML =
      '<div class="image-worker-head"><div><div class="eyebrow">VISUAL SYNTHESIS / IMAGE WORKER</div><h2>CREATE OR EDIT AN IMAGE.</h2><p>Masculine appeal is the primary design objective: a compelling whole man, not a collection of enlarged muscles. Select a source photograph to make an identity-preserving edit, or leave it empty to create a new image.</p></div><div class="image-worker-status">' + (state.running ? 'BUILDING IMAGE' : 'READY / ' + jobs.length + ' JOBS') + '</div></div>' +
      '<div class="image-worker-console">' +
        '<label>JOB NAME<input id="imageEncounter" value="' + esc(state.last?.title || CONFIG.defaultEncounter.title) + '"></label>' +
        '<label>LOCAL IMAGE ENGINE<input id="imageEndpoint" value="' + esc(getEndpoint()) + '"></label>' +
        '<label>CHARACTER PHYSIQUE PROFILE<select id="imagePhysiqueProfile"><option value="">GENERAL IMAGE / NO CHARACTER PROFILE</option>' + state.profiles.map(profile => '<option value="' + esc(profile.characterId) + '"' + (state.selectedProfileId === profile.characterId ? ' selected' : '') + '>' + esc(profile.name + ' / ' + profile.status) + '</option>').join('') + '</select></label>' +
        '<label class="image-worker-wide">SHARED PHYSIQUE REFERENCES<select id="imagePhysiqueReferences" multiple size="6" aria-label="Select one or more physique references">' + state.referenceSources.map(source => '<option value="' + esc(source.id) + '"' + (state.selectedReferenceIds.includes(source.id) ? ' selected' : '') + '>' + esc(source.name + ' / ' + (source.appealProfile?.presenceLens || 'distinctive physique reference') + ' / ' + (source.assetRecords?.length || 0) + ' indexed media') + '</option>').join('') + '</select><small>Choose distinctive qualities, not whole-person copies. The original prototype and character identity remain authoritative; source links are not automatically downloaded.</small></label>' +
        '<label class="image-worker-wide">SOURCE IMAGE<input id="imageSourceFile" type="file" accept="image/png,image/jpeg,image/webp"></label>' +
        '<label class="image-worker-wide">EDIT INSTRUCTION<textarea id="imagePrompt" rows="4">' + esc(state.prompt) + '</textarea></label>' +
        '<label class="image-worker-wide">SCENE LOCATIONS / ONE PER LINE<textarea id="imageSceneLocations" rows="4" placeholder="sunlit gym floor\nquiet lakeside path\nlarge stone courtyard">' + esc(state.sceneLocations) + '</textarea></label>' +
        '<label class="image-worker-strength">EDIT STRENGTH <span id="imageStrengthValue">0.62</span><input id="imageStrength" type="range" min="0.20" max="0.75" step="0.05" value="0.62"></label>' +
        '<div class="image-worker-actions"><button id="buildImage" class="run-button" type="button" ' + (state.running ? 'disabled' : '') + '>' + (state.sourceDataUrl ? 'EDIT SOURCE IMAGE' : 'BUILD NEW IMAGE') + '</button><button id="buildGrowthSeries" class="run-button" type="button" ' + (state.running || state.continuousGrowth ? 'disabled' : '') + '>PROGRESSIVE GROWTH SERIES</button><button id="buildContinuousGrowth" class="run-button" type="button" ' + ((!state.sourceDataUrl || (state.running && !state.continuousGrowth)) ? 'disabled' : '') + '>' + (state.continuousGrowth ? 'STOP CONTINUOUS GROWTH' : 'START CONTINUOUS GROWTH') + '</button><button id="buildSceneSeries" class="run-button" type="button" ' + (state.running || state.continuousGrowth ? 'disabled' : '') + '>BUILD SCENE SERIES</button><button id="buildStorybookSeries" class="run-button" type="button" ' + (state.running || state.continuousGrowth ? 'disabled' : '') + '>TELL BOOK IV–V STORY</button></div>' +
      '</div>' +
      '<div class="image-worker-media-grid">' +
        '<div class="image-worker-source"><div class="image-worker-panel-label">SOURCE</div>' + sourcePanel + '</div>' +
        '<div id="imageResult" class="image-result"><div class="image-worker-panel-label">RESULT</div>' + resultPanel + '</div>' +
      '</div>';

    const referenceSelect = host.querySelector('#imagePhysiqueReferences');
    referenceSelect?.addEventListener('change', () => {
      state.selectedReferenceIds = Array.from(referenceSelect.selectedOptions).map(option => option.value);
    });

    const fileInput = host.querySelector('#imageSourceFile');
    fileInput.addEventListener('change', async event => {
      const file = event.target.files?.[0];
      if (!file) return;
      if (!['image/png','image/jpeg','image/webp'].includes(file.type)) {
        state.last = {title:'SOURCE IMAGE', html:'<span>CHOOSE A PNG, JPEG, WEBP OR BMP IMAGE.</span>'};
        render();
        return;
      }
      if (file.size > MAX_SOURCE_BYTES) {
        state.last = {title:'SOURCE IMAGE', html:'<span>SOURCE IMAGE EXCEEDS 15 MB. Use a smaller copy.</span>'};
        render();
        return;
      }
      try {
        state.sourceDataUrl = await fileToDataUrl(file);
        const dimensions = await imageDimensions(state.sourceDataUrl);
        state.sourceName = file.name;
        state.sourceBytes = file.size;
        state.sourceWidth = dimensions.width;
        state.sourceHeight = dimensions.height;
        state.last = null;
        render();
      } catch (error) {
        state.last = {title:'SOURCE IMAGE', html:'<span>COULD NOT READ SOURCE IMAGE.</span>'};
        render();
      }
    });

    host.querySelector('#clearImageSource')?.addEventListener('click', () => {
      state.sourceDataUrl = '';
      state.sourceName = '';
      state.sourceBytes = 0;
      state.sourceWidth = 0;
      state.sourceHeight = 0;
      render();
    });

    host.querySelector('#imagePrompt').addEventListener('input', event => {
      state.prompt = event.target.value;
    });

    host.querySelector('#imageSceneLocations').addEventListener('input', event => {
      state.sceneLocations = event.target.value;
    });

    host.querySelector('#buildSceneSeries').addEventListener('click', () => buildSceneSeries());
    host.querySelector('#buildStorybookSeries').addEventListener('click', () => buildStorybookSeries());
    host.querySelector('#buildGrowthSeries').addEventListener('click', () => buildProgressiveGrowthSeries());
    host.querySelector('#buildContinuousGrowth').addEventListener('click', () => {
      if (state.continuousGrowth) {
        state.continuousGrowth = false;
        render();
      } else {
        buildContinuousGrowth();
      }
    });

    host.querySelector('#imagePhysiqueProfile').addEventListener('change', event => {
      state.selectedProfileId = event.target.value;
    });

    const strength = host.querySelector('#imageStrength');
    strength.addEventListener('input', () => {
      host.querySelector('#imageStrengthValue').textContent = Number(strength.value).toFixed(2);
    });

    host.querySelector('#buildImage').addEventListener('click', () => build());
  }

  async function syncCanonicalQueue() {
    try {
      const response = await fetch(QUEUE + '?ts=' + Date.now(), {cache:'no-store'});
      if (!response.ok) return;
      const data = await response.json();
      const canonical = Array.isArray(data.jobs) ? data.jobs : [];
      const localJobs = readJobs();
      canonical.forEach(job => {
        if (!localJobs.some(item => item.id === job.id)) localJobs.push(job);
      });
      saveJobs(localJobs);
    } catch {
      /* The local worker remains usable when the canonical queue is unavailable. */
    }
  }

  function queueJob(title, prompt, mode, sourceFile, denoisingStrength, endpoint) {
    const job = {
      id: 'image-job-' + Date.now(),
      at: Date.now(),
      type: 'IMAGE',
      mode,
      status: 'QUEUED',
      title,
      prompt,
      sourceFile: sourceFile || null,
      denoisingStrength: mode === 'IMAGE_TO_IMAGE' ? denoisingStrength : null,
      adapter: CONFIG.adapter,
      endpoint
    };
    upsertJob(job);
    window.GEEHUB_INTERACTION?.emit({
      id: job.id,
      at: job.at,
      from: 'geehub',
      to: 'visual-synthesis',
      type: 'OFFER',
      title: (mode === 'IMAGE_TO_IMAGE' ? 'IMAGE EDIT / ' : 'IMAGE JOB / ') + title,
      body: mode === 'IMAGE_TO_IMAGE'
        ? 'The selected source image and edit instruction were sent to the visual-synthesis territory.'
        : 'The program created a concrete image-generation job and sent it to the visual-synthesis territory.',
      source: 'GEEHUB image worker',
      live: true
    });
    return job;
  }

  async function build(detail) {
    if (state.running) return;

    const title = detail?.title || host.querySelector('#imageEncounter')?.value || CONFIG.defaultEncounter.title;
    const endpoint = (host.querySelector('#imageEndpoint')?.value || CONFIG.endpoint).replace(/\/$/, '');
    let prompt = detail?.prompt || host.querySelector('#imagePrompt')?.value || promptFor(title, CONFIG.defaultEncounter.tags);
    let negativePrompt = DEFAULT_NEGATIVE_PROMPT;
    let physiqueMetadata = null;
    try {
      await loadPhysiqueProfiles();
      if (detail?.storybookMode) {
        physiqueMetadata = {mode:'STORYBOOK', profileApplied:false, note:'Narrative scene generation; no generic physique transformation directive.'};
      } else if (state.selectedProfileId) {
        const profile = state.profiles.find(item => item.characterId === state.selectedProfileId);
        if (!profile) throw new Error('SELECTED_PHYSIQUE_PROFILE_NOT_FOUND');
        const assembled = state.buildPhysiquePrompt({
          character: {id: profile.characterId, name: profile.name},
          profile,
          scene: prompt,
          growthState: detail?.growthState,
          referenceSources: state.referenceSources.filter(source => state.selectedReferenceIds.includes(source.id)),
          appealModel: state.masculineAppealModel
        });
        prompt = assembled.prompt;
        negativePrompt = assembled.negativePrompt;
        physiqueMetadata = assembled.metadata;
      } else {
        prompt = state.buildMasculineAppealDirective(state.masculineAppealModel) + '\\n\\n' + prompt;
        physiqueMetadata = {masculineAppealModel: state.masculineAppealModel.schema, appealPriority: 'centerpiece'};
      }
    } catch (error) {
        state.last = {title:'PHYSIQUE PROFILE', html:'<span>' + esc(error.message || error) + '</span>'};
        render();
      return;
    }
    const sourceDataUrl = detail?.sourceDataUrl || state.sourceDataUrl;
    const sourceDimensions = sourceDataUrl ? await imageDimensions(sourceDataUrl) : null;
    const sourceFile = sourceDataUrl ? {
      name: detail?.parentArtifactId ? 'previous-generated-stage' : state.sourceName,
      bytes: detail?.parentArtifactId ? null : state.sourceBytes,
      type: sourceDataUrl.slice(5, sourceDataUrl.indexOf(';')),
      width: sourceDimensions.width,
      height: sourceDimensions.height
    } : null;
    const denoisingStrength = Number(detail?.denoisingStrength ?? host.querySelector('#imageStrength')?.value ?? 0.62);
    const mode = sourceDataUrl ? 'IMAGE_TO_IMAGE' : 'TEXT_TO_IMAGE';
    let generatedDataUrl = null;

    state.lastDataUrl = '';
    state.running = true;
    setEndpoint(endpoint);
    render();

    const job = queueJob(title, prompt, mode, sourceFile, denoisingStrength, endpoint);
    job.negativePrompt = negativePrompt;
    job.physiqueProfile = physiqueMetadata;
    job.sceneName = detail?.sceneName || null;
    job.seriesId = detail?.seriesId || null;
    job.seriesIndex = detail?.seriesIndex || null;
    job.seriesCount = detail?.seriesCount || null;
    job.growthState = detail?.growthState || null;
    job.parentArtifactId = detail?.parentArtifactId || null;
    job.seriesMode = detail?.seriesMode || null;
    job.storybookId = detail?.storybookId || null;
    job.storyBeat = detail?.storyBeat || null;
    upsertJob(job);
    const result = host.querySelector('#imageResult');
    if (result) result.innerHTML = '<div class="image-worker-panel-label">RESULT</div><span>JOB CREATED / CONTACTING VISUAL ENGINE…</span>';

    try {
      const payload = sourceDataUrl
        ? {
            prompt,
            negative_prompt: negativePrompt,
            init_images: [rawBase64(sourceDataUrl)],
            denoising_strength: Math.max(0.20, Math.min(0.75, denoisingStrength)),
            width: Math.max(64, Math.round(sourceDimensions.width / 8) * 8),
            height: Math.max(64, Math.round(sourceDimensions.height / 8) * 8),
            resize_mode: 0,
            steps: 32,
            cfg_scale: 6.5,
            sampler_name: 'DPM++ 2M Karras',
            batch_size: 1,
            n_iter: 1
          }
        : {
            prompt,
            negative_prompt: negativePrompt,
            steps: 28,
            cfg_scale: 7,
            width: 1024,
            height: 1024,
            sampler_name: 'Euler a'
          };

      const response = await fetch(endpoint + (sourceDataUrl ? CONFIG.editApi : CONFIG.api), {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('IMAGE_ENGINE_HTTP_' + response.status);
      const data = await response.json();
      const encoded = Array.isArray(data.images) ? data.images[0] : null;
      if (!encoded) throw new Error('NO IMAGE RETURNED');
      generatedDataUrl = encoded.startsWith('data:') ? encoded : 'data:image/png;base64,' + encoded;
      const generatedDimensions = await imageDimensions(generatedDataUrl);

      const mediaResponse = await fetch('/api/geehub/media', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({
          id: job.id,
          at: new Date(job.at).toISOString(),
          title: (mode === 'IMAGE_TO_IMAGE' ? 'IMAGE EDIT / ' : 'IMAGE / ') + title,
          dataUrl: generatedDataUrl,
          sourceDataUrl: mode === 'IMAGE_TO_IMAGE' ? sourceDataUrl : null,
          width: generatedDimensions.width,
          height: generatedDimensions.height,
          imageJob: {
            id: job.id,
            mode,
            prompt,
            denoisingStrength: mode === 'IMAGE_TO_IMAGE' ? denoisingStrength : null,
            sourceFile,
            engine: endpoint,
            negativePrompt,
            physiqueProfile: physiqueMetadata,
            sceneName: detail?.sceneName || null,
            seriesId: detail?.seriesId || null,
            seriesIndex: detail?.seriesIndex || null,
            seriesCount: detail?.seriesCount || null,
            growthState: detail?.growthState || null,
            parentArtifactId: detail?.parentArtifactId || null,
            seriesMode: detail?.seriesMode || null,
            storybookId: detail?.storybookId || null,
            storyBeat: detail?.storyBeat || null
          }
        })
      });
      let mediaReceipt;
      try { mediaReceipt = await mediaResponse.json(); }
      catch { throw new Error('MEDIA_API_UNAVAILABLE'); }
      if (!mediaResponse.ok || !mediaReceipt.ok) {
        throw new Error('MEDIA_PERSISTENCE_FAILED: ' + (mediaReceipt.error || mediaResponse.status));
      }

      state.lastDataUrl = generatedDataUrl;
      job.status = 'RETURNED_AND_INSCRIBED';
      job.reviewStatus = 'REVIEW_REQUIRED';
      job.returnedAt = Date.now();
      job.output = {
        path: mediaReceipt.media_path,
        mime: mediaReceipt.mime,
        bytes: mediaReceipt.bytes,
        sha256: mediaReceipt.sha256,
        sourceReference: mediaReceipt.source_reference || null
      };
      upsertJob(job);
      state.last = {
        title,
        html: '<img class="image-worker-image" src="' + esc(mediaReceipt.media_url) + '" alt="' + esc(title) + '"><div class="image-worker-return">INSCRIBED / REVIEW REQUIRED / ' + esc(title) + '</div><a class="image-worker-download" href="' + esc(mediaReceipt.media_url) + '" download="' + esc(job.id) + '.png">SAVE RESULT</a>'
      };
      ART?.emit?.({
        id: 'activity-image-artifact-' + job.id,
        type: 'image',
        title: (mode === 'IMAGE_TO_IMAGE' ? 'IMAGE EDIT / ' : 'IMAGE / ') + title,
        body: 'A generated image was saved to the local GEEHUB production library and inscribed with source lineage.',
        source: 'GEEHUB image worker',
        lineage: {
          job: job.id,
          adapter: CONFIG.adapter,
          engine: endpoint,
          encounter: title,
          mode,
          sourceFile,
          denoisingStrength: mode === 'IMAGE_TO_IMAGE' ? denoisingStrength : null,
          physiqueProfile: physiqueMetadata,
          sceneName: detail?.sceneName || null,
          seriesId: detail?.seriesId || null,
          seriesIndex: detail?.seriesIndex || null,
          seriesCount: detail?.seriesCount || null,
          growthState: detail?.growthState || null,
          parentArtifactId: detail?.parentArtifactId || null,
          seriesMode: detail?.seriesMode || null,
          storybookId: detail?.storybookId || null,
          storyBeat: detail?.storyBeat || null,
          mediaPath: mediaReceipt.media_path,
          mediaSha256: mediaReceipt.sha256,
          sourceReference: mediaReceipt.source_reference || null
        },
        prompt,
        canon: 'unclassified',
        dreamable: true,
        quietness: 'high',
        media: mediaReceipt.media_path,
        mediaMime: mediaReceipt.mime,
        mediaSha256: mediaReceipt.sha256,
        mediaBytes: mediaReceipt.bytes
      });
      window.GEEHUB_INTERACTION?.emit({
        id: 'return-' + job.id,
        at: Date.now(),
        from: 'visual-synthesis',
        to: 'geehub',
        type: 'RETURN',
        title: (mode === 'IMAGE_TO_IMAGE' ? 'IMAGE EDIT RETURN / ' : 'IMAGE RETURN / ') + title,
        body: 'A concrete image returned, written to the production library, and inscribed in Tractus.',
        source: 'GEEHUB image worker',
        artifact: job.id,
        media_path: mediaReceipt.media_path,
        persist: false,
        live: true
      });
    } catch (error) {
      job.status = generatedDataUrl ? 'RETURNED_LOCAL_ONLY' : 'WAITING_FOR_ENGINE';
      job.error = String(error.message || error);
      upsertJob(job);
      state.last = generatedDataUrl
        ? {
            title,
            html: '<img class="image-worker-image" src="' + esc(generatedDataUrl) + '" alt="' + esc(title) + '"><div class="image-worker-offline"><strong>IMAGE RETURNED / NOT INSCRIBED.</strong><span>' + esc(job.error) + '</span><small>The image is still available to save, but the local GEEHUB media endpoint did not confirm a durable file and activity record. Open GEEHUB through the local server and rerun the job to inscribe it.</small><a class="image-worker-download" href="' + esc(generatedDataUrl) + '" download="' + esc(job.id) + '.png">SAVE LOCAL COPY</a></div>'
          }
        : {
            title,
            html: '<div class="image-worker-offline"><strong>JOB KEPT.</strong><span>' + esc(job.status) + ' // ' + esc(job.error) + '</span><small>For a source edit, the configured Automatic1111-compatible engine must expose /sdapi/v1/img2img. Start the local engine and rerun the job.</small></div>'
          };
    }

    state.running = false;
    render();
    return job;
  }

  async function buildProgressiveGrowthSeries() {
    if (state.running || state.continuousGrowth) return;
    if (!state.sourceDataUrl) {
      state.last = {title:'PROGRESSIVE GROWTH', html:'<span>SELECT A MASTER IMAGE FIRST. Each stage will inherit the preceding returned image.</span>'};
      render();
      return;
    }
    const basePrompt = host.querySelector('#imagePrompt')?.value || state.prompt;
    const strength = Number(host.querySelector('#imageStrength')?.value || 0.62);
    const growthFocus = [
      ['shoulder breadth','chest depth','arm fullness'],
      ['rounded pectoral volume','deltoid width','upper-arm mass'],
      ['upper-back thickness','trap development','torso depth'],
      ['thigh volume','calf fullness','balanced lower-body support'],
      ['chest projection','shoulder span','arm-to-torso transitions'],
      ['overall muscular scale','full-body proportion','coherent support and reach']
    ];
    const stages = Array.from({length:24}, (_, index) => ({
      label:'FRAME ' + String(index + 1).padStart(2, '0') + ' / 24',
      growthState:{stage:index + 1,totalStages:24,relativeGrowth:(index + 1) * 6,focus:growthFocus[index % growthFocus.length]}
    }));
    const seriesId = 'growth-series-' + Date.now();
    let parentDataUrl = state.sourceDataUrl;
    let parentArtifactId = null;
    const completed = [];
    for (let index = 0; index < stages.length; index += 1) {
      const stage = stages[index];
      const prompt = [
        basePrompt,
        'PROGRESSIVE GROWTH STAGE ' + (index + 1) + ' OF ' + stages.length + ' / ' + stage.label + '.',
        'Continue the same adult man from the immediately preceding image. This is a cumulative next stage, not a fresh interpretation of the original.',
        'Preserve face, hair, expression, age, identity, pose, camera height, lens perspective, framing, lighting and setting unless a tiny anatomical adjustment is required for believable growth.',
        'Develop the physique by ' + stage.growthState.relativeGrowth + ' percent relative to the master baseline as an artistic stage target, not a measured real-world claim. Focus: ' + stage.growthState.focus.join(', ') + '.',
        'Growth is distributed and anatomically connected. Keep the head, torso, legs, feet and surroundings in coherent proportion; do not compress or shorten the body.',
        'Keep natural skin texture and believable contact with clothing and surroundings. No mesh, tiled or triangular-lattice artifacts.',
        'The camera remains at natural human eye height with a level horizon.'
      ].join(' ');
      const result = await build({title:stage.label,prompt,sourceDataUrl:parentDataUrl,seriesId,seriesMode:'PROGRESSIVE_GROWTH_CHAIN',seriesIndex:index + 1,seriesCount:stages.length,growthState:stage.growthState,parentArtifactId,denoisingStrength:strength});
      if (result?.status !== 'RETURNED_AND_INSCRIBED' || !state.lastDataUrl) break;
      completed.push(stage.label);
      parentDataUrl = state.lastDataUrl;
      parentArtifactId = 'image-artifact-' + result.id;
    }
    state.last = {title:'PROGRESSIVE GROWTH / ' + completed.length + ' OF ' + stages.length,html:'<div class="image-worker-return">' + (completed.length === stages.length ? '24 CUMULATIVE FRAMES RETURNED AND INSCRIBED.' : 'SERIES PAUSED / ' + completed.length + ' OF ' + stages.length + ' FRAMES RETURNED.') + ' Each frame inherited the preceding generated image. The original master remains unchanged.</div>'};
    render();
  }

  async function buildContinuousGrowth() {
    if (state.running || state.continuousGrowth) return;
    if (!state.sourceDataUrl) {
      state.last = {title:'CONTINUOUS GROWTH',html:'<span>SELECT A MASTER IMAGE FIRST.</span>'};
      render();
      return;
    }
    state.continuousGrowth = true;
    const basePrompt = host.querySelector('#imagePrompt')?.value || state.prompt;
    const strength = Number(host.querySelector('#imageStrength')?.value || 0.62);
    const seriesId = 'living-growth-' + Date.now();
    const focus = [
      ['shoulder breadth','chest depth','arm fullness'],
      ['rounded pectoral volume','deltoid width','upper-arm mass'],
      ['upper-back thickness','trap development','torso depth'],
      ['thigh volume','calf fullness','balanced lower-body support'],
      ['chest projection','shoulder span','arm-to-torso transitions'],
      ['overall muscular scale','full-body proportion','coherent support and reach']
    ];
    let parentDataUrl = state.sourceDataUrl;
    let parentArtifactId = null;
    let stage = 0;
    let lastStatus = 'STOPPED BY USER';
    render();
    while (state.continuousGrowth) {
      stage += 1;
      const growthState = {stage,totalStages:null,relativeGrowth:stage * 3,focus:focus[(stage - 1) % focus.length]};
      const prompt = [
        basePrompt,
        'LIVING CONTINUOUS GROWTH / STAGE ' + stage + '.',
        'This is the next moment in one ongoing visual life, not a requested pose variation or a new character design.',
        'Continue directly from the immediately preceding inscribed image. Preserve the same adult man, face, expression, age, identity, camera, setting, lighting and spatial relationships.',
        'Allow a small but unmistakable cumulative physical development at this stage, guided by ' + growthState.focus.join(', ') + '. Artistic progression target: ' + growthState.relativeGrowth + ' percent from the master image; this is not a real-world measurement.',
        'Let the change feel like a process already underway rather than a deliberate flex or a newly posed presentation. Keep the man recognizably himself, with coherent anatomy, natural skin and unchanged human proportions.',
        'The surrounding world remains present and provides continuity and scale. Do not turn the image into a poster, diagram or isolated physique study.'
      ].join(' ');
      const result = await build({title:'LIVING GROWTH / ' + String(stage).padStart(3,'0'),prompt,sourceDataUrl:parentDataUrl,seriesId,seriesMode:'CONTINUOUS_GROWTH',seriesIndex:stage,seriesCount:null,growthState,parentArtifactId,denoisingStrength:strength});
      if (result?.status !== 'RETURNED_AND_INSCRIBED' || !state.lastDataUrl) {
        lastStatus = 'PAUSED / ENGINE OR INSCRIPTION DID NOT COMPLETE';
        break;
      }
      parentDataUrl = state.lastDataUrl;
      parentArtifactId = 'image-artifact-' + result.id;
      state.last = {title:'LIVING GROWTH / STAGE ' + stage,html:'<div class="image-worker-return">STAGE ' + stage + ' INSCRIBED. The next stage will continue from this image. Use STOP CONTINUOUS GROWTH to end the sequence.</div>'};
      render();
      await new Promise(resolve => setTimeout(resolve, 1200));
    }
    state.continuousGrowth = false;
    state.last = {title:'LIVING GROWTH / ' + stage + ' STAGES',html:'<div class="image-worker-return">' + lastStatus + ' / ' + stage + ' CUMULATIVE STAGES INSCRIBED. The master image remains unchanged.</div>'};
    render();
  }

  async function buildStorybookSeries() {
    if (state.running || state.continuousGrowth) return;
    if (!state.sourceDataUrl) {
      state.last = {title:'BOOK IV–V STORY',html:'<span>SELECT A CHARACTER OR SCENE MASTER IMAGE FIRST.</span>'};
      render();
      return;
    }
    await loadPhysiqueProfiles();
    const memory = storybookMemory;
    const beats = memory.storybookBeats;
    const storybookId = 'book-v-pantry-story-' + Date.now();
    const basePrompt = host.querySelector('#imagePrompt')?.value || state.prompt;
    const strength = Number(host.querySelector('#imageStrength')?.value || 0.62);
    let parentDataUrl = state.sourceDataUrl;
    let parentArtifactId = null;
    const completed = [];
    for (let index = 0; index < beats.length; index += 1) {
      const beat = beats[index];
      const prompt = [
        memory.storybookDirection(),
        'BOOK V STORY SEQUENCE / ' + beat.title + '.',
        beat.action,
        'Visual staging: ' + beat.camera + '.',
        'Maintain the same people, faces, physiques, clothing, props, inn geography and garden geography from the immediately preceding inscribed scene. This is the next beat in the same story, not a reset or a collection of unrelated illustrations.',
        'Let the scene read clearly without written captions, labels or poster layout. Use natural human-height camera placement, believable perspective and enough environment to understand what is happening.',
        'The squirrel remains a small, frightened wild animal, never a pet or comic prop. Its eventual death is outside this sequence and must not be shown or foreshadowed.',
      ].filter(Boolean).join(' ');
      const result = await build({
        title:'BOOK V / ' + beat.title,
        prompt,
        storybookMode:true,
        sourceDataUrl:parentDataUrl,
        seriesId:storybookId,
        seriesMode:'BOOK_IV_V_STORYBOOK_CHAIN',
        seriesIndex:index + 1,
        seriesCount:beats.length,
        parentArtifactId,
        storybookId,
        storyBeat:{index:index + 1,title:beat.title,action:beat.action,videoSources:memory.videoMemories.map(item=>item.id)},
        denoisingStrength:strength
      });
      if (result?.status !== 'RETURNED_AND_INSCRIBED' || !state.lastDataUrl) break;
      completed.push(beat.title);
      parentDataUrl = state.lastDataUrl;
      parentArtifactId = 'image-artifact-' + result.id;
    }
    state.last = {
      title:'BOOK V STORY / ' + completed.length + ' OF ' + beats.length,
      html:'<div class="image-worker-return">STORY SEQUENCE / ' + completed.length + ' OF ' + beats.length + ' SCENES INSCRIBED. Each scene continues from the preceding image; uploaded video memories and Books IV–V context are recorded in source lineage.</div>'
    };
    render();
  }

  async function buildSceneSeries() {
    if (state.running) return;
    const locations = String(state.sceneLocations || '')
      .split(/\r?\n/)
      .map(value => value.trim())
      .filter(Boolean);
    if (!state.sourceDataUrl) {
      state.last = {title:'SCENE SERIES', html:'<span>SELECT ONE SOURCE IMAGE FIRST. Every scene will be generated from that same source to preserve identity and physique continuity.</span>'};
      render();
      return;
    }
    if (!locations.length) {
      state.last = {title:'SCENE SERIES', html:'<span>ADD AT LEAST ONE SCENE LOCATION, ONE PER LINE.</span>'};
      render();
      return;
    }
    const basePrompt = host.querySelector('#imagePrompt')?.value || state.prompt;
    const strength = Number(host.querySelector('#imageStrength')?.value || 0.62);
    const sourceDataUrl = state.sourceDataUrl;
    const seriesId = 'image-series-' + Date.now();
    const completed = [];
    for (let index = 0; index < locations.length; index += 1) {
      const sceneName = locations[index];
      const prompt = [
        basePrompt,
        'SCENE VARIANT ' + (index + 1) + ' OF ' + locations.length + '.',
        'Place the same adult man in this distinct location: ' + sceneName + '.',
        'Preserve the exact same recognizable face, hair, age, body identity, current muscle size, proportions, natural skin and body hair from the selected source image.',
        'Change the environment, activity and naturally appropriate camera placement to suit this location. Do not repeat the source room or substitute a different man.',
        'Keep the full subject and enough surrounding architecture, objects or people in frame to establish the new place. Human-height, level, natural perspective; no automatic low-angle hero shot.',
        'This is a location variation, not another growth pass. Do not enlarge or reduce the physique in this series.'
      ].join(' ');
      const result = await build({
        title: sceneName,
        prompt,
        sourceDataUrl,
        sceneName,
        seriesId,
        seriesIndex: index + 1,
        seriesCount: locations.length,
        denoisingStrength: strength
      });
      if (result?.status === 'RETURNED_AND_INSCRIBED') completed.push(sceneName);
    }
    state.last = {
      title: 'SCENE SERIES / ' + completed.length + ' OF ' + locations.length,
      html: '<div class="image-worker-return">SERIES COMPLETE / ' + completed.length + ' OF ' + locations.length + ' SCENES RETURNED. Each scene inherited the same source image and identity baseline.</div>'
    };
    render();
  }

  window.GEEHUB_IMAGE_WORKER = {
    build, buildSceneSeries, buildProgressiveGrowthSeries, buildContinuousGrowth, queueJob, promptFor, syncCanonicalQueue, config:CONFIG,
    getReferenceSources: () => state.referenceSources.slice(),
    getSelectedReferenceSources: () => state.referenceLibraryApi?.resolvePhysiqueReferences(state.referenceLibrary, state.selectedReferenceIds) || [],
    getReferenceAssets: id => state.referenceLibraryApi?.listPhysiqueReferenceAssets(state.referenceLibrary, id) || [],
    getReferenceContext: ids => state.referenceLibraryApi?.buildPhysiqueReferenceContext(state.referenceLibrary, ids) || []
  };
  render();
  loadPhysiqueProfiles().then(render).catch(error => {
    console.warn('GEEHUB physique profiles could not be loaded:', error);
  });
  syncCanonicalQueue().then(render);
})();
