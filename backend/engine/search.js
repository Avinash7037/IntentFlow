// For positive integer costs, cost buckets implement Dijkstra without sorting the frontier.
// Equal-cost actions expand a whole breadth-first layer before the next one.
export function leastCost(actions, goals, initial, budget, skip) {
  const frontier = new Map([[0, [{ facts: new Set(initial), path: [] }]]]);
  const seen = new Map();
  let visited = 0,
    queued = 1;
  while (frontier.size && visited < budget) {
    const cost = Math.min(...frontier.keys()),
      bucket = frontier.get(cost);
    frontier.delete(cost);
    for (const state of bucket) {
      if (goals.every((g) => state.facts.has(g)))
        return { candidate: { cost, path: state.path }, visited };
      const key = [...state.facts].sort().join('|'),
        depth = state.path.length;
      if (depth >= 20 || (seen.get(key) ?? Infinity) <= depth) continue;
      seen.set(key, depth);
      visited++;
      if (visited >= budget) return { visited };
      for (const a of actions) {
        if (
          a.id === skip ||
          !a.needs.every((f) => state.facts.has(f)) ||
          a.gives.every((f) => state.facts.has(f))
        )
          continue;
        if (++queued > 100000) return { visited, limited: true };
        const nextCost = cost + a.cost,
          b = frontier.get(nextCost) || [];
        b.push({ facts: new Set([...state.facts, ...a.gives]), path: [...state.path, a.id] });
        frontier.set(nextCost, b);
      }
    }
  }
  return { visited };
}
