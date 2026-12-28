   
                                                                            
                                                    
  
                                                                               
                                                                             
                                                                            
                                                                       
   
import { readFileSync } from 'node:fs';

const ALIASES = Object.freeze({
  'deepseek-v4.1-flash': 'deepseek-flash',
});

const num = (value) => {
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(number) && number > 0 ? number : undefined;
};

const entryOf = (item, currency) => {
  const input = num(item?.input);
  const output = num(item?.output);
  if (!input || !output) return undefined;
  const cacheRead = num(item?.cache_read);
  return {
    currency: typeof item?.currency === 'string' ? item.currency.toUpperCase() : currency,
    input,
    output,
    ...(cacheRead === undefined ? {} : { cacheRead }),
  };
};

export function parseOfficial(body) {
  const baseCurrency = typeof body?.currency === 'string' ? body.currency.toUpperCase() : 'USD';
  const models = {};
  const verified = body?.catalog_verified && typeof body.catalog_verified === 'object' ? body.catalog_verified : {};
  for (const [id, item] of Object.entries(verified)) {
    const entry = entryOf(item, baseCurrency);
    if (entry) models[id] = entry;
  }
  const manual = body?.models && typeof body.models === 'object' ? body.models : {};
  for (const [id, item] of Object.entries(manual)) {
    const entry = entryOf(item, baseCurrency);
    if (entry) models[id] = entry;
  }
  return {
    currency: baseCurrency,
    updated: typeof body?.updated === 'string' ? body.updated : undefined,
    models,
  };
}

export function loadOfficial(file) {
  try {
    return parseOfficial(JSON.parse(readFileSync(file, 'utf8')));
  } catch {
    return { currency: 'USD', models: {}, broken: true };
  }
}

export function officialFor(id, list) {
  if (!list?.models) return undefined;
  return list.models[id] ?? list.models[ALIASES[id]];
}

 
export function tierOf(tenths) {
  if (tenths >= 7) return 'clear';
  if (tenths >= 4) return 'blue';
  if (tenths >= 2) return 'teal';
  return 'band';
}

   
                                                                           
                                                                           
                         
   
export function discountFor(price, official, { pricingUsdRate = 7 } = {}) {
  if (!price || price.perCall !== undefined || !official) return undefined;
  if (!(price.input > 0) || !(price.output > 0)) return undefined;
  if (!(official.input > 0) || !(official.output > 0)) return undefined;
  const rate = Num(pricingUsdRate) > 0 ? Num(pricingUsdRate) : 7;
  const officialUsd = official.currency === 'CNY'
    ? { input: official.input / rate, output: official.output / rate }
    : { input: official.input, output: official.output };
  const currentUsd = { input: price.input / rate, output: price.output / rate };
  const ratio = Math.max(currentUsd.input / officialUsd.input, currentUsd.output / officialUsd.output);
  if (!Number.isFinite(ratio) || ratio >= 1) return undefined;
  const tenths = Math.ceil(Math.round(ratio * 1000) / 10) / 10;
  if (!(tenths > 0) || tenths >= 10) return undefined;
  const off = Math.round(100 - tenths * 10);
  return {
    ratio,
    tenths,
    off,
    tier: tierOf(tenths),
    official: { input: officialUsd.input, output: officialUsd.output, currency: 'USD' },
  };
}

function Num(value) {
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(number) ? number : undefined;
}

 
export function modelBadge(discount) {
  if (!discount) return undefined;
  return {
    text: {
      en: `${discount.off}% off`,
      zh: `${discount.tenths} 折`,
    },
    tone: 'success',
  };
}
