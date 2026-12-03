/* GEEHUB shared runtime: repository-backed snapshots, local cache, and cross-tab signals. */
const DB_NAME = 'geehub-runtime';
const DB_VERSION = 1;
const STORE = 'snapshots';
const CHANNEL_NAME = 'geehub-world';
const SOURCES = {
  world: '../world.json',
  spatial: '../hub/spatial-world.json',
  projects: '../hub/projects.json',
  currentWorld: '../engine/current-world.json',
  worldState: '../hub/world-state.json'
};

let dbPromise;
let channel;

function openDatabase() {
  if (!('indexedDB' in window)) return Promise.resolve(null);
  if (!dbPromise) {
    dbPromise = new Promise(resolve => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'key' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    });
  }
  return dbPromise;
}

async function cacheRead(key) {
  const db = await openDatabase();
  if (!db) return null;
  return new Promise(resolve => {
    const request = db.transaction(STORE, 'readonly').objectStore(STORE).get(key);
    request.onsuccess = () => resolve(request.result?.value ?? null);
    request.onerror = () => resolve(null);
  });
}

async function cacheWrite(key, value) {
  const db = await openDatabase();
  if (!db) return false;
  return new Promise(resolve => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put({ key, value, cachedAt: new Date().toISOString() });
    tx.oncomplete = () => resolve(true);
    tx.onerror = tx.onabort = () => resolve(false);
  });
}

async function loadJSON(key, path) {
  try {
    const response = await fetch(path, { cache: 'no-store' });
    if (!response.ok) throw new Error(path + ' returned ' + response.status);
    const value = await response.json();
    await cacheWrite(key, value);
    return { value, source: 'repository' };
  } catch (error) {
    const value = await cacheRead(key);
    if (value !== null) return { value, source: 'indexeddb-cache', error };
    throw error;
  }
}

function getChannel() {
  if (!('BroadcastChannel' in window)) return null;
  if (!channel) channel = new BroadcastChannel(CHANNEL_NAME);
  return channel;
}

function publish(type, detail = {}) {
  const bus = getChannel();
  if (!bus) return false;
  bus.postMessage({ type, detail, at: new Date().toISOString(), source: 'atlas' });
  return true;
}

function subscribe(handler) {
  const bus = getChannel();
  if (!bus) return () => {};
  const listener = event => handler(event.data);
  bus.addEventListener('message', listener);
  return () => bus.removeEventListener('message', listener);
}

function normalizeConstellation({ world, spatial, projects, currentWorld, worldState }) {
  const spatialById = new Map((spatial.regions || []).map(region => [region.id, region]));
  const territories = (world.regions || []).map(region => ({
    ...region,
    ...(spatialById.get(region.id) || {}),
    mapped: spatialById.has(region.id)
  }));
  const territoryIds = new Set(territories.map(region => region.id));
  const projectLinks = (Array.isArray(projects) ? projects : []).map(project => {
    const explicit = [project.territory_id, ...(Array.isArray(project.territory_ids) ? project.territory_ids : [])]
      .filter(id => typeof id === 'string' && territoryIds.has(id));
    return { ...project, territoryIds: [...new Set(explicit)] };
  });
  const mappedIds = new Set(territories.filter(region => region.mapped).map(region => region.id));
  const unmappedTerritories = territories.filter(region => !mappedIds.has(region.id));
  const actors = Object.entries(currentWorld.actors || {}).map(([id, actor]) => ({
    id,
    ...actor,
    locationStatus: actor.location_id ? 'located' : 'unresolved'
  })).sort((a, b) => a.id.localeCompare(b.id));
  return {
    world, spatial, projects: projectLinks, currentWorld, worldState,
    territories, unmappedTerritories, actors,
    unlinkedProjects: projectLinks.filter(project => project.territoryIds.length === 0),
    sources: { world: 'repository', spatial: 'repository', projects: 'repository', currentWorld: 'repository', worldState: 'repository' }
  };
}

async function loadConstellation() {
  const entries = await Promise.all(Object.entries(SOURCES).map(async ([key, path]) => {
    const result = await loadJSON(key, path);
    return [key, result.value, result.source];
  }));
  const snapshot = Object.fromEntries(entries.map(([key, value]) => [key, value]));
  const normalized = normalizeConstellation(snapshot);
  normalized.sources = Object.fromEntries(entries.map(([key, , source]) => [key, source]));
  publish('snapshot:loaded', {
    territories: normalized.territories.length,
    projects: normalized.projects.length,
    actors: normalized.actors.length
  });
  return normalized;
}

window.GEEHUB_CORE = Object.freeze({
  loadConstellation,
  normalizeConstellation,
  publish,
  subscribe
});
