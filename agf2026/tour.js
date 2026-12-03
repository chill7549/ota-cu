// Each stop is a booth and a specific accessible aisle cell beside it.
// Use an open tour: start at the visitor's pin and finish at the last booth.
const exactLimit = 12;

function exactOrder(groups, costs) {
  const states = 1 << groups.length;
  const width = costs.length;
  const best = new Float64Array(states * width).fill(Infinity);
  const parent = new Int16Array(states * width).fill(-1);
  best[0] = 0;
  for (let mask = 0; mask < states - 1; mask++) {
    for (let from = 0; from < width; from++) {
      const distance = best[mask * width + from];
      if (!Number.isFinite(distance)) continue;
      for (let i = 0; i < groups.length; i++) {
        const bit = 1 << i;
        if (mask & bit) continue;
        const offset = (mask | bit) * width;
        for (const to of groups[i].doors) {
          const next = distance + costs[from][to];
          if (next >= best[offset + to]) continue;
          best[offset + to] = next;
          parent[offset + to] = from;
        }
      }
    }
  }
  let mask = states - 1;
  let end = 1;
  for (let i = 2; i < width; i++) {
    if (best[mask * width + i] < best[mask * width + end]) end = i;
  }
  const stops = [];
  while (mask) {
    const group = groups.findIndex(g => g.doors.includes(end));
    stops.push({group, door:end});
    end = parent[mask * width + end];
    mask ^= 1 << group;
  }
  return stops.reverse();
}

function recommendedOrder(groups, costs) {
  const remaining = new Set(groups.keys());
  const stops = [];
  let last = 0;
  while (remaining.size) {
    let nearest, distance = Infinity;
    for (const group of remaining) {
      for (const door of groups[group].doors) {
        if (costs[last][door] < distance) {
          distance = costs[last][door];
          nearest = {group, door};
        }
      }
    }
    stops.push(nearest);
    remaining.delete(nearest.group);
    last = nearest.door;
  }
  // Uncross/backtrack less, including reversals that change the final booth.
  for (let pass = 0; pass < 20; pass++) {
    let changed = false;
    for (let a = 0; a < stops.length - 1; a++) {
      const before = a ? stops[a-1].door : 0;
      for (let b = a+1; b < stops.length; b++) {
        const head = stops[a].door, tail = stops[b].door, after = stops[b+1]?.door;
        const oldCost = costs[before][head] + (after === undefined ? 0 : costs[tail][after]);
        const newCost = costs[before][tail] + (after === undefined ? 0 : costs[head][after]);
        if (newCost >= oldCost) continue;
        stops.splice(a, b-a+1, ...stops.slice(a,b+1).reverse());
        changed = true;
      }
    }
    if (!changed) break;
  }
  return chooseEntrances(stops, groups, costs);
}

// With the visit order fixed, choose the best continuous sequence of entrances.
function chooseEntrances(stops, groups, costs) {
  let previous = new Map([[0,0]]);
  const parents = [];
  for (const {group} of stops) {
    const next = new Map(), parent = new Map();
    for (const door of groups[group].doors) {
      let min = Infinity;
      for (const [from,distance] of previous) {
        const candidate = distance + costs[from][door];
        if (candidate < min) {min = candidate; parent.set(door,from);}
      }
      next.set(door,min);
    }
    parents.push(parent);
    previous = next;
  }
  let end = [...previous.keys()].reduce((a,b) => previous.get(a) <= previous.get(b) ? a : b);
  for (let i=stops.length-1; i>=0; i--) {
    stops[i].door = end;
    end = parents[i].get(end);
  }
  return stops;
}

export function planTour(router, start, ids, fixedOrder = false) {
  const origin = start && router.snap(start.x,start.y);
  if (!origin) throw Error('지도에서 출발할 통로를 다시 선택해 주세요.');
  const originCell = router.indexOf(origin.x,origin.y);
  const cells = [originCell], groups = [], missing = [];
  for (const id of new Set(ids)) {
    const targets = router.destinations.get(id) || [];
    const reachable = router.costsFrom(originCell,targets);
    const doors = [];
    targets.forEach((cell,i) => {
      if (Number.isFinite(reachable[i])) {doors.push(cells.length); cells.push(cell);}
    });
    if (doors.length) groups.push({id,doors});
    else missing.push(id);
  }
  const exact = !fixedOrder && groups.length <= exactLimit;
  if (!groups.length) return {legs:[],missing,exact};
  const costs = cells.map(from => router.costsFrom(from,cells));
  const stops = fixedOrder
    ? chooseEntrances(groups.map((_, group) => ({group})), groups, costs)
    : exact ? exactOrder(groups,costs) : recommendedOrder(groups,costs);
  let from = 0;
  const legs = stops.map(({group,door}) => {
    const points = router.leg(cells[from],cells[door]);
    from = door;
    return {id:groups[group].id,points};
  });
  return {legs,missing,exact};
}
