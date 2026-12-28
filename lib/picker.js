const cleanIds = (value) => [...new Set((Array.isArray(value) ? value : []).filter((item) => typeof item === 'string' && item))];
const LIMIT = 80;

export function normalizePicker(raw) {
  const names = {};
  for (const [id, value] of Object.entries(raw && typeof raw.names === 'object' && raw.names ? raw.names : {})) {
    if (typeof value !== 'string') continue;
    const name = value.trim().slice(0, LIMIT);
    if (id && name && id !== name) names[id] = name;
  }
  return { hidden: cleanIds(raw?.hidden), names };
}

export function isDefaultPicker(picker) {
  return picker.hidden.length === 0 && Object.keys(picker.names).length === 0;
}

export function isShown(picker, id) {
  return !picker.hidden.includes(id);
}

export function presentModels(picker, rows) {
  const visible = [];
  for (const row of rows) {
    if (!isShown(picker, row.id)) continue;
    visible.push({ ...row, name: picker.names[row.id] || row.name });
  }
  return visible;
}

export function editPicker(previous, edit, listed) {
  const known = new Set(listed);
  const hidden = new Set(previous.hidden);
  const names = { ...previous.names };
  for (const [id, show] of Object.entries(edit?.changes ?? {})) {
    if (!known.has(id) || typeof show !== 'boolean') continue;
    if (show) hidden.delete(id);
    else hidden.add(id);
  }
  for (const [id, raw] of Object.entries(edit?.names ?? {})) {
    if (!known.has(id) || typeof raw !== 'string') continue;
    const name = raw.trim().slice(0, LIMIT);
    if (!name || name === id) delete names[id];
    else names[id] = name;
  }
  return normalizePicker({ hidden: [...hidden], names });
}
