import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import path from 'node:path';

export async function readJsonlTailWhere(filePath, limit = 40, predicate = () => true, chunkSize = 65536) {
  const count = Math.max(1, Math.floor(Number(limit) || 40));
  const chunkBytes = Math.max(1024, Math.floor(Number(chunkSize) || 65536));
  const handle = await fs.open(filePath, 'r');
  try {
    const { size } = await handle.stat();
    if (size === 0) return [];
    let position = size;
    const chunks = [];
    let buffer = Buffer.alloc(0);
    let dropFirstLine = false;
    const matchingEvents = () => {
      let lines = buffer.toString('utf8').split(/\\r?\\n/).filter(Boolean);
      if (dropFirstLine) lines = lines.slice(1);
      return lines.flatMap((line) => {
        try {
          const event = JSON.parse(line);
          return predicate(event) ? [event] : [];
        } catch { return []; }
      });
    };
    let matches = [];
    while (position > 0 && matches.length < count) {
      const length = Math.min(chunkBytes, position);
      position -= length;
      const chunk = Buffer.alloc(length);
      let offset = 0;
      while (offset < length) {
        const { bytesRead } = await handle.read(chunk, offset, length - offset, position + offset);
        if (!bytesRead) break;
        offset += bytesRead;
      }
      chunks.push(offset === length ? chunk : chunk.subarray(0, offset));
      if (position > 0) {
        const boundary = Buffer.alloc(1);
        await handle.read(boundary, 0, 1, position - 1);
        dropFirstLine = boundary[0] !== 10;
      } else dropFirstLine = false;
      buffer = Buffer.concat(chunks.slice().reverse());
      matches = matchingEvents();
      if (offset !== length) break;
    }
    if (dropFirstLine) {
      const firstNewline = buffer.indexOf(10);
      buffer = firstNewline < 0 ? Buffer.alloc(0) : buffer.subarray(firstNewline + 1);
    }
    return buffer.toString('utf8').split(/\\r?\\n/).filter(Boolean).flatMap((line) => {
      try {
        const event = JSON.parse(line);
        return predicate(event) ? [event] : [];
      } catch { return []; }
    }).slice(-count);
  } finally {
    await handle.close();
  }
}

export async function readJsonlTail(filePath, limit = 40, chunkSize = 65536) {
  return readJsonlTailWhere(filePath, limit, () => true, chunkSize);
}

const jsonCache = new Map();
export async function readJsonCached(filePath) {
  const key = path.resolve(filePath);
  const stat = await fs.stat(key);
  const hit = jsonCache.get(key);
  if (hit && hit.mtimeMs === stat.mtimeMs && hit.ctimeMs === stat.ctimeMs && hit.size === stat.size) return hit.data;
  const data = JSON.parse(await fs.readFile(key, 'utf8'));
  jsonCache.set(key, { mtimeMs: stat.mtimeMs, ctimeMs: stat.ctimeMs, size: stat.size, data });
  return data;
}

export async function readJsonCachedClone(filePath) {
  return structuredClone(await readJsonCached(filePath));
}

const gzipCache = new Map();
const cacheGzip = (etag, body) => {
  let compressed = gzipCache.get(etag);
  if (!compressed) {
    compressed = gzipSync(body, { level: 6 });
    if (gzipCache.size >= 32) gzipCache.delete(gzipCache.keys().next().value);
    gzipCache.set(etag, compressed);
  }
  return compressed;
};
const acceptsGzip = (header) => String(header || '').split(',').some((entry) => {
  const [coding, ...params] = entry.trim().toLowerCase().split(';');
  if (coding !== 'gzip' && coding !== '*') return false;
  const q = params.map((x) => x.trim()).find((x) => x.startsWith('q='));
  return !q || Number(q.slice(2)) > 0;
});
const matchesEtag = (header, etag) => String(header || '').split(',').some((value) => {
  const candidate = value.trim();
  return candidate === '*' || candidate === etag || candidate.replace(/^W\//, '') === etag;
});

export function sendJson(req, res, status, payload, options = {}) {
  const { cacheControl = 'no-store' } = options;
  const body = Buffer.from(JSON.stringify(payload));
  const etag = '"' + createHash('sha256').update(body).digest('hex') + '"';
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    ETag: etag,
    'Cache-Control': cacheControl,
    Vary: 'Accept-Encoding',
    'X-Content-Type-Options': 'nosniff',
  };
  if (matchesEtag(req.headers?.['if-none-match'], etag)) {
    res.writeHead(304, headers);
    return res.end();
  }
  if (body.length > 1024 && acceptsGzip(req.headers?.['accept-encoding'])) {
    const compressed = cacheGzip(etag, body);
    headers['Content-Encoding'] = 'gzip';
    headers['Content-Length'] = compressed.length;
    res.writeHead(status, headers);
    return res.end(compressed);
  }
  headers['Content-Length'] = body.length;
  res.writeHead(status, headers);
  return res.end(body);
}

export function cacheControlFor(filePath) {
  const normalized = String(filePath).split(path.sep).join('/');
  if (/^production\/generated\//.test(normalized) && /\.(png|jpe?g|webp|avif|gif|mp4|mp3|wav|woff2)$/i.test(normalized)) {
    return 'public, max-age=31536000, immutable';
  }
  return 'no-cache';
}
