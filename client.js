   
                           
  
                                                                              
                                                                              
                                                                              
                                                             
   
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
    const API_OPTIONS = [
      ['openai-completions', 'OpenAI Chat Completions'],
      ['openai-responses', 'OpenAI Responses'],
      ['anthropic-messages', 'Anthropic Messages'],
      ['google-generative-ai', 'Gemini API'],
    ];
    const REASONING_OPTIONS = ['minimal', 'low', 'medium', 'high', 'xhigh', 'max'];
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
      manageModelsHint: '在 插件 → ModelHub → 模型管理 中编辑模型、上下文和图片输入。',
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
      edit: '编辑',
      editFor: (id) => `编辑模型 ${id}`,
      editTitle: (id) => `编辑 ${id}`,
      editName: '显示名称',
      editContextWindow: '上下文窗口',
      editMaxTokens: '最大输出 Token',
      editInput: '输入类型',
      editText: '文本',
      editImage: '图片',
      editInputHint: '勾选“图片”后，DSH 会为此模型开启图像识别。',
      editApi: 'API 协议',
      editApiAuto: '自动（按网关端点）',
      editReasoning: '推理等级',
      editReasoningHint: '勾选模型支持的等级；不勾选则不声明。',
      editSave: '保存修改',
      editCancel: '取消编辑',
      editInvalid: '上下文窗口和最大输出必须是正整数，并至少保留一种输入类型。',
      customized: '已自定义',
      imageCapability: '图片输入',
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
      imageHint: '默认开启。启用后，模型可以在对话中调用 ModelHub 的图像生成接口。每生成一张图都会产生费用。',
      imageEnable: '启用对话生图工具',
      imageModel: '生图模型',
      imageNoModel: '请选择一个生图模型。',
      imageManualHint: (model) => `默认使用 ${model}；也可以直接填写 ModelHub 网关提供的其他生图模型 ID。`,
      imageNoModels: '网关没有返回生图模型，可直接填写模型 ID。',
      imageSaveModel: '保存生图模型',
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
      manageModelsHint: 'Edit models, context and image input under Plugins → ModelHub → Models.',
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
      edit: 'Edit',
      editFor: (id) => `Edit model ${id}`,
      editTitle: (id) => `Edit ${id}`,
      editName: 'Display name',
      editContextWindow: 'Context window',
      editMaxTokens: 'Maximum output tokens',
      editInput: 'Input types',
      editText: 'Text',
      editImage: 'Images',
      editInputHint: 'Select Images to enable image recognition in DSH for this model.',
      editApi: 'API protocol',
      editApiAuto: 'Automatic (from gateway endpoints)',
      editReasoning: 'Reasoning levels',
      editReasoningHint: 'Select the levels the model supports; leave empty to declare none.',
      editSave: 'Save changes',
      editCancel: 'Cancel',
      editInvalid: 'Context window and maximum output must be positive integers, and at least one input type is required.',
      customized: 'Customized',
      imageCapability: 'Images',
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
      imageHint: 'On by default. When on, models can call ModelHub\'s image generation endpoint from a conversation. Every image is charged.',
      imageEnable: 'Enable the image tool in conversations',
      imageModel: 'Image model',
      imageNoModel: 'Choose an image model.',
      imageManualHint: (model) => `Uses ${model} by default; you can also enter any other image model ID offered by the ModelHub gateway.`,
      imageNoModels: 'The gateway returned no image models; you can enter a model ID directly.',
      imageSaveModel: 'Save image model',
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
          h(Message, { value: message }),
          h('p', { className: 'mhub-note' }, t.manageModelsHint));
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
        h(Message, { value: k.result }),
        h('p', { className: 'mhub-note' }, t.manageModelsHint));
    }

     
    const BRAND_ICON = 'data:image/png;base64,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';

    function BrandMark({ size = 18 }) {
      return h('img', {
        src: BRAND_ICON, width: size, height: size, alt: '', 'aria-hidden': true,
        style: { display: 'block', flex: 'none', objectFit: 'contain' },
      });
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
      const [form, setForm] = useState(undefined);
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
          setForm(undefined);
          await refresh();
          setMessage({ kind: 'ok', text: t.savedKey });
        } catch (error) {
          setMessage({ kind: 'bad', text: explain(t, error) });
        } finally {
          setBusy(false);
        }
      };
      const openEditor = (model) => {
        setEditing(undefined);
        const values = {
          name: model.name || '',
          contextWindow: model.contextWindow ? String(model.contextWindow) : '',
          maxTokens: model.maxTokens ? String(model.maxTokens) : '',
          text: model.text !== false,
          image: model.image === true,
          api: model.api || '',
          reasoning: Array.isArray(model.reasoningLevels) ? [...model.reasoningLevels] : [],
        };
        setForm({ id: model.id, initial: { ...values, reasoning: [...values.reasoning] }, ...values });
      };
      const updateForm = (patch) => setForm((current) => current ? { ...current, ...patch } : current);
      const toggleReasoning = (level) => setForm((current) => current ? {
        ...current,
        reasoning: current.reasoning.includes(level)
          ? current.reasoning.filter((entry) => entry !== level)
          : [...current.reasoning, level],
      } : current);
      const saveEdit = async (model) => {
        if (!form || form.id !== model.id || busy || readOnly) return;
        const initial = form.initial;
        const name = form.name.trim();
        const names = {};
        if (name !== initial.name.trim()) names[model.id] = name;
        const next = { ...(model.overrides ?? {}) };
        let changed = false;
        let invalid = false;
        for (const key of ['contextWindow', 'maxTokens']) {
          const raw = form[key];
          if (raw === initial[key]) continue;
          changed = true;
          if (String(raw).trim() === '') {
            delete next[key];
            continue;
          }
          const value = Number(String(raw).trim());
          if (!Number.isInteger(value) || value <= 0) invalid = true;
          else next[key] = value;
        }
        if (form.text !== initial.text || form.image !== initial.image) {
          changed = true;
          if (!form.text && !form.image) invalid = true;
          else next.input = [...(form.text ? ['text'] : []), ...(form.image ? ['image'] : [])];
        }
        if (form.api !== initial.api) {
          changed = true;
          if (form.api) next.api = form.api;
          else delete next.api;
        }
        if ([...initial.reasoning].sort().join(',') !== [...form.reasoning].sort().join(',')) {
          changed = true;
          const levels = REASONING_OPTIONS.filter((level) => form.reasoning.includes(level));
          if (levels.length) next.reasoningLevels = levels;
          else delete next.reasoningLevels;
        }
        if (invalid) {
          setMessage({ kind: 'bad', text: t.editInvalid });
          return;
        }
        const payload = {};
        if (Object.keys(names).length) payload.names = names;
        if (changed && JSON.stringify(next) !== JSON.stringify(model.overrides ?? {})) payload.overrides = { [model.id]: next };
        if (!payload.names && !payload.overrides) {
          setForm(undefined);
          return;
        }
        await save(payload);
      };
      const editor = (model) => h('div', { className: 'mhub-model-editor' },
        h('div', { className: 'mhub-edit-grid' },
          h('label', { className: 'mhub-edit-field' },
            h('span', { className: 'mhub-edit-label' }, t.editName),
            h('input', {
              className: 'mhub-input', value: form.name, placeholder: model.defaultName,
              disabled: busy || readOnly, 'aria-label': `${t.editName} ${model.id}`,
              onChange: (event) => updateForm({ name: event.target.value }),
            })),
          h('label', { className: 'mhub-edit-field' },
            h('span', { className: 'mhub-edit-label' }, t.editContextWindow),
            h('input', {
              className: 'mhub-input', type: 'number', min: 1, step: 1,
              value: form.contextWindow, disabled: busy || readOnly,
              'aria-label': `${t.editContextWindow} ${model.id}`,
              onChange: (event) => updateForm({ contextWindow: event.target.value }),
            })),
          h('label', { className: 'mhub-edit-field' },
            h('span', { className: 'mhub-edit-label' }, t.editMaxTokens),
            h('input', {
              className: 'mhub-input', type: 'number', min: 1, step: 1,
              value: form.maxTokens, disabled: busy || readOnly,
              'aria-label': `${t.editMaxTokens} ${model.id}`,
              onChange: (event) => updateForm({ maxTokens: event.target.value }),
            })),
          h('label', { className: 'mhub-edit-field' },
            h('span', { className: 'mhub-edit-label' }, t.editApi),
            h('select', {
              className: 'mhub-input', value: form.api, disabled: busy || readOnly,
              'aria-label': `${t.editApi} ${model.id}`,
              onChange: (event) => updateForm({ api: event.target.value }),
            },
            h('option', { value: '' }, t.editApiAuto),
            API_OPTIONS.map(([value, label]) => h('option', { key: value, value }, label))))),
        h('fieldset', { className: 'mhub-edit-group' },
          h('legend', { className: 'mhub-edit-label' }, t.editInput),
          h('div', { className: 'mhub-edit-options' },
            h('label', { className: 'mhub-edit-check' },
              h('input', {
                type: 'checkbox', checked: form.text, disabled: busy || readOnly,
                'aria-label': `${t.editText} ${model.id}`,
                onChange: (event) => updateForm({ text: event.target.checked }),
              }), t.editText),
            h('label', { className: 'mhub-edit-check' },
              h('input', {
                type: 'checkbox', checked: form.image, disabled: busy || readOnly,
                'aria-label': `${t.editImage} ${model.id}`,
                onChange: (event) => updateForm({ image: event.target.checked }),
              }), t.editImage)),
          h('p', { className: 'mhub-note' }, t.editInputHint)),
        h('fieldset', { className: 'mhub-edit-group' },
          h('legend', { className: 'mhub-edit-label' }, t.editReasoning),
          h('div', { className: 'mhub-edit-options' },
            REASONING_OPTIONS.map((level) => h('label', { key: level, className: 'mhub-edit-check' },
              h('input', {
                type: 'checkbox', checked: form.reasoning.includes(level), disabled: busy || readOnly,
                'aria-label': `${t.editReasoning} ${level} ${model.id}`,
                onChange: () => toggleReasoning(level),
              }), level))),
          h('p', { className: 'mhub-note' }, t.editReasoningHint)),
        h('div', { className: 'mhub-row' },
          h('button', { type: 'button', className: 'mhub-btn primary', disabled: busy || readOnly, onClick: () => void saveEdit(model) }, t.editSave),
          h('button', { type: 'button', className: 'mhub-btn', disabled: busy, onClick: () => setForm(undefined) }, t.editCancel)));
      const row = (model) => h('div', { key: model.id, className: 'mhub-model' },
        h('div', { className: 'mhub-model-row' },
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
                    setForm(undefined);
                    setEditing(model.id);
                    setDraft(model.name || '');
                  },
                }, t.rename),
                h('button', {
                  type: 'button', className: 'mhub-link mhub-inline-btn',
                  'aria-label': t.editFor(model.id),
                  disabled: busy || readOnly,
                  onClick: () => openEditor(model),
                }, t.edit)),
            model.description ? h('p', { className: 'mhub-note mhub-model-desc' }, model.description) : null,
            h('div', { className: 'mhub-model-meta' },
              model.contextWindow ? h('span', null, formatContext(model.contextWindow, t)) : null,
              model.image ? h('span', { className: 'mhub-chip' }, t.imageCapability) : null,
              model.customized ? h('span', { className: 'mhub-chip mhub-chip-custom' }, t.customized) : null,
              (model.endpoints ?? []).map((endpoint) => h('span', { key: endpoint, className: 'mhub-chip' }, endpoint)),
              model.price?.perCall !== undefined
                ? h('span', { className: 'mhub-price' }, t.perCall(formatUsd(model.price.perCall, data?.status)))
                : model.price?.input !== undefined
                  ? h('span', { className: 'mhub-price' }, t.perMillion(formatUsd(model.price.input, data?.status), formatUsd(model.price.output, data?.status)))
                  : null,
              model.outputCut ? h('span', { className: 'mhub-dim' }, t.outputCut(model.outputCut.asked, model.outputCut.sent)) : null))),
        form?.id === model.id ? editor(model) : null);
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
          if (check.code === 'NO_IMAGE_MODELS') return [pick(`网关没有返回生图模型，当前填写的 ${d.model} 可能不可用。`, `The gateway returned no image models; the current ${d.model} may be unavailable.`), pick('可在“图像生成”页手动填写模型 ID。', 'Enter the model ID on the Image generation tab.')];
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
      const [model, setModel] = useState(undefined);
      const [busy, setBusy] = useState(false);
      const [message, setMessage] = useState(undefined);
      const [historyOpen, setHistoryOpen] = useState(false);
      useEffect(() => {
        if (data && model === undefined) setModel(data.model || data.defaultModel || data.models?.[0] || '');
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
      const current = model === undefined ? (data.model || data.defaultModel || models[0] || '') : model;
      const commit = async () => {
        const chosen = current.trim();
        if (!chosen) {
          if (data.enabled) setMessage({ kind: 'bad', text: t.imageNoModel });
          return;
        }
        if (chosen === (data.model || '')) {
          setModel(chosen);
          return;
        }
        const previous = model;
        setModel(chosen);
        await save({ enabled: data.enabled === true, model: chosen }, () => setModel(previous));
      };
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
              const chosen = current.trim();
              if (enabled && !chosen) {
                setMessage({ kind: 'bad', text: t.imageNoModel });
                return;
              }
              void save({ enabled, model: chosen });
            },
          }),
          h('span', null, t.imageEnable)),
        h('div', { className: 'mhub-row mhub-field' },
          h('label', { className: 'mhub-label', htmlFor: 'mhub-image-model' }, t.imageModel),
          h('input', {
            id: 'mhub-image-model', className: 'mhub-input', value: current, placeholder: 'gpt-image-2',
            list: models.length ? 'mhub-image-models' : undefined, disabled: busy || readOnly,
            'aria-label': t.imageModel,
            onChange: (event) => setModel(event.target.value),
            onKeyDown: (event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                void commit();
              }
            },
          }),
          h('button', { type: 'button', className: 'mhub-btn', disabled: busy || readOnly || !current.trim(), onClick: () => void commit() }, t.imageSaveModel),
          models.length ? h('datalist', { id: 'mhub-image-models' }, models.map((id) => h('option', { key: id, value: id }))) : null),
        h('p', { className: 'mhub-note' }, models.length ? t.imageManualHint(current) : t.imageNoModels),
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
      .mhub-model{display:flex;flex-direction:column;min-width:0}
      .mhub-model-editor{display:flex;flex-direction:column;gap:10px;margin:0 10px 10px 38px;padding:12px;border:1px solid var(--mhub-line);border-radius:10px;background:var(--mhub-soft);min-width:0}
      .mhub-edit-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
      .mhub-edit-field{display:flex;flex-direction:column;gap:4px;min-width:0}
      .mhub-edit-label{font-size:11.5px;font-weight:600;color:var(--mhub-ink2)}
      .mhub-edit-field .mhub-input{flex:none;width:100%}
      .mhub-edit-group{display:flex;flex-direction:column;gap:6px;margin:0;padding:0;border:0;min-width:0}
      .mhub-edit-group .mhub-note{margin:0}
      .mhub-edit-options{display:flex;flex-wrap:wrap;gap:6px 14px}
      .mhub-edit-check{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--mhub-ink)}
      .mhub-chip-custom{background:color-mix(in srgb,var(--mhub-accent) 14%,transparent);color:var(--mhub-accent)}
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
