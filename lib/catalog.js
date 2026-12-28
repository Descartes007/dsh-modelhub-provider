import { createHash } from 'node:crypto';
import fs from 'node:fs';
import nodePath from 'node:path';
import { fetchJson, fingerprint, raceAbort } from './util.js';

export const DEFAULT_TTL_MS = 600_000;
const RETRY_MS = 30_000;

export const ENDPOINT_TO_API = Object.freeze({
  openai: 'openai-completions',
  'openai-response': 'openai-responses',
  anthropic: 'anthropic-messages',
  gemini: 'google-generative-ai',
});

const IMAGE_HINT = /(image|imagen|seedream|dall-?e)/i;
const NON_CHAT = /(embedding|embed|rerank|whisper|tts|speech|transcri|image|imagen|video|veo|seedance|seedream|kling|wan\d|t2a|sora|audio)/i;

const strings = (value) => (Array.isArray(value) ? value.filter((item) => typeof item === 'string' && item) : undefined);
const positive = (value) => (Number.isInteger(value) && value > 0 ? value : undefined);

export function protocolsOfEndpoints(endpoints) {
  if (!Array.isArray(endpoints)) return undefined;
  const out = [];
  for (const endpoint of endpoints) {
    const api = ENDPOINT_TO_API[endpoint];
    if (api && !out.includes(api)) out.push(api);
  }
  return out;
}

export function parseModelList(body) {
  const list = Array.isArray(body?.data) ? body.data : [];
  const ids = new Set();
  const result = [];
  for (const item of list) {
    const id = typeof item?.id === 'string' ? item.id.trim() : '';
    if (!id || ids.has(id)) continue;
    ids.add(id);
    const raw = strings(item.supported_endpoint_types ?? item.supported_endpoints ?? item.public_protocols);
    const endpoints = raw ? [...new Set(raw)] : undefined;
    result.push({
      id,
      ownedBy: typeof item.owned_by === 'string' ? item.owned_by : undefined,
      endpoints,
      protocols: endpoints ? protocolsOfEndpoints(endpoints) : undefined,
      input: strings(item.input_modalities),
      output: strings(item.output_modalities),
      contextWindow: positive(item.context_length ?? item.context_window),
      maxTokens: positive(item.max_output_tokens ?? item.max_tokens),
      image: endpoints ? endpoints.includes('image-generation') : IMAGE_HINT.test(id),
    });
  }
  return result;
}

export function mayBeChatModel(entry) {
  if (entry.output?.length) return entry.output.every((modality) => modality === 'text');
  return !NON_CHAT.test(entry.id);
}

export function isChatModel(entry) {
  if (!mayBeChatModel(entry)) return false;
  if (Array.isArray(entry.endpoints)) return entry.endpoints.some((endpoint) => endpoint in ENDPOINT_TO_API);
  return true;
}

export function isImageModel(entry) {
  if (Array.isArray(entry.endpoints)) return entry.endpoints.includes('image-generation');
  if (entry.output?.length) return entry.output.includes('image');
  return IMAGE_HINT.test(entry.id);
}

export class Catalog {
  constructor(options = {}) {
    this.ttlMs = options.ttlMs ?? DEFAULT_TTL_MS;
    this.fetchImpl = options.fetchImpl;
    this.now = options.now ?? Date.now;
    this.headers = options.headers ?? (() => ({}));
    this.onChange = options.onChange;
    this.onError = options.onError;
    this.cacheDir = options.cacheDir;
    this.lists = new Map();
    this.pending = new Map();
    this.closed = new AbortController();
  }

  keyOf(site, apiKey) {
    return `${site.id}|${site.baseURL}|${fingerprint(apiKey)}`;
  }

  invalidate() {
    this.lists.clear();
  }

  fileOf(site) {
    return this.cacheDir ? nodePath.join(this.cacheDir, `models-${site.id}.json`) : undefined;
  }

  digest(apiKey) {
    return createHash('sha256').update(`modelhub-catalog:${apiKey}`).digest('hex').slice(0, 16);
  }

  readDisk(site, apiKey) {
    const file = this.fileOf(site);
    if (!file) return undefined;
    try {
      const body = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (body.baseURL !== site.baseURL || body.key !== this.digest(apiKey) || !Array.isArray(body.entries)) return undefined;
      return { siteId: site.id, fetchedAt: body.fetchedAt, entries: body.entries };
    } catch {
      return undefined;
    }
  }

  writeDisk(site, apiKey, value) {
    const file = this.fileOf(site);
    if (!file) return;
    try {
      fs.mkdirSync(this.cacheDir, { recursive: true });
      const temp = `${file}.${process.pid}.tmp`;
      fs.writeFileSync(temp, JSON.stringify({ baseURL: site.baseURL, key: this.digest(apiKey), fetchedAt: value.fetchedAt, entries: value.entries }), { mode: 0o600 });
      fs.renameSync(temp, file);
    } catch {
      return;
    }
  }

  removeDisk(site) {
    const file = this.fileOf(site);
    if (file) fs.rmSync(file, { force: true });
  }

  async settled() {
    await Promise.allSettled([...this.pending.values()]);
  }

  async get(site, apiKey, { signal, force = false } = {}) {
    signal?.throwIfAborted();
    this.closed.signal.throwIfAborted();
    const key = this.keyOf(site, apiKey);
    let cached = this.lists.get(key);
    if (!cached && !force) {
      const saved = this.readDisk(site, apiKey);
      if (saved) {
        cached = { at: -Infinity, value: saved };
        this.lists.set(key, cached);
      }
    }
    if (cached && !force) {
      const maxAge = cached.failed ? RETRY_MS : this.ttlMs;
      if (this.now() - cached.at >= maxAge && !this.closed.signal.aborted) this.load(site, apiKey, key).catch(() => {});
      return cached.value;
    }
    return raceAbort(this.load(site, apiKey, key), signal);
  }

  load(site, apiKey, key) {
    if (this.pending.has(key)) return this.pending.get(key);
    const task = (async () => {
      const old = this.lists.get(key);
      try {
        const body = await fetchJson(`${site.baseURL}/v1/models`, this.request(site, apiKey));
        const value = { siteId: site.id, fetchedAt: this.now(), entries: parseModelList(body) };
        this.lists.set(key, { at: this.now(), value });
        this.writeDisk(site, apiKey, value);
        const signature = (list) => list.entries.filter(isChatModel).map((entry) => entry.id).join('\n');
        if (old && signature(old.value) !== signature(value)) this.onChange?.(site.id);
        return value;
      } catch (error) {
        if (error.code === 'AUTH') {
          this.lists.delete(key);
          this.removeDisk(site);
        } else if (old) {
          this.lists.set(key, { at: this.now(), value: old.value, failed: true });
        }
        this.onError?.(site.id, error);
        throw error;
      } finally {
        this.pending.delete(key);
      }
    })();
    task.catch(() => {});
    this.pending.set(key, task);
    return task;
  }

  close() {
    this.closed.abort(new Error('closed'));
  }

  request(site, apiKey, signal) {
    const combined = signal ? AbortSignal.any([signal, this.closed.signal]) : this.closed.signal;
    return {
      apiKey,
      signal: combined,
      headers: { ...site.headers, ...this.headers(site) },
      ...(this.fetchImpl ? { fetchImpl: this.fetchImpl } : {}),
    };
  }

  async imageModels(site, apiKey, { signal } = {}) {
    const { entries } = await this.get(site, apiKey, { signal });
    return { models: entries.filter(isImageModel).map((entry) => ({ id: entry.id, protocol: 'openai_images' })), unread: 0 };
  }
}
