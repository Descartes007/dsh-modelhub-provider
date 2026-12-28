import { LlmAdapter, LlmError } from '@deepseek-ai/dsh-llm';
import { PiAiAdapter } from '@deepseek-ai/dsh-llm-pi-ai';
import { createProvider } from '@earendil-works/pi-ai';
import { openAICompletionsApi } from '@earendil-works/pi-ai/api/openai-completions.lazy';
import { openAIResponsesApi } from '@earendil-works/pi-ai/api/openai-responses.lazy';
import { anthropicMessagesApi } from '@earendil-works/pi-ai/api/anthropic-messages.lazy';
import { googleGenerativeAIApi } from '@earendil-works/pi-ai/api/google-generative-ai.lazy';
import { fingerprint } from './util.js';

function imageBudget(maxBytes) {
  if (!maxBytes) return {};
  const limit = Math.min(Math.max(Math.floor(maxBytes / 2), 1024 * 1024), 20 * 1024 * 1024);
  return {
    maxRequestImageBytes: limit,
    maxRequestImages: 50,
    imageOffloadCountQuantum: 10,
    requestImagePixelBudget: 4194304,
    requestImageMaxBytes: 1048576,
    maxImageBytes: 1048576,
    requestImageBudgetCount: 20,
  };
}

function ceilingApi(api, limits) {
  const run = (method) => (model, context, options) => {
    const cap = limits.get(model.id);
    const adjusted = options?.maxTokens > cap ? { ...options, maxTokens: cap } : options;
    return api[method](model, context, adjusted);
  };
  return { ...api, stream: run('stream'), streamSimple: run('streamSimple') };
}

function providerFor(site, items) {
  const limits = new Map(items.map((item) => [item.model.id, item.ceiling ?? item.model.maxTokens]));
  const wire = (api) => ceilingApi(api, limits);
  return createProvider({
    id: site.id,
    name: site.displayName,
    baseUrl: `${site.baseURL}/v1`,
    auth: {
      apiKey: {
        name: site.displayName,
        resolve: ({ credential }) => Promise.resolve({
          auth: credential?.key === undefined ? {} : { apiKey: credential.key },
          source: site.displayName,
        }),
      },
    },
    models: items.map((item) => item.model),
    api: {
      'openai-completions': wire(openAICompletionsApi()),
      'openai-responses': wire(openAIResponsesApi()),
      'anthropic-messages': wire(anthropicMessagesApi()),
      'google-generative-ai': wire(googleGenerativeAIApi()),
    },
  });
}

export class ModelHubAdapter extends LlmAdapter {
  constructor(host) {
    super();
    this.host = host;
    this.cache = new Map();
  }

  imageRequestTarget(provider, model, image) {
    const inner = this.cache.get(provider)?.value.inner;
    if (inner) {
      try {
        return inner.imageRequestTarget(provider, model, image);
      } catch {
        return super.imageRequestTarget(provider, model, image);
      }
    }
    return super.imageRequestTarget(provider, model, image);
  }

  providerInfo(provider) {
    return { id: provider, name: this.host.site(provider).displayName };
  }

  providerRetryPolicy() {
    return this.host.retryPolicy();
  }

  async bind(provider, signal) {
    const snapshot = this.host.capture(provider);
    const site = snapshot.site;
    const retryPolicy = this.host.retryPolicy();
    const idleTimeout = this.host.streamIdleTimeoutMs();
    const apiKey = await snapshot.requireApiKey();
    const resolved = await snapshot.models({ signal });
    const key = JSON.stringify([site, fingerprint(apiKey), resolved.stamp, idleTimeout, retryPolicy, resolved.maxRequestBytes]);
    const hit = this.cache.get(provider);
    if (hit?.key === key) return hit.value;
    const profile = {
      provider: site.id,
      displayName: site.displayName,
      apiKeyEnv: snapshot.apiKeyRef,
      headers: { ...site.headers, ...(this.host.clientHeaders?.(site) ?? {}) },
      streamIdleTimeoutMs: idleTimeout,
      ...imageBudget(resolved.maxRequestBytes),
      retryPolicy,
      configuredMaxTokens: new Map(resolved.items.filter((item) => item.pinnedMaxTokens !== undefined).map((item) => [item.model.id, item.pinnedMaxTokens])),
      modelErrors: new Map(),
      piProvider: providerFor(site, resolved.items),
    };
    const profiles = new Map([[site.id, profile]]);
    const inner = new PiAiAdapter({
      profiles: () => profiles,
      resolveApiKey: async () => apiKey,
      auth: undefined,
      resolveAttachments: this.host.resolveAttachments,
      resolveImageAccess: this.host.resolveImageAccess,
      onReplayDegrade: ({ model, reason }) => this.host.logger?.warn?.(`modelhub: replay degraded for ${model}: ${reason}`),
    });
    const value = { inner, resolved };
    this.cache.set(provider, { key, value });
    return value;
  }

  async listModels(provider) {
    const snapshot = this.host.capture(provider);
    let resolved;
    try {
      resolved = await snapshot.models();
    } catch (error) {
      this.host.reportError(provider, error);
      return [];
    }
    let badges;
    try {
      badges = await this.host.badges?.(provider, resolved);
    } catch {
      badges = undefined;
    }
    const rows = [];
    for (const { model } of resolved.items) {
      const badge = badges?.get(model.id);
      rows.push({ provider, id: model.id, name: model.name, inputModalities: model.input, ...(badge ? { badge } : {}) });
    }
    return this.host.present(provider, rows);
  }

  async resolveModel(provider, model, signal) {
    const { inner } = await this.bind(provider, signal);
    return inner.resolveModel(provider, model, signal);
  }

  async prepareCall(provider, model, signal) {
    const { inner } = await this.bind(provider, signal);
    return inner.prepareCall(provider, model, signal);
  }

  async *stream(options) {
    const { inner, resolved } = await this.bind(options.provider, options.signal);
    if (!resolved.items.some((item) => item.model.id === options.model)) {
      throw new LlmError(`modelhub: model "${options.model}" is not available on this route`, 'UNKNOWN_MODEL');
    }
    yield* inner.stream(options);
  }
}
