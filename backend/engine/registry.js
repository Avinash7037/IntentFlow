export function register(actions, outputs = {}) {
  const ids = new Set();
  for (const a of actions) {
    if (
      !a.id ||
      ids.has(a.id) ||
      !Number.isFinite(a.cost) ||
      a.cost <= 0 ||
      !a.label ||
      !a.permission ||
      !a.gives?.length ||
      !a.input?.parse ||
      !a.run ||
      !a.verify
    )
      throw Error('Invalid registered action ' + a.id);
    ids.add(a.id);
    a.risk = a.preview ? 'Approval required' : a.readOnly ? 'Read only' : 'Writes workspace data';
    a.output = outputs[a.gives[0]] || a.output;
  }
  return actions;
}
