import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { startMockGateway } from './support/mock-gateway.js';

const home = fs.mkdtempSync(path.join(os.tmpdir(), 'modelhub-host-test-'));
process.env.DSH_HOME = home;
delete process.env.MODELHUB_API_KEY;
const { startPlugin } = await import('./support/host.js');
test.after(() => fs.rmSync(home, { recursive: true, force: true }));

const at = (mock, extra = {}, rest = {}) => ({ sites: { modelhub: { baseURL: mock.origin, ...extra } }, ...rest });
const pickerOf = async (plugin) => (await plugin.adapter.listModels('modelhub')).map((model) => `${model.id}|${model.name}`);

test('registers one provider route, discovers models and maps protocols', async () => {
  const mock = await startMockGateway({ models: ['gpt-5', 'claude-sonnet-5', 'gpt-5.6-sol', 'gemini-3-pro', 'gpt-image-2'] });
  const plugin = startPlugin({ key: mock.key, config: at(mock) });
  try {
    assert.equal(plugin.directories[0][0].provider, 'modelhub');
    assert.deepEqual(plugin.registeredRoutes[0], ['modelhub']);
    assert.deepEqual(await plugin.adapter.listModels('modelhub').then((rows) => rows.map((row) => row.id)), ['gpt-5', 'claude-sonnet-5', 'gpt-5.6-sol', 'gemini-3-pro']);
    const bound = await plugin.adapter.bind('modelhub');
    const profile = bound.inner.config.profiles().get('modelhub');
    assert.equal(profile.maxRequestImageBytes, 20 * 1024 * 1024);
    assert.equal(profile.maxRequestImages, 50);
    assert.equal(profile.imageOffloadCountQuantum, 10);
    assert.equal(profile.requestImageBudgetCount, 20);
    assert.equal(profile.requestImagePixelBudget, 2048 * 2048);
    assert.equal(profile.maxImageBytes, 1024 * 1024);
    assert.deepEqual(bound.resolved.items.map((row) => [row.model.id, row.model.api]), [
      ['gpt-5', 'openai-completions'],
      ['claude-sonnet-5', 'anthropic-messages'],
      ['gpt-5.6-sol', 'openai-responses'],
      ['gemini-3-pro', 'google-generative-ai'],
    ]);
    const provider = bound.inner.config.profiles().get('modelhub').piProvider;
    assert.ok(provider.api['google-generative-ai']);
    assert.ok(mock.seen.some((item) => item.route === '/v1/models' && item.headers.authorization === `Bearer ${mock.key}`));
    const discovered = await plugin.discover({ provider: 'modelhub', apiKey: mock.key });
    assert.deepEqual(discovered.map((model) => model.id), ['gpt-5', 'claude-sonnet-5', 'gpt-5.6-sol', 'gemini-3-pro']);
    await assert.rejects(plugin.discover({ provider: 'other' }), { code: 'UNKNOWN_PROVIDER' });
  } finally {
    await plugin.dispose();
    await mock.close();
  }
});

test('picker hidden and names narrow the picker, never the served models', async () => {
  const mock = await startMockGateway({ models: ['gpt-5', 'claude-sonnet-5', 'gpt-5.6-sol'] });
  const plugin = startPlugin({
    key: mock.key,
    config: at(mock, { picker: { hidden: ['claude-sonnet-5'], names: { 'gpt-5': 'Five' } } }),
  });
  try {
    assert.deepEqual(await pickerOf(plugin), ['gpt-5|Five', 'gpt-5.6-sol|gpt-5.6-sol']);
    const bound = await plugin.adapter.bind('modelhub');
    assert.deepEqual(bound.resolved.items.map((row) => row.model.id), ['gpt-5', 'claude-sonnet-5', 'gpt-5.6-sol']);
    assert.equal((await plugin.call('models')).value.models.find((row) => row.id === 'claude-sonnet-5').shown, false);
  } finally {
    await plugin.dispose();
    await mock.close();
  }
});

test('models panel exposes prices, metadata and currency settings', async () => {
  const mock = await startMockGateway({ models: ['gpt-5', 'claude-sonnet-5', 'gpt-5.6-sol', 'gpt-6-luna'] });
  const plugin = startPlugin({ key: mock.key, config: at(mock) });
  try {
    const { ok, value } = await plugin.call('models');
    assert.equal(ok, true);
    const gpt = value.models.find((row) => row.id === 'gpt-5');
    assert.deepEqual(gpt.price, { input: 2, output: 8, cacheRead: 1, cacheWrite: 2 });
    assert.equal(gpt.vendorName, 'OpenAI');
    assert.equal(gpt.description, 'GPT test model');
    assert.equal(value.status.quotaPerUnit, 500000);
    assert.equal(value.status.quotaDisplayType, 'USD');
    assert.equal(value.pricingEnabled, true);
    assert.equal(value.writable, true);
    assert.equal(gpt.contextWindow, 128000);
    const luna = value.models.find((row) => row.id === 'gpt-6-luna');
    assert.equal(luna.contextWindow, 1050000);
    assert.equal(luna.text, true);
    assert.equal(luna.image, true);
    assert.deepEqual(luna.reasoningLevels, []);
    assert.equal(luna.customized, false);
    assert.deepEqual((await plugin.adapter.listModels('modelhub')).find((row) => row.id === 'gpt-6-luna').inputModalities, ['text', 'image']);
  } finally {
    await plugin.dispose();
    await mock.close();
  }
});

test('saveModels writes only the picker path, serializes saves, and reset unsets it', async () => {
  const mock = await startMockGateway({ models: ['gpt-5', 'claude-sonnet-5'] });
  const plugin = startPlugin({ key: mock.key, config: at(mock) });
  try {
    const saved = await plugin.call('saveModels', { changes: { 'gpt-5': false }, names: { 'claude-sonnet-5': '  Claude  ' } });
    assert.equal(saved.ok, true);
    assert.deepEqual(plugin.writes[0], {
      ns: 'modelhub',
      ops: [{ op: 'set', path: ['sites', 'modelhub', 'picker'], value: { hidden: ['gpt-5'], names: { 'claude-sonnet-5': 'Claude' } } }],
    });
    plugin.configure(at(mock, { picker: plugin.writes[0].ops[0].value }));
    assert.ok(plugin.emitted.some(([event, id]) => event === 'llm/models-updated' && id === 'modelhub'));
    assert.deepEqual(await pickerOf(plugin), ['claude-sonnet-5|Claude']);
    const reset = await plugin.call('saveModels', { reset: true });
    assert.equal(reset.ok, true);
    assert.deepEqual(plugin.writes[1].ops, [{ op: 'unset', path: ['sites', 'modelhub', 'picker'] }]);
    for (const bad of [
      {}, { changes: { 'gpt-5': 'no' } }, { changes: ['gpt-5'] }, { names: { 'gpt-5': 1 } }, { reset: 'yes' },
      { overrides: [] }, { overrides: { 'gpt-5': { contextWindow: 0 } } }, { overrides: { 'gpt-5': { input: [] } } },
      { overrides: { missing: { maxTokens: 10 } } },
    ]) {
      assert.equal((await plugin.call('saveModels', bad)).ok, false, JSON.stringify(bad));
    }
    assert.equal(plugin.writes.length, 2);
  } finally {
    await plugin.dispose();
    await mock.close();
  }
});

test('saveModels stores per-model edits, exposes them to the adapter, and reset clears them', async () => {
  const mock = await startMockGateway({ models: ['gpt-5', 'gpt-6-luna'] });
  const plugin = startPlugin({ key: mock.key, config: at(mock) });
  const override = {
    contextWindow: 200000, maxTokens: 64000, input: ['text', 'image'],
    reasoningLevels: ['low', 'high'], api: 'openai-responses',
  };
  try {
    assert.deepEqual((await plugin.adapter.listModels('modelhub')).find((row) => row.id === 'gpt-6-luna').inputModalities, ['text', 'image']);
    const saved = await plugin.call('saveModels', { overrides: { 'gpt-5': override } });
    assert.equal(saved.ok, true);
    assert.deepEqual(plugin.writes[0], {
      ns: 'modelhub',
      ops: [{ op: 'set', path: ['sites', 'modelhub', 'modelOverrides'], value: { 'gpt-5': override } }],
    });
    plugin.configure(at(mock, { modelOverrides: plugin.writes[0].ops[0].value }));
    assert.ok(plugin.emitted.some(([event, id]) => event === 'llm/models-updated' && id === 'modelhub'));
    const bound = await plugin.adapter.bind('modelhub');
    const model = bound.resolved.items.find((item) => item.model.id === 'gpt-5').model;
    assert.equal(model.contextWindow, 200000);
    assert.equal(model.maxTokens, 64000);
    assert.deepEqual(model.input, ['text', 'image']);
    assert.equal(model.api, 'openai-responses');
    assert.equal(model.reasoning, true);
    const panel = await plugin.call('models');
    assert.equal(panel.value.untouched, false);
    const row = panel.value.models.find((item) => item.id === 'gpt-5');
    assert.equal(row.contextWindow, 200000);
    assert.equal(row.maxTokens, 64000);
    assert.equal(row.image, true);
    assert.equal(row.api, 'openai-responses');
    assert.equal(row.customized, true);
    const reset = await plugin.call('saveModels', { reset: true });
    assert.equal(reset.ok, true);
    assert.deepEqual(plugin.writes[1].ops, [
      { op: 'unset', path: ['sites', 'modelhub', 'picker'] },
      { op: 'unset', path: ['sites', 'modelhub', 'modelOverrides'] },
    ]);
  } finally {
    await plugin.dispose();
    await mock.close();
  }
});

test('models with explicit config use overrides and still list hidden models in the panel', async () => {
  const mock = await startMockGateway({ models: ['gpt-5', 'claude-sonnet-5'] });
  const plugin = startPlugin({
    key: mock.key,
    config: at(mock, {
      models: [{ id: 'gpt-5', name: 'Five', contextWindow: 64000, input: ['text', 'image'] }],
      picker: { hidden: ['gpt-5'] },
    }),
  });
  try {
    assert.deepEqual(await plugin.adapter.listModels('modelhub'), []);
    const { value } = await plugin.call('models');
    assert.equal(value.pinned, 1);
    assert.equal(value.models.length, 1);
    assert.equal(value.models[0].defaultName, 'Five');
    assert.equal(value.models[0].shown, false);
    assert.equal(value.models[0].image, true);
    assert.equal(value.models[0].contextWindow, 64000);
  } finally {
    await plugin.dispose();
    await mock.close();
  }
});

test('account, balance and usage use the relay key only and mask the key in answers', async () => {
  const now = Date.now();
  const logs = [
    { id: 1, type: 2, model_name: 'gpt-5', created_at: Math.floor((now - 60_000) / 1000), prompt_tokens: 100, completion_tokens: 20, quota: 500, use_time: 2 },
    { id: 2, type: 2, model_name: 'claude-sonnet-5', created_at: Math.floor((now - 2 * 86_400_000) / 1000), prompt_tokens: 300, completion_tokens: 50, quota: 900, use_time: 3 },
  ];
  const mock = await startMockGateway({ models: ['gpt-5', 'claude-sonnet-5'], logs });
  const plugin = startPlugin({ key: mock.key, config: at(mock) });
  try {
    const account = await plugin.call('account');
    assert.equal(account.ok, true);
    assert.equal(account.value.key.masked, `sk-tes…${mock.key.slice(-4)}`);
    assert.ok(!account.raw.includes(mock.key), 'the raw key never appears in an answer');
    const balance = await plugin.call('balance');
    assert.equal(balance.value.state, 'ok');
    assert.equal(balance.value.token.name, 'test-key');
    assert.equal(balance.value.token.totalAvailable, 800000);
    assert.equal(balance.value.status.version, '0.1.0-test');
    const usage = await plugin.call('usage', { range: '7d' });
    assert.equal(usage.value.total.calls, 2);
    assert.equal(usage.value.total.tokens, 470);
    assert.equal(usage.value.total.quota, 1400);
    assert.deepEqual(usage.value.byModel.map((row) => row.model), ['claude-sonnet-5', 'gpt-5']);
  } finally {
    await plugin.dispose();
    await mock.close();
  }
});

test('diagnose reports the working setup and classifies a bad key', async () => {
  const mock = await startMockGateway({ models: ['gpt-5', 'claude-sonnet-5'] });
  const plugin = startPlugin({ key: mock.key, config: at(mock) });
  try {
    const { value } = await plugin.call('diagnose');
    const statuses = Object.fromEntries(value.checks.map((check) => [check.id, `${check.status} ${check.code}`]));
    assert.equal(statuses.dsh, 'ok OK');
    assert.equal(statuses.site, 'ok OK');
    assert.equal(statuses.key, 'ok OK');
    assert.equal(statuses.models, 'ok OK');
    assert.equal(statuses.protocols, 'ok OK');
    assert.equal(statuses.pricing, 'ok OK');
    assert.equal(statuses.image, 'warn NO_IMAGE_MODELS');
    assert.ok(!value.text.includes(mock.key));
  } finally {
    await plugin.dispose();
    await mock.close();
  }
  const bad = await startMockGateway({ models: ['gpt-5'] });
  const wrong = startPlugin({ key: 'sk-wrong-key-0000000000000001', config: at(bad) });
  try {
    const { value } = await wrong.call('diagnose');
    const statuses = Object.fromEntries(value.checks.map((check) => [check.id, `${check.status} ${check.code}`]));
    assert.equal(statuses.key, 'fail REJECTED');
    assert.equal(statuses.models, 'skip NEEDS_KEY');
    assert.equal(statuses.site, 'ok OK');
  } finally {
    await wrong.dispose();
    await bad.close();
  }
});

test('image settings and tool are on by default and accept a manual model', async () => {
  const mock = await startMockGateway({ models: ['gpt-5', 'gpt-image-2'] });
  const plugin = startPlugin({ key: mock.key, config: at(mock) });
  try {
    const { value } = await plugin.call('image');
    assert.equal(value.available, true);
    assert.equal(value.enabled, true);
    assert.equal(value.model, 'gpt-image-2');
    assert.deepEqual(value.models, ['gpt-image-2']);
    assert.equal(value.defaultModel, 'gpt-image-2');
    const tool = plugin.tools.get('modelhub_generate_image');
    assert.ok(tool);
    const result = await tool.execute({ prompt: 'an orange cat' }, { signal: new AbortController().signal, callId: 'call-1' });
    assert.equal(result.images.length, 1);
    assert.ok(fs.existsSync(result.images[0].path));
    assert.match(result.images[0].path, /plugin-data\/dsh-modelhub-provider\/images\/modelhub-/);
    const history = await plugin.call('imageHistory');
    assert.equal(history.value.total, 1);
    assert.match(history.value.files[0], /^modelhub-/);
    const saved = await plugin.call('saveImage', { enabled: true, model: 'dall-e-3' });
    assert.equal(saved.ok, true);
    assert.deepEqual(plugin.writes[0].ops, [{ op: 'set', path: ['imageTool'], value: { enabled: true, model: 'dall-e-3' } }]);
  } finally {
    await plugin.dispose();
  }
  const off = startPlugin({ key: mock.key, config: at(mock, {}, { imageTool: { enabled: false, model: 'gpt-image-2' } }) });
  try {
    assert.equal(off.tools.has('modelhub_generate_image'), false);
    assert.equal((await off.call('image')).value.enabled, false);
  } finally {
    await off.dispose();
    await mock.close();
  }
});

test('image panel uses the default model even when the gateway lists no image models', async () => {
  const mock = await startMockGateway({ models: ['gpt-5'] });
  const plugin = startPlugin({ key: mock.key, config: at(mock) });
  try {
    assert.ok(plugin.tools.has('modelhub_generate_image'));
    const { value } = await plugin.call('image');
    assert.equal(value.enabled, true);
    assert.equal(value.model, 'gpt-image-2');
    assert.equal(value.defaultModel, 'gpt-image-2');
    assert.deepEqual(value.models, []);
    assert.equal(value.missing, undefined);
    const saved = await plugin.call('saveImage', { enabled: true, model: 'custom-image-model' });
    assert.equal(saved.ok, true);
    assert.deepEqual(plugin.writes[0].ops, [{ op: 'set', path: ['imageTool'], value: { enabled: true, model: 'custom-image-model' } }]);
  } finally {
    await plugin.dispose();
    await mock.close();
  }
});

test('unloading removes routes and tools', async () => {
  const mock = await startMockGateway({ models: ['gpt-5', 'gpt-image-2'] });
  const plugin = startPlugin({ key: mock.key, config: at(mock, {}, { imageTool: { enabled: true, model: 'gpt-image-2' } }) });
  assert.ok(plugin.routes.size > 0);
  assert.ok(plugin.tools.has('modelhub_generate_image'));
  await plugin.dispose();
  assert.equal(plugin.routes.size, 0);
  assert.equal(plugin.tools.has('modelhub_generate_image'), false);
  await mock.close();
});

test('picker gets discount badges and vendor logos from ModelHub prices', async () => {
  const offPeak = 'weekday("Asia/Shanghai") >= 1 && hour("Asia/Shanghai") < 12 ? tier("peak", p * 0.1714285714 + cr * 0.0034285714 + c * 0.6857142857) : tier("off_peak", p * 0.0857142857 + cr * 0.0017142857 + c * 0.3428571429)';
  const standard = 'len > 272000 ? tier("long_context", p * 4.32 + cr * 0.216 + cc * 5.4 + cc12h * 10.8 + c * 16.2) : tier("standard", p * 2.16 + cr * 0.108 + cc * 2.7 + cc12h * 5.4 + c * 10.8)';
  const mock = await startMockGateway({
    models: ['deepseek-flash', 'gpt-6.2-sol'],
    pricing: [
      { model_name: 'deepseek-flash', quota_type: 0, model_ratio: 37.5, completion_ratio: 1, billing_mode: 'tiered_expr', billing_expr: offPeak, supported_endpoint_types: ['openai'] },
      { model_name: 'gpt-6.2-sol', quota_type: 0, model_ratio: 37.5, completion_ratio: 1, billing_mode: 'tiered_expr', billing_expr: standard, supported_endpoint_types: ['openai'] },
    ],
  });
  const plugin = startPlugin({ key: mock.key, config: at(mock) });
  try {
    const first = await plugin.adapter.listModels('modelhub');
    assert.deepEqual(first.find((row) => row.id === 'deepseek-flash').badge, {
      text: { en: '42% off', zh: '5.8 折' },
      tone: 'success',
    });
    const { value } = await plugin.call('models');
    const flash = value.models.find((row) => row.id === 'deepseek-flash');
    assert.equal(flash.price.input, 0.0857142857);
    assert.equal(flash.price.output, 0.3428571429);
    assert.equal(flash.discount.tenths, 5.8);
    assert.equal(value.models.find((row) => row.id === 'gpt-6.2-sol').discount, undefined);

    const rows = await plugin.adapter.listModels('modelhub');
    assert.deepEqual(rows.find((row) => row.id === 'deepseek-flash').badge, {
      text: { en: '42% off', zh: '5.8 折' },
      tone: 'success',
    });
    assert.equal('badge' in rows.find((row) => row.id === 'gpt-6.2-sol'), false);

    const table = [];
    plugin.fire('webserver/index-inject', table);
    assert.equal(table.length, 1);
    assert.equal(table[0].kind, 'style');
    assert.match(table[0].text, /\[data-provider-id="modelhub"\]\[data-model-id\]/);
    assert.match(table[0].text, /data-model-id\^="claude"/);
    assert.match(table[0].text, /data:image\/svg\+xml/);
    assert.match(table[0].text, /data:image\/png;base64/);

    globalThis.mockDshVersion = '0.2.1';
    const oldRows = await plugin.adapter.listModels('modelhub');
    assert.equal(oldRows.some((row) => 'badge' in row), false);
    delete globalThis.mockDshVersion;
  } finally {
    delete globalThis.mockDshVersion;
    await plugin.dispose();
    await mock.close();
  }
});
