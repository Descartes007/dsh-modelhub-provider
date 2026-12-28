import test from 'node:test';
import assert from 'node:assert/strict';
import { contextWindowFor, loadModelContext, parseModelContext } from '../lib/model-context.js';

const catalog = loadModelContext(new URL('../data/model-context.json', import.meta.url));

test('bundled model context covers current models and ignores invalid entries', () => {
  assert.equal(contextWindowFor('gpt-6-luna', catalog), 1050000);
  assert.equal(contextWindowFor('gemini-4-argon', catalog), 1048576);
  assert.equal(contextWindowFor('grok-4.7', catalog), 500000);
  assert.equal(contextWindowFor('minimax-m3', catalog), 512000);
  assert.equal(contextWindowFor('deepseek-v4.1-flash', catalog), 1000000);
  assert.equal(contextWindowFor('missing', catalog), undefined);
  assert.deepEqual(parseModelContext({ models: { ok: 123, zero: 0, negative: -1, text: '123' } }).models, { ok: 123 });
});
