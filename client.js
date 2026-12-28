   
                           
  
                                                                              
                                                                              
                                                                              
                                                             
   
window.__ModuleLoader__.load({
  id: '@modelhub/dsh-modelhub-provider',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useEffect, useRef, useState } = React;

    const NS = 'modelhub';
    const PACKAGE = '@modelhub/dsh-modelhub-provider';
    const ROUTE = 'modelhub';
    const KEY_REF = 'MODELHUB_API_KEY';
    const PANEL_ID = 'modelhub-panel';
    let localeService;
    let pageConnection;

    const ZH = {
      entry: 'ModelHub',
      summary: '在下方粘贴 ModelHub 中继密钥并保存，然后在模型选择器里选择 ModelHub 的模型。',
      connect: '连接 ModelHub',
      connected: '已连接',
      label: 'API 密钥',
      placeholder: '粘贴以 sk- 开头的密钥',
      placeholderReplace: '粘贴新密钥以替换',
      save: '验证并保存',
      saving: '验证中…',
      remove: '移除',
      removeConfirm: '确认移除',
      cancel: '取消',
      replaceKey: '更换密钥',
      getKey: '获取密钥',
      console: '控制台',
      newTab: '（在新标签页打开）',
      empty: '请先粘贴密钥。',
      badFormat: 'ModelHub 中继密钥以 sk- 开头且不含空格，请检查是否复制完整。',
      auth: 'ModelHub 没有接受这个密钥，请检查它是否已删除或禁用。',
      network: '无法连接 ModelHub，请检查网关地址、网络或代理后重试。',
      notSaved: (m) => `密钥没有保存：${m}`,
      notRemoved: (m) => `密钥没有移除：${m}`,
      storedBroken: (m) => `已保存的密钥无法读取模型列表：${m}`,
      saved: (n) => `已保存，可用 ${n} 个模型。`,
      savedUnknown: '密钥已保存。',
      savedEmpty: '已保存，但这个密钥目前没有可用的对话模型，请检查模型权限。',
      removed: '密钥已移除。',
      removedEnv: '已从 DSH 凭据库移除，但启动环境变量仍提供密钥，页面继续使用环境变量。',
      envKeyHint: '密钥来自启动环境变量；要移除请修改环境变量。',
      refused: 'DSH 拒绝了这次操作。',
      checking: '正在读取模型列表…',
      ready: (n) => `${n} 个可用模型`,
      missing: '保存密钥后，模型会出现在模型选择器里。',
      keyInUse: '正在用的密钥',
      keyUnset: '未设置',
      keySet: '已设置',
      keyFromEnv: '来自启动环境变量',
      noConnectionHint: '当前没有可用的 DSH 连接服务：只能验证并保存到默认凭据引用，模型管理、用量和自检不可用；自定义 apiKeyEnv 请在连接恢复后保存。',
      tabs: 'ModelHub 设置',
      tabSetup: '开始使用',
      tabModels: '模型管理',
      tabUsage: '用量统计',
      tabImage: '图像生成',
      setupTitle: '连接 ModelHub',
      setupDesc: '一条中继密钥就能让 DSH 使用这个 ModelHub 网关上的模型。',
      setupStep1: '在 ModelHub 控制台的 API 密钥页面创建密钥。',
      setupStep2: '把以 sk- 开头的密钥粘贴到上方并点“验证并保存”。',
      setupStep3: '回到对话，在模型选择器里选择 ModelHub 的模型。',
      setupNote: '密钥只保存在 DSH 凭据库里，不写入配置文件，也不会再显示。',
      connOk: '连接正常',
      connBad: '连接异常',
      connWait: '检查中…',
      balanceKeyName: '密钥名称',
      balanceKeyQuota: '密钥可用额度',
      balanceUsed: '已用',
      balanceRemaining: '剩余',
      balanceUser: '账户额度',
      balanceUnlimited: '不限',
      balanceExpires: '过期时间',
      balanceNoLimit: '永不',
      balanceUnavailable: '额度信息暂不可用',
      keysLink: 'API 密钥',
      billingLink: '余额与账单',
      usageLink: '用量日志',
      pricingLink: '模型广场',
      modelsTitle: '模型管理',
      modelsCount: (a, b) => `显示 ${a} / ${b}`,
      modelsHint: '隐藏只会把模型从选择器移除，已经在用它的会话仍可继续。',
      search: '搜索模型',
      filterAll: '全部',
      filterShown: '已显示',
      filterHidden: '已隐藏',
      discountFilter: '有折扣',
      discountBadge: (tenths, off) => `${tenths} 折`,
      resetDefaults: '恢复默认',
      noModels: '这个密钥没有可用的对话模型。',
      noMatch: '没有匹配的模型。',
      rename: '改名',
      renameFor: (id) => `为 ${id} 设置显示名称`,
      renameSave: '保存名称',
      renameCancel: '取消改名',
      perMillion: (input, output) => `输入 ${input} / 输出 ${output} / 百万 Token`,
      perCall: (price) => `${price} / 次`,
      context: (n) => `${n} 上下文`,
      pricingOff: '价格目录不可用',
      reload: '刷新',
      otherVendor: '其他',
      show: '显示',
      hide: '隐藏',
      showAll: '全部显示',
      hideAll: '全部隐藏',
      outputCut: (asked, sent) => `配置的 maxTokens 为 ${asked}，实际发送 ${sent}。`,
      pinned: (n) => `配置文件列出了 ${n} 个模型，这里只能管理这些模型。`,
      usageTitle: '用量统计',
      usageRange7: '近 7 天',
      usageRange30: '近 30 天',
      usageRangeAll: '全部',
      usageCalls: '调用次数',
      usageTokens: 'Token 总数',
      usageInput: '输入 Token',
      usageOutput: '输出 Token',
      usageQuota: '消耗额度',
      usageByModel: '按模型',
      usageRecent: '最近调用',
      usageNone: '这个时间范围内没有消耗记录。',
      usageNote: '数据来自 ModelHub 为该密钥保存的最近 1000 条日志，费用以控制台账单为准。',
      usageModel: '模型',
      usageTokensCol: 'Token',
      usageTime: '时间',
      usageRecentMore: '展开更多',
      usageRecentLess: '收起',
      usageTruncated: '日志达到 1000 条上限，更早的记录未包含在内。',
      usageUnavailable: '暂时读不到用量日志。',
      imageTitle: '图像生成',
      imageHint: '开启后，模型可以在对话中调用 ModelHub 的图像生成接口。每生成一张图都会产生费用。',
      imageEnable: '启用对话生图工具',
      imageModel: '生图模型',
      imageNoModel: '请选择一个生图模型。',
      imageHistory: '生成历史',
      imageHistoryEmpty: '还没有生成过图片。',
      imageReload: '重新加载',
      imageMissing: '图片文件已不存在。',
      imageProblem: '无法读取生图配置：',
      imageUnavailable: '当前 DSH 没有提供工具注册服务，无法开启对话生图。',
      imageSaved: '已保存。',
      imageModelMissing: (model) => `当前生图模型 ${model} 已不在网关的可用列表中，请重新选择。`,
      imageOpen: '打开图片',
      checkTitle: '连接自检与诊断',
      checkHint: '只读取版本、网关状态、模型列表和价格，不调用模型、不产生费用。',
      checkOpen: '开始自检',
      checkClose: '收起自检',
      checkAgain: '重新自检',
      checkCopy: '复制诊断信息',
      checkCopied: '已复制',
      checkCopyFailed: '复制失败',
      checkLoading: '正在检查…',
      quotaUnit: '额度',
      loading: '加载中…',
      needKey: '保存密钥后才能使用。',
      readOnly: '当前 DSH 不允许在这里修改配置。',
      loadFailed: (m) => `读取失败：${m}`,
      savedKey: '已保存。',
      refresh: '刷新',
    };

    const EN = {
      entry: 'ModelHub',
      summary: 'Paste your ModelHub relay key below and save it, then pick a ModelHub model in the model picker.',
      connect: 'Connect ModelHub',
      connected: 'Connected',
      label: 'API key',
      placeholder: 'Paste your key (starts with sk-)',
      placeholderReplace: 'Paste a new key to replace it',
      save: 'Verify and save',
      saving: 'Verifying…',
      remove: 'Remove',
      removeConfirm: 'Confirm removal',
      cancel: 'Cancel',
      replaceKey: 'Replace key',
      getKey: 'Get a key',
      console: 'Console',
      newTab: ' (opens in a new tab)',
      empty: 'Paste a key first.',
      badFormat: 'A ModelHub relay key starts with sk- and has no spaces. Check that it was pasted completely.',
      auth: 'ModelHub did not accept this key. Check that it has not been deleted or disabled.',
      network: 'Could not reach ModelHub. Check the gateway address, network or proxy and try again.',
      notSaved: (m) => `The key was not saved: ${m}`,
      notRemoved: (m) => `The key was not removed: ${m}`,
      storedBroken: (m) => `The saved key cannot read the model list: ${m}`,
      saved: (n) => `Saved — ${n} model${n === 1 ? '' : 's'} available.`,
      savedUnknown: 'Key saved.',
      savedEmpty: 'Saved, but this key has no chat models available right now. Check its model permissions.',
      removed: 'Key removed.',
      removedEnv: 'Removed from DSH credentials, but the launching environment still provides a key; the page keeps using it.',
      envKeyHint: 'The key comes from the launching environment; change the environment variable to remove it.',
      refused: 'DSH refused this operation.',
      checking: 'Reading the model list…',
      ready: (n) => `${n} model${n === 1 ? '' : 's'} available`,
      missing: 'Save a key and the models appear in the model picker.',
      keyInUse: 'Key in use',
      keyUnset: 'Not set',
      keySet: 'Set',
      keyFromEnv: 'from the environment',
      noConnectionHint: 'No DSH connection service is available: only verification and saving to the default credential reference work here. Model management, usage and self-check need the connection; use a connected DSH page to save a custom apiKeyEnv.',
      tabs: 'ModelHub settings',
      tabSetup: 'Get started',
      tabModels: 'Models',
      tabUsage: 'Usage',
      tabImage: 'Images',
      setupTitle: 'Connect ModelHub',
      setupDesc: 'One relay key lets DSH use the models on this ModelHub gateway.',
      setupStep1: 'Create a key on the API keys page of the ModelHub console.',
      setupStep2: 'Paste the key that starts with sk- above and choose “Verify and save”.',
      setupStep3: 'Back in a conversation, pick a ModelHub model in the model picker.',
      setupNote: 'The key is kept in DSH\'s credential store only, never written to configuration or shown again.',
      connOk: 'Connected',
      connBad: 'Problem',
      connWait: 'Checking…',
      balanceKeyName: 'Key name',
      balanceKeyQuota: 'Available key quota',
      balanceUsed: 'Used',
      balanceRemaining: 'Remaining',
      balanceUser: 'Account quota',
      balanceUnlimited: 'No limit',
      balanceExpires: 'Expires',
      balanceNoLimit: 'Never',
      balanceUnavailable: 'Quota details are unavailable',
      keysLink: 'API keys',
      billingLink: 'Balance and billing',
      usageLink: 'Usage logs',
      pricingLink: 'Model square',
      modelsTitle: 'Models',
      modelsCount: (a, b) => `${a} of ${b} shown`,
      modelsHint: 'Hiding a model removes it from the picker. Existing conversations can still use it.',
      search: 'Search models',
      filterAll: 'All',
      filterShown: 'Shown',
      filterHidden: 'Hidden',
      discountFilter: 'Discounted',
      discountBadge: (tenths, off) => `${off}% off`,
      resetDefaults: 'Restore defaults',
      noModels: 'This key has no chat models available.',
      noMatch: 'No matching models.',
      rename: 'Rename',
      renameFor: (id) => `Display name for ${id}`,
      renameSave: 'Save name',
      renameCancel: 'Cancel rename',
      perMillion: (input, output) => `input ${input} / output ${output} per 1M tokens`,
      perCall: (price) => `${price} / call`,
      context: (n) => `${n} context`,
      pricingOff: 'Pricing catalog unavailable',
      reload: 'Reload',
      otherVendor: 'Other',
      show: 'Show',
      hide: 'Hide',
      showAll: 'Show all',
      hideAll: 'Hide all',
      outputCut: (asked, sent) => `Configured maxTokens is ${asked}; ${sent} is sent.`,
      pinned: (n) => `The configuration lists ${n} model${n === 1 ? '' : 's'}; only these are served.`,
      usageTitle: 'Usage',
      usageRange7: 'Last 7 days',
      usageRange30: 'Last 30 days',
      usageRangeAll: 'All',
      usageCalls: 'Calls',
      usageTokens: 'Total tokens',
      usageInput: 'Input tokens',
      usageOutput: 'Output tokens',
      usageQuota: 'Quota used',
      usageByModel: 'By model',
      usageRecent: 'Recent calls',
      usageNone: 'No consumption records in this period.',
      usageNote: 'From the latest 1,000 logs ModelHub keeps for this key. The console bill is authoritative.',
      usageModel: 'Model',
      usageTokensCol: 'Tokens',
      usageTime: 'Time',
      usageRecentMore: 'Show more',
      usageRecentLess: 'Show less',
      usageTruncated: 'The log reached 1,000 entries; older records are not included.',
      usageUnavailable: 'Usage logs cannot be read right now.',
      imageTitle: 'Image generation',
      imageHint: 'When on, models can call ModelHub\'s image generation endpoint from a conversation. Every image is charged.',
      imageEnable: 'Enable the image tool in conversations',
      imageModel: 'Image model',
      imageNoModel: 'Choose an image model.',
      imageHistory: 'Generation history',
      imageHistoryEmpty: 'No images generated yet.',
      imageReload: 'Reload',
      imageMissing: 'The image file is no longer there.',
      imageProblem: 'Could not read the image settings: ',
      imageUnavailable: 'This DSH has no tool registry, so the image tool cannot be enabled.',
      imageSaved: 'Saved.',
      imageModelMissing: (model) => `The current image model ${model} is no longer offered by the gateway. Pick another one.`,
      imageOpen: 'Open image',
      checkTitle: 'Connection self-check and diagnostics',
      checkHint: 'Only reads versions, gateway status, the model list and prices. No model is called and nothing is charged.',
      checkOpen: 'Run self-check',
      checkClose: 'Hide self-check',
      checkAgain: 'Run again',
      checkCopy: 'Copy diagnostics',
      checkCopied: 'Copied',
      checkCopyFailed: 'Copy failed',
      checkLoading: 'Checking…',
      quotaUnit: 'quota',
      loading: 'Loading…',
      needKey: 'Save a key to use this.',
      readOnly: 'This DSH does not allow changing the configuration here.',
      loadFailed: (m) => `Could not load: ${m}`,
      savedKey: 'Saved.',
      refresh: 'Refresh',
    };

    const strings = () => {
      let lang = '';
      try {
        lang = localeService?.getLocale?.()?.active ?? '';
      } catch {
         
      }
      if (!lang) lang = document.documentElement.lang || navigator.language || '';
      return /^zh/i.test(lang) ? ZH : EN;
    };

    function useStrings() {
      const [, setTick] = useState(0);
      useEffect(() => {
        if (typeof localeService?.subscribe !== 'function') return undefined;
        return localeService.subscribe(() => setTick((n) => n + 1));
      }, []);
      return strings();
    }

     
    const langOf = (t) => (t === ZH ? 'zh-CN' : 'en-US');
    const num = (value, digits = 0) => (Number.isFinite(value)
      ? Number(value).toLocaleString(langOf(strings()), { maximumFractionDigits: digits })
      : '—');
    const compact = (value) => {
      if (!Number.isFinite(value)) return '—';
      if (value >= 1e9) return `${+(value / 1e9).toFixed(2)}B`;
      if (value >= 1e6) return `${+(value / 1e6).toFixed(2)}M`;
      if (value >= 1e4) return `${+(value / 1e3).toFixed(1)}K`;
      return num(value);
    };
    const priceNumber = (value) => {
      if (!Number.isFinite(value)) return '—';
      if (value === 0) return '0';
      if (Math.abs(value) >= 1) return `${+value.toFixed(2)}`;
      if (Math.abs(value) >= 0.01) return `${+value.toFixed(3)}`;
      return `${+value.toFixed(4)}`;
    };
    const quotaDisplay = (status) => {
      if (!status) return { kind: 'currency', symbol: '$', rate: 1 };
      if (status.displayInCurrency === false || status.quotaDisplayType === 'TOKENS') {
        return { kind: 'tokens', perUnit: status?.quotaPerUnit || 500000 };
      }
      if (status.quotaDisplayType === 'CNY') return { kind: 'currency', symbol: '¥', rate: status.usdExchangeRate || 1 };
      if (status.quotaDisplayType === 'CUSTOM') {
        return { kind: 'currency', symbol: status.customCurrencySymbol || '$', rate: status.customCurrencyExchangeRate || 1 };
      }
      return { kind: 'currency', symbol: '$', rate: 1 };
    };
    const billingDisplay = (status) => {
      const display = quotaDisplay(status);
      return display.kind === 'currency' ? display : { kind: 'currency', symbol: '$', rate: 1 };
    };
    const formatUsd = (usd, status) => {
      const display = billingDisplay(status);
      return `${display.symbol}${priceNumber(usd * display.rate)}`;
    };
    const formatQuota = (quota, status, t) => {
      const display = quotaDisplay(status);
      if (display.kind === 'tokens') return `${num(quota)} ${t.quotaUnit}`;
      const usd = (Number(quota) || 0) / (status?.quotaPerUnit || 500000);
      return `${display.symbol}${priceNumber(usd * display.rate)}`;
    };
    const formatContext = (n, t) => (Number.isFinite(n) ? t.context(compact(n)) : '');
    const timeText = (ms) => {
      if (!Number.isFinite(ms) || !ms) return '—';
      const d = new Date(ms);
      const pad = (n) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };
    const explain = (t, error) => {
      const message = String(error?.message ?? error ?? '');
      const code = String(error?.code ?? '');
      if (code === 'READ_ONLY') return t.readOnly;
      if (code === 'AUTH' || /HTTP (401|403)|not accepted|unauthorized/i.test(message)) return t.auth;
      if (code === 'UNREACHABLE' || code === 'TIMEOUT' || /timed out|network error/i.test(message)) return t.network;
      return message;
    };

     
    const caller = (connection) => async (name, payload = {}, signal) => {
      const result = await connection.rpc.call('/api', `modelhub.${name}`, payload, ...(signal ? [signal] : []));
      if (!result.ok) {
        throw Object.assign(new Error(result.error?.message ?? ''), { code: String(result.error?.code ?? '').replace('modelhub.', '') });
      }
      return result.value;
    };

    const looksLikeKey = (value) => /^sk-\S{8,}$/.test(value);

    let reads = 0;
    const stopper = () => (typeof globalThis.AbortController === 'function' ? new globalThis.AbortController() : undefined);
    function useLoad(call, name, version, payloadOf, keep = false) {
      const [state, setState] = useState({ busy: true });
      const turn = useRef(0);
      const stop = useRef(undefined);
      const load = () => {
        if (typeof call !== 'function') {
          setState({ busy: false });
          return Promise.resolve();
        }
        const mine = turn.current += 1;
        stop.current?.abort?.();
        stop.current = name === 'diagnose' ? stopper() : undefined;
        setState((was) => (keep ? { ...was, busy: true, error: undefined } : { busy: true, error: undefined }));
        return call(name, payloadOf?.() ?? {}, stop.current?.signal).then(
          (value) => {
            if (mine !== turn.current) return;
            setState({ busy: false, value, of: version, at: reads += 1 });
          },
          (error) => {
            if (mine !== turn.current) return;
            setState((was) => ({
              busy: false,
              error,
              failed: true,
              of: version,
              at: reads += 1,
              ...(keep && was.value !== undefined ? { value: was.value } : {}),
            }));
          },
        );
      };
      useEffect(() => {
        void load();
        return () => {
          turn.current += 1;
          stop.current?.abort?.();
        };
      }, [version, typeof call]);
      const refresh = () => load();
      refresh.set = (next) => setState((was) => ({ ...was, value: next }));
      return {
        state,
        get value() {
          return state.value;
        },
        get busy() {
          return state.busy;
        },
        get error() {
          return state.error;
        },
        get failed() {
          return state.failed;
        },
        get of() {
          return state.of;
        },
        get at() {
          return state.at;
        },
        refresh,
      };
    }

     
    function useKey({ remote, call, t, keyConfigured, mine = true, onChange }) {
      const [key, setKey] = useState('');
      const [busy, setBusy] = useState(false);
      const [override, setOverride] = useState(undefined);
      const [result, setResult] = useState(undefined);
      const [count, setCount] = useState(undefined);
      const [problem, setProblem] = useState(undefined);
      const [probed, setProbed] = useState(undefined);
      const turn = useRef(0);
      const told = keyConfigured !== undefined;
      const configured = override ?? (keyConfigured ?? probed) === true;

      const keyRef = async () => (call ? (await call('keyRef')).ref ?? KEY_REF : KEY_REF);
      const listModels = async (apiKey) => {
        const response = await remote.llm.discoverModels(NS, { provider: ROUTE, ...(apiKey ? { apiKey } : {}) });
        if (!response.ok) return { ok: false, message: response.error?.message };
        return { ok: true, count: Array.isArray(response.value) ? response.value.length : 0 };
      };
      const usable = async (found) => {
        try {
          const all = (await call?.('usable'))?.count;
          if (Number.isInteger(all)) return all;
        } catch {
           
        }
        return Number.isInteger(found) ? found : null;
      };
      const check = async (quiet = false) => {
        const mineNow = turn.current += 1;
        if (!quiet) {
          setCount(undefined);
          setProblem(undefined);
        }
        let answer;
        try {
          answer = await listModels();
          if (answer.ok) answer.count = await usable(answer.count);
        } catch (error) {
          answer = { ok: false, message: error?.message };
        }
        if (mineNow !== turn.current) return undefined;
        if (answer.ok) {
          if (!told) setOverride(undefined);
          setProbed(true);
          setProblem(undefined);
          setCount(answer.count);
          return true;
        }
        if (/MISSING_CREDENTIAL|no key set/i.test(String(answer.message))) {
          if (!told) setOverride(undefined);
          setProbed(false);
          setProblem(undefined);
          return false;
        }
        setProbed(true);
        setCount(undefined);
        setProblem(explain(t, { message: answer.message }));
        return false;
      };
      useEffect(() => {
        if (!mine || (result && result.kind !== 'bad') || (told ? !configured : override !== undefined || probed !== undefined)) return undefined;
        void check();
        return () => { turn.current += 1; };
      }, [configured, keyConfigured]);

      const refOr = async (failed) => {
        try {
          return await keyRef();
        } catch (error) {
          setResult({ kind: 'bad', text: failed(explain(t, error)) });
          return undefined;
        }
      };
      const save = async () => {
        const value = key.trim();
        if (!value) {
          setResult({ kind: 'bad', text: t.empty });
          return false;
        }
        if (!looksLikeKey(value)) {
          setResult({ kind: 'bad', text: t.badFormat });
          return false;
        }
        setBusy(true);
        setResult(undefined);
        try {
          const answer = await listModels(value);
          if (!answer.ok) {
            setResult({ kind: 'bad', text: explain(t, { message: answer.message }) });
            return false;
          }
          const ref = await refOr(t.notSaved);
          if (!ref) return false;
          const stored = await remote.credentials.set(ref, value);
          if (!stored.ok) {
            setResult({ kind: 'bad', text: stored.error?.message ?? t.refused });
            return false;
          }
          turn.current += 1;
          setKey('');
          setOverride(true);
          setProblem(undefined);
          const found = await usable(answer.count);
          setCount(found);
          onChange?.();
          if (found === null || found === undefined) setResult({ kind: 'ok', text: t.savedUnknown });
          else if (found > 0) setResult({ kind: 'ok', text: t.saved(found) });
          else setResult({ kind: 'warn', text: t.savedEmpty });
          return true;
        } catch (error) {
          setResult({ kind: 'bad', text: explain(t, error) });
          return false;
        } finally {
          setBusy(false);
        }
      };
      const remove = async () => {
        setBusy(true);
        setResult(undefined);
        try {
          const ref = await refOr(t.notRemoved);
          if (!ref) return false;
          const removed = await remote.credentials.unset(ref);
          if (removed && removed.ok === false) {
            setResult({ kind: 'bad', text: removed.error?.message ?? t.refused });
            return false;
          }
          turn.current += 1;
          setProblem(undefined);
          const still = await listModels().catch(() => ({ ok: false }));
          if (still.ok) {
            const found = await usable(still.count);
            setOverride(true);
            setCount(found);
            onChange?.();
            setResult({ kind: 'warn', text: t.removedEnv });
            return true;
          }
          setOverride(false);
          setCount(undefined);
          onChange?.();
          setResult({ kind: 'ok', text: t.removed });
          return true;
        } catch (error) {
          setResult({ kind: 'bad', text: explain(t, error) });
          return false;
        } finally {
          setBusy(false);
        }
      };
      return {
        configured,
        known: told || override !== undefined || probed !== undefined,
        count,
        problem,
        result,
        busy,
        check,
        save,
        remove,
        value: key,
        edit: (next) => {
          setKey(next);
          setResult(undefined);
        },
        forget: () => {
          setKey('');
          setResult(undefined);
        },
      };
    }

    const Message = ({ value }) => (value
      ? h('div', { className: `mhub-msg ${value.kind}`, role: value.kind === 'bad' ? 'alert' : 'status' }, value.text)
      : null);

    function KeyActions({ t, k, onDone, onCancel, onReplace, allowRemove = k.configured, source }) {
      const [confirming, setConfirming] = useState(false);
      if (!allowRemove && !onCancel && !onReplace) return null;
      return h('div', { className: onReplace ? 'mhub-row mhub-stored-actions' : 'mhub-form-actions' },
        onReplace && !confirming ? h('button', { type: 'button', className: 'mhub-btn mhub-replace', disabled: k.busy, onClick: onReplace }, t.replaceKey) : null,
        allowRemove && source === 'environment' ? h('span', { className: 'mhub-note' }, t.envKeyHint) : null,
        allowRemove && source !== 'environment' && !confirming ? h('button', { type: 'button', className: 'mhub-btn danger mhub-remove', disabled: k.busy, onClick: () => setConfirming(true) }, t.remove) : null,
        allowRemove && confirming ? h('button', {
          type: 'button', className: 'mhub-btn danger', disabled: k.busy, autoFocus: true,
          onClick: () => void k.remove().then((ok) => {
            setConfirming(false);
            if (ok) onDone?.();
          }),
        }, t.removeConfirm) : null,
        confirming || onCancel ? h('button', {
          type: 'button', className: 'mhub-btn', disabled: k.busy,
          onClick: () => (confirming ? setConfirming(false) : onCancel()),
        }, t.cancel) : null);
    }

    function KeyForm({ t, k, id, autoFocus, onDone, onCancel, allowRemove = k.configured }) {
      return h('form', {
        className: 'mhub-row',
        onSubmit: (event) => {
          event.preventDefault();
          if (!k.busy) void k.save().then((ok) => { if (ok) onDone?.(); });
        },
      },
      h('input', {
        id, className: 'mhub-input', type: 'password', autoComplete: 'new-password', spellCheck: false, autoFocus,
        value: k.value, readOnly: k.busy, placeholder: k.configured ? t.placeholderReplace : t.placeholder,
        onChange: (event) => k.edit(event.target.value),
      }),
      h('button', { type: 'submit', className: 'mhub-btn primary', disabled: k.busy || k.value.trim() === '' }, k.busy ? t.saving : t.save),
      h(KeyActions, { t, k, onDone, onCancel, allowRemove }));
    }

    function KeyStat({ t, k, account, label = t.keyInUse }) {
      const a = account?.key;
      const masked = a?.set && a.masked;
      return h('span', { className: 'mhub-key-stat' },
        h('span', { className: 'mhub-dim' }, `${label} `),
        masked ? h('code', { className: 'mhub-key' }, masked) : h('span', { className: 'mhub-dim' }, (a?.set || k.configured) ? t.keySet : t.keyUnset),
        a?.source === 'environment' ? h('span', { className: 'mhub-dim' }, ` · ${t.keyFromEnv}`) : null);
    }

    const ConsoleLink = ({ t, href, children, className = 'mhub-link' }) => !href ? null : h('a', {
      className, href, target: '_blank', rel: 'noopener noreferrer',
    }, children, h('span', { 'aria-hidden': true }, ' ↗'), h('span', { className: 'mhub-vh' }, t.newTab));

     
    function ModelHubCard(props) {
      const t = useStrings();
      const mine = props.provider === undefined || props.provider.provider === ROUTE;
      const connection = props.modelhub.connection?.();
      const call = connection && caller(connection);
      const [editing, setEditing] = useState(false);
      const [version, setVersion] = useState(0);
      const k = useKey({
        remote: props.modelhub.remote,
        call,
        t,
        keyConfigured: props.keyConfigured,
        mine,
        onChange: () => {
          setVersion((n) => n + 1);
          setEditing(false);
          props.onKeyChange?.();
        },
      });
      const account = useLoad(mine && k.configured && call, 'account', version);
      const links = useLoad(mine && call, 'links', version, undefined, true);
      if (!mine) return null;
      if (k.configured && !editing) {
        const message = k.result ?? (k.problem ? { kind: 'bad', text: t.storedBroken(k.problem) } : null);
        return h('div', { className: 'mhub-card' },
          h('div', { className: 'mhub-row mhub-stored' },
            h('div', { className: 'mhub-row mhub-stored-info' },
              h(KeyStat, { t, k, label: t.label, account: account.value }),
              !message && k.count !== null && (k.count !== undefined || call) ? h('span', { className: 'mhub-stored-count', role: 'status' },
                k.count === undefined ? t.checking : t.ready(k.count)) : null),
            h(KeyActions, {
              t, k, allowRemove: true, source: account.value?.key?.source,
              onReplace: () => {
                k.forget();
                setEditing(true);
              },
            })),
          h(Message, { value: message }));
      }
      return h('div', { className: 'mhub-card' },
        h('div', { className: 'mhub-head' },
          h('label', { className: 'mhub-label', htmlFor: 'mhub-key-settings' }, t.label),
          h(ConsoleLink, { t, href: links.value?.keys ?? account.value?.links?.keys, className: 'mhub-link' }, t.getKey)),
        h(KeyForm, {
          t, k, id: 'mhub-key-settings', autoFocus: editing, allowRemove: false,
          onCancel: editing ? () => {
            k.forget();
            setEditing(false);
          } : undefined,
        }),
        h(Message, { value: k.result }));
    }

     
    const PIXEL_SUN = [
      '.....RR.....',
      '.....RR.....',
      '..RR....RR..',
      '..R.OOOO.R..',
      '...OYYYYO...',
      'RR.OYHYYO.RR',
      'RR.OYHYYO.RR',
      '...OYYYYO...',
      '..R.ODDO.R..',
      '..RR....RR..',
      '.....RR.....',
      '.....RR.....',
    ];
    const PIXEL_COLORS = { R: '#FFB52E', O: '#F97316', Y: '#FBBF24', H: '#FEF3C7', D: '#D9431A' };

    function BrandMark({ size = 18 }) {
      const pixels = [];
      for (let y = 0; y < PIXEL_SUN.length; y += 1) {
        for (let x = 0; x < PIXEL_SUN[y].length; x += 1) {
          const fill = PIXEL_COLORS[PIXEL_SUN[y][x]];
          if (fill) pixels.push(h('rect', { key: `${x}-${y}`, x, y, width: 1, height: 1, fill }));
        }
      }
      return h('svg', {
        width: size, height: size, viewBox: '0 0 12 12', shapeRendering: 'crispEdges',
        role: 'img', 'aria-label': 'ModelHub', style: { display: 'block', flex: 'none' },
      },
      h('title', null, 'ModelHub'),
      pixels);
    }

    function SetupPanel({ t, links }) {
      return h('div', { className: 'mhub-box' },
        h('h3', { className: 'mhub-box-title' }, t.setupTitle),
        h('p', { className: 'mhub-note' }, t.setupDesc),
        h('ol', { className: 'mhub-steps' },
          h('li', null, t.setupStep1, links?.keys ? [' ', h(ConsoleLink, { t, href: links.keys }, t.getKey)] : null),
          h('li', null, t.setupStep2),
          h('li', null, t.setupStep3)),
        h('p', { className: 'mhub-note' }, t.setupNote));
    }

    function Funds({ t, funds }) {
      if (!funds) return null;
      if (funds.state !== 'ok' || !funds.token) {
        return h('div', { className: 'mhub-funds' }, h('span', { className: 'mhub-note' }, t.balanceUnavailable));
      }
      const token = funds.token;
      const status = funds.status;
      const quota = (value) => formatQuota(value, status, t);
      return h('div', { className: 'mhub-funds' },
        h('div', { className: 'mhub-funds-row' },
          h('span', { className: 'mhub-dim' }, t.balanceKeyName),
          h('strong', null, token.name ?? '—')),
        h('div', { className: 'mhub-funds-row' },
          h('span', { className: 'mhub-dim' }, t.balanceKeyQuota),
          h('strong', null, token.unlimitedQuota ? t.balanceUnlimited : quota(token.totalAvailable))),
        h('div', { className: 'mhub-funds-row' },
          h('span', { className: 'mhub-dim' }, t.balanceUsed),
          h('span', null, quota(token.totalUsed))),
        token.userQuota ? h('div', { className: 'mhub-funds-row' },
          h('span', { className: 'mhub-dim' }, t.balanceUser),
          h('span', null, `${quota(token.userQuota.totalAvailable)} / ${quota(token.userQuota.totalAmount ?? token.userQuota.totalAvailable + token.userQuota.totalUsed)}`)) : null,
        h('div', { className: 'mhub-funds-row' },
          h('span', { className: 'mhub-dim' }, t.balanceExpires),
          h('span', null, token.expiresAt ? timeText(token.expiresAt * 1000) : t.balanceNoLimit)),
        funds.links ? h('div', { className: 'mhub-links' },
          h(ConsoleLink, { t, href: funds.links.keys }, t.keysLink),
          h(ConsoleLink, { t, href: funds.links.billing }, t.billingLink),
          h(ConsoleLink, { t, href: funds.links.usage }, t.usageLink)) : null);
    }

    function ModelsPanel({ t, state, call, refresh }) {
      const [search, setSearch] = useState('');
      const [filter, setFilter] = useState('all');
      const [editing, setEditing] = useState(undefined);
      const [draft, setDraft] = useState('');
      const [busy, setBusy] = useState(false);
      const [message, setMessage] = useState(undefined);
      const [collapsed, setCollapsed] = useState(() => new Set());
      const data = state.value;
      const readOnly = data?.writable === false;
      const all = data?.models ?? [];
      const needle = search.trim().toLowerCase();
      const rows = all.filter((row) => {
        if (filter === 'shown' && !row.shown) return false;
        if (filter === 'hidden' && row.shown) return false;
        if (filter === 'discount' && !row.discount) return false;
        if (!needle) return true;
        return `${row.id} ${row.defaultName} ${row.name} ${row.vendorName ?? ''}`.toLowerCase().includes(needle);
      });
      const groups = new Map();
      for (const row of rows) {
        const key = row.vendorName || t.otherVendor;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(row);
      }
      const toggleGroup = (vendor) => {
        setCollapsed((was) => {
          const next = new Set(was);
          if (next.has(vendor)) next.delete(vendor);
          else next.add(vendor);
          return next;
        });
      };
      const save = async (payload) => {
        setBusy(true);
        setMessage(undefined);
        try {
          await call('saveModels', payload);
          setEditing(undefined);
          await refresh();
          setMessage({ kind: 'ok', text: t.savedKey });
        } catch (error) {
          setMessage({ kind: 'bad', text: explain(t, error) });
        } finally {
          setBusy(false);
        }
      };
      const row = (model) => h('div', { key: model.id, className: 'mhub-model-row' },
        h('input', {
          type: 'checkbox', role: 'switch', className: 'mhub-switch',
          'aria-label': `${model.shown ? t.hide : t.show} ${model.id}`,
          'aria-checked': model.shown, checked: model.shown, disabled: busy || readOnly,
          onChange: (event) => void save({ changes: { [model.id]: event.target.checked } }),
        }),
        h('div', { className: 'mhub-model-main' },
          editing === model.id
            ? h('div', { className: 'mhub-row mhub-rename' },
              h('input', {
                className: 'mhub-input', value: draft, autoFocus: true,
                'aria-label': t.renameFor(model.id),
                onChange: (event) => setDraft(event.target.value),
                onKeyDown: (event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    if (!busy && !readOnly) void save({ names: { [model.id]: draft.trim() } });
                  } else if (event.key === 'Escape') {
                    setEditing(undefined);
                  }
                },
              }),
              h('button', { type: 'button', className: 'mhub-btn primary', disabled: busy || readOnly, onClick: () => void save({ names: { [model.id]: draft.trim() } }) }, t.renameSave),
              h('button', { type: 'button', className: 'mhub-btn', disabled: busy, onClick: () => setEditing(undefined) }, t.renameCancel))
            : h('div', { className: 'mhub-model-title' },
              h('strong', null, model.name || model.defaultName),
              model.name ? h('span', { className: 'mhub-dim' }, model.id) : null,
              model.discount ? h('span', {
                className: `mhub-discount ${model.discount.tier ?? ''}`,
                title: t.discountBadge(model.discount.tenths, model.discount.off),
              }, t.discountBadge(model.discount.tenths, model.discount.off)) : null,
              h('button', {
                type: 'button', className: 'mhub-link mhub-inline-btn',
                'aria-label': `${t.rename} ${model.id}`,
                disabled: busy || readOnly,
                onClick: () => {
                  setEditing(model.id);
                  setDraft(model.name || '');
                },
              }, t.rename)),
          model.description ? h('p', { className: 'mhub-note mhub-model-desc' }, model.description) : null,
          h('div', { className: 'mhub-model-meta' },
            model.contextWindow ? h('span', null, formatContext(model.contextWindow, t)) : null,
            (model.endpoints ?? []).map((endpoint) => h('span', { key: endpoint, className: 'mhub-chip' }, endpoint)),
            model.price?.perCall !== undefined
              ? h('span', { className: 'mhub-price' }, t.perCall(formatUsd(model.price.perCall, data?.status)))
              : model.price?.input !== undefined
                ? h('span', { className: 'mhub-price' }, t.perMillion(formatUsd(model.price.input, data?.status), formatUsd(model.price.output, data?.status)))
                : null,
            model.outputCut ? h('span', { className: 'mhub-dim' }, t.outputCut(model.outputCut.asked, model.outputCut.sent)) : null)));
      return h('div', { className: 'mhub-box' },
        h('div', { className: 'mhub-row mhub-between' },
          h('div', null,
            h('h3', { className: 'mhub-box-title' }, t.modelsTitle),
            h('p', { className: 'mhub-note' }, data ? t.modelsCount(data.shownCount, data.total) : t.checking)),
          h('div', { className: 'mhub-row' },
            h('button', { type: 'button', className: 'mhub-btn', disabled: busy, onClick: () => void refresh() }, t.refresh),
            data && !data.untouched ? h('button', { type: 'button', className: 'mhub-btn', disabled: busy || data.writable === false, onClick: () => void save({ reset: true }) }, t.resetDefaults) : null)),
        h('p', { className: 'mhub-note' }, t.modelsHint),
        readOnly ? h('p', { className: 'mhub-note' }, t.readOnly) : null,
        data?.pricingUnavailable ? h('p', { className: 'mhub-note' }, t.pricingOff) : null,
        data?.pinned ? h('p', { className: 'mhub-note' }, t.pinned(data.pinned)) : null,
        h('div', { className: 'mhub-toolbar' },
          h('input', {
            className: 'mhub-input', placeholder: t.search, value: search,
            'aria-label': t.search, onChange: (event) => setSearch(event.target.value),
          }),
          h('div', { className: 'mhub-seg', role: 'group', 'aria-label': t.modelsTitle },
            [['all', t.filterAll], ['shown', t.filterShown], ['hidden', t.filterHidden], ['discount', t.discountFilter]].map(([id, label]) => h('button', {
              key: id, type: 'button', className: 'mhub-seg-btn', 'aria-pressed': filter === id, onClick: () => setFilter(id),
            }, label)))),
        h(Message, { value: message }),
        state.error ? h('p', { className: 'mhub-msg bad', role: 'alert' }, t.loadFailed(explain(t, state.error))) : null,
        !data && state.busy ? h('p', { className: 'mhub-note' }, t.checking) : null,
        data && !all.length ? h('p', { className: 'mhub-note' }, t.noModels) : null,
        data && all.length && !rows.length ? h('p', { className: 'mhub-note' }, t.noMatch) : null,
        [...groups.entries()].map(([vendor, list]) => {
          const isCollapsed = collapsed.has(vendor);
          return h('div', { key: vendor, className: 'mhub-vendor' },
            h('button', {
              type: 'button', className: 'mhub-vendor-title',
              'aria-expanded': !isCollapsed,
              onClick: () => toggleGroup(vendor),
            },
            h('span', { className: 'mhub-chevron', 'aria-hidden': true }, isCollapsed ? '▸' : '▾'),
            vendor,
            h('span', { className: 'mhub-dim' }, ` ${list.length}`)),
            isCollapsed ? null : list.map(row));
        }));
    }

    function UsagePanel({ t, call, version, onReload }) {
      const [range, setRange] = useState('7d');
      const [expanded, setExpanded] = useState(false);
      const [checkOpen, setCheckOpen] = useState(false);
      const usage = useLoad(call, 'usage', `${version}|${range}`, () => ({ range }), false);
      const data = usage.value;
      const total = data?.total;
      const status = data?.status;
      const recent = data?.recent ?? [];
      const shownRecent = expanded ? recent : recent.slice(0, 10);
      return h('div', { className: 'mhub-stack' },
        h('div', { className: 'mhub-box' },
          h('div', { className: 'mhub-row mhub-between' },
            h('div', null,
              h('h3', { className: 'mhub-box-title' }, t.usageTitle),
              h('p', { className: 'mhub-note' }, t.usageNote)),
            h('div', { className: 'mhub-row' },
              h('div', { className: 'mhub-seg', role: 'group', 'aria-label': t.usageTitle },
                [['7d', t.usageRange7], ['30d', t.usageRange30], ['all', t.usageRangeAll]].map(([id, label]) => h('button', {
                  key: id, type: 'button', className: 'mhub-seg-btn', 'aria-pressed': range === id, onClick: () => setRange(id),
                }, label))),
              h('button', { type: 'button', className: 'mhub-btn', disabled: usage.busy, onClick: () => void usage.refresh() }, t.refresh))),
          usage.error ? h('p', { className: 'mhub-msg bad', role: 'alert' }, t.usageUnavailable) : null,
          usage.busy ? h('p', { className: 'mhub-note', role: 'status' }, t.loading) : null,
          data?.truncated ? h('p', { className: 'mhub-note' }, t.usageTruncated) : null,
          total ? h('div', { className: 'mhub-tiles' },
            h('div', { className: 'mhub-tile' }, h('span', { className: 'mhub-dim' }, t.usageCalls), h('strong', null, num(total.calls))),
            h('div', { className: 'mhub-tile' }, h('span', { className: 'mhub-dim' }, t.usageTokens), h('strong', null, compact(total.tokens))),
            h('div', { className: 'mhub-tile' }, h('span', { className: 'mhub-dim' }, t.usageInput), h('strong', null, compact(total.promptTokens))),
            h('div', { className: 'mhub-tile' }, h('span', { className: 'mhub-dim' }, t.usageOutput), h('strong', null, compact(total.completionTokens))),
            h('div', { className: 'mhub-tile' }, h('span', { className: 'mhub-dim' }, t.usageQuota), h('strong', null, formatQuota(total.quota, status, t)))) : null,
          total && total.calls === 0 ? h('p', { className: 'mhub-note' }, t.usageNone) : null,
          data?.byModel?.length ? h('div', { className: 'mhub-subsection' },
            h('h4', { className: 'mhub-subtitle' }, t.usageByModel),
            h('div', { className: 'mhub-table' },
              h('div', { className: 'mhub-tr mhub-th' },
                h('span', null, t.usageModel),
                h('span', null, t.usageCalls),
                h('span', null, t.usageTokensCol),
                h('span', null, t.usageQuota)),
              data.byModel.map((row) => h('div', { key: row.model || 'other', className: 'mhub-tr' },
                h('span', { className: 'mhub-ellipsis', title: row.model }, row.model || '—'),
                h('span', null, num(row.calls)),
                h('span', null, compact(row.tokens)),
                h('span', null, formatQuota(row.quota, status, t)))))) : null,
          data?.recent?.length ? h('div', { className: 'mhub-subsection' },
            h('h4', { className: 'mhub-subtitle' }, t.usageRecent),
            h('div', { className: 'mhub-table' },
              h('div', { className: 'mhub-tr mhub-th' },
                h('span', null, t.usageTime),
                h('span', null, t.usageModel),
                h('span', null, t.usageTokensCol),
                h('span', null, t.usageQuota)),
              shownRecent.map((row) => h('div', { key: `${row.createdAt}|${row.model}|${row.quota}`, className: 'mhub-tr' },
                h('span', null, timeText(row.createdAt)),
                h('span', { className: 'mhub-ellipsis', title: row.model }, row.model || '—'),
                h('span', null, compact(row.promptTokens + row.completionTokens)),
                h('span', null, formatQuota(row.quota, status, t))))),
            recent.length > 10 ? h('button', {
              type: 'button', className: 'mhub-link mhub-inline-btn',
              onClick: () => setExpanded((open) => !open),
            }, expanded ? t.usageRecentLess : `${t.usageRecentMore} (${recent.length - 10})`) : null) : null),
        h('div', { className: 'mhub-box' },
          h('div', { className: 'mhub-row mhub-between' },
            h('div', null,
              h('h3', { className: 'mhub-box-title' }, t.checkTitle),
              h('p', { className: 'mhub-note' }, t.checkHint)),
            h('button', { type: 'button', className: 'mhub-btn', onClick: () => setCheckOpen((open) => !open) }, checkOpen ? t.checkClose : t.checkOpen)),
          checkOpen ? h(CheckPanel, { t, call, version }) : null));
    }

    function CheckPanel({ t, call, version }) {
      const diag = useLoad(call, 'diagnose', version);
      const [copied, setCopied] = useState(undefined);
      const copy = () => {
        const text = diag.value?.text ?? '';
        if (navigator.clipboard?.writeText) {
          void navigator.clipboard.writeText(text).then(
            () => {
              setCopied('done');
              setTimeout(() => setCopied(undefined), 2000);
            },
            () => setCopied('failed'),
          );
        } else {
          setCopied('failed');
        }
      };
      if (diag.busy && !diag.value) return h('p', { className: 'mhub-note', role: 'status' }, t.checkLoading);
      if (diag.error) {
        return h('div', { className: 'mhub-check' },
          h('p', { className: 'mhub-msg bad', role: 'alert' }, explain(t, diag.error)),
          h('div', { className: 'mhub-row' },
            h('button', { type: 'button', className: 'mhub-btn', onClick: () => void diag.refresh() }, t.checkAgain)));
      }
      const checks = diag.value?.checks ?? [];
      return h('div', { className: 'mhub-check' },
        diag.busy ? h('p', { className: 'mhub-note', role: 'status' }, t.checkLoading) : null,
        h('div', { className: 'mhub-row' },
          h('button', { type: 'button', className: 'mhub-btn', disabled: diag.busy, onClick: () => void diag.refresh() }, t.checkAgain),
          h('button', { type: 'button', className: 'mhub-btn', disabled: diag.busy, onClick: copy }, copied === 'done' ? t.checkCopied : copied === 'failed' ? t.checkCopyFailed : t.checkCopy)),
        h('div', { className: 'mhub-check-list' },
          checks.map((check) => {
            const [title, detail] = checkText(t, check);
            return h('div', { key: check.id, className: `mhub-check-row ${check.status}` },
              h('span', { className: 'mhub-dot', 'aria-hidden': true }),
              h('div', null,
                h('strong', null, title),
                detail ? h('p', { className: 'mhub-note' }, detail) : null));
          })));
    }

    function checkText(t, check) {
      const zh = t === ZH;
      const d = check.data ?? {};
      const pick = (zhText, enText) => (zh ? zhText : enText);
      switch (check.id) {
        case 'dsh':
          if (check.code === 'OK') return [pick(`DSH ${d.version} 在支持范围内。`, `DSH ${d.version} is supported.`), ''];
          if (check.code === 'UNSUPPORTED') return [pick(`DSH ${d.version} 不在支持范围内。`, `DSH ${d.version} is outside the supported range.`), pick(`需要 ${d.from} 或更高，但低于 ${d.below}。`, `Requires ${d.from} or later, below ${d.below}.`)];
          return [pick('无法读取 DSH 版本。', 'DSH version could not be read.'), ''];
        case 'site':
          if (check.code === 'OK') return [pick(`网关 ${d.origin} 连接正常（${d.ms} ms）。`, `Connected to ${d.origin} in ${d.ms} ms.`), ''];
          return [pick(`无法连接网关 ${d.origin}。`, `Cannot reach ${d.origin}.`), pick(`检查网关地址、网络或代理。${d.status ? `HTTP ${d.status}` : ''}`, `Check the gateway address, network or proxy.${d.status ? ` HTTP ${d.status}` : ''}`)];
        case 'key':
          if (check.code === 'OK') return [pick(d.source === 'environment' ? '密钥有效（来自启动环境变量）。' : '密钥有效。', d.source === 'environment' ? 'Key is valid (from the environment).' : 'Key is valid.'), ''];
          if (check.code === 'MISSING_CREDENTIAL') return [pick('还没有填写密钥。', 'No key is set.'), pick('请在上方粘贴密钥并保存。', 'Paste a key above and save it.')];
          if (check.code === 'REJECTED') return [pick(`网关不接受这个密钥（HTTP ${d.status}）。`, `The gateway did not accept this key (HTTP ${d.status}).`), pick('它可能已被删除或禁用。', 'It may have been deleted or disabled.')];
          if (check.code === 'INVALID_CREDENTIAL') return [pick('密钥包含不能放入 HTTP 头的字符。', 'The key contains characters an HTTP header cannot carry.'), ''];
          return [pick('已填写密钥，但没能验证。', 'A key is set but could not be verified.'), ''];
        case 'models':
          if (check.code === 'OK') return [pick(`读到 ${d.chat} 个对话模型，选择器里显示 ${d.shown} 个。`, `${d.chat} chat models found, ${d.shown} shown in the picker.`), ''];
          if (check.code === 'NONE') return [pick('这个密钥没有可用的对话模型。', 'This key has no chat models available.'), pick('请检查它的模型权限。', 'Check its model permissions.')];
          if (check.code === 'ALL_HIDDEN') return [pick('所有模型都被隐藏了。', 'Every model is hidden.'), pick('请在“模型管理”里打开至少一个。', 'Show at least one in the Models tab.')];
          if (check.code === 'PINNED_MISSING') return [pick(`配置里有 ${d.missing?.length ?? 0} 个模型网关没有提供。`, `${d.missing?.length ?? 0} configured models are not offered by the gateway.`), (d.missing ?? []).slice(0, 3).join(', ')];
          if (check.code === 'NEEDS_KEY') return [pick('保存密钥后才能检查模型列表。', 'Save a key before checking models.'), ''];
          return [pick('模型列表读取失败。', 'The model list could not be read.'), ''];
        case 'protocols':
          if (check.code === 'OK') return [pick(`Chat Completions ${d.chatCompletions}，Messages ${d.messages}，Responses ${d.responses}，Gemini ${d.gemini ?? 0}。`, `Chat Completions: ${d.chatCompletions}, Messages: ${d.messages}, Responses: ${d.responses}, Gemini: ${d.gemini ?? 0}.`), ''];
          if (check.code === 'SOME_UNKNOWN') return [pick('部分模型没有公布端点类型，将按默认协议尝试。', 'Some models publish no endpoint types; the default protocol is tried.'), ''];
          return [pick('读到对话模型后才能检查协议。', 'Checked once chat models are listed.'), ''];
        case 'pricing':
          if (check.code === 'OK') return [pick(`读取到 ${d.models} 个模型的价格（分组 ${d.group}）。`, `Prices read for ${d.models} models (group ${d.group}).`), ''];
          if (check.code === 'OFF') return [pick('价格读取已关闭。', 'Pricing is off.'), ''];
          return [pick('公开价格目录不可用。', 'The public pricing catalog is unavailable.'), pick('模型仍可使用，只是不显示价格。', 'Models still work; prices are hidden.')];
        case 'image':
          if (check.code === 'OK') return [pick(`生图工具已开启，使用 ${d.model}。`, `Image tool is on, using ${d.model}.`), ''];
          if (check.code === 'OFF') return [pick('生图工具未开启。', 'Image tool is off.'), ''];
          if (check.code === 'NO_MODEL') return [pick('生图工具已开启但没有选择模型。', 'Image tool is on but no model is selected.'), ''];
          if (check.code === 'MODEL_GONE') return [pick(`网关不再提供 ${d.model}。`, `The gateway no longer offers ${d.model}.`), ''];
          if (check.code === 'NEEDS_KEY') return [pick('保存密钥后才能检查生图模型。', 'Save a key before checking image models.'), ''];
          return [pick(`读不到 ${d.model} 的生图信息。`, `Details of ${d.model} could not be read.`), ''];
        default:
          return [check.id, ''];
      }
    }

    function ImageHistory({ t, call, version }) {
      const [files, setFiles] = useState([]);
      const [total, setTotal] = useState(0);
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState(undefined);
      const [missing, setMissing] = useState({});
      const load = async (offset = 0) => {
        setBusy(true);
        setError(undefined);
        try {
          const answer = await call('imageHistory', { offset });
          setFiles((was) => (offset ? [...was, ...answer.files] : answer.files));
          setTotal(answer.total);
        } catch (err) {
          setError(err);
        } finally {
          setBusy(false);
        }
      };
      useEffect(() => {
        if (!call) return;
        void load(0);
      }, [version, typeof call]);
      return h('div', { className: 'mhub-subsection' },
        h('div', { className: 'mhub-row mhub-between' },
          h('h4', { className: 'mhub-subtitle' }, t.imageHistory),
          h('button', { type: 'button', className: 'mhub-btn', disabled: busy, onClick: () => void load(0) }, t.imageReload)),
        error ? h('p', { className: 'mhub-msg bad', role: 'alert' }, t.loadFailed(explain(t, error))) : null,
        !files.length && !busy ? h('p', { className: 'mhub-note' }, t.imageHistoryEmpty) : null,
        h('div', { className: 'mhub-gallery' }, files.map((file) => h('figure', { key: file, className: 'mhub-figure' },
          missing[file]
            ? h('figcaption', null, t.imageMissing)
            : h('a', { href: new URL(`api/modelhub.file?name=${encodeURIComponent(file)}`, document.baseURI).href, target: '_blank', rel: 'noopener noreferrer', title: t.imageOpen },
              h('img', {
                src: new URL(`api/modelhub.file?name=${encodeURIComponent(file)}`, document.baseURI).href,
                alt: file, loading: 'lazy',
                onError: () => setMissing((was) => ({ ...was, [file]: true })),
              })),
          h('figcaption', null, file)))),
        files.length < total ? h('button', { type: 'button', className: 'mhub-link mhub-inline-btn', disabled: busy, onClick: () => void load(files.length) }, `${t.reload} (${total - files.length})`) : null);
    }

    function ImagePanel({ t, state, call, version }) {
      const data = state.value;
      const readOnly = data?.writable === false;
      const [model, setModel] = useState('');
      const [busy, setBusy] = useState(false);
      const [message, setMessage] = useState(undefined);
      const [historyOpen, setHistoryOpen] = useState(false);
      useEffect(() => {
        if (data && !model) setModel(data.model || data.defaultModel || data.models?.[0] || '');
      }, [data?.model, data?.defaultModel]);
      const save = async (next, rollback) => {
        setBusy(true);
        setMessage(undefined);
        try {
          await call('saveImage', next);
          await state.refresh();
          setMessage({ kind: 'ok', text: t.imageSaved });
        } catch (error) {
          rollback?.();
          setMessage({ kind: 'bad', text: explain(t, error) });
        } finally {
          setBusy(false);
        }
      };
      if (!data && state.busy) return h('div', { className: 'mhub-box' }, h('p', { className: 'mhub-note' }, t.checking));
      if (state.error) return h('div', { className: 'mhub-box' }, h('p', { className: 'mhub-msg bad', role: 'alert' }, t.loadFailed(explain(t, state.error))));
      if (!data?.available) return h('div', { className: 'mhub-box' }, h('h3', { className: 'mhub-box-title' }, t.imageTitle), h('p', { className: 'mhub-note' }, t.imageUnavailable));
      const models = data.models ?? [];
      return h('div', { className: 'mhub-box' },
        h('h3', { className: 'mhub-box-title' }, t.imageTitle),
        h('p', { className: 'mhub-note' }, t.imageHint),
        data.problem ? h('p', { className: 'mhub-msg bad', role: 'alert' }, `${t.imageProblem}${data.problem.message ?? data.problem.code}`) : null,
        h('label', { className: 'mhub-check-row', htmlFor: 'mhub-image-enabled' },
          h('input', {
            id: 'mhub-image-enabled', type: 'checkbox', role: 'switch', className: 'mhub-switch',
            'aria-checked': data.enabled === true, checked: data.enabled === true, disabled: busy || readOnly,
            onChange: (event) => {
              const enabled = event.target.checked;
              const chosen = model || data.model || data.defaultModel || models[0] || '';
              if (enabled && !chosen) {
                setMessage({ kind: 'bad', text: t.imageNoModel });
                return;
              }
              void save({ enabled, model: chosen });
            },
          }),
          h('span', null, t.imageEnable)),
        models.length ? h('div', { className: 'mhub-row mhub-field' },
          h('label', { className: 'mhub-label', htmlFor: 'mhub-image-model' }, t.imageModel),
          h('select', {
            id: 'mhub-image-model', className: 'mhub-input', value: model || data.model || data.defaultModel || '',
            disabled: busy || readOnly,
            onChange: (event) => {
              const chosen = event.target.value;
              const previous = model;
              setModel(chosen);
              if (data.enabled) void save({ enabled: true, model: chosen }, () => setModel(previous));
            },
          }, models.map((id) => h('option', { key: id, value: id }, id)))) : h('p', { className: 'mhub-note' }, t.imageNoModel),
        data.missing ? h('p', { className: 'mhub-msg warn', role: 'status' }, t.imageModelMissing(data.model)) : null,
        readOnly ? h('p', { className: 'mhub-note' }, t.readOnly) : null,
        h(Message, { value: message }),
        h('button', { type: 'button', className: 'mhub-btn', onClick: () => setHistoryOpen((open) => !open) }, t.imageHistory),
        historyOpen ? h(ImageHistory, { t, call, version }) : null);
    }

    function ModelHubPage({ modelhub, sidebar }) {
      const t = useStrings();
      const [version, setVersion] = useState(0);
      const [picked, setPicked] = useState(undefined);
      const [editing, setEditing] = useState(false);
      const connection = modelhub.connection?.();
      const call = connection && caller(connection);
      const k = useKey({
        remote: modelhub.remote,
        call,
        t,
        onChange: () => {
          setVersion((n) => n + 1);
          setEditing(false);
        },
      });
      const account = useLoad(k.configured ? call : undefined, 'account', version, undefined, true);
      const balance = useLoad(k.configured ? call : undefined, 'balance', version, undefined, true);
      const models = useLoad(k.configured ? call : undefined, 'models', version, undefined, true);
      const image = useLoad(k.configured ? call : undefined, 'image', version, undefined, true);
      const links = useLoad(call, 'links', version, undefined, true);
      const linkSet = links.value ?? account.value?.links ?? balance.value?.links;
      const setup = k.known && !k.configured;
      const tabs = [
        setup ? ['setup', t.tabSetup, () => h(SetupPanel, { t, links: linkSet })] : null,
        call && k.configured ? ['usage', t.tabUsage, () => h(UsagePanel, { t, call, version, onReload: () => setVersion((n) => n + 1) })] : null,
        call && k.configured ? ['models', t.tabModels, () => h(ModelsPanel, {
          t, state: models, call, refresh: () => { setVersion((n) => n + 1); },
        })] : null,
        call && k.configured && image.value?.available !== false ? ['image', t.tabImage, () => h(ImagePanel, { t, state: image, call, version })] : null,
      ].filter(Boolean);
      const tab = tabs.some(([id]) => id === picked) ? picked : (setup ? 'setup' : (call && k.configured ? 'usage' : 'setup'));
      const move = (event) => {
        const at = tabs.findIndex(([id]) => id === tab);
        const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[event.key];
        if (to === undefined || !tabs.length) return;
        event.preventDefault();
        const [id] = tabs[(to + tabs.length) % tabs.length];
        setPicked(id);
        document.getElementById(`mhub-tab-${id}`)?.focus?.();
      };
      const connectionState = !call || !k.configured ? null
        : models.error ? { kind: 'bad', text: t.connBad }
          : models.busy || !models.value ? { kind: 'wait', text: t.connWait }
            : { kind: 'ok', text: t.connOk };
      const hero = h('header', { className: 'mhub-hero' },
        h('div', { className: 'mhub-hero-top' },
          h('div', { className: 'mhub-brand' }, h(BrandMark, { size: 28 }), h('div', null,
            h('h2', { className: 'mhub-title' }, 'ModelHub'),
            connectionState ? h('span', { className: `mhub-conn ${connectionState.kind}`, role: 'status' },
              h('span', { className: 'mhub-dot', 'aria-hidden': true }), connectionState.text) : null)),
          h('div', { className: 'mhub-row mhub-hero-actions' },
            h(ConsoleLink, { t, href: k.configured ? linkSet?.console : linkSet?.keys }, k.configured ? t.console : t.getKey))),
        k.configured && !editing ? h('div', { className: 'mhub-hero-key' },
          h(KeyStat, { t, k, account: account.value }),
          !k.result && k.count !== null && (k.count !== undefined || call) ? h('span', { className: 'mhub-dim', role: 'status' },
            k.count === undefined ? t.checking : t.ready(k.count)) : null,
          h(KeyActions, {
            t, k, allowRemove: true, source: account.value?.key?.source,
            onReplace: () => {
              k.forget();
              setEditing(true);
            },
          })) : null,
        k.configured && editing ? h(KeyForm, {
          t, k, id: 'mhub-key', autoFocus: true,
          onCancel: () => {
            k.forget();
            setEditing(false);
          },
          allowRemove: false,
        }) : null,
        !k.configured ? h('div', { className: 'mhub-hero-form' },
          h('label', { className: 'mhub-label', htmlFor: 'mhub-key' }, t.label),
          h(KeyForm, { t, k, id: 'mhub-key', autoFocus: true, allowRemove: false })) : null,
        h(Message, { value: k.result ?? (k.problem ? { kind: 'bad', text: t.storedBroken(k.problem) } : null) }),
        !k.configured && k.known ? h('p', { className: 'mhub-note' }, t.missing) : null);
      if (!call) {
        return h('div', { className: `mhub-page${sidebar ? ' mhub-page-sidebar' : ''}`, 'data-modelhub-panel': true },
          hero,
          !k.configured ? h('p', { className: 'mhub-note' }, t.noConnectionHint) : null,
          setup ? h('div', { className: 'mhub-panel' }, h(SetupPanel, { t, links: linkSet })) : null);
      }
      return h('div', { className: `mhub-page${sidebar ? ' mhub-page-sidebar' : ''}`, 'data-modelhub-panel': true },
        hero,
        k.configured ? h(Funds, { t, funds: balance.value }) : null,
        tabs.length ? h('div', { className: 'mhub-tabs', role: 'tablist', 'aria-label': t.tabs, onKeyDown: move },
          tabs.map(([id, label]) => h('button', {
            key: id, id: `mhub-tab-${id}`, type: 'button', className: 'mhub-tab', role: 'tab',
            'aria-selected': tab === id, 'aria-controls': `mhub-panel-${id}`, tabIndex: tab === id ? 0 : -1,
            onClick: () => setPicked(id),
          }, label))) : null,
        tabs.map(([id, , draw]) => h('div', {
          key: id, id: `mhub-panel-${id}`, className: 'mhub-panel', role: 'tabpanel',
          'aria-labelledby': `mhub-tab-${id}`, hidden: tab !== id,
        }, draw())));
    }

    const ModelHubConfigPage = (props) => (props.view === 'summary' ? strings().summary : h(ModelHubPage, { modelhub: props.modelhub }));

    const UsagePage = (props) => h('div', { className: 'mhub-main' }, h(ModelHubPage, { modelhub: props.modelhub, sidebar: true }));
    const UsageIcon = ({ size = 18 }) => h(BrandMark, { size });

     
    const CSS = `
      .mhub-card,.mhub-page,.mhub-main{--mhub-ink:var(--dsw-alias-label-primary,#17191d);--mhub-ink2:var(--dsw-alias-label-secondary,#57606a);--mhub-ink3:var(--dsw-alias-label-secondary,#57606a);--mhub-line:var(--dsw-alias-border-l2,rgba(0,0,0,.1));--mhub-hair:var(--dsw-alias-border-l1,rgba(0,0,0,.05));--mhub-card:var(--dsw-alias-bg-layer-1,#fff);--mhub-soft:var(--dsw-alias-bg-layer-2,#f4f5f8);--mhub-hover:var(--dsw-alias-interactive-bg-hover,rgba(38,49,72,.06));--mhub-accent:var(--dsw-alias-brand-primary,#b93d0c);--mhub-accent-fill:var(--dsw-alias-brand-primary,#b93d0c);--mhub-ok:var(--dsw-alias-state-success-primary,#128a3e);--mhub-ok-soft:color-mix(in srgb,var(--mhub-ok) 14%,transparent);--mhub-bad:var(--dsw-alias-state-error-primary,#b42318);--mhub-bad-soft:color-mix(in srgb,var(--mhub-bad) 14%,transparent);--mhub-warn:var(--dsw-alias-state-warn-primary,#a04c05);--mhub-warn-soft:color-mix(in srgb,var(--mhub-warn) 14%,transparent);color:var(--mhub-ink);font-size:13px;line-height:1.5}
      .mhub-card{display:flex;flex-direction:column;gap:8px;margin-top:8px}
      .mhub-main{height:100%;overflow:auto;box-sizing:border-box;padding:28px clamp(18px,5vw,56px) 44px}
      .mhub-main>*{max-width:1040px;margin:0 auto}
      .mhub-page{display:flex;flex-direction:column;gap:14px;color:var(--mhub-ink)}
      .mhub-page-sidebar{max-width:1040px;margin:0 auto}
      .mhub-hero{display:flex;flex-direction:column;gap:10px;padding:18px;border:1px solid var(--mhub-line);border-radius:16px;background:var(--mhub-card)}
      .mhub-hero-top{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:12px}
      .mhub-brand{display:flex;align-items:center;gap:10px;min-width:0}
      .mhub-title{margin:0;font-size:18px;line-height:1.2;font-weight:650}
      .mhub-conn{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--mhub-ink2)}
      .mhub-conn.ok{color:var(--mhub-ok)} .mhub-conn.bad{color:var(--mhub-bad)} .mhub-conn.wait{color:var(--mhub-ink3)}
      .mhub-dot{width:7px;height:7px;border-radius:50%;background:currentColor;flex:none}
      .mhub-hero-key{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}
      .mhub-hero-form{display:flex;flex-direction:column;gap:6px}
      .mhub-key-stat{display:inline-flex;flex-wrap:wrap;align-items:center;gap:4px;min-width:0}
      .mhub-key{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;padding:1px 5px;border-radius:5px;background:var(--mhub-soft)}
      .mhub-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
      .mhub-between{justify-content:space-between}
      .mhub-stack{display:flex;flex-direction:column;gap:14px}
      .mhub-input{flex:1 1 220px;min-width:0;height:34px;box-sizing:border-box;padding:0 10px;border:1px solid var(--mhub-line);border-radius:8px;background:var(--mhub-card);color:var(--mhub-ink);font:inherit}
      .mhub-input:focus{outline:2px solid var(--mhub-accent);outline-offset:-1px}
      .mhub-btn{display:inline-flex;align-items:center;justify-content:center;height:32px;padding:0 12px;border:1px solid var(--mhub-line);border-radius:8px;background:var(--mhub-card);color:var(--mhub-ink);font:inherit;cursor:pointer}
      .mhub-btn:hover:not(:disabled){background:var(--mhub-hover)}
      .mhub-btn:focus-visible,.mhub-link:focus-visible,.mhub-tab:focus-visible,.mhub-seg-btn:focus-visible,.mhub-inline-btn:focus-visible{outline:2px solid var(--mhub-accent);outline-offset:2px}
      .mhub-btn:disabled{opacity:.55;cursor:not-allowed}
      .mhub-btn.primary{background:var(--mhub-accent-fill);border-color:var(--mhub-accent-fill);color:var(--dsw-alias-bg-layer-1,#fff)}
      .mhub-btn.primary:hover:not(:disabled){filter:brightness(.95);background:var(--mhub-accent-fill)}
      .mhub-btn.danger{color:var(--mhub-bad)}
      .mhub-link{color:var(--mhub-accent);text-decoration:none;font-weight:500}
      .mhub-link:hover{text-decoration:underline}
      .mhub-inline-btn{border:0;background:none;padding:0;font:inherit;cursor:pointer}
      .mhub-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
      .mhub-label{font-size:12px;font-weight:600;color:var(--mhub-ink2)}
      .mhub-form-actions,.mhub-stored-actions{display:flex;gap:6px;flex-wrap:wrap}
      .mhub-stored{justify-content:space-between}
      .mhub-stored-info{min-width:0}
      .mhub-stored-count{font-size:12px;color:var(--mhub-ink2)}
      .mhub-msg{font-size:12px;line-height:1.5;padding:7px 10px;border-radius:8px}
      .mhub-msg.ok{color:var(--mhub-ok);background:var(--mhub-ok-soft)}
      .mhub-msg.bad{color:var(--mhub-bad);background:var(--mhub-bad-soft)}
      .mhub-msg.warn{color:var(--mhub-warn);background:var(--mhub-warn-soft)}
      .mhub-note{margin:0;font-size:12px;line-height:1.5;color:var(--mhub-ink2)}
      .mhub-dim{font-size:12px;color:var(--mhub-ink2)}
      .mhub-vh{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
      .mhub-funds{display:flex;flex-wrap:wrap;gap:8px 20px;padding:12px 16px;border:1px solid var(--mhub-line);border-radius:14px;background:var(--mhub-card)}
      .mhub-funds-row{display:flex;align-items:baseline;gap:6px;min-width:0}
      .mhub-links{display:flex;flex-wrap:wrap;gap:12px;margin-left:auto}
      .mhub-tabs{display:flex;flex-wrap:wrap;gap:2px;border-bottom:1px solid var(--mhub-line);padding:0 2px}
      .mhub-tab{position:relative;border:0;background:none;padding:9px 11px;font:inherit;color:var(--mhub-ink2);cursor:pointer;border-radius:8px 8px 0 0}
      .mhub-tab:hover{color:var(--mhub-ink);background:var(--mhub-hover)}
      .mhub-tab[aria-selected=true]{color:var(--mhub-ink);font-weight:600}
      .mhub-tab[aria-selected=true]::after{content:'';position:absolute;left:11px;right:11px;bottom:-1px;height:2px;border-radius:2px;background:var(--mhub-accent)}
      .mhub-panel{min-width:0}
      .mhub-box{display:flex;flex-direction:column;gap:10px;padding:16px;border:1px solid var(--mhub-line);border-radius:14px;background:var(--mhub-card)}
      .mhub-box-title{margin:0;font-size:14px;font-weight:600}
      .mhub-steps{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px;color:var(--mhub-ink2);font-size:13px}
      .mhub-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
      .mhub-seg{display:inline-flex;padding:2px;gap:2px;border:1px solid var(--mhub-line);border-radius:9px;background:var(--mhub-soft)}
      .mhub-seg-btn{border:0;border-radius:7px;background:none;color:var(--mhub-ink2);padding:4px 9px;font:inherit;font-size:12px;cursor:pointer}
      .mhub-seg-btn[aria-pressed=true]{background:var(--mhub-card);color:var(--mhub-ink);font-weight:600;box-shadow:0 0 0 1px var(--mhub-line)}
      .mhub-switch{appearance:none;-webkit-appearance:none;width:34px;height:20px;border-radius:999px;background:var(--mhub-line);position:relative;cursor:pointer;flex:none;margin:0;transition:background .15s}
      .mhub-switch::after{content:'';position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:var(--dsw-alias-bg-layer-1,#fff);box-shadow:0 1px 2px rgba(0,0,0,.2);transition:transform .15s}
      .mhub-switch:checked{background:var(--mhub-accent-fill)}
      .mhub-switch:checked::after{transform:translateX(14px)}
      .mhub-switch:focus-visible{outline:2px solid var(--mhub-accent);outline-offset:2px}
      .mhub-switch:disabled{opacity:.5;cursor:not-allowed}
      .mhub-vendor{display:flex;flex-direction:column;gap:6px}
      .mhub-vendor-title{display:flex;align-items:center;gap:5px;margin:8px 0 0;padding:3px 0;border:0;background:none;font:inherit;font-size:12px;font-weight:600;color:var(--mhub-ink2);letter-spacing:.02em;cursor:pointer;text-align:left;align-self:flex-start}
      .mhub-vendor-title:hover{color:var(--mhub-ink)}
      .mhub-vendor-title:focus-visible{outline:2px solid var(--mhub-accent);outline-offset:2px;border-radius:4px}
      .mhub-chevron{display:inline-block;width:10px;flex:none;font-size:10px;line-height:1}
      .mhub-discount{display:inline-flex;align-items:center;border-radius:999px;padding:0 6px;font-size:11px;font-weight:600;line-height:18px;white-space:nowrap;background:var(--mhub-ok-soft);color:var(--mhub-ok)}
      .mhub-model-row{display:flex;align-items:flex-start;gap:10px;padding:9px 10px;border:1px solid transparent;border-radius:10px}
      .mhub-model-row:hover{background:var(--mhub-hover)}
      .mhub-switch{align-self:center}
      .mhub-model-main{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}
      .mhub-model-title{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px;min-width:0}
      .mhub-model-title strong,.mhub-key-stat,.mhub-check-row strong{overflow-wrap:anywhere}
      .mhub-model-desc{margin:0;overflow-wrap:anywhere}
      .mhub-model-meta{display:flex;flex-wrap:wrap;align-items:center;gap:5px 8px;font-size:11.5px;color:var(--mhub-ink2)}
      .mhub-chip{display:inline-block;padding:1px 6px;border-radius:999px;background:var(--mhub-soft);font-size:11px}
      .mhub-price{font-variant-numeric:tabular-nums;color:var(--mhub-ink)}
      .mhub-rename{width:100%}
      .mhub-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}
      .mhub-tile{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border:1px solid var(--mhub-hair);border-radius:10px;background:var(--mhub-soft);min-width:0}
      .mhub-tile strong{font-size:20px;line-height:1.2;font-variant-numeric:tabular-nums}
      .mhub-subsection{display:flex;flex-direction:column;gap:8px;margin-top:4px}
      .mhub-subtitle{margin:0;font-size:13px;font-weight:600}
      .mhub-table{display:flex;flex-direction:column;border:1px solid var(--mhub-hair);border-radius:10px;overflow-x:auto;overflow-y:hidden}
      .mhub-tr{min-width:360px}
      .mhub-tr{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,.7fr) minmax(0,.8fr) minmax(0,.8fr);gap:8px;align-items:center;padding:7px 10px;font-size:12px;border-top:1px solid var(--mhub-hair)}
      .mhub-tr:first-child{border-top:0}
      .mhub-th{background:var(--mhub-soft);color:var(--mhub-ink2);font-weight:600}
      .mhub-ellipsis{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .mhub-check{display:flex;flex-direction:column;gap:10px;margin-top:4px}
      .mhub-check-list{display:flex;flex-direction:column;gap:8px}
      .mhub-check-row{display:flex;align-items:flex-start;gap:8px;font-size:12px;color:var(--mhub-ink2)}
      .mhub-check-row strong{display:block;color:var(--mhub-ink);font-weight:600;font-size:13px}
      .mhub-check-row .mhub-dot{margin-top:5px;color:var(--mhub-ink3)}
      .mhub-check-row.ok .mhub-dot{color:var(--mhub-ok)} .mhub-check-row.fail .mhub-dot{color:var(--mhub-bad)} .mhub-check-row.warn .mhub-dot{color:var(--mhub-warn)} .mhub-check-row.off .mhub-dot{color:var(--mhub-ink3)}
      .mhub-field{align-items:center}
      .mhub-gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
      .mhub-figure{margin:0;display:flex;flex-direction:column;gap:4px;min-width:0}
      .mhub-figure img{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;border:1px solid var(--mhub-hair);background:var(--mhub-soft)}
      .mhub-figure figcaption{font-size:11px;color:var(--mhub-ink3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      @media (max-width:640px){
        .mhub-page{padding:0}
        .mhub-tr{grid-template-columns:minmax(0,1.5fr) minmax(0,.7fr) minmax(0,.8fr) minmax(0,.8fr);gap:6px;padding:6px 8px;min-width:340px}
        .mhub-links{margin-left:0}
      }
    `;

    const ensureStyles = () => {
      let el = document.getElementById('modelhub-provider-styles');
      if (!el) {
        el = document.createElement('style');
        el.id = 'modelhub-provider-styles';
        document.head.appendChild(el);
      }
      el.textContent = CSS;
      return () => {
        el?.remove?.();
      };
    };

    return {
      inject: ['slots', 'remote', 'remote.credentials', 'remote.llm'],
      apply(ctx) {
        ctx.effect(() => ensureStyles());
        ctx.inject(['locale'], (scope) => {
          if (typeof scope.locale?.getLocale !== 'function') return;
          localeService = scope.locale;
          scope.effect(() => () => { localeService = undefined; });
        });
        ctx.slots.inject('settings.models.provider-card', () => ctx.slots.register({
          name: 'settings.models.provider-card',
          key: NS,
          inject: () => ({ modelhub: { remote: ctx.remote, connection: () => pageConnection } }),
        }, ModelHubCard));
        ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
          name: 'plugins.bundle.config',
          key: PACKAGE,
          inject: () => ({ modelhub: { remote: ctx.remote, connection: () => pageConnection } }),
        }, ModelHubConfigPage));
        ctx.inject(['connection'], (scope) => {
          if (typeof scope.connection?.rpc?.call !== 'function') return;
          pageConnection = scope.connection;
          scope.effect(() => () => { pageConnection = undefined; });
          scope.slots.inject('main', () => scope.slots.register({
            name: 'main',
            key: PANEL_ID,
            inject: () => ({ modelhub: { remote: ctx.remote, connection: () => pageConnection } }),
          }, UsagePage));
          scope.slots.inject('sidebar.panellist', () => scope.slots.register({
            name: 'sidebar.panellist',
            id: PANEL_ID,
            order: 30,
            label: () => strings().entry,
          }, UsageIcon));
        });
      },
    };
  },
});
