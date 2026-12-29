   
                                                                         
                                                                             
                                                       
   
import { constants } from 'node:fs';
import { open, readdir } from 'node:fs/promises';
import path from 'node:path';
import { IMAGE_FILE, mediaTypeOf } from './images.js';
import { normalizeModelOverride, validModelOverride } from './model-overrides.js';
import { editPicker, isDefaultPicker, isShown, normalizePicker } from './picker.js';
import { parseLogs, summarizeUsage } from './usage.js';
import { consoleLinks } from './sites.js';
import { maskKey, redact } from './util.js';

export const PREFIX = 'modelhub.';

const refuse = (code, message) => Object.assign(new Error(message), { code });
const RANGES = new Set(['7d', '30d', 'all']);

export function createPanel(host) {
  const writable = () => host.settings()?.writable !== false && typeof host.settings()?.mutate === 'function';
  const write = async (ops) => {
    const settings = host.settings();
    if (typeof settings?.mutate !== 'function') throw refuse('READ_ONLY', 'this DSH has no settings service');
    await settings.mutate(host.settingsNs, ops);
  };

   
  let saving = Promise.resolve();
  const inTurn = (task) => {
    const run = saving.then(task);
    saving = run.catch(() => {});
    return run;
  };

  const listed = async (signal, { refresh = false } = {}) => {
    const site = host.site();
    const key = await host.requireKey(site);
    return { site, ...await host.modelsFor(site, key, { signal, force: refresh, awaitPricing: true }) };
  };

  return {
    async keyRef() {
      return { ref: host.site().apiKeyEnv };
    },

    async usable(_payload, signal) {
      const site = host.site();
      return { count: await host.usableCount(site, await host.requireKey(site), { signal }) };
    },

    async account() {
      const site = host.site();
      const key = await host.findKey(site);
      if (key.code === 'MISSING_CREDENTIAL') return { key: { set: false } };
      if (!key.value) return { key: { set: true, problem: key.code } };
      return {
        key: { set: true, masked: maskKey(key.value), source: key.source },
        rev: host.keyRev(site, key.value),
        links: consoleLinks(site),
      };
    },

    async balance(_payload, signal) {
      const site = host.site();
      const key = await host.findKey(site);
      if (!key.value) return { state: 'hidden' };
      const [funds, status] = await Promise.all([
        host.tokenUsage(site, key.value, { signal }),
        host.serverInfo(site, { signal }).catch(() => undefined),
      ]);
      return {
        ...funds,
        ...(status ? { status } : {}),
        rev: host.keyRev(site, key.value),
        links: consoleLinks(site),
      };
    },

    async links() {
      return consoleLinks(host.site());
    },

    async models(payload, signal) {
      const picker = host.picker();
      const { site, items, prices } = await listed(signal, { refresh: payload?.refresh === true });
      const status = await host.serverInfo(site, { signal }).catch(() => undefined);
      const saved = host.modelOverrides?.() ?? {};
      const rows = items.map(({ model, entry, price, cut }) => {
        const discount = price && host.discountFor ? host.discountFor(model.id, price, status) : undefined;
        const override = saved[model.id] ?? {};
        const reasoningLevels = model.thinkingLevelMap
          ? Object.entries(model.thinkingLevelMap).filter(([, value]) => value !== null && value !== undefined).map(([level]) => level)
          : [];
        return {
          id: model.id,
          defaultName: model.name,
          name: picker.names[model.id] ?? '',
          shown: isShown(picker, model.id),
          text: model.input.includes('text'),
          image: model.input.includes('image'),
          contextWindow: model.contextWindow,
          maxTokens: model.maxTokens,
          api: model.api,
          reasoningLevels,
          overrides: override,
          customized: Object.keys(override).length > 0,
          ...(cut ? { outputCut: cut } : {}),
          ...(entry.description ? { description: entry.description } : {}),
          ...(entry.tags ? { tags: entry.tags } : {}),
          ...(entry.vendorName ? { vendorName: entry.vendorName } : {}),
          ...(entry.endpoints ? { endpoints: entry.endpoints } : {}),
          ...(entry.protocols ? { protocols: entry.protocols } : {}),
          ...(price ? { price } : {}),
          ...(discount ? { discount } : {}),
        };
      });
      return {
        models: rows,
        total: rows.length,
        shownCount: rows.filter((row) => row.shown).length,
        untouched: isDefaultPicker(picker) && Object.keys(saved).length === 0,
        pinned: site.models.length,
        writable: writable(),
        pricingEnabled: host.pricingEnabled(),
        pricingFetchedAt: prices?.fetchedAt,
        pricingUnavailable: host.pricingEnabled() && !prices,
        pricingGroup: prices?.group,
        pricingGroupListed: prices?.groupListed,
        ...(status ? { status } : {}),
      };
    },

    async saveModels(payload, signal) {
      const { changes, names, reset, overrides } = payload ?? {};
      const fields = (value, type) => value === undefined
        || (value !== null && typeof value === 'object' && !Array.isArray(value) && Object.values(value).every((entry) => typeof entry === type));
      const validOverrides = overrides === undefined
        || (overrides !== null && typeof overrides === 'object' && !Array.isArray(overrides)
          && Object.keys(overrides).every((id) => id) && Object.values(overrides).every(validModelOverride));
      if (!fields(changes, 'boolean') || !fields(names, 'string') || (reset !== undefined && typeof reset !== 'boolean') || !validOverrides) {
        throw refuse('BAD_REQUEST', 'changes, names, overrides or reset is malformed');
      }
      const edited = changes !== undefined || names !== undefined || overrides !== undefined;
      if (!edited && reset !== true) throw refuse('BAD_REQUEST', 'nothing to change');
      return inTurn(async () => {
        const site = host.site();
        const pickerAt = ['sites', site.id, 'picker'];
        const overridesAt = ['sites', site.id, 'modelOverrides'];
        const ops = [];
        let items;
        if (edited) ({ items } = await listed(signal));
        if (changes !== undefined || names !== undefined) {
          const previous = reset === true ? normalizePicker() : host.picker();
          const next = editPicker(previous, { changes, names }, (items ?? []).map(({ model }) => model.id));
          if (reset === true && isDefaultPicker(next)) ops.push({ op: 'unset', path: pickerAt });
          else ops.push({ op: 'set', path: pickerAt, value: next });
        } else if (reset === true) {
          ops.push({ op: 'unset', path: pickerAt });
        }
        const current = host.modelOverrides?.() ?? {};
        let next = reset === true ? {} : { ...current };
        if (overrides !== undefined && overrides !== null) {
          const known = new Set((items ?? []).map(({ model }) => model.id));
          for (const [id, raw] of Object.entries(overrides)) {
            if (!known.has(id)) throw refuse('BAD_REQUEST', `unknown model: ${id}`);
            const clean = raw === null ? undefined : normalizeModelOverride(raw);
            if (clean) next[id] = clean;
            else delete next[id];
          }
        }
        if (JSON.stringify(current) !== JSON.stringify(next)) {
          if (Object.keys(next).length) ops.push({ op: 'set', path: overridesAt, value: next });
          else ops.push({ op: 'unset', path: overridesAt });
        }
        if (ops.length) await write(ops);
        return {};
      });
    },

    async usage(payload, signal) {
      const range = RANGES.has(payload?.range) ? payload.range : '7d';
      const site = host.site();
      const key = await host.requireKey(site);
      const [logs, status] = await Promise.all([
        host.logs(site, key, { signal }),
        host.serverInfo(site, { signal }).catch(() => undefined),
      ]);
      const summary = summarizeUsage(parseLogs(logs), { range, now: Date.now() });
      return { enabled: true, ...summary, ...(status ? { status } : {}) };
    },

    async image(_payload, signal) {
      const { enabled, model } = host.imageTool();
      const base = { available: host.toolsAvailable(), enabled, model: model ?? '', dir: host.imagesDir, writable: writable() };
      if (!base.available) return { ...base, models: [] };
      const site = host.site();
      try {
        const { models } = await host.imageModels(site, await host.requireKey(site), { signal });
        const ids = models.map((entry) => entry.id);
        return {
          ...base,
          models: ids,
          defaultModel: ids[0] ?? model,
          ...(model && ids.length && !ids.includes(model) ? { missing: true } : {}),
        };
      } catch (error) {
        return { ...base, models: [], problem: { code: String(error?.code ?? 'FAILED'), message: redact(error?.message ?? error) } };
      }
    },

    async imageHistory(payload) {
      let files;
      try {
        files = await readdir(host.imagesDir, { withFileTypes: true });
      } catch (error) {
        if (error.code === 'ENOENT') return { files: [], total: 0 };
        throw refuse('READ_FAILED', 'Could not list saved images');
      }
      const names = files.filter((file) => file.isFile() && IMAGE_FILE.test(file.name)).map((file) => file.name).sort().reverse();
      const start = Number.isSafeInteger(payload?.offset) && payload.offset > 0 ? payload.offset : 0;
      return { files: names.slice(start, start + 12), total: names.length };
    },

    async saveImage(payload) {
      const enabled = payload?.enabled === true;
      const model = typeof payload?.model === 'string' ? payload.model.trim() : '';
      if (enabled && !model) throw refuse('BAD_REQUEST', 'choose an image model first');
      await write([{ op: 'set', path: ['imageTool'], value: { enabled, ...(model ? { model } : {}) } }]);
      return {};
    },

    async diagnose(_payload, signal) {
      return host.diagnose(host.site(), { signal });
    },
  };
}

 
function callRoute(name, handle, lifetime) {
  const method = `${PREFIX}${name}`;
  return {
    path: `/api/${method}`,
    methods: ['POST'],
    requestBody: 'buffered',
    async fetch(request) {
      const contentType = request.headers.get('content-type') ?? '';
      if (!contentType.toLowerCase().startsWith('application/json')) return new Response('expected JSON', { status: 415 });
      let body;
      try {
        body = await request.json();
      } catch {
        return new Response('expected JSON', { status: 400 });
      }
      if (!body || body.type !== 'client-request' || typeof body.rpcId !== 'string' || body.method !== method) return new Response('invalid envelope', { status: 400 });
      const signal = lifetime ? AbortSignal.any([request.signal, lifetime].filter(Boolean)) : request.signal;
      try {
        const value = await handle(body.payload, signal);
        return Response.json({ type: 'server-response', rpcId: body.rpcId, result: { ok: true, value } });
      } catch (error) {
        const code = `modelhub/${error?.code ?? 'FAILED'}`;
        const message = redact(error?.message ?? error);
        return Response.json({ type: 'server-response', rpcId: body.rpcId, result: { ok: false, error: { code, message, details: {} } } });
      }
    },
  };
}

function imageRoute(dir) {
  const missing = () => new Response('not found', { status: 404, headers: { 'x-content-type-options': 'nosniff', 'cache-control': 'private, no-store' } });
  return {
    path: `/api/${PREFIX}file`,
    methods: ['GET'],
    requestBody: 'buffered',
    async fetch(request) {
      let name;
      try {
        name = new URL(request.url).searchParams.get('name') ?? '';
      } catch {
        return missing();
      }
      if (!IMAGE_FILE.test(name)) return missing();
      let handle;
      try {
        handle = await open(path.join(dir, name), constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
        const info = await handle.stat();
        if (!info.isFile()) return missing();
        const data = await handle.readFile();
        return new Response(data, {
          headers: {
            'x-content-type-options': 'nosniff',
            'content-type': mediaTypeOf(name),
            'cache-control': 'private, max-age=31536000, immutable',
          },
        });
      } catch {
        return missing();
      } finally {
        await handle?.close();
      }
    },
  };
}

export function panelRoutes(panel, imagesDir, lifetime) {
  return [...Object.entries(panel).map(([name, handle]) => callRoute(name, handle, lifetime)), imageRoute(imagesDir)];
}
