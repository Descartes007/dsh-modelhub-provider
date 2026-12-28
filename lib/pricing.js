   
                                                                           
                                                             
  
                                                                       
                                                                              
                                                                          
   
import { fetchJson, raceAbort } from './util.js';
import { protocolsOfEndpoints } from './catalog.js';

export const PRICES_TTL_MS = 10 * 60 * 1000;

const positiveInt = (value) => (Number.isInteger(value) && value > 0 ? value : undefined);
const finite = (value) => {
  if (value === null || value === undefined || value === '') return undefined;
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(number) ? number : undefined;
};
const stringList = (value) => (Array.isArray(value) ? value.filter((item) => typeof item === 'string' && item) : undefined);

   
                                                                          
                                                                              
                                     
   
function tierBodies(expr) {
  const found = new Map();
  const marker = 'tier(';
  let at = 0;
  while ((at = expr.indexOf(marker, at)) >= 0) {
    const start = at + marker.length;
    let depth = 1;
    let quote;
    let i = start;
    while (i < expr.length && depth > 0) {
      const ch = expr[i];
      if (quote) {
        if (ch === '\\') {
          i += 2;
          continue;
        }
        if (ch === quote) quote = undefined;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '(') {
        depth += 1;
      } else if (ch === ')') {
        depth -= 1;
      }
      i += 1;
    }
    if (depth !== 0) break;
    const inside = expr.slice(start, i - 1);
    const parsed = /^\s*(?:"([^"]+)"|'([^']+)')\s*,\s*([\s\S]*)$/.exec(inside);
    if (parsed) found.set(parsed[1] ?? parsed[2], parsed[3]);
    at = i;
  }
  return found;
}

   
                                                                           
                                                                            
                                                                              
                                                                               
                                                                                
   
export function ratesFromBillingExpr(expr, multiplier = 1) {
  const bodies = tierBodies(String(expr ?? ''));
  const body = ['base', 'standard', 'off_peak'].map((name) => bodies.get(name)).find((value) => value !== undefined);
  if (body === undefined) return undefined;
  const coefficient = (name) => {
    const match = new RegExp(`(?:^|[+\\-\\s(])${name}\\s*\\*\\s*([0-9]+(?:\\.[0-9]+)?)`).exec(body);
    return match ? Number(match[1]) : undefined;
  };
  const input = coefficient('p');
  const output = coefficient('c');
  if (!Number.isFinite(input) || !Number.isFinite(output)) return undefined;
  const cacheRead = coefficient('cr');
  const cacheWrite = coefficient('cc');
  return {
    input: input * multiplier,
    output: output * multiplier,
    cacheRead: (Number.isFinite(cacheRead) ? cacheRead : input) * multiplier,
    cacheWrite: (Number.isFinite(cacheWrite) ? cacheWrite : input) * multiplier,
  };
}

   
                                                           
                                                                                
                                                                              
                                        
   
export function parsePricing(body, { group = 'default', now = Date.now } = {}) {
  const data = Array.isArray(body?.data) ? body.data : [];
  const vendors = new Map((Array.isArray(body?.vendors) ? body.vendors : []).map((vendor) => [vendor.id, vendor]));
  const groupRatios = body?.group_ratio && typeof body.group_ratio === 'object' ? body.group_ratio : {};
  const listedRatio = finite(groupRatios[group]);
  const multiplier = listedRatio ?? 1;
  const prices = {};
  const meta = {};
  const unpriced = [];
  for (const item of data) {
    const id = typeof item?.model_name === 'string' && item.model_name.trim()
      ? item.model_name.trim()
      : typeof item?.id === 'string' ? item.id.trim() : '';
    if (!id) continue;
    const endpoints = stringList(item.supported_endpoint_types);
    const protocols = endpoints ? protocolsOfEndpoints(endpoints) : undefined;
    const vendor = vendors.get(item.vendor_id);
    meta[id] = {
      ...(typeof item.description === 'string' && item.description ? { description: item.description } : {}),
      ...(typeof item.tags === 'string' && item.tags ? { tags: item.tags } : {}),
      ...(typeof item.icon === 'string' && item.icon ? { icon: item.icon } : {}),
      ...(typeof item.owner_by === 'string' && item.owner_by ? { ownedBy: item.owner_by } : {}),
      ...(typeof vendor?.name === 'string' && vendor.name ? { vendorName: vendor.name } : {}),
      ...(endpoints ? { endpoints, protocols } : {}),
      ...(positiveInt(item.context_length ?? item.context_window) ? { contextWindow: positiveInt(item.context_length ?? item.context_window) } : {}),
      ...(positiveInt(item.max_output_tokens ?? item.max_tokens) ? { maxTokens: positiveInt(item.max_output_tokens ?? item.max_tokens) } : {}),
      ...(stringList(item.input_modalities) ? { input: stringList(item.input_modalities).filter((m) => m === 'text' || m === 'image') } : {}),
    };
    let price;
    if (item.billing_mode === 'tiered_expr' && typeof item.billing_expr === 'string') {
      price = ratesFromBillingExpr(item.billing_expr, multiplier);
    }
    if (!price && Number(item.quota_type) === 1) {
      const perCall = finite(item.model_price);
      if (perCall !== undefined && perCall >= 0) price = { perCall: perCall * multiplier, input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
    } else if (!price) {
      const base = finite(item.model_ratio);
      if (base !== undefined && base >= 0) {
        const input = base * 2 * multiplier;
        const completion = finite(item.completion_ratio) ?? 1;
        const cacheReadRatio = finite(item.cache_ratio);
        const cacheWriteRatio = finite(item.create_cache_ratio ?? item.cache_write_ratio);
        price = {
          input,
          output: input * completion,
          cacheRead: cacheReadRatio !== undefined ? input * cacheReadRatio : input,
          cacheWrite: cacheWriteRatio !== undefined ? input * cacheWriteRatio : input,
        };
      }
    }
    if (price) prices[id] = price;
    else unpriced.push(id);
  }
  return {
    prices,
    unpriced,
    meta,
    fetchedAt: now(),
    group,
    groupRatio: multiplier,
    groupListed: listedRatio !== undefined,
    groupRatios,
    usableGroup: body?.usable_group && typeof body.usable_group === 'object' ? body.usable_group : {},
    version: typeof body?.pricing_version === 'string' ? body.pricing_version : undefined,
    currency: 'USD',
  };
}

 
export function piCost(price) {
  if (!price || price.perCall !== undefined) return { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
  return {
    input: Number.isFinite(price.input) ? price.input : 0,
    output: Number.isFinite(price.output) ? price.output : 0,
    cacheRead: Number.isFinite(price.cacheRead) ? price.cacheRead : 0,
    cacheWrite: Number.isFinite(price.cacheWrite) ? price.cacheWrite : 0,
  };
}

export class Pricing {
  constructor({ ttlMs = PRICES_TTL_MS, group = 'default', fetchImpl, now = Date.now, headers = () => ({}), onError, onUpdate } = {}) {
    this.ttlMs = ttlMs;
    this.group = group || 'default';
    this.fetchImpl = fetchImpl;
    this.now = now;
    this.headers = headers;
    this.onError = onError;
    this.onUpdate = onUpdate;
    this.tables = new Map();
    this.inflight = new Map();
    this.closing = new AbortController();
  }

  keyOf(site) {
    return `${site.id}|${site.baseURL}|${this.group}`;
  }

  setGroup(group) {
    const next = group || 'default';
    if (this.group === next) return false;
    this.group = next;
    return true;
  }

  invalidate() {
    this.tables.clear();
  }

   
  peek(site) {
    return this.tables.get(this.keyOf(site))?.value;
  }

  async settled() {
    await Promise.allSettled([...this.inflight.values()]);
  }

  async get(site, { signal, force = false } = {}) {
    signal?.throwIfAborted();
    this.closing.signal.throwIfAborted();
    const key = this.keyOf(site);
    const hit = this.tables.get(key);
    if (hit && !force) {
      if (this.now() - hit.at >= (hit.failed ? 60_000 : this.ttlMs) && !this.closing.signal.aborted) {
        this.refresh(site, key).catch(() => {});
      }
      return hit.value;
    }
    return raceAbort(this.refresh(site, key), signal);
  }

  refresh(site, key) {
    const running = this.inflight.get(key);
    if (running) return running;
    const task = (async () => {
      const hit = this.tables.get(key);
      try {
        const body = await fetchJson(`${site.baseURL}/api/pricing`, {
          signal: this.closing.signal,
          headers: { ...site.headers, ...this.headers(site) },
          ...(this.fetchImpl ? { fetchImpl: this.fetchImpl } : {}),
        });
        const value = parsePricing(body, { group: this.group, now: this.now });
        const changed = !hit || JSON.stringify(hit.value.prices) !== JSON.stringify(value.prices)
          || JSON.stringify(hit.value.meta) !== JSON.stringify(value.meta);
        this.tables.set(key, { at: this.now(), value });
        if (changed) this.onUpdate?.(site.id);
        return value;
      } catch (error) {
        if (hit) this.tables.set(key, { at: this.now(), value: hit.value, failed: true });
        this.onError?.(site.id, error);
        throw error;
      } finally {
        this.inflight.delete(key);
      }
    })();
    task.catch(() => {});
    this.inflight.set(key, task);
    return task;
  }

  close() {
    this.closing.abort(new Error('closed'));
  }
}
