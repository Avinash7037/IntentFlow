import { leastCost } from './search.js';
// Search only actions on a backwards dependency slice of the requested outcomes.
export function plan(registry, goals, initial = [], can = () => true, limit = 12000) {
  const needed = new Set(goals);
  let changed = true;
  while (changed) {
    changed = false;
    for (const a of registry)
      if (a.gives.some((f) => needed.has(f)))
        for (const f of a.needs)
          if (!needed.has(f)) {
            needed.add(f);
            changed = true;
          }
  }
  const relevant = registry.filter((a) => a.gives.some((f) => needed.has(f)));
  const excluded = relevant
    .filter((a) => !can(a.permission))
    .map((a) => ({ id: a.id, reason: 'Requires ' + a.permission }));
  const actions = relevant.filter((a) => can(a.permission));
  const first = leastCost(actions, goals, initial, limit);
  const candidates = first.candidate ? [first.candidate] : [];
  let visited = first.visited;
  for (const omitted of first.candidate?.path || []) {
    if (visited >= limit || candidates.length >= 3) break;
    const other = leastCost(actions, goals, initial, limit - visited, omitted);
    visited += other.visited;
    if (
      other.candidate &&
      !candidates.some((c) => JSON.stringify(c.path) === JSON.stringify(other.candidate.path))
    )
      candidates.push(other.candidate);
  }
  candidates.sort((a, b) => a.cost - b.cost);
  return {
    path: candidates[0]?.path ?? null,
    cost: candidates[0]?.cost ?? null,
    candidates,
    excluded,
    visited,
    algorithm: new Set(actions.map((a) => a.cost)).size <= 1 ? 'Breadth-first search' : 'Dijkstra',
  };
}
