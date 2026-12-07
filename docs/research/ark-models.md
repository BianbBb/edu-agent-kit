# 火山方舟（ARK）文本模型与 API Key 事实清单

> 调研日期：2026-12-07　｜　用途：教师教程撰写依据
> 取证方式：只读火山引擎官方文档（`ark.volcengine.com/region:cn-beijing/docs/*`，与 `www.volcengine.com/docs/82379/*` 同源），未登录、未注册、未调用任何 API。
> 标注约定：**「未确认」= 官方文档里没有这句话或我没能取到原文**，教程里不要写死。

---

## 0. 三句话结论

1. Base URL 就是 `https://ark.cn-beijing.volces.com/api/v3`，路径 `/chat/completions`，鉴权 `Authorization: Bearer <API Key>`——三项都已在官方《Base URL 及鉴权》页原文核对。
2. 模型 ID 是**带日期的完整字符串**（如 `doubao-seed-2-1-pro-260915`），直接填进 `model` 字段即可，不需要先建接入点。
3. 官方文档里**没有**「旗舰/通用/轻量/极速」这套定位词，也没有逐个模型的免费额度数字——教程里若要写，必须自己转述并标注。

---

## 1. 文本生成模型（可直接填进 `chat/completions` 的 Model ID）

**唯一来源**：《模型列表》 https://ark.volcengine.com/region:cn-beijing/docs/model-list
（同页 www 版：https://www.volcengine.com/docs/82379 ）

以下 ID **逐字取自该页表格第一列**，未做任何改写。

### 1.1 官方「推荐模型」区（页面上独立一块，标题即为「推荐模型」）

| Model ID（原文） | 中文名（见下注） | 定位 | 视觉输入 | 上下文窗口 | 最大输入 | 最大回答 | 免费额度 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `doubao-seed-evolving` | 豆包 Seed Evolving | 未确认（官方描述为「Seed 最新 Coding&Agent 模型，周级迭代」） | 支持 | 1024K | 1024K | 256K（默认 4K） | 未确认 |
| `doubao-seed-2-1-pro-260915` | 豆包 Seed 2.1 Pro | 未确认（命名含 pro） | 支持 | 1024K | 1024K | 256K | 未确认 |
| `doubao-seed-2-1-lite-260915` | 豆包 Seed 2.1 Lite | 未确认（命名含 lite） | 支持 | 1024K | 1024K | 256K | 未确认 |
| `doubao-seed-2-1-turbo-260628` | 豆包 Seed 2.1 Turbo | 未确认（命名含 turbo） | 支持 | 256K | 256K | 256K | 未确认 |

- 「视觉输入」列在原文里的列名是**「能力支持」**中的**「多模态理解」**一项，不是单独的「视觉」列。凡带「多模态理解」即支持图片输入。
- 以上四款同时具备：深度思考、文本生成、多模态理解、GUI 任务处理、工具调用、结构化输出。
- 上表「中文名」是根据 Model ID 的直译，**官方文档没有给中文名**——教程里可写「豆包 Seed 2.1 Pro」，但不要声称是官方名称。

### 1.2 官方「其他模型」区（同页下半部分）

| Model ID（原文） | 视觉输入 | 上下文窗口 | 最大输入 | 最大回答 | 最大思维链 | 备注 |
| --- | --- | --- | --- | --- | --- | --- |
| `doubao-seed-2-1-pro-260628` | 支持 | 256K | 256K | 256K | 256K | 结构化输出「推荐使用 json_schema 模式」 |
| `doubao-seed-2-0-lite-260428` | 支持 | 256K | 224K | 128K | 128K | 标 **LTS** |
| `doubao-seed-2-0-mini-260428` | 支持 | 256K | 224K | 128K | 128K | 标 **LTS** |
| `doubao-seed-2-0-pro-260215` | 支持 | 256K | 224K | 128K | 128K | 标 **即将下线**，教程里不要推荐 |
| `doubao-seed-character-260628` | 支持 | 128K | 128K | 32K | 32K | 角色扮演向 |
| `doubao-seed-character-251128` | **不支持** | 128K | 96K | 32K | — | 仅文本生成 + 工具调用 |
| `doubao-seed-translation-250915` | 不支持 | 4K | 1K | 3K | — | 翻译增强 |
| `glm-5-4-261123` | 支持 | 1024K | 1024K | 128K | 128K | 智谱 GLM |
| `glm-5-3-flash-260828` | 支持 | 1024K | 1024K | 128K | 128K | json_schema 仅 Responses API |
| `glm-5-2-260617` | 不支持 | 1024K | 1024K | 128K | 128K | 无结构化输出 |
| `kimi-k3-1-pro-261024` | 支持 | 1024K | 1024K | 1024K | 128K | 最大并发 10（每 1M TPM） |
| `deepseek-v4-1-flash-261017` | 支持 | 1024K | 1024K | 384K | 128K | 并发 5 |
| `deepseek-v4-1-flash-260910` | 支持 | 1024K | 1024K | 384K | 128K | 并发 5 |
| `deepseek-v4-1-flash-economy-261017` | 支持 | 1024K | 1024K | 384K | 128K | 并发 10 |
| `deepseek-v4-pro-ga-260813` | **不支持** | 1024K | 1024K | 384K | 128K | — |
| `deepseek-v4-flash-ga-260731` | **不支持** | 1024K | 1024K | 384K | 128K | — |

限流（RPM/TPM）也在同页表格最后一列，例如 `doubao-seed-2-1-pro-260915` 为 RPM 500 / TPM 1,000,000，`doubao-seed-2-1-lite-260915` 为 RPM 30,000 / TPM 5,000,000。写教程时不必列全，但提到「有 RPM/TPM 限制」时以此页为准。

### 1.3 关于「旗舰 / 通用 / 轻量 / 极速」

**未确认。** 官方模型列表、模型推荐、计费说明三处都没有这套定位词。可用的间接依据只有：
- Model ID 命名里的 `pro` / `lite` / `turbo` / `mini`；
- 推荐模型区的官方描述句（如 `doubao-seed-evolving` 为「Seed 最新 Coding&Agent 模型 / 周级迭代，持续进化 Coding 与 Agent 能力」）。

教程里建议改成「按能力档位（Pro / Lite / Turbo）」这类自述措辞，并注明是作者归类。

### 1.4 关于 `doubao-seed-1-6-250615`

**未确认。** 该 ID 未出现在当前《模型列表》页面。可能存在但已下线，也可能从未以这个串公开。教程里如需举例，请改用上表中确实存在的 ID。

---

## 2. 接口地址与鉴权

**唯一来源**：《Base URL 及鉴权》 https://ark.volcengine.com/region:cn-beijing/docs/base-url-and-authentication

| 项 | 值 |
| --- | --- |
| 数据面 API Base URL | `https://ark.cn-beijing.volces.com/api/v3` |
| 管控面 API Base URL | `https://ark.cn-beijing.volcengineapi.com/` |
| 对话接口路径 | `/chat/completions`（完整：`https://ark.cn-beijing.volces.com/api/v3/chat/completions`） |
| 鉴权请求头 | `Authorization: Bearer $ARK_API_KEY` |
| 另一个必需头 | `Content-Type: application/json` |

官方原文 curl 示例（逐字照抄，可直接给老师）：

```bash
curl https://ark.cn-beijing.volces.com/api/v3/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ARK_API_KEY" \
  -d '{
    "model": "doubao-seed-2-1-pro-260915",
    "messages": [
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "Hello!"}
    ]
  }'
```

补充要点（同页原文）：
- Chat API 与 Responses API **都走数据面 API**，即都用上面那个 Base URL。
- 用 Access Key（AK/SK）鉴权时，`model` 字段必须填**接入点 ID**（`ep-xxx`），而不是 Model ID；用 API Key 鉴权才能直接填 Model ID。
- Coding Plan 用户的 Base URL **不同**，不能与本页地址混用（见 https://ark.volcengine.com/region:cn-beijing/docs/coding-plan-personal-get-started ）。

《快速开始》（https://ark.volcengine.com/region:cn-beijing/docs/quick-start ）里给的是同一个 `base_url`，但示例走 `/responses` 接口、模型同为 `doubao-seed-2-1-pro-260915`，可作对照。

---

## 3. API Key 获取步骤

**唯一来源**：《获取 API Key 并配置》 https://ark.volcengine.com/region:cn-beijing/docs/api-key

### 3.1 官方步骤（原文顺序）

1. 登录火山引擎控制台。
2. （可选）在控制台**左下角**切换项目空间；然后进入 **[API Key 管理](https://ark.volcengine.com/region:cn-beijing/apiKey)** 页面。
3. 单击 **「创建 API Key」** 按钮。
4. 在弹窗的 **「名称」** 文本框中确认或修改名称，单击创建。
5. 在 **「API Key 列表」** 中查看刚创建的 Key。

### 3.2 创建时的要点（同页原文）

- **项目**：API Key 创建于「当前所在的项目」，**只能访问当前项目下的资源**，不支持跨项目访问。项目里创建的推理接入点被迁移到别的项目后，原 API Key 会失效。
- **配额**：一个主账号最多创建 **50 个** API Key，需要更多请提工单。
- **可选限制**：可额外限制该 Key 能鉴权的 Model ID / 自定义推理接入点，以及可调用的 IP 范围。
- **Key 格式变更**：2026-09-17 12:00（UTC+8）之后创建的 ModelArk API Key 使用新的明文格式，**不影响鉴权方式**，旧 Key 继续有效。
- **Region**：文档正文**没有**要求创建 Key 时选 Region，Region 体现在控制台 URL 的 `region:cn-beijing` 段。→ 教程里不要写「创建 Key 时要选 Region」。
- **「是否要选在线推理」**：**未确认**。该文档全文未出现「在线推理」字样；它只出现在控制台左侧导航（`/docs/activation-management` 面包屑为「资源 > 平台功能 > 开通管理」）。

### 3.3 从火山引擎首页到方舟控制台的点击路径

目前能给出**有官方出处**的部分只有两级：

- 顶部导航 **【产品】** → **【人工智能】** → **【火山方舟】**
  来源：火山引擎官方文档站文章《活动递减型节省计划使用说明》 https://docs.volcengine.com/docs/billing-center/declining-savings-plan-instructions

再往下的控制台内左侧导航，官方文档只零散提到三个可点页面，散布在各自文档里，**没有一份文档给出完整菜单树**：

- **[开通管理](https://ark.volcengine.com/region:cn-beijing/openManagement)**（面包屑：资源 > 平台功能 > 开通管理）——来源 https://ark.volcengine.com/region:cn-beijing/docs/activation-management
- **[API Key 管理](https://ark.volcengine.com/region:cn-beijing/apiKey)**（面包屑：API 参考 > 准备工作）——来源 https://ark.volcengine.com/region:cn-beijing/docs/api-key
- **模型广场**（`/docs/foundation-models`）/ **模型列表**（`/docs/model-list`）——来源同页目录

> 结论：**「首页 → 方舟控制台」的逐级菜单名，官方文档未系统给出，未确认。** 教程里稳妥写法是「登录后直接打开 `https://ark.volcengine.com/region:cn-beijing/openManagement`」这种给链接的方式，而不是描述点哪几个菜单。

---

## 4. 开通模型服务、实名认证与免费额度

### 4.1 开通模型服务（API 调用的前置条件）

来源：《快速开始》 https://ark.volcengine.com/region:cn-beijing/docs/quick-start 与《开通管理》 https://ark.volcengine.com/region:cn-beijing/docs/activation-management

- **必须在「开通管理」页开通对应模型，才能用 API 调用**。「未开通」状态下只能去体验中心用免费额度试。
- 开通动作：在「开通管理」页点击目标模型的 **「开通服务」** 按钮；弹窗中勾选 **「全选」** 及 **「自动开通新增模型」**。
- 例外：`Doubao-Seed-Evolving` **不在自动开通范围内**，需要手动开通。
- 状态有三种：「未开通」「已开通」「邀测中」（邀测模型需提工单申请）。
- 开通入口： https://ark.volcengine.com/region:cn-beijing/openManagement

### 4.2 实名认证

- 火山引擎《平台能力速览》「前提条件」原文：使用服务前需要「注册火山引擎账号并完成相关认证」，并说明实名认证是为遵守法律法规、按需做个人或企业实名认证。
  来源： https://docs.volcengine.com/docs/ark/platform-capabilities-overview
- 更直接的一句在官方文档站另一篇文章里：「**开通大模型前必须进行账号实名认证，否则不能开通**」，并给出入口「打开火山引擎官网，点右上角『认证享权益』完成实名认证」。
  来源： https://docs.volcengine.com/docs/billing-center/declining-savings-plan-instructions
- 个人实名所需材料：本人姓名、身份证号，并通过抖音 APP / 微信 APP 完成人脸识别。
  来源： https://docs.volcengine.com/docs/account-related/basic-introduction

> 结论：**必须实名认证**，这一条可以写死在教程里；「未实名时点开通会报什么错」——未确认。

### 4.3 免费额度在哪领

来源：《开通管理》 https://ark.volcengine.com/region:cn-beijing/docs/activation-management 与《安心体验模式细则说明》 https://ark.volcengine.com/region:cn-beijing/docs/free-tokens-only-mode

- 官方原文：**「每个模型提供一定的免费调用额度」**；额度消耗完后，在「开通管理」页开通该模型服务并开始付费。
- 开通之后，**仍会优先消耗剩余免费额度**，用尽后才按量计费。
- **「安心体验模式」**：面向从未开通过模型服务的新用户，调用只消耗平台赠送的 **50 万 token** 免费额度；额度接近用尽时服务会暂停，不会自动扣费。
- 免费额度**只抵扣推理 token**，不抵扣插件、知识库等产品费用。
- **每个模型具体的免费额度数字**：官方文档只写「一定额度」，未逐模型给出 → **未确认**。教程里建议只写「有免费额度，新用户安心体验模式 50 万 token」，不要自编逐模型数字。

---

## 5. 常见报错含义

**唯一来源**：《错误码》 https://ark.volcengine.com/region:cn-beijing/docs/error-codes

| HTTP | 错误类型 / Code | 官方 message 关键句 | 含义与处理 |
| --- | --- | --- | --- |
| 401 | `AuthenticationError` | `The API key or AK/SK in the request is missing or invalid.` | Key 缺失或无效。检查是否漏了 `Bearer `、Key 是否复制完整、是否用了别的项目的 Key |
| 401 | `InvalidAccountStatus` | 账号状态异常 | 账号被限制/欠费，去费用中心 |
| 403 | `OperationDenied.ServiceNotOpen` | `Operation is denied because the model service is unavailable, please go to the Volcano Ark console activation management page to activate the corresponding model service...` | **模型服务没开通**。去开通管理页开通 |
| 403 | `AccessDenied` | 无权限 | Key 的可访问范围被限制，或调了别的项目的资源 |
| 403 | `AccountOverdueError` / `OperationDenied.ServiceOverdue` | 欠费 | 充值 |
| 404 | `InvalidEndpointOrModel.NotFound` | `The model or endpoint %s does not exist or you do not have access to it.` | **模型 ID 写错了或不存在**；也可能是接入点 ID 写错 |
| 404 | `ModelNotOpen` | `Your account %s has not activated the model %s. Please activate the model service in the Ark Console.` | 账号没开通这个模型（跟 403 那条是不同触发点，都在模型未开通时出现） |
| 404 | `InvalidEndpointOrModel.ModelIDAccessDisabled` | — | 账号被禁止用 Model ID 调用，必须改用接入点 ID |
| 404 | `PathNotFound` | — | API 路径写错（例如漏了 `/chat/completions`） |
| 429 | `RateLimitExceeded.EndpointRPMExceeded` | 超出 RPM 限制 | 请求太快，降低频率 / 退避重试 |
| 429 | `RateLimitExceeded.EndpointTPMExceeded` | 超出 TPM 限制 | Token 流量太大 |
| 429 | `ModelAccountRpmRateLimitExceeded` / `ModelAccountTpmRateLimitExceeded` | 账号级 RPM/TPM 超限 | 同基础模型的所有接入点共享额度 |
| 429 | `QuotaExceeded` | 免费试用额度耗尽 | 换付费或等额度重置 |
| 429 | `ServerOverloaded` | 服务过载 | 服务端问题，退避重试 |
| 429 | `RequestBurstTooFast` | 突发流量过大（Doubao-Seed-2.0 及之后版本） | 加限速 |
| 429 | `SetLimitExceeded` | 安心体验模式用量达上限 | 需开通付费 |

> 教程里讲透四个就够：**401 = Key 不对；403/404-ModelNotOpen = 模型没开通；404-NotFound = 模型 ID 拼错；429 = 太快或额度用完**。

---

## 6. 明确「未确认」的清单（写教程时避开或标注）

1. 「旗舰 / 通用 / 轻量 / 极速」定位词——官方无此措辞。
2. 各模型的中文正式名称——官方表格只有 Model ID。
3. 逐个模型的免费额度数字——只有「一定额度」与新用户 50 万 token。
4. 首页到方舟控制台的完整菜单树——只有「产品 > 人工智能 > 火山方舟」这一级有出处。
5. 创建 API Key 时是否需要选 Region、是否需要选「在线推理」——文档未提及。
6. `doubao-seed-1-6-250615` 当前是否可用——不在现行模型列表。
7. 未实名时点「开通服务」的具体报错文案。

---

## 7. 官方 URL 汇总

| 内容 | URL |
| --- | --- |
| 模型列表（Model ID 唯一真源） | https://ark.volcengine.com/region:cn-beijing/docs/model-list |
| Base URL 及鉴权 | https://ark.volcengine.com/region:cn-beijing/docs/base-url-and-authentication |
| 获取 API Key 并配置 | https://ark.volcengine.com/region:cn-beijing/docs/api-key |
| 快速开始 | https://ark.volcengine.com/region:cn-beijing/docs/quick-start |
| 开通管理 | https://ark.volcengine.com/region:cn-beijing/docs/activation-management |
| 安心体验模式细则 | https://ark.volcengine.com/region:cn-beijing/docs/free-tokens-only-mode |
| 错误码 | https://ark.volcengine.com/region:cn-beijing/docs/error-codes |
| 平台能力速览（实名/注册前提） | https://docs.volcengine.com/docs/ark/platform-capabilities-overview |
| 活动递减型节省计划（实名入口话术） | https://docs.volcengine.com/docs/billing-center/declining-savings-plan-instructions |
| 账号实名材料说明 | https://docs.volcengine.com/docs/account-related/basic-introduction |
| 控制台：开通管理 | https://ark.volcengine.com/region:cn-beijing/openManagement |
| 控制台：API Key 管理 | https://ark.volcengine.com/region:cn-beijing/apiKey |
