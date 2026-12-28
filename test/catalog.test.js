import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Catalog, isChatModel, isImageModel, parseModelList, protocolsOfEndpoints } from '../lib/catalog.js';

const site = { id: 'modelhub', baseURL: 'http://gateway.test', headers: {} };
const jsonResponse = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

test('parseModelList reads endpoint types and optional metadata', () => {
  const entries = parseModelList({
    data: [
      { id: 'gpt-5', owned_by: 'openai', supported_endpoint_types: ['openai', 'openai-response'] },
      { id: 'claude-sonnet-5', supported_endpoint_types: ['anthropic'], context_length: 200000, max_output_tokens: 64000, input_modalities: ['text', 'image'] },
      { id: 'gpt-image-2', supported_endpoint_types: ['image-generation'] },
      { id: 'gpt-5' },
      { id: '' },
    ],
  });
  assert.deepEqual(entries.map((entry) => entry.id), ['gpt-5', 'claude-sonnet-5', 'gpt-image-2']);
  assert.deepEqual(entries[0].protocols, ['openai-completions', 'openai-responses']);
  assert.deepEqual(entries[1].input, ['text', 'image']);
  assert.equal(entries[1].contextWindow, 200000);
  assert.equal(entries[1].maxTokens, 64000);
  assert.equal(isChatModel(entries[0]), true);
  assert.equal(isChatModel(entries[1]), true);
  assert.equal(isChatModel(entries[2]), false);
  assert.equal(isImageModel(entries[2]), true);
});

test('gemini endpoints and unknown listings are classified sensibly', () => {
  assert.deepEqual(protocolsOfEndpoints(['gemini']), ['google-generative-ai']);
  assert.equal(isChatModel({ id: 'x', endpoints: [], protocols: [] }), false);
  assert.equal(isChatModel({ id: 'text-embedding-3-large' }), false);
  assert.equal(isChatModel({ id: 'gpt-5' }), true);
  assert.equal(isImageModel({ id: 'seedream-4', endpoints: ['image-generation'] }), true);
  assert.equal(isImageModel({ id: 'gpt-image-2' }), true);
});

test('company directory: gemini and image models', () => {
  const entries = parseModelList({ data: [
    { id: 'gemini-3-pro', supported_endpoint_types: ['gemini'] },
    { id: 'gpt-image-2', supported_endpoint_types: ['image-generation'] },
  ] });
  assert.deepEqual(entries[0].protocols, ['google-generative-ai']);
  assert.equal(isChatModel(entries[0]), true);
  assert.equal(isImageModel(entries[1]), true);
});

test('catalog caches per key, refreshes after TTL, and sends bearer auth', async () => {
  let clock = 0;
  const calls = [];
  const catalog = new Catalog({
    ttlMs: 1000,
    now: () => clock,
    fetchImpl: async (url, init) => {
      calls.push({ url: String(url), auth: init.headers.authorization });
      return jsonResponse({ data: [{ id: 'gpt-5', supported_endpoint_types: ['openai'] }] });
    },
  });
  await catalog.get(site, 'sk-key-one-0000000001');
  await catalog.get(site, 'sk-key-one-0000000001');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].auth, 'Bearer sk-key-one-0000000001');
  await catalog.get(site, 'sk-key-two-0000000002');
  assert.equal(calls.length, 2, 'a different key is a different list');
  clock = 1001;
  await catalog.get(site, 'sk-key-one-0000000001');
  await catalog.settled();
  assert.equal(calls.length, 3, 'a stale list is served at once and refreshed behind it');
});

test('failed refresh keeps the last list, auth failure drops memory and disk copy', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'modelhub-catalog-'));
  let clock = 0;
  let next = () => jsonResponse({ data: [{ id: 'gpt-5', supported_endpoint_types: ['openai'] }] });
  const errors = [];
  const catalog = new Catalog({
    ttlMs: 1000,
    now: () => clock,
    cacheDir: dir,
    fetchImpl: async () => next(),
    onError: (_site, error) => errors.push(error.code),
  });
  try {
    await catalog.get(site, 'sk-key-0000000001');
    assert.ok(fs.existsSync(path.join(dir, 'models-modelhub.json')));
    clock = 2000;
    next = () => jsonResponse({ error: { message: 'down' } }, 502);
    assert.deepEqual((await catalog.get(site, 'sk-key-0000000001')).entries.map((entry) => entry.id), ['gpt-5']);
    await catalog.settled();
    assert.deepEqual(errors, ['SERVER']);
    assert.deepEqual((await catalog.get(site, 'sk-key-0000000001')).entries.map((entry) => entry.id), ['gpt-5']);
    await assert.rejects(catalog.get(site, 'sk-key-0000000001', { force: true }), { code: 'SERVER' });
    next = () => jsonResponse({ error: { message: 'bad key' } }, 401);
    await assert.rejects(catalog.get(site, 'sk-key-0000000001', { force: true }), { code: 'AUTH' });
    assert.equal(fs.existsSync(path.join(dir, 'models-modelhub.json')), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('disk copy returns models after a restart and verifies the key digest', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'modelhub-catalog-'));
  try {
    const first = new Catalog({ cacheDir: dir, fetchImpl: async () => jsonResponse({ data: [{ id: 'gpt-5', supported_endpoint_types: ['openai'] }] }) });
    await first.get(site, 'sk-key-0000000001');
    const second = new Catalog({ cacheDir: dir, fetchImpl: async () => { throw new Error('offline'); } });
    const value = await second.get(site, 'sk-key-0000000001');
    assert.deepEqual(value.entries.map((entry) => entry.id), ['gpt-5']);
    const other = new Catalog({ cacheDir: dir, fetchImpl: async () => jsonResponse({ data: [{ id: 'other', supported_endpoint_types: ['openai'] }] }) });
    const fresh = await other.get(site, 'sk-key-9999999999');
    assert.deepEqual(fresh.entries.map((entry) => entry.id), ['other']);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
