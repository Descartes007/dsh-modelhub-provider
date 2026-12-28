   
                                                                          
   
import http from 'node:http';

const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

const MODEL_DEFAULTS = {
  'gpt-5': { id: 'gpt-5', object: 'model', created: 1626777600, owned_by: 'openai', supported_endpoint_types: ['openai'] },
  'claude-sonnet-5': { id: 'claude-sonnet-5', object: 'model', created: 1626777600, owned_by: 'anthropic', supported_endpoint_types: ['anthropic'] },
  'gpt-5.6-sol': { id: 'gpt-5.6-sol', object: 'model', created: 1626777600, owned_by: 'openai', supported_endpoint_types: ['openai-response'] },
  'gemini-3-pro': { id: 'gemini-3-pro', object: 'model', created: 1626777600, owned_by: 'gemini', supported_endpoint_types: ['gemini'] },
  'gpt-image-2': { id: 'gpt-image-2', object: 'model', created: 1626777600, owned_by: 'openai', supported_endpoint_types: ['image-generation'] },
};

export async function startMockGateway({
  key = 'sk-test-modelhub-0000000000000001',
  models = ['gpt-5', 'claude-sonnet-5', 'gpt-5.6-sol'],
  listing = {},
  logs,
  status = {},
  pricing = {},
  image = true,
  images = [],
} = {}) {
  const seen = [];
  const items = models.map((name) => {
    const base = MODEL_DEFAULTS[name] ?? { id: name, object: 'model', created: 1626777600, owned_by: 'custom', supported_endpoint_types: ['openai'] };
    return { ...base, ...(listing[name] ?? {}) };
  });
  const pricingItems = Array.isArray(pricing) ? pricing : [
    { model_name: 'gpt-5', description: 'GPT test model', tags: 'chat', vendor_id: 1, quota_type: 0, model_ratio: 1, completion_ratio: 4, cache_ratio: 0.5, create_cache_ratio: 1, supported_endpoint_types: ['openai'] },
    { model_name: 'claude-sonnet-5', vendor_id: 2, quota_type: 0, model_ratio: 1.5, completion_ratio: 5, supported_endpoint_types: ['anthropic'] },
    { model_name: 'gpt-5.6-sol', vendor_id: 1, quota_type: 0, model_ratio: 2, completion_ratio: 4, supported_endpoint_types: ['openai-response'] },
    { model_name: 'gpt-image-2', vendor_id: 1, quota_type: 1, model_price: 0.04, supported_endpoint_types: ['image-generation'] },
  ];
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    seen.push({ method: req.method, route: url.pathname, headers: req.headers });
    const json = (body, code = 200) => {
      res.writeHead(code, { 'content-type': 'application/json' });
      res.end(JSON.stringify(body));
    };
    if (url.pathname === '/api/status') {
      return json({
        success: true,
        data: {
          version: '0.1.0-test',
          system_name: 'ModelHub',
          quota_per_unit: 500000,
          display_in_currency: true,
          quota_display_type: 'USD',
          usd_exchange_rate: 7,
          pricing_usd_rate: 1,
          custom_currency_symbol: '$',
          custom_currency_exchange_rate: 1,
          ...status,
        },
      });
    }
    if (url.pathname === '/api/pricing') {
      if (pricing === null) return json({ success: false, message: 'pricing is disabled' }, 403);
      return json({
        success: true,
        data: pricingItems,
        vendors: [
          { id: 1, name: 'OpenAI' },
          { id: 2, name: 'Anthropic' },
        ],
        group_ratio: { default: 1, vip: 0.8 },
        usable_group: { default: { desc: 'Default', ratio: 1 } },
        pricing_version: 'test-1',
        ...(Array.isArray(pricing) ? {} : pricing),
      });
    }
    if (url.pathname === '/v1/models') {
      if (req.headers.authorization !== `Bearer ${key}`) return json({ error: { message: 'invalid key' } }, 401);
      return json({ success: true, object: 'list', data: items });
    }
    if (url.pathname === '/api/usage/token/') {
      if (req.headers.authorization !== `Bearer ${key}`) return json({ code: false, message: 'invalid key' }, 401);
      return json({
        code: true,
        message: 'ok',
        data: {
          object: 'token_usage',
          name: 'test-key',
          total_granted: 1000000,
          total_used: 200000,
          total_available: 800000,
          unlimited_quota: false,
          model_limits: { 'gpt-5': true },
          model_limits_enabled: false,
          expires_at: 0,
          user_quota: { total_available: 5000000, total_used: 1000000 },
        },
      });
    }
    if (url.pathname === '/api/log/token') {
      if (req.headers.authorization !== `Bearer ${key}`) return json({ success: false, message: 'invalid key' }, 401);
      return json({ success: true, data: logs ?? [] });
    }
    if (url.pathname === '/v1/images/generations' && req.method === 'POST') {
      if (req.headers.authorization !== `Bearer ${key}`) return json({ error: { message: 'invalid key' } }, 401);
      if (!image) return json({ error: { message: 'image disabled' } }, 404);
      return json({ data: images.length ? images : [{ b64_json: PNG }] });
    }
    return json({ error: { message: 'not found' } }, 404);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    origin: `http://127.0.0.1:${port}`,
    key,
    seen,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}
