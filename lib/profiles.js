   
                                                                 
  
                                                                        
                                                                             
                                                                              
                                                                                
   
import { baseUrlFor } from './util.js';
import { piCost } from './pricing.js';

export const DEFAULT_CONTEXT_WINDOW = 128_000;
export const DEFAULT_MAX_TOKENS = 32_768;
export const OUTPUT_CEILING = 128_000;
export const APIS = Object.freeze(['openai-completions', 'anthropic-messages', 'openai-responses', 'google-generative-ai']);
export const LEVELS = Object.freeze(['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max']);

const clampWindow = (value) => (Number.isInteger(value) && value > 0 ? value : undefined);

const isClaude = (id) => /(^|\/)claude/i.test(id);
const defaultApi = (id) => (isClaude(id) ? 'anthropic-messages' : 'openai-completions');

   
                              
                        
                                                                         
                                                                           
                                                                                        
   
export function pickApi(id, protocols, preferred) {
  const fallback = preferred ?? defaultApi(id);
  if (!Array.isArray(protocols)) return fallback;
  const offered = protocols.filter((api) => APIS.includes(api));
  if (!offered.length) return undefined;
  if (offered.includes(fallback)) return fallback;
  return APIS.find((api) => offered.includes(api));
}

   
                     
                                                 
                                                             
                                                                  
                                                                          
   
export function resolveModel(site, entry, { override = {}, price } = {}) {
  const api = override.api
    ? (APIS.includes(override.api) ? override.api : undefined)
    : pickApi(entry.id, entry.protocols);
  if (!api) return undefined;

  const input = override.input?.length
    ? override.input.filter((modality) => modality === 'text' || modality === 'image')
    : entry.input?.filter((modality) => modality === 'text' || modality === 'image')?.length
      ? entry.input.filter((modality) => modality === 'text' || modality === 'image')
      : ['text'];

  const levels = Array.isArray(override.reasoningLevels)
    ? override.reasoningLevels.filter((level) => LEVELS.includes(level))
    : undefined;
  const reasoning = Boolean(levels?.some((level) => level !== 'off'));
  let thinkingLevelMap;
  if (levels?.length) {
    thinkingLevelMap = {};
    for (const level of LEVELS) {
      if (!levels.includes(level) || level === 'off') thinkingLevelMap[level] = null;
      else thinkingLevelMap[level] = level;
    }
  }

  const contextWindow = clampWindow(override.contextWindow) ?? clampWindow(entry.contextWindow) ?? DEFAULT_CONTEXT_WINDOW;
  const publishedLimit = clampWindow(entry.maxTokens);
  const ceiling = Math.min(OUTPUT_CEILING, publishedLimit ?? OUTPUT_CEILING);
  const asked = clampWindow(override.maxTokens);
  const pinned = asked === undefined ? undefined : Math.min(asked, ceiling);
  const knownCap = publishedLimit ?? Math.min(DEFAULT_MAX_TOKENS, Math.floor(contextWindow / 2));
  const maxTokens = pinned ?? Math.max(1, Math.min(knownCap, ceiling, contextWindow));

  return {
    ...(pinned !== undefined ? { pinnedMaxTokens: pinned } : {}),
    ...(pinned !== undefined && pinned < asked ? { cut: { asked, sent: pinned, why: publishedLimit ? 'model' : 'unknown' } } : {}),
    ceiling: Math.max(ceiling, pinned ?? 0),
    model: {
      id: entry.id,
      name: override.name || entry.id,
      api,
      provider: site.id,
      baseUrl: baseUrlFor(site.baseURL, api),
      reasoning,
      input,
      cost: piCost(price),
      contextWindow,
      maxTokens,
      ...(reasoning && thinkingLevelMap ? { thinkingLevelMap } : {}),
    },
  };
}
