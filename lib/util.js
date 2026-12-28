export function siteRoot(baseURL) {
  let value = String(baseURL ?? '').trim();
  while (value.endsWith('/')) value = value.slice(0, -1);
  return value.replace(/\/v\d+$/, '');
}

export function baseUrlFor(baseURL, api) {
  const root = siteRoot(baseURL);
  return api === 'anthropic-messages' || api === 'google-generative-ai' ? root : `${root}/v1`;
}

export function redact(text, secret) {
  let value = String(text ?? '');
  if (secret) value = value.split(secret).join('<redacted>');
  return value.replace(/sk-[A-Za-z0-9_-]{8,}/g, 'sk-<redacted>');
}

export function maskKey(secret) {
  const value = String(secret ?? '').trim();
  if (!value) return '';
  if (value.length < 12) return '…';
  return `${value.slice(0, value.startsWith('sk-') ? 6 : 4)}…${value.slice(-4)}`;
}

export function fingerprint(secret) {
  let hash = 0x811c9dc5;
  for (const char of String(secret ?? '')) {
    hash ^= char.codePointAt(0);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

export function normalizeApiKey(raw) {
  const value = String(raw ?? '').trim();
  if (!value) return { ok: false, reason: 'empty' };
  if (!/^[\x21-\x7e]+$/.test(value)) return { ok: false, reason: 'illegalCharacters' };
  return { ok: true, value };
}

export function raceAbort(promise, signal) {
  if (!signal) return promise;
  promise.catch(() => {});
  if (signal.aborted) return Promise.reject(signal.reason);
  return new Promise((resolve, reject) => {
    const abort = () => reject(signal.reason);
    signal.addEventListener('abort', abort, { once: true });
    promise.then(
      (value) => {
        signal.removeEventListener('abort', abort);
        resolve(value);
      },
      (error) => {
        signal.removeEventListener('abort', abort);
        reject(error);
      },
    );
  });
}

export class SiteError extends Error {
  constructor(message, code, details = {}) {
    super(message);
    this.name = 'SiteError';
    this.code = code;
    Object.assign(this, details);
  }
}

export async function readCapped(response, maxBytes, tooLarge) {
  if (!response.body || typeof response.body.getReader !== 'function') {
    const text = await response.text();
    if (Buffer.byteLength(text) > maxBytes) throw tooLarge();
    return text;
  }
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      reader.cancel().catch(() => {});
      throw tooLarge();
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks.map((chunk) => Buffer.from(chunk.buffer, chunk.byteOffset, chunk.byteLength))).toString('utf8');
}

function retryDelay(value, now = Date.now()) {
  const text = String(value ?? '').trim();
  if (/^\d+$/.test(text)) return Number(text) * 1000;
  const at = /^[A-Z][a-z]+,? .*\d/.test(text) ? Date.parse(text) : NaN;
  return Number.isFinite(at) ? Math.max(0, at - now) : undefined;
}

function cleanDetails(details) {
  if (!Array.isArray(details)) return [];
  return details
    .filter((item) => item && typeof item.param === 'string')
    .map((item) => ({
      param: item.param,
      ...(typeof item.code === 'string' || typeof item.code === 'number' || typeof item.code === 'boolean' ? { code: item.code } : {}),
      ...(typeof item.reason === 'string' || typeof item.reason === 'number' || typeof item.reason === 'boolean' ? { reason: item.reason } : {}),
      ...(Array.isArray(item.allowed) ? { allowed: item.allowed.filter((entry) => ['string', 'number', 'boolean'].includes(typeof entry)) } : {}),
    }));
}

export async function fetchJson(url, options = {}) {
  const {
    apiKey,
    headers = {},
    timeoutMs = 15_000,
    signal,
    maxBytes = 8 * 1024 * 1024,
    fetchImpl = fetch,
    body,
    method,
  } = options;
  const clean = (value) => redact(value, apiKey);
  const timeout = AbortSignal.timeout(timeoutMs);
  const combined = signal ? AbortSignal.any([timeout, signal]) : timeout;
  const requestMethod = method ?? (body === undefined ? 'GET' : 'POST');
  const requestHeaders = {
    accept: 'application/json',
    ...(body === undefined ? {} : { 'content-type': 'application/json' }),
    ...(apiKey ? { authorization: `Bearer ${apiKey}` } : {}),
    ...headers,
  };
  let response;
  try {
    response = await fetchImpl(url, {
      method: requestMethod,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      headers: requestHeaders,
      redirect: 'manual',
      signal: combined,
    });
  } catch (error) {
    const timeoutFailure = error?.name === 'TimeoutError';
    throw new SiteError(clean(`${url} ${timeoutFailure ? 'timed out' : `could not be reached: ${error?.message ?? error}`}`), timeoutFailure ? 'TIMEOUT' : 'UNREACHABLE');
  }
  if (response.status >= 300 && response.status < 400) {
    throw new SiteError(clean(`${url} redirected to ${response.headers.get('location') || 'another address'}`), 'REDIRECT', { status: response.status });
  }
  let text;
  try {
    text = await readCapped(response, maxBytes, () => new SiteError(`response from ${url} exceeds ${maxBytes} bytes`, 'TOO_LARGE', { status: response.status }));
  } catch (error) {
    if (error instanceof SiteError) throw error;
    const timeoutFailure = error?.name === 'TimeoutError';
    throw new SiteError(clean(`${url} ${timeoutFailure ? 'timed out' : `connection failed: ${error?.message ?? error}`}`), timeoutFailure ? 'TIMEOUT' : 'UNREACHABLE', { status: response.status });
  }
  let parsed;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = undefined;
    }
  }
  if (!response.ok) {
    const message = [parsed?.error?.message, parsed?.message].find((value) => typeof value === 'string') ?? text.slice(0, 300);
    const code = response.status === 401 || response.status === 403 ? 'AUTH' : response.status === 429 ? 'RATE_LIMIT' : response.status >= 500 ? 'SERVER' : 'HTTP';
    const wait = retryDelay(response.headers?.get?.('retry-after'));
    const details = cleanDetails(parsed?.error?.details);
    throw new SiteError(clean(`HTTP ${response.status} from ${url}: ${message}`), code, {
      status: response.status,
      ...(wait === undefined ? {} : { retryAfterMs: wait }),
      ...(details.length ? { details: JSON.parse(clean(JSON.stringify(details))) } : {}),
    });
  }
  if (parsed === undefined) throw new SiteError(`${url} did not return JSON`, 'BAD_RESPONSE', { status: response.status });
  return parsed;
}

export function unwrapApi(json, { codeField = false, url = 'ModelHub' } = {}) {
  if (json && typeof json === 'object') {
    if (json.success === false || (codeField && json.code === false)) {
      const message = [json.message, json.error?.message].find((value) => typeof value === 'string' && value) ?? `${url} rejected the request`;
      throw new SiteError(redact(message), 'API_REJECTED');
    }
    if ('data' in json) return json.data;
  }
  return json;
}
