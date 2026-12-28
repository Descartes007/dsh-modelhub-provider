import test from 'node:test';
import assert from 'node:assert/strict';
import { discountFor, modelBadge, officialFor, parseOfficial, tierOf } from '../lib/official.js';

const list = parseOfficial({
  currency: 'USD',
  models: { 'deepseek-flash': { input: 0.15, output: 0.6, cache_read: 0.003 } },
  catalog_verified: {
    'claude-sonnet-5': { currency: 'USD', input: 2, output: 10, cache_read: 0.2 },
    'glm-5.4': { currency: 'CNY', input: 8, output: 28, cache_read: 2 },
  },
});

test('officialFor reads verified prices and the deepseek alias', () => {
  assert.equal(officialFor('claude-sonnet-5', list).currency, 'USD');
  assert.equal(officialFor('glm-5.4', list).currency, 'CNY');
  assert.deepEqual(officialFor('deepseek-v4.1-flash', list), list.models['deepseek-flash']);
  assert.equal(officialFor('missing', list), undefined);
});

test('discountFor converts USD official prices with pricingUsdRate and compares CNY directly', () => {
  const deepseek = discountFor(
    { input: 0.6, output: 2.4 },
    officialFor('deepseek-flash', list),
    { pricingUsdRate: 7 },
  );
  assert.equal(deepseek.tenths, 5.8);
  assert.equal(deepseek.off, 42);
  assert.equal(deepseek.tier, 'blue');
  assert.deepEqual(modelBadge(deepseek), { text: { en: '42% off', zh: '5.8 折' }, tone: 'success' });

  const glm = discountFor({ input: 4.8, output: 16.8 }, officialFor('glm-5.4', list), { pricingUsdRate: 7 });
  assert.equal(glm.tenths, 6);
  assert.equal(glm.off, 40);
  assert.equal(glm.tier, 'blue');
  assert.deepEqual(glm.official, { input: 8 / 7, output: 4, currency: 'USD' });
  assert.equal(tierOf(7), 'clear');
});

test('discountFor hides equal, higher, unknown or per-call prices', () => {
  const official = officialFor('claude-sonnet-5', list);
  assert.equal(discountFor({ input: 14, output: 70 }, official), undefined);
  assert.equal(discountFor({ input: 21, output: 105 }, official), undefined);
  assert.equal(discountFor({ input: 2, output: 10 }, official, { pricingUsdRate: 1 }), undefined);
  assert.equal(discountFor({ input: 1, output: 5 }, undefined), undefined);
  assert.equal(discountFor({ perCall: 0.01 }, official), undefined);
  assert.equal(modelBadge(undefined), undefined);
});
