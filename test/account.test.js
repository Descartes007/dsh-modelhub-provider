import test from 'node:test';
import assert from 'node:assert/strict';
import { readLogs, readStatus, readTokenUsage } from '../lib/account.js';

const jsonResponse = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const site = { baseURL: 'http://hub.test', headers: {} };

test('readTokenUsage understands the code envelope and optional user quota', async () => {
  const usage = await readTokenUsage(site, 'sk-test', {
    fetchImpl: async () => jsonResponse({
      code: true,
      message: 'ok',
      data: {
        object: 'token_usage', name: 'key', total_granted: 100, total_used: 20, total_available: 80,
        unlimited_quota: false, model_limits: { 'gpt-5': true }, model_limits_enabled: true, expires_at: 123,
        user_quota: { total_available: 500, total_used: 100 },
      },
    }),
  });
  assert.equal(usage.name, 'key');
  assert.equal(usage.totalAvailable, 80);
  assert.deepEqual(usage.userQuota, { totalAvailable: 500, totalUsed: 100 });
  await assert.rejects(readTokenUsage(site, 'sk-test', {
    fetchImpl: async () => jsonResponse({ code: false, message: 'bad key' }, 401),
  }), { code: 'AUTH' });
});

test('readStatus normalizes currency and quota fields', async () => {
  const status = await readStatus(site, {
    fetchImpl: async () => jsonResponse({
      success: true,
      data: {
        version: '1.2.3', system_name: 'Hub', quota_per_unit: 500000, display_in_currency: true,
        quota_display_type: 'cny', usd_exchange_rate: 7, pricing_usd_rate: 6.8, custom_currency_symbol: '¤',
        custom_currency_exchange_rate: 2, server_address: 'https://hub.example',
      },
    }),
  });
  assert.equal(status.version, '1.2.3');
  assert.equal(status.quotaPerUnit, 500000);
  assert.equal(status.quotaDisplayType, 'CNY');
  assert.equal(status.usdExchangeRate, 7);
  assert.equal(status.pricingUsdRate, 6.8);
  assert.equal(status.customCurrencySymbol, '¤');
});

test('readLogs returns an array and rejects a failed envelope', async () => {
  assert.deepEqual(await readLogs(site, 'sk-test', {
    fetchImpl: async () => jsonResponse({ success: true, data: [{ id: 1 }] }),
  }), [{ id: 1 }]);
  await assert.rejects(readLogs(site, 'sk-test', {
    fetchImpl: async () => jsonResponse({ success: false, message: 'down' }),
  }), { code: 'API_REJECTED' });
});
