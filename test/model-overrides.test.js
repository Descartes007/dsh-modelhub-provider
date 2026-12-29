import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeModelOverride, normalizeModelOverrides, validModelOverride } from '../lib/model-overrides.js';

test('model overrides keep supported fields and reject malformed edits', () => {
  assert.deepEqual(normalizeModelOverride({
    contextWindow: 200000, maxTokens: 64000, input: ['text', 'image', 'audio'],
    reasoningLevels: ['low', 'high'], api: 'openai-responses', name: 'ignored',
  }), {
    contextWindow: 200000, maxTokens: 64000, input: ['text', 'image'],
    reasoningLevels: ['low', 'high'], api: 'openai-responses',
  });
  assert.deepEqual(normalizeModelOverrides({ gpt: { input: [] }, other: { maxTokens: 10 } }), { other: { maxTokens: 10 } });
  assert.equal(validModelOverride({ contextWindow: 0 }), false);
  assert.equal(validModelOverride({ input: [] }), false);
  assert.equal(validModelOverride({ api: 'unknown' }), false);
  assert.equal(validModelOverride({ unknown: 1 }), false);
  assert.equal(validModelOverride({ contextWindow: 100000, input: ['text'] }), true);
  assert.equal(validModelOverride({}), true);
});
