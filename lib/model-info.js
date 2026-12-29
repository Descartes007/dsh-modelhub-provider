import { readFileSync } from 'node:fs';

const positiveInt = (value) => (Number.isInteger(value) && value > 0 ? value : undefined);
const MODALITIES = new Set(['text', 'image']);

function normalizeInfo(value) {
  if (positiveInt(value)) return { contextWindow: value };
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
  const contextWindow = positiveInt(value.contextWindow);
  const input = Array.isArray(value.input)
    ? [...new Set(value.input.filter((modality) => MODALITIES.has(modality)))]
    : undefined;
  if (!contextWindow && !input?.length) return undefined;
  return {
    ...(contextWindow ? { contextWindow } : {}),
    ...(input?.length ? { input } : {}),
  };
}

export function parseModelInfo(body) {
  const source = body?.models && typeof body.models === 'object' && !Array.isArray(body.models) ? body.models : {};
  const models = {};
  for (const [id, value] of Object.entries(source)) {
    const info = normalizeInfo(value);
    if (id && info) models[id] = info;
  }
  return {
    updated: typeof body?.updated === 'string' ? body.updated : undefined,
    source: typeof body?.source === 'string' ? body.source : undefined,
    models,
  };
}

export function loadModelInfo(file) {
  try {
    return parseModelInfo(JSON.parse(readFileSync(file, 'utf8')));
  } catch {
    return { models: {} };
  }
}

export function modelInfoFor(id, catalog) {
  if (!id || !catalog?.models) return undefined;
  return catalog.models[id];
}

export function contextWindowFor(id, catalog) {
  return modelInfoFor(id, catalog)?.contextWindow;
}

export function inputFor(id, catalog) {
  return modelInfoFor(id, catalog)?.input;
}
