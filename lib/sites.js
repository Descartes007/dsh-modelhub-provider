   
                                                       
  
                                                                            
                                                                             
                                   
   
import { siteRoot } from './util.js';
import { normalizeModelOverrides } from './model-overrides.js';

export const SITES = Object.freeze([
  Object.freeze({
    id: 'modelhub',
    displayName: 'ModelHub',
    baseURL: 'https://modelhub.crabcrab.cc',
    apiKeyEnv: 'MODELHUB_API_KEY',
  }),
]);

export const SITE_IDS = Object.freeze(SITES.map((site) => site.id));

 
const CONSOLE_PAGES = Object.freeze({
  keys: '/keys',
  billing: '/wallet',
  usage: '/usage-logs',
  pricing: '/pricing',
});

   
                                                      
                                                     
                                                                             
   
export function resolveSites(raw, env = process.env) {
  const stored = raw?.sites ?? {};
  return SITES.map((site) => {
    const conf = stored[site.id] ?? {};
    const configured = typeof conf.baseURL === 'string' && conf.baseURL.trim() ? conf.baseURL : undefined;
    const fromEnv = site.id === 'modelhub' && typeof env?.MODELHUB_BASE_URL === 'string' && env.MODELHUB_BASE_URL.trim()
      ? env.MODELHUB_BASE_URL
      : undefined;
    const baseURL = siteRoot(configured ?? fromEnv ?? site.baseURL);
    const consoleURL = siteRoot(conf.consoleURL || baseURL);
    return {
      id: site.id,
      enabled: conf.enabled !== false,
      displayName: conf.displayName || site.displayName,
      baseURL,
      consoleURL,
      apiKeyEnv: conf.apiKeyEnv || site.apiKeyEnv,
      headers: { ...(conf.headers ?? {}) },
       
      models: Array.isArray(conf.models) ? conf.models.filter((model) => model && typeof model.id === 'string' && model.id) : [],
      modelOverrides: normalizeModelOverrides(conf.modelOverrides),
    };
  });
}

 
export function consoleLinks(site) {
  const root = siteRoot(site.consoleURL || site.baseURL);
  return {
    console: root,
    keys: `${root}${CONSOLE_PAGES.keys}`,
    billing: `${root}${CONSOLE_PAGES.billing}`,
    usage: `${root}${CONSOLE_PAGES.usage}`,
    pricing: `${root}${CONSOLE_PAGES.pricing}`,
  };
}
