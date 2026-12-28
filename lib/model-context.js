import { readFileSync } from 'node:fs';

const positiveInt = (value) => (Number.isInteger(value) && value > 0 ? value : undefined);

export function parseModelContext(body) {
  const source = body?.models && typeof body.models === 'object' && !Array.isArray(body.models) ? body.models : {};
  const models = {};
  for (const [id, value] of Object.entries(source)) {
    const contextWindow = positiveInt(value);
    if (id && contextWindow) models[id] = contextWindow;
  }
  return {
    updated: typeof body?.updated === 'string' ? body.updated : undefined,
    source: typeof body?.source === 'string' ? body.source : undefined,
    models,
  };
}

export function loadModelContext(file) {
  try {
    return parseModelContext(JSON.parse(readFileSync(file, 'utf8')));
  } catch {
    return { models: {} };
  }
}

export function contextWindowFor(id, catalog) {
  if (!id || !catalog?.models) return undefined;
  return catalog.models[id];
}
