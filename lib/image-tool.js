import { MAX_IMAGES } from './images.js';

export const IMAGE_TOOL = 'modelhub_generate_image';

const PROPS = {
  prompt: { type: 'string', description: 'What the image should show: subject, style, composition and any text.' },
  n: { type: 'integer', description: `Number of images, 1 to ${MAX_IMAGES}. Each image is charged. Default 1.` },
  size: { type: 'string', description: 'Pixel dimensions such as 1024x1024, or the model default when omitted.' },
  quality: { type: 'string', description: 'Quality level such as low, medium or high, or the model default.' },
};

const PARAMETERS = { type: 'object', additionalProperties: false, required: ['prompt'], properties: PROPS };

export function parseImageArgs(raw) {
  const input = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  for (const key of Object.keys(input)) {
    if (!(key in PROPS)) throw new Error(`unknown argument ${key}`);
  }
  const parsed = {};
  for (const key of Object.keys(PROPS)) {
    const value = input[key];
    if (value === undefined || value === null || value === '') continue;
    if (key === 'n') {
      if (!Number.isInteger(value) || value < 1 || value > MAX_IMAGES) throw new Error(`n must be an integer from 1 to ${MAX_IMAGES}`);
      parsed.n = value;
    } else {
      if (typeof value !== 'string') throw new Error(`${key} must be text`);
      const trimmed = value.trim();
      if (trimmed) parsed[key] = trimmed;
    }
  }
  if (!parsed.prompt) throw new Error('prompt is required');
  return parsed;
}

export function renderImageResult(result) {
  const lines = [`Generated ${result.images.length} image(s) with ${result.model}:`];
  for (const image of result.images) {
    const dims = image.width ? `${image.width}x${image.height}, ` : '';
    const bytes = image.bytes < 1024 * 1024 ? `${Math.max(1, Math.round(image.bytes / 1024))} KB` : `${(image.bytes / 1024 / 1024).toFixed(1)} MB`;
    lines.push(`- ${image.path} (${dims}${bytes})`);
  }
  if (result.problems?.length) lines.push(`${result.problems.length} more could not be saved: ${result.problems[0]}`);
  lines.push('The files are saved on this machine. The Images tab lists them. Do not embed them in Markdown; you cannot see them, so do not describe unknown details.');
  return lines.join('\n');
}

export function explainImageError(error, { model } = {}) {
  if (error?.status === 402) return 'ModelHub refused the charge for this image (HTTP 402). Nothing was generated. Check balance and key quota in the console.';
  if (Array.isArray(error?.details) && error.details.length) {
    const reason = error.details.map((item) => `${item.param}: ${item.reason ?? item.code}${item.allowed ? ` (allowed: ${item.allowed.join(', ')})` : ''}`).join('; ');
    return `ModelHub rejected the parameters. ${reason}`;
  }
  if (error?.code === 'AUTH') {
    return error.status === 403
      ? `This key cannot use "${model}". Allow it in the console or choose another image model.`
      : 'ModelHub rejected the key. Replace it on the plugin page.';
  }
  if (error?.code === 'RATE_LIMIT') return 'ModelHub is rate limiting requests. Wait before trying again.';
  if (error?.code === 'TIMEOUT' || error?.code === 'UNREACHABLE') {
    return 'The connection ended before an answer arrived. The image may still have been generated and charged. Ask the user before retrying.';
  }
  if (error?.code === 'NO_IMAGE') return `${error.message}. The request may have been charged; ask before retrying.`;
  if (error?.status === 504) return 'ModelHub timed out waiting for the image model. The image may have been charged; ask before retrying.';
  return `ModelHub could not generate the image: ${error?.message ?? error}`;
}

export function imageTool({ model, run }) {
  return {
    name: IMAGE_TOOL,
    description: `Generate images with ${model} on the user's ModelHub account. Every call costs money; use it only when the user asks for an image, once per request, and never retry a success automatically. Returns saved file paths.`,
    parameters: PARAMETERS,
    output: {
      schema: {
        type: 'object',
        required: ['model', 'images'],
        properties: {
          model: { type: 'string' },
          images: {
            type: 'array',
            items: {
              type: 'object',
              required: ['path', 'mediaType', 'bytes'],
              properties: { path: { type: 'string' }, mediaType: { type: 'string' }, bytes: { type: 'integer' }, width: { type: 'integer' }, height: { type: 'integer' } },
            },
          },
          problems: { type: 'array', items: { type: 'string' } },
        },
      },
      render: (_args, value) => [{ type: 'text', text: renderImageResult(value) }],
    },
    host: 'independent',
    environment: 'independent',
    timeoutMs: 900_000,
    execute: (args, exec) => run(parseImageArgs(args), exec.signal, exec.callId),
  };
}
