import { fetchJson, redact } from './util.js';
import { isChatModel } from './catalog.js';
import { isShown } from './picker.js';

function versionParts(version) {
  const [main, ...suffix] = String(version).replace(/\+.*$/, '').split('-');
  return { main: main.split('.').map(Number), suffix: suffix.length ? suffix.join('-').split('.') : undefined };
}

export function compareVersions(a, b) {
  const left = versionParts(a);
  const right = versionParts(b);
  for (let index = 0; index < 3; index += 1) {
    const diff = (left.main[index] ?? 0) - (right.main[index] ?? 0);
    if (diff !== 0) return diff;
  }
  if (!left.suffix || !right.suffix) return (left.suffix ? -1 : 0) + (right.suffix ? 1 : 0);
  const length = Math.max(left.suffix.length, right.suffix.length);
  for (let index = 0; index < length; index += 1) {
    const x = left.suffix[index];
    const y = right.suffix[index];
    if (x === y) continue;
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    const xNumber = /^\d+$/.test(x);
    const yNumber = /^\d+$/.test(y);
    if (xNumber && yNumber) return Number(x) - Number(y);
    if (xNumber !== yNumber) return xNumber ? -1 : 1;
    return x < y ? -1 : 1;
  }
  return 0;
}

const comparator = { '>=': (n) => n >= 0, '>': (n) => n > 0, '<=': (n) => n <= 0, '<': (n) => n < 0 };

export function inRange(version, range) {
  return range.split('||').some((branch) => branch.trim().split(/\s+/).every((clause) => {
    const parsed = /^(>=|<=|>|<)(.+)$/.exec(clause);
    return Boolean(parsed) && comparator[parsed[1]](compareVersions(version, parsed[2]));
  }));
}

export function rangeBounds(range) {
  const branches = range.split('||');
  return {
    from: />=(\S+)/.exec(branches[0])?.[1] ?? '?',
    below: (/<(\S+)/.exec(branches.at(-1))?.[1] ?? '?').replace(/-0$/, ''),
  };
}

function originOf(url) {
  try {
    return new URL(url).origin;
  } catch {
    return 'invalid address';
  }
}

export async function diagnose({ site, key, catalog, picker, pricing, pricingEnabled = true, imageTool, versions, range, signal, now = Date.now }) {
  const checks = [];
  const record = (id, status, code, data = {}) => checks.push({ id, status, code, data });
  const clean = (value) => {
    let text = redact(value, key.value);
    for (const header of Object.values(site.headers ?? {})) {
      if (String(header).length >= 4) text = text.split(String(header)).join('<redacted>');
    }
    return text.split(site.baseURL).join(originOf(site.baseURL));
  };
  const started = now();

  const bounds = rangeBounds(range);
  const supported = Boolean(versions.dsh) && inRange(versions.dsh, range);
  record('dsh', !versions.dsh ? 'warn' : supported ? 'ok' : 'fail', !versions.dsh ? 'UNKNOWN' : supported ? 'OK' : 'UNSUPPORTED', { version: versions.dsh, ...bounds });

  let siteError;
  const probeStart = now();
  try {
    await fetchJson(`${site.baseURL}/api/status`, { signal, headers: site.headers });
  } catch (error) {
    siteError = error;
  }
  record('site', siteError ? 'fail' : 'ok', siteError ? siteError.code ?? 'HTTP' : 'OK', {
    origin: originOf(site.baseURL),
    ms: now() - probeStart,
    ...(siteError ? { status: siteError.status, message: clean(siteError.message) } : {}),
  });

  let entries;
  let modelError;
  if (key.value) {
    try {
      ({ entries } = await catalog.get(site, key.value, { signal, force: true }));
    } catch (error) {
      modelError = error;
    }
  }
  if (!key.value) record('key', 'fail', key.code ?? 'MISSING_CREDENTIAL');
  else if (modelError?.code === 'AUTH') record('key', 'fail', 'REJECTED', { status: modelError.status, source: key.source });
  else if (modelError) record('key', 'skip', 'UNVERIFIED', { source: key.source });
  else record('key', 'ok', 'OK', { source: key.source });

  if (!key.value || modelError) {
    record('models', 'skip', 'NEEDS_KEY');
  } else {
    const chat = entries.filter(isChatModel);
    const listed = new Set(entries.map((entry) => entry.id));
    const offered = site.models.length ? site.models.map((model) => model.id) : chat.map((entry) => entry.id);
    const shown = offered.filter((id) => isShown(picker, id));
    const missing = site.models.map((model) => model.id).filter((id) => !listed.has(id));
    const data = { listed: entries.length, chat: chat.length, shown: shown.length, pinned: site.models.length, missing };
    if (!offered.length) record('models', 'fail', 'NONE', data);
    else if (!shown.length) record('models', 'warn', 'ALL_HIDDEN', data);
    else if (missing.length) record('models', 'warn', 'PINNED_MISSING', data);
    else record('models', 'ok', 'OK', data);
    if (!chat.length) record('protocols', 'skip', 'NEEDS_MODELS');
    else {
      const count = (api) => chat.filter((entry) => entry.protocols?.includes(api)).length;
      const data = {
        chatCompletions: count('openai-completions'),
        messages: count('anthropic-messages'),
        responses: count('openai-responses'),
        gemini: count('google-generative-ai'),
        unknown: chat.filter((entry) => !entry.protocols).length,
      };
      record('protocols', data.unknown ? 'warn' : 'ok', data.unknown ? 'SOME_UNKNOWN' : 'OK', data);
    }
  }

  if (!pricingEnabled) record('pricing', 'off', 'OFF');
  else {
    try {
      const table = pricing?.get ? await pricing.get(site, { signal, force: true }) : await publicPricing(site, signal);
      record('pricing', 'ok', 'OK', { models: Object.keys(table?.prices ?? {}).length, group: table?.group, groupListed: table?.groupListed });
    } catch (error) {
      record('pricing', 'warn', 'UNAVAILABLE', { code: error?.code, ...(Number.isInteger(error?.status) ? { status: error.status } : {}) });
    }
  }

  if (imageTool.available) {
    if (!imageTool.enabled) record('image', 'off', 'OFF');
    else if (!imageTool.model) record('image', 'warn', 'NO_MODEL');
    else if (!key.value || modelError) record('image', 'skip', 'NEEDS_KEY', { model: imageTool.model });
    else {
      try {
        const { models } = await catalog.imageModels(site, key.value, { signal });
        if (!models.length) record('image', 'warn', 'NO_IMAGE_MODELS', { model: imageTool.model });
        else {
          const found = models.some((model) => model.id === imageTool.model);
          record('image', found ? 'ok' : 'fail', found ? 'OK' : 'MODEL_GONE', { model: imageTool.model });
        }
      } catch (error) {
        record('image', 'fail', 'UNREADABLE', { model: imageTool.model, message: clean(error.message) });
      }
    }
  }
  return { checks, text: clean(report(site, versions, checks, started)) };
}

async function publicPricing(site, signal) {
  const body = await fetchJson(`${site.baseURL}/api/pricing`, { signal, headers: site.headers });
  if (body?.success === false) throw Object.assign(new Error(String(body?.message ?? 'pricing unavailable')), { code: 'API_REJECTED' });
  const data = Array.isArray(body?.data) ? body.data : [];
  return { prices: Object.fromEntries(data.map((item) => [item?.model_name, item])) };
}

function report(site, versions, checks, started) {
  const lines = [
    'ModelHub plugin self-check',
    `time: ${new Date(started).toISOString()}`,
    `plugin: ${versions.plugin}`,
    `dsh: ${versions.dsh ?? 'unknown'}`,
    `node: ${versions.node}`,
    `platform: ${versions.platform}`,
    `custom headers: ${Object.keys(site.headers ?? {}).length}`,
  ];
  for (const check of checks) {
    const fields = Object.entries(check.data)
      .filter(([, value]) => value !== undefined && !(Array.isArray(value) && value.length === 0))
      .map(([name, value]) => `${name}=${Array.isArray(value) ? `${value.slice(0, 10).join(',')}${value.length > 10 ? `,+${value.length - 10}` : ''}` : value}`);
    lines.push(`[${check.status}] ${check.id} ${check.code}${fields.length ? ` ${fields.join(' ')}` : ''}`);
  }
  return lines.join('\n');
}
