/**
 * Tractus hex geography: pointy-top axial projection over world.json x/y.
 * Atlas coordinates remain authoritative; this module adds discrete spatial queries.
 */
const SQRT3 = Math.sqrt(3);
export const HEX_DIRECTIONS = Object.freeze([
  [1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]
].map(Object.freeze));

function number(value, label) {
  const result = Number(value);
  if (!Number.isFinite(result)) throw new TypeError(`${label} must be finite.`);
  return result;
}

export function axialToPixel(q, r, size = 1) {
  q = number(q, "q"); r = number(r, "r"); size = number(size, "size");
  if (size <= 0) throw new RangeError("size must be greater than zero.");
  return { x: size * SQRT3 * (q + r / 2), y: size * 1.5 * r };
}

export function pixelToAxial(x, y, size = 1) {
  x = number(x, "x"); y = number(y, "y"); size = number(size, "size");
  if (size <= 0) throw new RangeError("size must be greater than zero.");
  return { q: (SQRT3 / 3 * x - y / 3) / size, r: (2 / 3 * y) / size };
}

export function cubeRound(q, r) {
  q = number(q, "q"); r = number(r, "r");
  const x = q, z = r, y = -x - z;
  let rx = Math.round(x), ry = Math.round(y), rz = Math.round(z);
  const dx = Math.abs(rx - x), dy = Math.abs(ry - y), dz = Math.abs(rz - z);
  if (dx > dy && dx > dz) rx = -ry - rz;
  else if (dy > dz) ry = -rx - rz;
  else rz = -rx - ry;
  return { q: rx, r: rz };
}

export function worldToHex(x, y, size = 1, origin = { x: 0, y: 0 }) {
  const point = pixelToAxial(
    number(x, "world x") - number(origin.x, "origin x"),
    number(y, "world y") - number(origin.y, "origin y"),
    size
  );
  return cubeRound(point.q, point.r);
}

export function hexToWorld(q, r, size = 1, origin = { x: 0, y: 0 }) {
  const point = axialToPixel(q, r, size);
  return {
    x: point.x + number(origin.x, "origin x"),
    y: point.y + number(origin.y, "origin y")
  };
}

export function hexKey(q, r) {
  return `${Math.trunc(number(q, "q"))},${Math.trunc(number(r, "r"))}`;
}

export function hexNeighbors(q, r) {
  q = number(q, "q"); r = number(r, "r");
  return HEX_DIRECTIONS.map(([dq, dr]) => ({ q: q + dq, r: r + dr }));
}

export function hexDistance(a, b) {
  const aq = number(a.q, "a.q"), ar = number(a.r, "a.r");
  const bq = number(b.q, "b.q"), br = number(b.r, "b.r");
  return (Math.abs(aq - bq) + Math.abs(ar - br) + Math.abs(aq + ar - bq - br)) / 2;
}

export function indexRegions(regions, { size = 6, origin = { x: 0, y: 0 } } = {}) {
  if (!Array.isArray(regions)) throw new TypeError("regions must be an array.");
  const cells = new Map();
  const indexed = regions.map(region => {
    if (!region || typeof region.id !== "string") throw new TypeError("Each region needs a string id.");
    const hex = worldToHex(region.x, region.y, size, origin);
    const key = hexKey(hex.q, hex.r);
    const occupants = cells.get(key) ?? [];
    occupants.push(region.id);
    cells.set(key, occupants);
    return { ...region, hex: { ...hex, key } };
  });
  return {
    projection: "pointy-top-axial",
    sourceCoordinates: "world.json normalized x/y",
    hexSize: size,
    origin: { x: number(origin.x, "origin x"), y: number(origin.y, "origin y") },
    regions: indexed,
    cells: Object.fromEntries(cells)
  };
}

export function regionNeighbors(regionId, spatialIndex) {
  const region = spatialIndex.regions.find(item => item.id === regionId);
  if (!region) return [];
  const keys = new Set(hexNeighbors(region.hex.q, region.hex.r).map(cell => hexKey(cell.q, cell.r)));
  return spatialIndex.regions.filter(item => item.id !== regionId && keys.has(item.hex.key));
}

export function regionDistance(fromId, toId, spatialIndex) {
  const from = spatialIndex.regions.find(item => item.id === fromId);
  const to = spatialIndex.regions.find(item => item.id === toId);
  return from && to ? hexDistance(from.hex, to.hex) : null;
}
