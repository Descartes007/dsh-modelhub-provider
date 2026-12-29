# ModelHub DSH Provider

把自建 [ModelHub](https://github.com/QuantumNous/new-api) 网关接入 DeepSeek Harness（DSH）的模型插件。通过 DSH 凭据库保存中继密钥，自动发现模型，并在模型选择器和插件页管理模型、价格、用量与可选生图能力。

## 安装

插件仓库地址：

```text
https://github.com/Descartes007/dsh-modelhub-provider.git
```

插件包位于：

```text
<ModelHub 仓库>/dsh-plugins/modelhub-provider
```

在 DSH 中打开 **插件 → 添加插件**，选择这个本地目录或填写上面的仓库地址；也可以由 DSH 的插件管理器安装。安装后插件页和侧栏会显示 **ModelHub**。

> 当前包是本地私有包（`private: true`），没有发布到 npm。需要先安装并运行自己的 ModelHub 网关。

## 快速开始

1. 打开 ModelHub（默认 `https://modelhub.crabcrab.cc`；本地开发可用 `http://localhost:3000`），在控制台的 **API 密钥** 页面创建密钥，密钥以 `sk-` 开头。
2. 在 DSH 的 **设置 → 模型** 找到 ModelHub，或打开 **插件 → ModelHub**，粘贴密钥并点 **验证并保存**。
3. 回到对话，在模型选择器里选择 **ModelHub** 分组下的模型。

密钥只保存在 DSH 凭据库里（默认引用名 `MODELHUB_API_KEY`），或从启动环境变量读取；插件配置、缓存和日志都不保存明文密钥。验证、保存和移除分别使用 DSH 的模型发现和凭据接口，浏览器端不会读回已保存的密钥。

如果密钥来自启动环境变量，插件不会提供“移除”按钮（改环境变量才能真正移除）；在 DSH 凭据库里移除后若环境变量仍提供密钥，页面会保留该密钥并说明来源。

## 功能

| 功能 | 实现方式 |
|---|---|
| 模型选择器中的 ModelHub 分组 | 通过 `ctx.llm.registerAdapter` / `registerConfigurableProviders` 注册固定路由 `modelhub` 和 Host 适配器；调用 `GET /v1/models`，按密钥的分组与限制列出模型。DSH 原生提供搜索和分组展开，插件在模型行上补充厂商图标、新版 ModelHub 太阳图标以及折扣徽标。 |
| 密钥验证、保存与移除 | 设置卡片和插件页调用 `remote.llm.discoverModels` 验证，再通过 DSH 凭据服务写入；插件页顶栏显示掩码后的密钥和连接状态。 |
| 模型管理 | **模型管理** 页签支持搜索、按显示/隐藏/有折扣筛选、按厂商分组折叠展开、折扣徽标、逐个开关、改名、编辑模型和恢复默认；模型编辑可修改上下文窗口、最大输出、输入类型（图片输入即开启图像识别）、API 协议和推理等级。显示与隐藏写入 `sites.modelhub.picker`，模型能力写入 `sites.modelhub.modelOverrides`；隐藏只影响选择器，不影响已经使用该模型的会话。 |
| 价格与额度 | 读取公开的 `GET /api/pricing` 和 `GET /api/status`，解析普通倍率和 `tiered_expr` 表达式定价（取基准/标准/非高峰档的输入输出单价），在模型管理里显示输入/输出单价（按分组倍率换算）和相对厂商官方价的折扣徽标，在页头显示密钥额度、已用额度、账户额度和过期时间。 |
| 用量统计 | 用中继密钥读取 `GET /api/log/token`（最多最近 1,000 条），按近 7 天、近 30 天或全部汇总 Token、调用次数、额度消耗、按模型和最近调用。 |
| 图像生成 | 默认开启并注册 `modelhub_generate_image` 工具，调用 `POST /v1/images/generations`；默认生图模型为 `gpt-image-2`，可自动带出网关公开的生图模型，也可以在面板里手动填写模型 ID。图片保存在 `$DSH_HOME/plugin-data/dsh-modelhub-provider/images`，面板提供本地生成历史。每次生成都会计费。 |
| 连接自检 | 在 **用量统计** 底部展开自检：检查 DSH 版本范围、网关连通性、密钥、模型列表、协议、公开价格和生图模型，支持复制脱敏后的诊断文本。自检只发只读 GET，不调用模型。 |

协议支持：OpenAI Chat Completions（`/v1/chat/completions`）、OpenAI Responses（`/v1/responses`）、Anthropic Messages（`/v1/messages`）和 Gemini 原生接口（`/v1beta`）；具体模型走哪种协议由 ModelHub 的 `supported_endpoint_types` 决定。未公布端点类型时按模型名回退到 Claude→Anthropic、其他→OpenAI Chat。

插件界面提供中文和英文，跟随 DSH 当前语言。设置页和模型管理里的开关/下拉会遵循 DSH 的只读配置状态；没有 `connection` 服务时仍可在设置卡片中验证并保存密钥，但模型管理、用量和自检需要连接服务。

## 配置

配置在 profile 的 `cordis.patch.yml` 中覆盖 `id: modelhub` 这一行，例如：

```yaml
- id: modelhub
  config:
    sites:
      modelhub:
        baseURL: https://modelhub.crabcrab.cc
        consoleURL: https://modelhub.crabcrab.cc
        apiKeyEnv: MODELHUB_API_KEY
        headers: {}
        models:
          - id: gpt-5
            name: GPT-5
            contextWindow: 200000
            maxTokens: 32768
            input: [text, image]
            reasoningLevels: [low, medium, high]
          - id: claude-sonnet-5
            api: anthropic-messages
        picker:
          hidden: []
          names: {}
        modelOverrides:
          deepseek-v4.1-flash:
            contextWindow: 1000000
            maxTokens: 64000
            input: [text, image]
            reasoningLevels: [low, high]
            api: openai-completions
    pricing:
      enabled: true
      group: default
    imageTool:
      enabled: true
      model: gpt-image-2
    catalogTtlMs: 600000
    streamIdleTimeoutMs: 300000
```

站点字段：

| 字段 | 默认值 | 说明 |
|---|---|---|
| `enabled` | `true` | 是否注册/显示 ModelHub 路由。 |
| `displayName` | `ModelHub` | 模型选择器里的分组标题。 |
| `baseURL` | `MODELHUB_BASE_URL` 或 `https://modelhub.crabcrab.cc` | 网关地址，带不带 `/v1` 都可以。 |
| `consoleURL` | 等于 `baseURL` | 控制台地址，用于“获取密钥/控制台/账单/用量”链接。 |
| `apiKeyEnv` | `MODELHUB_API_KEY` | 存放中继密钥的 DSH 凭据引用名。 |
| `headers` | `{}` | 额外请求头，只发往该网关。 |
| `models` | `[]` | 为空时列出网关返回的全部对话模型；非空时只提供列出的模型。 |
| `modelOverrides` | `{}` | 可选的逐模型覆盖项，键为模型 id；支持 `contextWindow`、`maxTokens`、`input`（`text`、`image`）、`reasoningLevels` 和 `api`。 |
| `picker.hidden` | `[]` | 从选择器隐藏的模型 id。 |
| `picker.names` | `{}` | 模型 id 到自定义显示名的映射；空字符串会清除自定义名。 |

模型条目的 `id` 必填，可选 `name`、`contextWindow`、`maxTokens`、`input`（`text`/`image`）、`reasoningLevels`、`api`（`openai-completions`、`anthropic-messages`、`openai-responses`、`google-generative-ai`）。`modelOverrides` 与 `models` 条目使用相同的可选能力字段（不含 `id`、`name`），会在网关与随包模型信息之上生效；在插件页编辑并保存模型时会写入 `modelOverrides`。

`pricing.group` 选择 `/api/pricing` 的 `group_ratio` 倍率（默认 `default`）；如果该分组不存在倍率，则按 1 计算，并在自检里标注。`pricing.enabled: false` 时不读取价格，也不显示价格列。

## 功能边界与已知限制

以下能力不在本插件范围内：

- **没有会话洞察/高峰提示/公告/推荐/自动更新**：ModelHub 没有对应的公开接口或价格规则，本插件不伪造这些数据；官方价数据只用于计算模型折扣徽标，不提供节省额看板。
- **不做管理员操作**：不调用渠道、模型定价、用户、系统设置或支付接口；这是一个面向普通用户的中继密钥插件。
- **只使用中继密钥（`sk-...`）**：`/v1/models`、`/api/usage/token/`、`/api/log/token` 均可用中继密钥只读访问。管理 API 需要 Dashboard PAT（`nap_...`）和相应 scope，本插件默认不要求也不保存 PAT。
- **模型能力元数据来自快照与编辑**：当前 ModelHub `/v1/models` 与 `/api/pricing` 不返回逐模型的上下文长度、最大输出、输入模态或推理等级。插件使用随包 `data/model-info.json`（来自 models.dev 快照）补齐已知模型的上下文长度与输入类型；支持图片输入的模型会自动声明 `image`，无需在 DSH 中逐一手动开启图像识别。未收录的模型回退为 128K 上下文、32K 最大输出和文本输入。可在 **模型管理 → 编辑** 中逐模型覆盖上下文、最大输出、输入类型、API 协议和推理等级；显式覆盖优先于快照与网关。`reasoningLevels` 中的 `off` 暂不提供，只提供列出的非 `off` 档位。
- **价格是估算**：按 `/api/pricing` 的倍率和分组倍率换算为 USD/百万 Token，用于展示和 DSH 的 `model.cost`；实际费用以 ModelHub 控制台账单（`/api/log/token` 的 `quota`）为准。若 `/api/pricing` 被管理员关闭或设为需要登录，模型仍可用，只是价格与费用估算不显示。
- **折扣来自随包快照**：折扣徽标将 ModelHub 当前单价与 `data/vendor-prices.json` 中核对过的厂商官方价比较（美元官方价按网关 `pricing_usd_rate` 折算，人民币官方价直接比较），只在输入、输出都更便宜时显示；没有官方价记录的模型不显示折扣。`tiered_expr` 模型只按基准/标准/非高峰档估算，峰时、长上下文和任务计费以 ModelHub 实际账单为准。
- **生图需要网关提供模型**：插件默认开启生图工具，但如果 ModelHub 的 `/v1/models` 没有返回任何生图模型，且网关侧也没有配置可用的生图模型，调用仍会被 ModelHub 拒绝；面板允许手动填写 `gpt-image-2` 或其他已启用的生图模型 ID。
- **用量只覆盖该密钥最近 1,000 条**：ModelHub 的 `/api/log/token` 上限为 1,000 条（`common.MaxRecentItems`）；更早的记录需在 ModelHub 控制台查看。

## 开发与测试

```sh
cd dsh-plugins/modelhub-provider
npm test
```

测试不联网、不写真实 HOME：`scripts/test.mjs` 用临时目录运行所有 `test/*.test.js`（当前 58 项），并在结束后检查临时 HOME 为空。测试覆盖：

- 模型目录解析、按 key 缓存/TTL/磁盘副本、AUTH 清理；
- `tiered_expr` 表达式定价、官方价对照与折扣徽标、汇率口径、旧版 DSH 不返回徽标；
- 随包模型信息快照（上下文与图片输入）、覆盖项归一化与无效条目过滤；
- DSH 选择器厂商图标、新版 ModelHub 太阳图标样式注入与分组折叠展开；
- 默认域名 `https://modelhub.crabcrab.cc` 与 `MODELHUB_BASE_URL` / `consoleURL` 覆盖；
- 协议选择与强制覆盖、Gemini 端点、覆盖项与输出上限；
- `/api/pricing` 换算与 pi-ai 成本；
- `/api/usage/token/`、`/api/status`、`/api/log/token`；
- 用量汇总、模型管理写入、模型能力覆盖、自动图片输入、自检、默认开启的生图工具与手动生图模型；
- Client 页面挂载、密钥保存/移除、模型开关/改名/编辑、图像面板默认开启与手动模型、自检与 i18n 键一致性。

目录结构：

```text
dsh-plugins/modelhub-provider/
├── index.js                 # Host 入口、Config、provider/模型发现/面板挂载
├── client.js                # Client 页面（无构建步骤，React 由 DSH 提供）
├── lib/
│   ├── adapter.js           # DSH 适配器与 pi-ai provider 组装
│   ├── catalog.js           # /v1/models 解析与缓存
│   ├── profiles.js          # 模型能力解析
│   ├── pricing.js           # /api/pricing 解析、tiered_expr 与成本换算
│   ├── official.js          # 厂商官方价对照与折扣计算
│   ├── model-info.js        # 随包模型上下文与输入类型快照读取
│   ├── model-overrides.js   # 逐模型能力覆盖归一化与校验
│   ├── picker-logos.js      # 选择器厂商图标与新版 ModelHub 太阳图标样式
│   ├── account.js           # 状态、密钥额度、日志读取
│   ├── usage.js             # 日志汇总
│   ├── panel.js             # /api/modelhub.* 面板 RPC 与图片路由
│   ├── diagnose.js          # 自检
│   ├── images.js / image-tool.js
│   ├── picker.js / sites.js / api-key.js / util.js
├── data/vendor-prices.json # 随包厂商价快照
├── data/model-info.json     # 随包模型上下文与输入类型快照
├── locale/                  # 插件列表与详情页元数据
├── icon.svg                 # ModelHub 新版太阳图标
├── cordis.patch.yml
└── test/                    # 单元与 Host/Client 测试
```

## 数据与隐私

- 对话请求发往你配置的 ModelHub `baseURL`，携带该中继密钥；插件不修改请求内容，协议转换由 DSH 自带的 pi-ai 适配器完成。
- 密钥仅通过 DSH 凭据服务（或启动环境变量）读取，不写入配置文件、不进入诊断文本、不出现在页面答案中。
- 模型列表缓存到 `$DSH_HOME/plugin-data/dsh-modelhub-provider/models-modelhub.json`，只含模型事实和密钥摘要。
- 用量数据不落盘；每次打开用量页从 ModelHub 读取该密钥的最近日志。
- 生图文件只保存在 `$DSH_HOME/plugin-data/dsh-modelhub-provider/images`，不会自动删除；插件页读取图片时只允许本插件生成的文件名。
- 不发送埋点或统计上报。
