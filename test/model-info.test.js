import test from 'node:test';
import assert from 'node:assert/strict';
import { contextWindowFor, inputFor, loadModelInfo, modelInfoFor, parseModelInfo } from '../lib/model-info.js';

const catalog = loadModelInfo(new URL('../data/model-info.json', import.meta.url));

test('bundled model info covers context and image input', () => {
  assert.equal(contextWindowFor('gpt-6-luna', catalog), 1050000);
  assert.deepEqual(inputFor('gpt-6-luna', catalog), ['text', 'image']);
  assert.deepEqual(inputFor('deepseek-v4-pro', catalog), ['text']);
  assert.equal(inputFor('missing', catalog), undefined);
  assert.deepEqual(modelInfoFor('grok-4.7', catalog), { contextWindow: 500000, input: ['text', 'image'] });
  assert.deepEqual(parseModelInfo({
    models: { ok: { contextWindow: 123, input: ['text', 'image', 'audio'] }, legacy: 456, zero: { contextWindow: 0 }, bad: 'x' },
  }).models, { ok: { contextWindow: 123, input: ['text', 'image'] }, legacy: { contextWindow: 456 } });
});
