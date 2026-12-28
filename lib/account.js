   
                                                           
  
                                                                         
                                                                         
                                                             
   
import { fetchJson, unwrapApi, SiteError } from './util.js';

const finite = (value) => {
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(number) ? number : undefined;
};

const positive = (value, fallback) => {
  const number = finite(value);
  return number !== undefined && number > 0 ? number : fallback;
};

function normalizeTokenUsage(data) {
  const user = data?.user_quota && typeof data.user_quota === 'object' ? data.user_quota : undefined;
  return {
    object: typeof data?.object === 'string' ? data.object : 'token_usage',
    name: typeof data?.name === 'string' && data.name ? data.name : undefined,
    totalGranted: finite(data?.total_granted) ?? 0,
    totalUsed: finite(data?.total_used) ?? 0,
    totalAvailable: finite(data?.total_available) ?? 0,
    unlimitedQuota: data?.unlimited_quota === true,
    modelLimits: data?.model_limits && typeof data.model_limits === 'object' && !Array.isArray(data.model_limits) ? data.model_limits : undefined,
    modelLimitsEnabled: data?.model_limits_enabled === true,
    expiresAt: finite(data?.expires_at),
    ...(user ? {
      userQuota: {
        totalAvailable: finite(user.total_available) ?? 0,
        totalUsed: finite(user.total_used) ?? 0,
      },
    } : {}),
  };
}

export async function readTokenUsage(site, apiKey, { signal, fetchImpl } = {}) {
  const json = await fetchJson(`${site.baseURL}/api/usage/token/`, {
    apiKey,
    signal,
    headers: site.headers,
    ...(fetchImpl ? { fetchImpl } : {}),
  });
  const data = unwrapApi(json, { codeField: true, url: 'ModelHub token usage' });
  if (!data || typeof data !== 'object') throw new SiteError('ModelHub returned no token usage', 'BAD_RESPONSE');
  return normalizeTokenUsage(data);
}

function normalizeStatus(data) {
  const quotaPerUnit = positive(data?.quota_per_unit, 500000);
  const exchange = positive(data?.usd_exchange_rate, 1);
  const pricingUsdRate = positive(data?.pricing_usd_rate, exchange);
  const customRate = positive(data?.custom_currency_exchange_rate, 1);
  const displayType = typeof data?.quota_display_type === 'string' ? data.quota_display_type.toUpperCase() : undefined;
  const displayInCurrency = typeof data?.display_in_currency === 'boolean' ? data.display_in_currency : true;
  return {
    version: typeof data?.version === 'string' ? data.version : undefined,
    systemName: typeof data?.system_name === 'string' ? data.system_name : undefined,
    serverAddress: typeof data?.server_address === 'string' ? data.server_address : undefined,
    docsLink: typeof data?.docs_link === 'string' ? data.docs_link : undefined,
    quotaPerUnit,
    displayInCurrency,
    quotaDisplayType: displayType ?? (displayInCurrency ? 'USD' : 'TOKENS'),
    usdExchangeRate: exchange,
    pricingUsdRate,
    customCurrencySymbol: typeof data?.custom_currency_symbol === 'string' && data.custom_currency_symbol.trim() ? data.custom_currency_symbol.trim() : '$',
    customCurrencyExchangeRate: customRate,
  };
}

export async function readStatus(site, { signal, fetchImpl } = {}) {
  const json = await fetchJson(`${site.baseURL}/api/status`, {
    signal,
    headers: site.headers,
    ...(fetchImpl ? { fetchImpl } : {}),
  });
  const data = unwrapApi(json, { url: 'ModelHub status' });
  if (!data || typeof data !== 'object') throw new SiteError('ModelHub returned no status', 'BAD_RESPONSE');
  return normalizeStatus(data);
}

export async function readLogs(site, apiKey, { signal, fetchImpl } = {}) {
  const json = await fetchJson(`${site.baseURL}/api/log/token`, {
    apiKey,
    signal,
    headers: site.headers,
    ...(fetchImpl ? { fetchImpl } : {}),
  });
  const data = unwrapApi(json, { url: 'ModelHub usage logs' });
  return Array.isArray(data) ? data : [];
}
