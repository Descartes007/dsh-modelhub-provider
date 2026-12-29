import { APIS, LEVELS } from './profiles.js';

const isPlainObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const positiveInt = (value) => (Number.isInteger(value) && value > 0 ? value : undefined);
const cleanList = (value, allowed) => [...new Set(Array.isArray(value) ? value.filter((item) => allowed.includes(item)) : [])];

export function normalizeModelOverride(raw) {
  if (!isPlainObject(raw)) return undefined;
  const contextWindow = positiveInt(raw.contextWindow);
  const maxTokens = positiveInt(raw.maxTokens);
  const input = cleanList(raw.input, ['text', 'image']);
  const reasoningLevels = cleanList(raw.reasoningLevels, LEVELS);
  const api = APIS.includes(raw.api) ? raw.api : undefined;
  const value = {
    ...(contextWindow ? { contextWindow } : {}),
    ...(maxTokens ? { maxTokens } : {}),
    ...(input.length ? { input } : {}),
    ...(reasoningLevels.length ? { reasoningLevels } : {}),
    ...(api ? { api } : {}),
  };
  return Object.keys(value).length ? value : undefined;
}

export function normalizeModelOverrides(raw) {
  const out = {};
  if (!isPlainObject(raw)) return out;
  for (const [id, value] of Object.entries(raw)) {
    const override = normalizeModelOverride(value);
    if (id && override) out[id] = override;
  }
  return out;
}

export function validModelOverride(raw) {
  if (raw === null || raw === undefined) return true;
  if (!isPlainObject(raw)) return false;
  for (const [key, value] of Object.entries(raw)) {
    if (key === 'contextWindow' || key === 'maxTokens') {
      if (!positiveInt(value)) return false;
    } else if (key === 'input') {
      if (!Array.isArray(value) || !value.length || value.some((item) => item !== 'text' && item !== 'image')) return false;
    } else if (key === 'reasoningLevels') {
      if (!Array.isArray(value) || !value.length || value.some((item) => !LEVELS.includes(item))) return false;
    } else if (key === 'api') {
      if (!APIS.includes(value)) return false;
    } else {
      return false;
    }
  }
  return true;
}
