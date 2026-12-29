import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import nodePath from 'node:path';
import { SiteError, fetchJson, redact } from './util.js';

export const MAX_IMAGES = 4;
export const DEFAULT_IMAGE_MODEL = 'gpt-image-2';
const MAX_RESPONSE = 128 * 1024 * 1024;
const MAX_IMAGE = 40 * 1024 * 1024;
const TIMEOUT = 600_000;
const EXT_BY_TYPE = { png: 'png', jpeg: 'jpg', webp: 'webp', gif: 'gif' };
const TYPE_BY_EXT = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif' };

export const IMAGE_FILE = /^modelhub-\d{8}-\d{6}-[0-9a-f]{6}-\d\.(png|jpg|webp|gif)$/;
export const mediaTypeOf = (name) => TYPE_BY_EXT[name.slice(name.lastIndexOf('.') + 1)];

export function imageRequest(model, args) {
  const body = { model, prompt: args.prompt };
  if (args.n > 1) body.n = args.n;
  if (args.size) body.size = args.size;
  if (args.quality) body.quality = args.quality;
  return body;
}

const u16be = (buf, at) => buf.readUInt16BE(at);
const u32be = (buf, at) => buf.readUInt32BE(at);

function jpegDimensions(buf) {
  let at = 2;
  while (at + 9 < buf.length && buf[at] === 0xff) {
    let marker = buf[at + 1];
    if (marker === 0xff) {
      at += 1;
      continue;
    }
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { width: u16be(buf, at + 7), height: u16be(buf, at + 5) };
    }
    at += 2 + u16be(buf, at + 2);
  }
  return {};
}

function webpDimensions(buf) {
  if (buf.length < 30) return {};
  const kind = buf.toString('ascii', 12, 16);
  if (kind === 'VP8X') return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
  if (kind === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  if (kind === 'VP8 ') return { width: u16be(buf, 26) & 0x3fff, height: u16be(buf, 28) & 0x3fff };
  return {};
}

export function sniffImage(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return undefined;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { mediaType: 'image/png', ext: 'png', width: u32be(buf, 16), height: u32be(buf, 20) };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mediaType: 'image/jpeg', ext: 'jpg', ...jpegDimensions(buf) };
  }
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    return { mediaType: 'image/webp', ext: 'webp', ...webpDimensions(buf) };
  }
  if (buf.toString('ascii', 0, 4) === 'GIF8') {
    return { mediaType: 'image/gif', ext: 'gif', width: u16be(buf, 6), height: u16be(buf, 8) };
  }
  return undefined;
}

async function fetchImage(url, site, signal, fetchImpl) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error('the result URL is invalid');
  }
  const local = parsed.origin === new URL(site.baseURL).origin;
  if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && local)) throw new Error('the result URL must use HTTPS or the gateway origin');
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetchImpl(parsed, { signal: AbortSignal.any([signal, AbortSignal.timeout(60_000)].filter(Boolean)) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      if (Number(response.headers.get('content-length')) > MAX_IMAGE) throw new Error('the image is too large');
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      if (signal?.aborted) throw signal.reason;
      if (attempt === 2) throw new Error(/^(HTTP \d+|the image)/.test(error?.message ?? '') ? error.message : 'network error');
    }
  }
  throw new Error('network error');
}

export async function generateImages({ site, apiKey, headers = {}, model, body, signal, fetchImpl }) {
  let payload;
  try {
    payload = await fetchJson(`${site.baseURL}/v1/images/generations`, {
      apiKey,
      headers: { ...site.headers, ...headers },
      signal,
      body,
      timeoutMs: TIMEOUT,
      maxBytes: MAX_RESPONSE,
      ...(fetchImpl ? { fetchImpl } : {}),
    });
  } catch (error) {
    if (signal?.aborted) throw signal.reason;
    throw error;
  }
  const images = [];
  const problems = [];
  const list = Array.isArray(payload?.data) ? payload.data : [];
  for (const item of list) {
    try {
      if (item?.error) throw new Error(redact(item.error.message ?? 'image error', apiKey));
      let bytes;
      if (typeof item?.b64_json === 'string' && item.b64_json) bytes = Buffer.from(item.b64_json, 'base64');
      else if (typeof item?.url === 'string') bytes = await fetchImage(item.url, site, signal, fetchImpl ?? fetch);
      if (!bytes) throw new Error('no image data in result');
      if (bytes.length > MAX_IMAGE) throw new Error('the image is too large');
      const info = sniffImage(bytes);
      if (!info) throw new Error('unsupported image format');
      images.push({ data: bytes, ...info, width: info.width ?? item.width, height: info.height ?? item.height });
    } catch (error) {
      if (signal?.aborted) throw signal.reason;
      problems.push(error.message);
    }
  }
  if (!images.length) throw new SiteError(`ModelHub returned no usable image (${problems[0] ?? 'empty list'})`, 'NO_IMAGE');
  return { images, problems };
}

export async function saveImages(dir, images, now = new Date()) {
  await mkdir(dir, { recursive: true });
  const pad = (value, width = 2) => String(value).padStart(width, '0');
  const date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const batch = randomBytes(3).toString('hex');
  const result = [];
  for (let index = 0; index < images.length; index += 1) {
    const image = images[index];
    const filename = `modelhub-${date}-${time}-${batch}-${index + 1}.${image.ext ?? EXT_BY_TYPE[image.mediaType?.split('/')[1]] ?? image.ext}`;
    const target = nodePath.join(dir, filename);
    await writeFile(target, image.data, { flag: 'wx', mode: 0o600 });
    result.push({
      path: target,
      mediaType: image.mediaType,
      bytes: image.data.length,
      ...(image.width && image.height ? { width: image.width, height: image.height } : {}),
    });
  }
  return result;
}
