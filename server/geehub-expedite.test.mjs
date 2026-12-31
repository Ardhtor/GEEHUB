import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';
import { readJsonlTail, readJsonlTailWhere, readJsonCached, readJsonCachedClone, sendJson, cacheControlFor } from './geehub-expedite.mjs';

async function tempFile(t, name, content = '') {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'geehub-expedite-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const file = path.join(dir, name);
  await fs.writeFile(file, content);
  return file;
}
function response() {
  return { headers: null, status: null, body: null, writeHead(status, headers) { this.status = status; this.headers = headers; }, end(body) { this.body = body ?? Buffer.alloc(0); } };
}

test('tail read matches the existing newest-first activity response on a large log', async (t) => {
  const rows = Array.from({ length: 10000 }, (_, n) => JSON.stringify({ n, text: 'activity payload '.repeat(8) }));
  const raw = rows.join('\n') + '\n';
  assert.ok(Buffer.byteLength(raw) > 1_100_000);
  const file = await tempFile(t, 'activity.jsonl', raw);
  const expected = raw.split(/\r?\n/).filter(Boolean).slice(-40).reverse().map(JSON.parse);
  const actual = (await readJsonlTail(file, 40, 8192)).reverse();
  assert.deepEqual(actual, expected);
});

test('tail reader tolerates malformed trailing records, CRLF, and empty files', async (t) => {
  const file = await tempFile(t, 'activity.jsonl', '{"n":1}\r\n{"n":2}\r\n{"n":3}\r\n{"n":4');
  const expected = '{"n":1}\r\n{"n":2}\r\n{"n":3}\r\n{"n":4'.split(/\r?\n/).filter(Boolean).slice(-3).flatMap(line => { try { return [JSON.parse(line)]; } catch { return []; } });
  assert.deepEqual(await readJsonlTail(file, 3, 1024), expected);
  await fs.writeFile(file, '');
  assert.deepEqual(await readJsonlTail(file, 40), []);
});


test('filtered tail preserves the latest visible events after legacy backfill appends', async (t) => {
  const visible = Array.from({ length: 120 }, (_, n) => ({ id: `live-${n}`, type: 'WORLD_RESPONSE', n }));
  const before = visible.slice(-40);
  const legacy = Array.from({ length: 75 }, (_, n) => ({ id: `legacy-${n}`, type: 'legacy.record.agent_reaction', occurredAt: '2020-01-01T00:00:00Z' }));
  const file = await tempFile(t, 'activity.jsonl', [...visible, ...legacy].map(JSON.stringify).join('\\n') + '\\n');
  assert.deepEqual(await readJsonlTailWhere(file, 40, event => !event.type?.startsWith('legacy.'), 1024), before);
  assert.deepEqual(await readJsonlTail(file, 40, 1024), legacy.slice(-40));
});

test('JSON cache invalidates on file changes and clone isolates mutations', async (t) => {
  const file = await tempFile(t, 'state.json', '{"value":1}');
  const first = await readJsonCached(file);
  first.value = 9;
  assert.equal((await readJsonCached(file)).value, 9);
  const clone = await readJsonCachedClone(file);
  clone.value = 12;
  assert.equal((await readJsonCached(file)).value, 9);
  await new Promise(resolve => setTimeout(resolve, 5));
  await fs.writeFile(file, '{"value":222}');
  assert.equal((await readJsonCached(file)).value, 222);
});

test('JSON responses support gzip and conditional 304 without changing the body envelope', () => {
  const payload = { events: Array.from({ length: 100 }, (_, n) => ({ n, text: 'an event payload '.repeat(4) })) };
  const compressed = response();
  sendJson({ headers: { 'accept-encoding': 'gzip' } }, compressed, 200, payload, { cacheControl: 'no-cache' });
  assert.equal(compressed.status, 200);
  assert.equal(compressed.headers['Content-Encoding'], 'gzip');
  assert.deepEqual(JSON.parse(gunzipSync(compressed.body).toString()), payload);
  const notModified = response();
  sendJson({ headers: { 'if-none-match': compressed.headers.ETag } }, notModified, 200, payload, { cacheControl: 'no-cache' });
  assert.equal(notModified.status, 304);
  assert.equal(notModified.body.length, 0);
});

test('gzip q=0 is respected and only immutable generated media is long-lived', () => {
  const res = response();
  sendJson({ headers: { 'accept-encoding': 'gzip;q=0' } }, res, 200, { text: 'x'.repeat(3000) });
  assert.equal(res.headers['Content-Encoding'], undefined);
  assert.equal(cacheControlFor('index.html'), 'no-cache');
  assert.equal(cacheControlFor('engine/activity.jsonl'), 'no-cache');
  assert.equal(cacheControlFor('production/generated/blender/job/render.png'), 'public, max-age=31536000, immutable');
  assert.equal(cacheControlFor('production/references/source.png'), 'no-cache');
});
