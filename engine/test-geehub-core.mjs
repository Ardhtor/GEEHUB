import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = {};
await import('./geehub-core.js');
const normalize = window.GEEHUB_CORE.normalizeConstellation;

test('joins territories only by stable IDs and exposes unmapped worlds', () => {
  const result = normalize({
    world: { regions: [{ id: 'north', name: 'North' }, { id: 'south', name: 'South' }] },
    spatial: { regions: [{ id: 'north', x: 12, y: 18 }], routes: [] },
    projects: [],
    currentWorld: { actors: {} },
    worldState: {}
  });
  assert.equal(result.territories.find(item => item.id === 'north').mapped, true);
  assert.deepEqual(result.unmappedTerritories.map(item => item.id), ['south']);
});

test('project links use explicit territory IDs, never similar names', () => {
  const result = normalize({
    world: { regions: [{ id: 'cedar-house', name: 'Cedar House' }] },
    spatial: { regions: [{ id: 'cedar-house', x: 2, y: 4 }], routes: [] },
    projects: [
      { id: 'linked', name: 'Cedar House', territory_id: 'cedar-house' },
      { id: 'related-only', name: 'Cedar House Project', related: ['cedar-house'] }
    ],
    currentWorld: { actors: {} },
    worldState: {}
  });
  assert.deepEqual(result.projects.map(item => item.territoryIds), [['cedar-house'], []]);
});

test('actor locations remain unresolved unless a location ID is recorded', () => {
  const result = normalize({
    world: { regions: [] }, spatial: { regions: [], routes: [] }, projects: [],
    currentWorld: { actors: { JOSEPH: { last_event_id: 'event-1' }, KIRK: { location_id: 'cedar-house' } } },
    worldState: {}
  });
  assert.equal(result.actors.find(actor => actor.id === 'JOSEPH').locationStatus, 'unresolved');
  assert.equal(result.actors.find(actor => actor.id === 'KIRK').locationStatus, 'located');
});
