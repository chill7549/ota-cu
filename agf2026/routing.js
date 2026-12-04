import { approaches } from './doors.js';

const width = 387;
const height = 228;
const size = width * height;
const step = 4;
const center = step / 2;
const pointOf = id => ({ x: (id % width) * step + center, y: Math.floor(id / width) * step + center });
const indexOf = (x, y) => Math.floor(y / step) * width + Math.floor(x / step);

export function makeRouter(bytes, booths) {
  if (bytes.length !== Math.ceil(size / 8)) throw new Error('통로 지도의 크기가 올바르지 않습니다.');
  const walkable = id => (bytes[id >> 3] & (1 << (id & 7))) !== 0;
  const destinations = new Map();
  for (const { id } of booths) {
    const cells = (approaches[id] || []).map(([x, y]) => indexOf(x, y)).filter(walkable);
    destinations.set(id, cells);
  }

  const distances = new Int32Array(size);
  const parents = new Int32Array(size);
  const queue = new Int32Array(size);
  let cachedStart = -1;

  function snap(x, y, maxDistance = 12) {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !(maxDistance >= 0)) return null;
    const left = Math.max(0, Math.ceil((x - maxDistance - center) / step));
    const right = Math.min(width - 1, Math.floor((x + maxDistance - center) / step));
    const top = Math.max(0, Math.ceil((y - maxDistance - center) / step));
    const bottom = Math.min(height - 1, Math.floor((y + maxDistance - center) / step));
    let best = -1;
    let bestDistance = maxDistance * maxDistance;
    for (let row = top; row <= bottom; row++) {
      for (let col = left; col <= right; col++) {
        const id = row * width + col;
        if (!walkable(id)) continue;
        const distance = (col * step + center - x) ** 2 + (row * step + center - y) ** 2;
        if (distance > bestDistance) continue;
        best = id;
        bestDistance = distance;
      }
    }
    return best < 0 ? null : pointOf(best);
  }

  function explore(start) {
    if (cachedStart === start) return;
    distances.fill(-1);
    distances[start] = 0;
    parents[start] = -1;
    queue[0] = start;
    let tail = 1;
    function visit(from, to) {
      if (distances[to] !== -1 || !walkable(to)) return;
      distances[to] = distances[from] + 1;
      parents[to] = from;
      queue[tail++] = to;
    }
    for (let head = 0; head < tail; head++) {
      const id = queue[head];
      const col = id % width;
      if (col > 0) visit(id, id - 1);
      if (col + 1 < width) visit(id, id + 1);
      if (id >= width) visit(id, id - width);
      if (id + width < size) visit(id, id + width);
    }
    cachedStart = start;
  }

  function route(start, booth) {
    const targets = destinations.get(typeof booth === 'string' ? booth : booth?.id);
    const origin = start && snap(start.x, start.y);
    if (!origin || !targets?.length) return [];
    explore(indexOf(origin.x, origin.y));
    let end = -1;
    for (const id of targets) {
      if (distances[id] >= 0 && (end < 0 || distances[id] < distances[end])) end = id;
    }
    if (end < 0) return [];
    return pathTo(end);
  }

  function pathTo(end) {
    const turns = [pointOf(end)];
    let direction = 0;
    let current = end;
    while (parents[current] !== -1) {
      const previous = parents[current];
      const nextDirection = previous - current;
      if (direction !== 0 && nextDirection !== direction) turns.push(pointOf(current));
      direction = nextDirection;
      current = previous;
    }
    if (current !== end) turns.push(pointOf(current));
    return turns.reverse();
  }

  // Pairwise costs and rendered legs must use the same aisle grid and access points.
  function costsFrom(cell, cells) {
    explore(cell);
    return cells.map(to => distances[to] < 0 ? Infinity : distances[to]);
  }
  function leg(from, to) {
    explore(from);
    return distances[to] < 0 ? [] : pathTo(to);
  }
  // The AGF aisle grid ends at the front aisle of Hall 2. The public lobby
  // continues on the separate KINTEX facilities plan.
  function foodRoute(start, originBooth, eventBooth) {
    const freePoint = start && snap(start.x, start.y);
    const origins = originBooth ? destinations.get(originBooth) : freePoint && [indexOf(freePoint.x,freePoint.y)];
    const ends = eventBooth ? destinations.get(eventBooth) : [indexOf(450,794)];
    if (!origins?.length || !ends?.length) return [];
    let shortest = Infinity, points = [];
    for (const end of ends) {
      if (!walkable(end)) continue;
      explore(end);
      for (const origin of origins) {
        const distance = distances[origin];
        if (distance >= 0 && distance < shortest) {
          shortest = distance;
          points = pathTo(origin).reverse();
        }
      }
    }
    return points;
  }
  return { snap, route, destinations, costsFrom, leg, indexOf, foodRoute };
}
