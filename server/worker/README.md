# 火山语音 Worker

给网页端用的 Cloudflare Worker：代理火山引擎（豆包语音）的 TTS 与流式 ASR，并提供可选的方舟 LLM SSE 透传。单文件 ESM、零运行时依赖，`wrangler deploy` 直接部署。

```
server/worker/
├── wrangler.toml
├── README.md
└── src/index.js   # 全部逻辑
```

## 部署 6 步

1. **准备 wrangler**（本机已装可跳过；它只是部署工具，不是 Worker 的运行时依赖）：

   ```bash
   cd server/worker
   npx wrangler --version
   ```

2. **登录 Cloudflare**：

   ```bash
   npx wrangler login
   ```

3. **配置允许的来源**：编辑 `wrangler.toml` 里的 `[vars] ALLOWED_ORIGINS`。逗号分隔，支持 `*`（默认）。例如：

   ```toml
   [vars]
   ALLOWED_ORIGINS = "https://your-course.example.com,http://localhost:5173"
   ```

4. **写入密钥**（不要写进 `wrangler.toml`，`[vars]` 会进 git 且是明文）：

   ```bash
   npx wrangler secret put VOICE_API_KEY   # 火山 TTS/ASR 的 token 或新版 X-Api-Key
   npx wrangler secret put VOICE_APPID     # 火山语音应用的 AppID（TTS 必填；旧版 ASR 鉴权用）
   npx wrangler secret put ARK_API_KEY     # 可选：只在网页走 /chat 透传时需要
   ```

   本地 `wrangler dev` 时把这些写进 `server/worker/.dev.vars`（不提交）。

5. **部署**：

   ```bash
   npx wrangler deploy
   ```

   输出会给出 `https://edu-agent-voice.<你的子域>.workers.dev`。

6. **网页端接入**：在 `<edu-agent>` 设置页把 Worker 地址填进 `workerUrl`，点「测试连接」请求 `GET /health`；再试一次语音合成 / 识别。也支持完全不配 env：网页每次请求自带 `x-tt-voice-key` / `x-tt-appid`（`/chat` 自带 `x-tt-ark-key`）即可工作。

## 环境变量

| 变量 | 必填 | 默认 | 说明 |
| --- | --- | --- | --- |
| `VOICE_API_KEY` | 否 | — | 火山 TTS/ASR 的 token（旧版）或 API Key（新版 ASR） |
| `VOICE_APPID` | 否 | — | 火山语音 AppID；TTS 必需，旧版 ASR 也用它 |
| `ARK_API_KEY` | 否 | — | 方舟 API Key，仅 `/chat` 使用 |
| `ALLOWED_ORIGINS` | 否 | `*` | CORS 允许来源，逗号分隔，支持 `*` |
| `VOICE_CLUSTER` | 否 | `volcano_tts` | TTS cluster；`_mars_bigtts` 音色用 `volcano_tts` |
| `VOICE_TYPE` | 否 | `zh_female_tianmeitaozi_mars_bigtts` | 请求未传 `voiceType` 时的兜底音色 |
| `ASR_ENDPOINT` | 否 | `bigmodel` | 可切 `bigmodel_nostream` / `bigmodel_async` |
| `ASR_RESOURCE_ID` | 否 | `volc.bigasr.sauc.duration` | 1.0 小时版；2.0 改成 `volc.seedasr.sauc.duration` |
| `ASR_AUTH_MODE` | 否 | `auto` | `auto`＝有 AppID 先试旧版再试新版；也可强制 `apikey` / `legacy` |

`/health` 的 `voice` 语义：服务端同时配了 `VOICE_API_KEY` 与 `VOICE_APPID`，或本次请求带了 `x-tt-voice-key`，就返回 `true`；`false` 不代表接口不可用，只表示「服务端没配，但网页可以自带 key」。`chat` 恒为 `true`（路由存在）。

## 接口契约

所有响应（含 4xx/5xx）都带 CORS 头。错误统一为 `{ "error": string, "detail": string }`，HTTP 状态非 200。

### `GET /health`

```json
{ "ok": true, "voice": true, "chat": true }
```

### `POST /tts`

请求 JSON：

```json
{ "text": "你好，我是助教。", "voiceType": "zh_female_tianmeitaozi_mars_bigtts", "speed": 1 }
```

- `text` 必填，按 Unicode 字符计 **最多 200 字**；超长直接 `400`（`{"error":"文本过长",...}`），网页端应按句拆段再调。
- `voiceType` 可选，缺省用 `VOICE_TYPE` 或内置默认音色；`speed` 可选，限幅 `0.2–3`。
- 凭证：优先请求头 `x-tt-voice-key`、`x-tt-appid`，其次 body 的 `token` / `appid`，再回落 env。
- 成功：HTTP 200，`content-type: audio/mpeg`，body 为 mp3 原始字节（上游 base64 已解码）。

### `POST /asr`

请求：body 为**原始 PCM 字节**（`arraybuffer`，16bit little-endian），查询参数 `?rate=16000&format=pcm&channels=1`（默认值即此，只支持 16000Hz / 单声道）。

- 头：`x-tt-voice-key`（或回落 `VOICE_API_KEY`），`x-tt-appid` 可选（有则走旧版 AppID + AccessToken 鉴权，无则走 `X-Api-Key`；`auto` 模式下旧版握手失败会再试新版一次）。
- Worker 建一条火山大模型流式 WS，按 200ms（6400 字节）分包发完整段音频，再发负 sequence 结束包，收最终结果后关闭。
- 成功：`{ "text": "识别出的整段文字" }`；静音可能返回 `{ "text": "" }`。

### `POST /chat`

请求：OpenAI 兼容 JSON body（通常含 `"stream": true`），头 `x-tt-ark-key` 或 env `ARK_API_KEY`。

- 透传到 `https://ark.cn-beijing.volces.com/api/v3/chat/completions`。
- 成功：原样转发上游状态与 body；SSE 用 `ReadableStream` 边收边发，不缓冲整段。
- 上游非 2xx：返回 `{error, detail}`，detail 已截断并脱敏。

### `OPTIONS *`

预检返回 204，允许方法 `GET,POST,OPTIONS`，允许头 `content-type, x-tt-ark-key, x-tt-voice-key, x-tt-appid, authorization`。`access-control-allow-origin` 按 `ALLOWED_ORIGINS` 命中结果回显；`*` 时返回 `*`。

## 发放凭证后的自测

下面命令把 `<worker>` 换成你的地址，凭证用环境变量避免进 shell history。

```bash
export VOICE_API_KEY='...'
export VOICE_APPID='...'
export WORKER='https://edu-agent-voice.xxx.workers.dev'

# 1. 健康检查：期望 {"ok":true,"voice":true,"chat":true}
curl -s "$WORKER/health"

# 2. TTS：期望 HTTP 200、content-type: audio/mpeg，out.mp3 可播放
curl -sS -X POST "$WORKER/tts" \
  -H 'content-type: application/json' \
  -H "x-tt-voice-key: $VOICE_API_KEY" \
  -H "x-tt-appid: $VOICE_APPID" \
  -d '{"text":"你好，我是你的助教。","voiceType":"zh_female_tianmeitaozi_mars_bigtts"}' \
  -o out.mp3 -w '%{http_code} %{content_type}\n'
file out.mp3   # 期望 MPEG ADTS, layer III

# 3. ASR：先准备 16k/16bit/单声道 PCM，期望 {"text":"..."}
ffmpeg -i in.wav -f s16le -acodec pcm_s16le -ac 1 -ar 16000 out.pcm
curl -sS -X POST "$WORKER/asr?rate=16000&format=pcm&channels=1" \
  -H 'content-type: application/octet-stream' \
  -H "x-tt-voice-key: $VOICE_API_KEY" \
  --data-binary @out.pcm
# 旧版 AppID 鉴权再加：-H "x-tt-appid: $VOICE_APPID"

# 4. 可选：方舟 SSE 透传，期望逐行 data: {...}，最后 data: [DONE]
curl -N -X POST "$WORKER/chat" \
  -H 'content-type: application/json' \
  -H "x-tt-ark-key: ${ARK_API_KEY:?}" \
  -d '{"model":"doubao-seed-1-6-250615","stream":true,"messages":[{"role":"user","content":"用一句话介绍你自己"}]}'
```

预期：`/health` 返回上面的 JSON；`/tts` 200 且音频可解码；`/asr` 返回非空 `text`；`/chat` 的行是增量 SSE 而不是攒完才出。超 200 字的 `/tts` 应返回 400 而不是截断。

## UNVERIFIED 清单

本次没有真实火山/方舟凭证，**没有发起任何线上调用**，以下按公开文档与社区可运行实现写成，发放凭证后需逐条验证：

1. **全量请求包不带 sequence**（flags=0、serialization=JSON、gzip）。社区网关文档（Glosc）写的是 flags=1、sequence 从 1 开始；本次未取到官方 demo 原文，无法据此定论。若握手后立刻报协议错，优先改这里。
2. **音频包 serialization=0（raw PCM）**。Glosc 文档示例 `11 21 11 00` 显示 JSON 序列化，疑为文档笔误（PCM 不可能是 JSON）。
3. **结束包**：flags=3（负 sequence）+ gzip 空 payload。文档示例头为 `11 23 11 00`，但未给 payload 内容；若上游要求 0 字节裸包，需去掉 gzip。
4. **`X-Api-Sequence: -1` 与 `X-Api-Connect-Id`** 的必需性：只在文档表里，社区实现有的不发。当前两者都发。
5. **默认 Resource ID** 用 1.0 的 `volc.bigasr.sauc.duration`；若账号只开通了「豆包流式语音识别 2.0」，需设 `ASR_RESOURCE_ID=volc.seedasr.sauc.duration`。
6. **默认端点 `bigmodel`**（双向流式）。对「整段音频一次识别」场景，官方更推荐 `bigmodel_nostream`（准确率更高）或 `bigmodel_async`（更快）；未实测哪种在这条链路最稳。
7. **响应解析**按 `result.text`（整段文本）+ `result.utterances[]`（兜底合并）。若服务端实际返回增量文本而非整段，`result_type:"full"` 是否被接受未验证。
8. **TTS 默认 cluster `volcano_tts`** 来自社区可运行示例（音色 `*_mars_bigtts`），非官方最小 demo 原文；若报 cluster 不存在，改 `VOICE_CLUSTER=volcano_mega` 再试。
9. **TTS `speed_ratio` 限幅 0.2–3** 取自文档；未逐档验证。
10. **错误帧布局**按「4 字节 error_code + 4 字节 message_size + UTF-8 message」解析，与服务端实际错误帧的字段顺序未验证。

另外：旧版火山控制台的 ASR 是 AppID + AccessToken（`X-Api-App-Key` / `X-Api-Access-Key`），新版是 `X-Api-Key`；两者用同一个 `VOICE_API_KEY` 承载，`auto` 模式会先旧后新各试一次握手。

## 密钥安全

- 密钥只从请求头或 `env` 读取；代码里没有 `console.log`，错误 `detail` 会先用已读取到的 token 做 `[redacted]` 替换，且不回显请求头。
- 生产推荐 env 模式：`wrangler secret put` 加密存储，不进 git；`wrangler.toml` 的 `[vars]` 只放 `ALLOWED_ORIGINS`。
- 网页自带 key 模式：key 存在浏览器 localStorage，随请求头经 HTTPS 到 Worker；Worker 不落盘、不转发给除火山/方舟以外的地址。任何能打开该浏览器 profile 的人都能看到 key，这是该模式的固有代价。
- `ALLOWED_ORIGINS` 只是浏览器侧限制，**不是鉴权**：非浏览器客户端可以伪造 Origin 直接打 Worker。公开部署时建议叠加 Cloudflare Rate Limiting / WAF / Access，或只把 Worker 放在内网域名后。
- TTS 的 token 按火山协议必须出现在发给上游的 JSON body 里（`app.token`）；它只发往 `openspeech.bytedance.com`，不会出现在发给网页的响应里。

## 本地检查

```bash
node --input-type=module --check < src/index.js
```

不需要 `npm install`；Worker 运行时不依赖任何包。`npx wrangler` 只用于部署/本地调试。
