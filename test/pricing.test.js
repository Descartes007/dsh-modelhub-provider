import test from 'node:test';
import assert from 'node:assert/strict';
import { Pricing, parsePricing, piCost, ratesFromBillingExpr } from '../lib/pricing.js';

const body = {
  success: true,
  data: [
    { model_name: 'gpt-5', quota_type: 0, model_ratio: 1, completion_ratio: 4, cache_ratio: 0.5, create_cache_ratio: 1.25, supported_endpoint_types: ['openai'], vendor_id: 1, description: 'desc', tags: 'chat' },
    { model_name: 'gpt-image-2', quota_type: 1, model_price: 0.04, supported_endpoint_types: ['image-generation'], vendor_id: 1 },
    { model_name: 'broken', quota_type: 0, model_ratio: null },
  ],
  vendors: [{ id: 1, name: 'OpenAI' }],
  group_ratio: { default: 1, vip: 0.8 },
  usable_group: { default: { desc: 'Default', ratio: 1 } },
  pricing_version: 'v1',
};

test('parsePricing converts ratios to USD per million tokens with group ratio', () => {
  const table = parsePricing(body, { group: 'vip', now: () => 10 });
  assert.deepEqual(table.prices['gpt-5'], { input: 1.6, output: 6.4, cacheRead: 0.8, cacheWrite: 2 });
  assert.deepEqual(table.prices['gpt-image-2'], { perCall: 0.032, input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });
  assert.deepEqual(table.unpriced, ['broken']);
  assert.equal(table.meta['gpt-5'].vendorName, 'OpenAI');
  assert.equal(table.meta['gpt-5'].description, 'desc');
  assert.deepEqual(table.meta['gpt-5'].protocols, ['openai-completions']);
  assert.equal(table.groupRatio, 0.8);
  assert.equal(table.groupListed, true);
  assert.equal(piCost(table.prices['gpt-5']).output, 6.4);
  assert.deepEqual(piCost(table.prices['gpt-image-2']), { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });
});

test('parsePricing defaults an unlisted group ratio to one and records it', () => {
  const table = parsePricing(body, { group: 'missing' });
  assert.equal(table.prices['gpt-5'].input, 2);
  assert.equal(table.groupRatio, 1);
  assert.equal(table.groupListed, false);
});

test('Pricing caches the public catalog and honours force', async () => {
  let calls = 0;
  const pricing = new Pricing({
    fetchImpl: async (url) => {
      calls += 1;
      assert.match(String(url), /\/api\/pricing$/);
      return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
    },
  });
  const site = { id: 'modelhub', baseURL: 'http://hub.test', headers: {} };
  const first = await pricing.get(site);
  await pricing.get(site);
  assert.equal(calls, 1);
  assert.equal(first.prices['gpt-5'].input, 2);
  await pricing.get(site, { force: true });
  assert.equal(calls, 2);
});

test('tiered_expr billing expressions produce base token prices', () => {
  const body = {
    success: true,
    data: [
      {
        model_name: 'gpt-6.2-sol', quota_type: 0, model_ratio: 37.5, completion_ratio: 2,
        billing_mode: 'tiered_expr',
        billing_expr: 'len > 272000 ? tier("long_context", p * 4.32 + cr * 0.216 + cc * 5.4 + cc12h * 10.8 + c * 16.2) : tier("standard", p * 2.16 + cr * 0.108 + cc * 2.7 + cc12h * 5.4 + c * 10.8)',
      },
      {
        model_name: 'deepseek-flash', quota_type: 0, model_ratio: 37.5, completion_ratio: 1,
        billing_mode: 'tiered_expr',
        billing_expr: 'weekday("Asia/Shanghai") >= 1 && hour("Asia/Shanghai") < 12 ? tier("peak", p * 0.1714285714 + cr * 0.0034285714 + c * 0.6857142857) : tier("off_peak", p * 0.0857142857 + cr * 0.0017142857 + c * 0.3428571429)',
      },
    ],
    group_ratio: { default: 1, vip: 0.8 },
  };
  const table = parsePricing(body);
  assert.deepEqual(table.prices['gpt-6.2-sol'], { input: 2.16, output: 10.8, cacheRead: 0.108, cacheWrite: 2.7 });
  assert.deepEqual(table.prices['deepseek-flash'], { input: 0.0857142857, output: 0.3428571429, cacheRead: 0.0017142857, cacheWrite: 0.0857142857 });
  assert.equal(table.prices['gpt-6.2-sol'].input < 5, true, 'the default ratio 37.5 is not used');
  const vip = parsePricing(body, { group: 'vip' });
  assert.ok(Math.abs(vip.prices['gpt-6.2-sol'].input - 2.16 * 0.8) < 1e-9);
  assert.equal(ratesFromBillingExpr('tier("fixed", fixed(0.02))'), undefined);
});
