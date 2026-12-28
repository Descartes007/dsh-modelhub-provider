import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLogs, summarizeUsage } from '../lib/usage.js';

const now = Date.UTC(2026, 11, 28, 12, 0, 0);
const logs = parseLogs({
  data: [
    { id: 3, type: 2, model_name: 'gpt-5', created_at: Math.floor((now - 60_000) / 1000), prompt_tokens: 100, completion_tokens: 20, quota: 500, use_time: 2 },
    { id: 2, type: 2, model_name: 'claude-sonnet-5', created_at: Math.floor((now - 2 * 86400_000) / 1000), prompt_tokens: 300, completion_tokens: 50, quota: 900, use_time: 3 },
    { id: 1, type: 2, model_name: 'gpt-5', created_at: Math.floor((now - 10 * 86400_000) / 1000), prompt_tokens: 1000, completion_tokens: 100, quota: 2000, use_time: 5 },
    { id: 0, type: 1, model_name: '', created_at: Math.floor((now - 60_000) / 1000), quota: 10000 },
  ],
});

test('summarizeUsage filters by range and consumption log type', () => {
  const week = summarizeUsage(logs, { range: '7d', now });
  assert.equal(week.total.calls, 2);
  assert.equal(week.total.tokens, 470);
  assert.equal(week.total.quota, 1400);
  assert.deepEqual(week.byModel.map((row) => row.model), ['claude-sonnet-5', 'gpt-5']);
  assert.equal(week.recent[0].model, 'gpt-5');
  const month = summarizeUsage(logs, { range: '30d', now });
  assert.equal(month.total.calls, 3);
  const all = summarizeUsage(logs, { range: 'all', now });
  assert.equal(all.total.quota, 3400);
});

test('summarizeUsage marks a full 1000-entry log as truncated', () => {
  const full = Array.from({ length: 1000 }, (_, index) => ({ createdAt: now - index * 1000, type: 2, model: 'gpt-5', quota: 1, promptTokens: 1, completionTokens: 0, useTime: 0 }));
  const result = summarizeUsage(full, { range: 'all', now });
  assert.equal(result.available, 1000);
  assert.equal(result.truncated, true);
});
