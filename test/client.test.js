import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadClient } from './support/browser.js';

const PAGE = 'plugins.bundle.config#@modelhub/dsh-modelhub-provider';
const CARD = 'settings.models.provider-card#modelhub';

const model = (id, more = {}) => ({
  id, defaultName: id, shown: true, text: true, image: false, contextWindow: 128000, maxTokens: 32768,
  api: 'openai-completions', reasoningLevels: [], overrides: {}, customized: false, ...more,
});

const host = (over = {}) => {
  const answers = {
    keyRef: { ref: 'MODELHUB_API_KEY' },
    models: {
      models: [
        model('gpt-5', { vendorName: 'OpenAI', price: { input: 2, output: 8 }, discount: { tenths: 5.8, off: 42, tier: 'blue' } }),
        model('claude-sonnet-5', { shown: false, vendorName: 'Anthropic' }),
      ],
      total: 2, shownCount: 1, untouched: false, pinned: 0, writable: true, pricingEnabled: true,
      status: { quotaPerUnit: 500000, displayInCurrency: true, quotaDisplayType: 'USD', usdExchangeRate: 7 },
    },
    account: {
      key: { set: true, masked: 'sk-tes…0001', source: 'dsh' },
      links: { console: 'http://hub.test', keys: 'http://hub.test/keys', billing: 'http://hub.test/wallet' },
    },
    balance: {
      state: 'ok',
      token: { name: 'my-key', totalAvailable: 800000, totalUsed: 200000, unlimitedQuota: false, expiresAt: 0, userQuota: { totalAvailable: 5000000, totalUsed: 1000000 } },
      status: { quotaPerUnit: 500000, displayInCurrency: true, quotaDisplayType: 'USD' },
      links: { console: 'http://hub.test', keys: 'http://hub.test/keys', billing: 'http://hub.test/wallet' },
    },
    usage: {
      enabled: true,
      total: { calls: 2, tokens: 470, promptTokens: 400, completionTokens: 70, quota: 1400 },
      byModel: [{ model: 'gpt-5', calls: 1, tokens: 120, quota: 500 }],
      recent: [{ createdAt: Date.now(), model: 'gpt-5', promptTokens: 100, completionTokens: 20, quota: 500 }],
      status: { quotaPerUnit: 500000, displayInCurrency: true, quotaDisplayType: 'USD' },
    },
    image: { available: true, enabled: true, model: 'gpt-image-2', defaultModel: 'gpt-image-2', models: ['gpt-image-2'] },
    imageHistory: { files: [], total: 0 },
    diagnose: { checks: [], text: 'report' },
    links: { console: 'http://hub.test', keys: 'http://hub.test/keys', billing: 'http://hub.test/wallet', usage: 'http://hub.test/usage-logs', pricing: 'http://hub.test/pricing' },
    saveModels: {},
    saveImage: {},
    usable: { count: 2 },
    ...over,
  };
  return async (name) => (answers[name]?.refuse ? { ok: false, error: answers[name].refuse } : { ok: true, value: answers[name] ?? {} });
};

const button = (page, label) => page.find((node, text) => node.type === 'button' && label.test(text))[0];
const input = (page, type) => page.find((node) => node.type === 'input' && node.props.type === type)[0];

test('both languages describe the same strings', () => {
  const source = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8');
  const keys = (name) => [...source.match(new RegExp(`const ${name} = \\{\\n([\\s\\S]*?)\\n    \\};`))[1].matchAll(/^      (\w+):/gm)].map((match) => match[1]);
  assert.ok(keys('ZH').length > 80);
  assert.deepEqual(keys('ZH'), keys('EN'));
});

test('a key is verified, saved and removed through DSH credentials on the card and page', async () => {
  for (const [slot, props] of [
    [CARD, { provider: { provider: 'modelhub' }, keyConfigured: true }],
    [PAGE, { view: 'page' }],
  ]) {
    const stored = [];
    const credentials = {
      set: async (...args) => { stored.push(['set', ...args]); return { ok: true }; },
      unset: async (...args) => { stored.push(['unset', ...args]); return { ok: true }; },
    };
    const client = loadClient({
      lang: 'en',
      answer: host(),
      discover: async (_ns, request) => {
        assert.equal(_ns, 'modelhub');
        assert.equal(request.provider, 'modelhub');
        assert.match(request.apiKey ?? '', /^sk-/);
        return { ok: true, value: [{ id: 'gpt-5' }] };
      },
      credentials,
    });
    const page = client.mount(slot, props);
    await page.settle();
    button(page, /^Replace key$/).props.onClick();
    await page.settle();
    input(page, 'password').props.onChange({ target: { value: 'sk-made-up-key-0000000001' } });
    await page.settle();
    page.find((node) => node.type === 'form')[0].props.onSubmit({ preventDefault() {} });
    await page.settle();
    assert.deepEqual(stored[0], ['set', 'MODELHUB_API_KEY', 'sk-made-up-key-0000000001']);
    button(page, /^Remove$/).props.onClick();
    await page.settle();
    page.find((node) => node.type === 'button' && node.props.autoFocus)[0].props.onClick();
    await page.settle();
    assert.deepEqual(stored[1], ['unset', 'MODELHUB_API_KEY']);
  }
});

test('the page keeps the key field and works without a connection service', async () => {
  const client = loadClient({
    lang: 'en',
    services: [],
    answer: host({ models: { refuse: { code: 'MISSING_CREDENTIAL', message: 'no key set' } } }),
    discover: async () => ({ ok: false, error: { code: 'MISSING_CREDENTIAL', message: 'no key set' } }),
  });
  const page = client.mount(PAGE, { view: 'page' });
  await page.settle();
  assert.ok(page.find((node) => node.type === 'input' && node.props.type === 'password').length > 0);
  assert.ok(page.find((node) => node.type === 'img' && /^data:image\/png;base64,/.test(node.props.src ?? '')).length > 0);
  assert.match(page.text(), /API key|ModelHub/);
});

test('the settings card knows a saved key is set even without a connection service', async () => {
  const client = loadClient({ lang: 'en', services: [], answer: host() });
  const page = client.mount(CARD, { provider: { provider: 'modelhub' }, keyConfigured: true });
  await page.settle();
  assert.match(page.text(), /API key Set/);
  assert.match(page.text(), /1 model available/);
  assert.equal(page.find((node) => node.type === 'input' && node.props.type === 'password').length, 0);
});

test('without a key the page opens the setup steps and keeps the key form', async () => {
  const client = loadClient({
    lang: 'en',
    answer: host(),
    discover: async () => ({ ok: false, error: { code: 'MISSING_CREDENTIAL', message: 'modelhub: no key set' } }),
  });
  const page = client.mount(PAGE, { view: 'page' });
  await page.settle();
  assert.match(page.text(), /Connect ModelHub/);
  assert.match(page.text(), /Create a key on the API keys page/);
  assert.match(page.text(), /Get a key/);
  assert.equal(page.find((node) => node.type === 'input' && node.props.type === 'password').length, 1);
});

test('a key from the environment is not offered for removal and says why', async () => {
  const client = loadClient({
    lang: 'en',
    answer: host({ account: { key: { set: true, masked: 'sk-env…9999', source: 'environment' }, links: { keys: 'http://hub.test/keys' } } }),
  });
  const page = client.mount(CARD, { provider: { provider: 'modelhub' }, keyConfigured: true });
  await page.settle();
  assert.match(page.text(), /from the environment/);
  assert.match(page.text(), /change the environment variable/);
  assert.equal(button(page, /^Remove$/), undefined);
});

test('read-only configuration disables model and image writes', async () => {
  const calls = [];
  const client = loadClient({
    lang: 'en',
    answer: async (name, payload) => {
      calls.push(name);
      if (name === 'models') return { ok: true, value: { ...(await host()('models')).value, writable: false } };
      if (name === 'image') return { ok: true, value: { available: true, enabled: false, model: '', models: ['gpt-image-2'], writable: false } };
      return host()(name, payload);
    },
  });
  const page = client.mount(PAGE, { view: 'page' });
  await page.settle();
  const switchNode = page.find((node) => node.type === 'input' && node.props.role === 'switch' && /gpt-5$/.test(node.props['aria-label'] ?? ''))[0];
  assert.equal(switchNode.props.disabled, true);
  assert.equal(switchNode.props['aria-checked'], true);
  const rename = page.find((node) => node.type === 'button' && /Rename gpt-5/.test(node.props['aria-label'] ?? ''))[0];
  assert.equal(rename.props.disabled, true);
  const imageSwitch = page.find((node) => node.type === 'input' && node.props.id === 'mhub-image-enabled')[0];
  assert.equal(imageSwitch.props.disabled, true);
  assert.equal(page.find((node) => node.type === 'input' && node.props.id === 'mhub-image-model')[0].props.disabled, true);
  assert.ok(page.text().includes('does not allow changing the configuration'));
  assert.equal(calls.filter((name) => name === 'saveModels' || name === 'saveImage').length, 0);
});

test('image panel defaults on and accepts a manually entered image model', async () => {
  const calls = [];
  const client = loadClient({
    lang: 'en',
    answer: async (name, payload) => {
      calls.push([name, payload]);
      if (name === 'saveImage') return { ok: true, value: {} };
      if (name === 'image') return { ok: true, value: { available: true, enabled: true, model: 'gpt-image-2', defaultModel: 'gpt-image-2', models: [], writable: true } };
      return host()(name, payload);
    },
  });
  const page = client.mount(PAGE, { view: 'page' });
  await page.settle();
  const imageSwitch = page.find((node) => node.type === 'input' && node.props.id === 'mhub-image-enabled')[0];
  assert.equal(imageSwitch.props.checked, true);
  assert.doesNotMatch(page.text(), /Choose an image model\./);
  const field = page.find((node) => node.type === 'input' && node.props.id === 'mhub-image-model')[0];
  assert.equal(field.props.value, 'gpt-image-2');
  field.props.onChange({ target: { value: 'custom-image' } });
  await page.settle();
  button(page, /^Save image model$/).props.onClick();
  await page.settle();
  assert.deepEqual(JSON.parse(JSON.stringify(calls.find(([name]) => name === 'saveImage')[1])), { enabled: true, model: 'custom-image' });
});

test('a failed self-check keeps a retry action visible', async () => {
  const client = loadClient({
    lang: 'en',
    answer: host({ diagnose: { refuse: { code: 'TIMEOUT', message: 'timed out' } } }),
  });
  const page = client.mount(PAGE, { view: 'page' });
  await page.settle();
  button(page, /^Run self-check$/).props.onClick();
  await page.settle();
  assert.match(page.text(), /Could not reach ModelHub/);
  assert.ok(page.find((node) => node.type === 'button' && /Run again/.test(JSON.stringify(node.props.children))).length > 0);
});

test('model toggles and renaming call saveModels with only the changed model', async () => {
  const calls = [];
  const client = loadClient({
    lang: 'en',
    answer: async (name, payload) => {
      calls.push([name, payload]);
      if (name === 'saveModels') return { ok: true, value: {} };
      return host()(name, payload);
    },
  });
  const page = client.mount(PAGE, { view: 'page' });
  await page.settle();
  const toggle = page.find((node) => node.type === 'input' && node.props.role === 'switch' && /gpt-5$/.test(node.props['aria-label'] ?? ''))[0];
  assert.ok(toggle);
  toggle.props.onChange({ target: { checked: false } });
  await page.settle();
  assert.deepEqual(JSON.parse(JSON.stringify(calls.find(([name]) => name === 'saveModels')[1])), { changes: { 'gpt-5': false } });
  button(page, /^Rename$/).props.onClick();
  await page.settle();
  const rename = page.find((node) => node.type === 'input' && /Display name for gpt-5/.test(node.props['aria-label'] ?? ''))[0];
  assert.ok(rename);
  rename.props.onChange({ target: { value: 'Five' } });
  await page.settle();
  button(page, /^Save name$/).props.onClick();
  await page.settle();
  assert.deepEqual(JSON.parse(JSON.stringify(calls.filter(([name]) => name === 'saveModels').at(-1)[1])), { names: { 'gpt-5': 'Five' } });
});

test('usage panel renders totals and rows from the ModelHub logs summary', async () => {
  const client = loadClient({ lang: 'en', answer: host() });
  const page = client.mount(PAGE, { view: 'page' });
  await page.settle();
  assert.match(page.text(), /Usage/);
  assert.match(page.text(), /470/);
  assert.match(page.text(), /gpt-5/);
  assert.match(page.text(), /my-key/);
});

test('model editor saves name, capacity, input, protocol and reasoning overrides', async () => {
  const calls = [];
  const client = loadClient({
    lang: 'en',
    answer: async (name, payload) => {
      calls.push([name, payload]);
      if (name === 'saveModels') return { ok: true, value: {} };
      return host()(name, payload);
    },
  });
  const page = client.mount(PAGE, { view: 'page' });
  await page.settle();
  page.find((node) => node.props['aria-label'] === 'Edit model gpt-5' && node.type === 'button')[0].props.onClick();
  await page.settle();
  const field = (label) => page.find((node) => node.props['aria-label'] === label)[0];
  field('Display name gpt-5').props.onChange({ target: { value: 'Five' } });
  field('Context window gpt-5').props.onChange({ target: { value: '200000' } });
  field('Maximum output tokens gpt-5').props.onChange({ target: { value: '64000' } });
  field('Images gpt-5').props.onChange({ target: { checked: true } });
  field('API protocol gpt-5').props.onChange({ target: { value: 'openai-responses' } });
  field('Reasoning levels high gpt-5').props.onChange({ target: { checked: true } });
  await page.settle();
  button(page, /^Save changes$/).props.onClick();
  await page.settle();
  assert.deepEqual(JSON.parse(JSON.stringify(calls.find(([name]) => name === 'saveModels')[1])), {
    names: { 'gpt-5': 'Five' },
    overrides: {
      'gpt-5': {
        contextWindow: 200000, maxTokens: 64000, input: ['text', 'image'],
        api: 'openai-responses', reasoningLevels: ['high'],
      },
    },
  });
});

test('models show discounts, filter discounted models and collapse vendor groups', async () => {
  const client = loadClient({ lang: 'en', answer: host() });
  const page = client.mount(PAGE, { view: 'page' });
  await page.settle();
  assert.match(page.text(), /42% off/);
  const group = page.find((node, text) => node.type === 'button' && node.props['aria-expanded'] !== undefined && /OpenAI/.test(text))[0];
  assert.ok(group);
  assert.equal(group.props['aria-expanded'], true);
  group.props.onClick();
  await page.settle();
  assert.equal(page.find((node) => node.type === 'input' && node.props.role === 'switch' && /gpt-5$/.test(node.props['aria-label'] ?? '')).length, 0);
  const collapsed = page.find((node, text) => node.type === 'button' && node.props['aria-expanded'] !== undefined && /OpenAI/.test(text))[0];
  assert.equal(collapsed.props['aria-expanded'], false);
  collapsed.props.onClick();
  await page.settle();
  button(page, /^Discounted$/).props.onClick();
  await page.settle();
  assert.equal(page.find((node) => node.type === 'input' && node.props.role === 'switch' && /claude-sonnet-5/.test(node.props['aria-label'] ?? '')).length, 0);
  assert.equal(page.find((node) => node.type === 'input' && node.props.role === 'switch' && /gpt-5$/.test(node.props['aria-label'] ?? '')).length, 1);
});

test('the self-check opens, requests diagnose and renders its checks', async () => {
  const client = loadClient({
    lang: 'en',
    answer: host({
      diagnose: {
        checks: [
          { id: 'site', status: 'ok', code: 'OK', data: { origin: 'http://hub.test', ms: 12 } },
          { id: 'key', status: 'fail', code: 'REJECTED', data: { status: 401 } },
        ],
        text: 'report',
      },
    }),
  });
  const page = client.mount(PAGE, { view: 'page' });
  await page.settle();
  button(page, /^Run self-check$/).props.onClick();
  await page.settle();
  assert.match(page.text(), /Connected to http:\/\/hub\.test in 12 ms/);
  assert.match(page.text(), /The gateway did not accept this key/);
});

test('plugin summary is a one-line description, and the settings card ignores other providers', async () => {
  const client = loadClient({ lang: 'zh', answer: host() });
  const summary = client.mount(PAGE, { view: 'summary' });
  await summary.settle();
  assert.match(summary.text(), /ModelHub/);
  assert.match(summary.text(), /粘贴/);
  const other = client.mount(CARD, { provider: { provider: 'other' }, keyConfigured: true });
  await other.settle();
  assert.equal(other.text(), '');
});
