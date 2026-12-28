import fs from 'node:fs';
import { registerHooks } from 'node:module';
import os from 'node:os';
import path from 'node:path';

const mocks = {
  '@deepseek-ai/schemastery': 'const chain=new Proxy(function(){},{get:()=>chain,apply:()=>chain});export default chain;',
  '@deepseek-ai/dsh-credentials': 'export const credentialRef=(value)=>value;',
  '@deepseek-ai/dsh-llm': `
    export class LlmError extends Error { constructor(message, code, options) { super(message, options); this.code = code; } }
    export class LlmAdapter { imageRequestTarget() {} }
    export const RetryPolicySchema = {};
    export const attributionHeaders = () => ({ 'user-agent': 'deepseek-harness/' + (globalThis.mockDshVersion ?? '0.4.0-rc.1') });
    export const resolveImageAttachmentAccess = () => undefined;
    export const resolveRetryPolicy = (value) => value;`,
  '@deepseek-ai/dsh-llm-pi-ai': 'export class PiAiAdapter { constructor(config) { this.config = config; } }',
  '@earendil-works/pi-ai': 'export const createProvider=(value)=>value;',
  '@earendil-works/pi-ai/api/openai-completions.lazy': 'export const openAICompletionsApi=()=>({});',
  '@earendil-works/pi-ai/api/openai-responses.lazy': 'export const openAIResponsesApi=()=>({});',
  '@earendil-works/pi-ai/api/anthropic-messages.lazy': 'export const anthropicMessagesApi=()=>({});',
  '@earendil-works/pi-ai/api/google-generative-ai.lazy': 'export const googleGenerativeAIApi=()=>({});',
};

registerHooks({
  resolve(specifier, context, next) {
    if (mocks[specifier]) return { url: `data:text/javascript,${encodeURIComponent(mocks[specifier])}`, shortCircuit: true };
    return next(specifier, context);
  },
});

if (!process.env.DSH_HOME || !path.isAbsolute(process.env.DSH_HOME)) {
  process.env.DSH_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'modelhub-host-home-'));
}

const { apply } = await import('../../index.js');

export function startPlugin({ config = {}, key, services = ['tools', 'connection', 'settings'], extra = {}, llm = {} } = {}) {
  let stored = config;
  const hooks = new Map();
  const emitted = [];
  const warnings = [];
  const tools = new Map();
  const routes = new Map();
  const writes = [];
  const directories = [];
  const registeredRoutes = [];
  const cleanups = [];
  let adapter;
  let discovery;
  const has = (name) => services.includes(name);
  const available = {
    credentials: { resolve: async () => (key ? { value: key } : undefined) },
    ...(has('tools') ? { tools: { register(tool) { tools.set(tool.name, tool); return () => tools.delete(tool.name); } } } : {}),
    ...(has('connection') ? { connection: { fetch: { register(route) { routes.set(route.path, route); return () => routes.delete(route.path); } } } } : {}),
    ...(has('settings') ? { settings: { writable: true, mutate: async (ns, ops) => { writes.push({ ns, ops }); } } } : {}),
    ...extra,
  };
  const ctx = {
    fiber: { entry: { options: { id: 'modelhub' } } },
    logger: { warn: (line) => warnings.push(String(line)), error: (line) => warnings.push(String(line)) },
    get: (name) => available[name],
    effect(run) {
      const undo = run();
      if (typeof undo === 'function') cleanups.push(undo);
    },
    on(event, listener) {
      hooks.set(event, listener);
    },
    emit(...args) {
      emitted.push(args);
    },
    inject(names, run) {
      if (names.every((name) => available[name])) run({ ...ctx, ...available });
    },
    llm: {
      registerAdapter(list, implementation) {
        adapter = implementation;
        registeredRoutes.push(list);
        const unregister = () => {};
        unregister.replace = (next) => registeredRoutes.push(next);
        return unregister;
      },
      registerConfigurableProviders(entries) {
        directories.push(entries);
        const unregister = () => {};
        unregister.replace = (next) => directories.push(next);
        return unregister;
      },
      registerModelDiscovery(_namespace, run) {
        discovery = run;
        return () => { discovery = undefined; };
      },
      ...llm,
    },
  };
  apply(ctx, { get: () => stored });
  return {
    adapter,
    tools,
    routes,
    writes,
    emitted,
    warnings,
    directories,
    registeredRoutes,
    discover: (request = {}) => discovery({ provider: 'modelhub', ...request }),
    fire(event, ...args) {
      hooks.get(event)?.(...args);
    },
    configure(next) {
      stored = next;
      hooks.get('loader/volatile-update')?.();
    },
    dispose() {
      return Promise.all(cleanups.splice(0).reverse().map((undo) => undo()));
    },
    async call(name, payload = {}) {
      const route = routes.get(`/api/modelhub.${name}`);
      const response = await route.fetch(new Request(`http://dsh.local/api/modelhub.${name}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type: 'client-request', rpcId: 'test', method: `modelhub.${name}`, payload }),
      }));
      const answer = await response.json();
      return { ...answer.result, raw: JSON.stringify(answer) };
    },
  };
}
