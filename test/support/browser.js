import fs from 'node:fs';
import vm from 'node:vm';

const sameDeps = (left, right) => Boolean(left && right && left.length === right.length && left.every((value, index) => Object.is(value, right[index])));

export function loadClient({ lang = 'en', services = ['connection', 'locale'], answer = async () => ({ ok: true, value: {} }), discover = async () => ({ ok: true, value: ['gpt-5'] }), credentials } = {}) {
  const runtime = {};
  const hook = (initial) => {
    const index = runtime.cursor;
    runtime.cursor += 1;
    if (!(index in runtime.current.hooks)) runtime.current.hooks[index] = initial();
    return runtime.current.hooks[index];
  };
  const React = {
    createElement(type, props, ...children) {
      return { type, props: { ...props, children: children.flat(Infinity) } };
    },
    useState(initial) {
      const cell = hook(() => ({ value: typeof initial === 'function' ? initial() : initial }));
      return [cell.value, (next) => {
        const value = typeof next === 'function' ? next(cell.value) : next;
        if (!Object.is(cell.value, value)) {
          cell.value = value;
          runtime.current.changed = true;
        }
      }];
    },
    useRef(initial) {
      return hook(() => ({ current: initial }));
    },
    useEffect(callback, deps) {
      const cell = hook(() => ({ deps: undefined, cleanup: undefined }));
      if (!sameDeps(cell.deps, deps)) {
        cell.deps = deps;
        runtime.effects.push(() => {
          cell.cleanup?.();
          cell.cleanup = callback();
        });
      }
    },
  };
  const document = {
    documentElement: { lang },
    baseURI: 'http://dsh.local/',
    head: { appendChild() {} },
    getElementById: () => null,
    createElement: () => ({}),
    addEventListener() {},
    removeEventListener() {},
  };
  const window = {
    __ModuleLoader__: {
      load(definition) {
        runtime.module = definition.factory((name) => {
          if (name === 'react') return React;
          return {};
        });
      },
    },
  };
  vm.runInNewContext(fs.readFileSync(new URL('../../client.js', import.meta.url), 'utf8'), {
    window,
    document,
    navigator: { language: lang, clipboard: { writeText: async () => {} } },
    URL,
    console,
    setTimeout: () => 0,
    clearTimeout: () => {},
    AbortController,
    crypto: globalThis.crypto,
  });

  const slots = new Map();
  const locale = { getLocale: () => ({ active: lang, locales: [], revision: 0 }), subscribe: () => () => {} };
  const connection = {
    rpc: {
      call: async (_channel, method, payload, signal) => answer(method.replace(/^modelhub\./, ''), payload, signal),
    },
  };
  const ctx = {
    slots: {
      inject(_name, register) {
        return register();
      },
      register(options, component) {
        slots.set(`${options.name}#${options.key ?? options.id}`, { options, component });
        return () => slots.delete(`${options.name}#${options.key ?? options.id}`);
      },
    },
    remote: {
      credentials: { set: async () => ({ ok: true }), unset: async () => ({ ok: true }), ...credentials },
      llm: { discoverModels: discover },
    },
    connection,
    locale,
    effect(run) {
      return run();
    },
    get(name) {
      return name === 'locale' ? locale : undefined;
    },
    inject(names, run) {
      const present = names.every((name) => (name === 'locale' ? true : services.includes(name)));
      if (present) run({ ...ctx, ...(services.includes('connection') ? { connection } : {}), locale });
    },
  };
  runtime.module.apply(ctx);

  const mount = (slotName, props = {}) => {
    const entry = slots.get(slotName);
    if (!entry) throw new Error(`slot not registered: ${slotName}`);
    const instances = new Map();
    let root;
    let alive = new Set();
    const pageState = { changed: false };

    const expand = (node, at) => {
      if (Array.isArray(node)) return node.map((child, index) => expand(child, `${at}/${child?.props?.key ?? index}`));
      if (!node || typeof node !== 'object') return node;
      if (typeof node.type !== 'function') return { ...node, props: { ...node.props, children: expand(node.props.children, at) } };
      const key = `${at}/${node.type.name}`;
      alive.add(key);
      const instance = instances.get(key) ?? instances.set(key, { hooks: [], effects: [], changed: pageState }).get(key);
      runtime.current = instance;
      runtime.cursor = 0;
      runtime.effects = [];
      const output = node.type(node.props);
      const pending = runtime.effects.slice();
      const expanded = expand(output, key);
      for (const effect of pending) effect();
      return expanded;
    };
    const cleanupStale = () => {
      for (const [key, instance] of [...instances]) {
        if (alive.has(key)) continue;
        for (const cell of instance.hooks) cell.cleanup?.();
        instances.delete(key);
      }
    };
    const draw = () => {
      pageState.changed = false;
      alive = new Set();
      const injected = entry.options.inject?.() ?? {};
      root = expand({ type: entry.component, props: { ...injected, ...props } }, '');
      cleanupStale();
    };
    const settle = async () => {
      for (let round = 0; round < 16; round += 1) {
        draw();
        await new Promise((resolve) => setImmediate(resolve));
      }
    };
    const react = async () => {
      for (let round = 0; round < 16; round += 1) {
        if (pageState.changed) draw();
        await new Promise((resolve) => setImmediate(resolve));
      }
    };
    const unmount = () => {
      alive = new Set();
      cleanupStale();
    };
    const walk = (node, visit) => {
      if (Array.isArray(node)) node.forEach((child) => walk(child, visit));
      else if (node && typeof node === 'object') {
        visit(node);
        walk(node.props.children, visit);
      }
    };
    const flatText = (node) => {
      if (Array.isArray(node)) return node.map(flatText).join(' ');
      if (node && typeof node === 'object') return flatText(node.props.children);
      return typeof node === 'string' || typeof node === 'number' ? String(node) : '';
    };
    return {
      settle,
      react,
      unmount,
      text: () => flatText(root).replace(/\s+/g, ' ').trim(),
      find(predicate) {
        const matches = [];
        walk(root, (node) => {
          if (predicate(node, flatText(node).trim())) matches.push(node);
        });
        return matches;
      },
    };
  };
  return { mount };
}
