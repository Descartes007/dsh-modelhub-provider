import test from 'node:test';
import assert from 'node:assert/strict';
import { pickApi, resolveModel } from '../lib/profiles.js';
import { parseModelList } from '../lib/catalog.js';

const site = { id: 'modelhub', baseURL: 'https://hub.example/v1', displayName: 'ModelHub' };

test('pickApi follows advertised protocols and falls back for unknown listings', () => {
  assert.equal(pickApi('claude-sonnet-5', ['anthropic-messages']), 'anthropic-messages');
  assert.equal(pickApi('gpt-5', ['openai-completions', 'openai-responses']), 'openai-completions');
  assert.equal(pickApi('gpt-5.6-sol', ['openai-responses']), 'openai-responses');
  assert.equal(pickApi('gemini-3-pro', ['google-generative-ai']), 'google-generative-ai');
  assert.equal(pickApi('claude-sonnet-5', undefined), 'anthropic-messages');
  assert.equal(pickApi('gpt-5', undefined), 'openai-completions');
  assert.equal(pickApi('gpt-5', []), undefined);
});

test('resolveModel builds a pi-ai model with base URL by protocol', () => {
  const [gpt, claude, gemini] = parseModelList({ data: [
    { id: 'gpt-5', supported_endpoint_types: ['openai'], context_length: 200000, input_modalities: ['text', 'image'] },
    { id: 'claude-sonnet-5', supported_endpoint_types: ['anthropic'] },
    { id: 'gemini-3-pro', supported_endpoint_types: ['gemini'] },
  ] });
  const a = resolveModel(site, gpt, { price: { input: 2, output: 8, cacheRead: 1, cacheWrite: 2 } });
  assert.equal(a.model.api, 'openai-completions');
  assert.equal(a.model.baseUrl, 'https://hub.example/v1');
  assert.equal(a.model.contextWindow, 200000);
  assert.deepEqual(a.model.input, ['text', 'image']);
  assert.deepEqual(a.model.cost, { input: 2, output: 8, cacheRead: 1, cacheWrite: 2 });
  assert.equal(resolveModel(site, claude).model.baseUrl, 'https://hub.example');
  assert.equal(resolveModel(site, gemini).model.baseUrl, 'https://hub.example');
});

test('overrides set display name, context, input and requested output cap', () => {
  const [entry] = parseModelList({ data: [{ id: 'gpt-5', supported_endpoint_types: ['openai'], context_length: 64000 }] });
  const { model, cut } = resolveModel(site, entry, {
    override: { name: 'My GPT', contextWindow: 100000, maxTokens: 200000, input: ['image'], reasoningLevels: ['low', 'high'], api: 'openai-responses' },
  });
  assert.equal(model.name, 'My GPT');
  assert.equal(model.api, 'openai-responses');
  assert.equal(model.contextWindow, 100000);
  assert.deepEqual(model.input, ['image']);
  assert.equal(model.maxTokens, 128000);
  assert.equal(cut.asked, 200000);
  assert.equal(model.reasoning, true);
  assert.deepEqual(model.thinkingLevelMap.low, 'low');
  assert.equal(model.thinkingLevelMap.off, null);
});

test('a listing with no chat protocol is not served', () => {
  const [entry] = parseModelList({ data: [{ id: 'embed-1', supported_endpoint_types: ['embeddings'] }] });
  assert.equal(resolveModel(site, entry), undefined);
});
