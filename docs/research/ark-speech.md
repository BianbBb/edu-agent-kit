# 火山方舟语音模型：浏览器直连可行性报告

> 探测时间 2026-12-07，全部结论来自官方文档 + 本机 `curl`/真实浏览器 fetch 实测。
> 实测用账号：本机 `~/.arkcli` 里的平台 API Key（`ark-****`，cn-beijing）。文中一律用 `$ARK_API_KEY` 占位。

## 0. 一句话结论

**「语音和 LLM 同一个 API 就能用」只对了 1/5。**

| 你看到的模型 | 能不能用同一个 `ARK_API_KEY` 调 | 能不能浏览器直连 |
| --- | --- | --- |
| Doubao-Seed-Audio-1.5 | ✅ 能，就是方舟 `/api/v3` | ✅ **能，实测 200** |
| Doubao-Seed-TTS-3.0 | ❌ 豆包语音的 Key，不是方舟 Key | ❌ 预检不放行 `X-Api-Key` |
| Doubao-流式语音识别 | ❌ 豆包语音的 Key | ❌ 全局 WebSocket，浏览器无法带鉴权头 |
| Doubao-录音文件识别2.0 | ❌ 豆包语音的 Key | ❌ 预检不放行 `X-Api-Key` |
| Doubao-实时语音交互 | ❌ 豆包语音的 Key | ❌ 全局 WebSocket，浏览器无法带鉴权头 |

所以「语音能不能不要 Worker」要分两半答：

- **TTS 不要 Worker**：用 `Doubao-Seed-Audio-1.5` 走 `POST /api/v3/contents/generations`，CORS 预检回显 Origin，实测浏览器 fetch 拿到 200 和音频 URL。
- **ASR 不要 Worker**：用方舟 **Responses API + 多模态模型** 的 `input_audio`（不是「录音文件识别2.0」这个模型），实测浏览器里上传 + 转写全链路成功，返回了准确原文。
- **必须 Worker 的**：TTS-3.0、流式语音识别、录音文件识别2.0、实时语音交互——它们不在方舟网关上，而是 `voice.cn-beijing.volces.com` / `openspeech.bytedance.com`，且两个域名都要求 `X-Api-Key` 头，而它们的 CORS 响应里**恰好没有 `X-Api-Key`**。

---

## 1. 结论表（模型 → 端点 → 浏览器 → 需要什么）

| 模型（控制台显示名） | 目录名 | 真实端点 | 请求/响应 | 鉴权 | 浏览器直连 | 需要什么 |
| --- | --- | --- | --- | --- | --- | --- |
| Doubao-Seed-Audio-1.5 | `doubao-seed-audio-1-5` → Model ID `doubao-seed-audio-1-5-261128` | `POST https://ark.cn-beijing.volces.com/api/v3/contents/generations` | JSON 请求；JSON 响应，音频在 `content.audios[].url`（24h、100 次下载） | `Authorization: Bearer $ARK_API_KEY` | ✅ 可 | 方舟「开通管理」开通 Seed-Audio-1.5 |
| Doubao-Seed-TTS-3.0 | `doubao-seed-tts-3-0`（无 Model ID） | `POST https://voice.cn-beijing.volces.com/api/v3/text-to-speech/{voice_id}/streaming`（另有 WS `/streaming-input`） | HTTP 流式 **JSONL 事件**（音频分片） | `X-Api-Key: <豆包语音控制台 API Key>` | ❌ 不可 | 豆包语音控制台开通 + 独立 API Key；浏览器需代理 |
| Doubao-流式语音识别 | `seedasr-streaming`（无 Model ID） | `wss://openspeech.bytedance.com/api/v3/sauc/bigmodel_async`（双向）/ `.../bigmodel_nostream`（单向） | WebSocket 二进制帧 | `X-Api-Key` + `X-Api-Resource-Id: volc.seedasr.sauc.duration` | ❌ 不可 | 同上；**必须服务端代理**（WS 无法带 header） |
| Doubao-录音文件识别2.0 | `doubao-seed-asr-2-0`（无 Model ID） | `POST https://openspeech.bytedance.com/api/v3/auc/bigmodel/submit`、`.../query` | JSON 进、JSON 出，状态在响应头 `X-Api-Status-Code` | `X-Api-Key` + `X-Api-Resource-Id: volc.seedasr.auc` | ❌ 不可 | 同上；需代理 |
| Doubao-实时语音交互 | `doubao-realtime`（无 Model ID） | `wss://openspeech.bytedance.com/api/v3/realtime/dialogue` | WebSocket 二进制事件协议 | `X-Api-App-ID` + `X-Api-Access-Key` + `X-Api-Resource-Id: volc.speech.dialog` | ❌ 不可 | **必须服务端代理**（WS + 多自定义头） |

> 目录名/显示名来自方舟模型广场：`arkcli models list --modality audio`，共 21 个音频模型，这 5 个逐字命中。其中**只有 Seed-Audio-1.5 有 `callable_model_id`**，另外 4 个在目录里没有可用 Model ID（`arkcli models get` 直接报 `has no available versions`）。

---

## 2. A. 每个模型的精确端点、请求体、响应格式、鉴权

### 2.1 Doubao-Seed-Audio-1.5（唯一在方舟 `/api/v3` 上的）

官方文档：<https://ark.volcengine.com/region:cn-beijing/docs/generate-audio-api>

- **端点**：`POST https://ark.cn-beijing.volces.com/api/v3/contents/generations`
- **鉴权**：`Authorization: Bearer $ARK_API_KEY`（就是 LLM 那个 Key）
- **请求体**：

```json
{
  "model": "doubao-seed-audio-1-5-261128",
  "content": [{ "type": "text", "text": "要生成的声音脚本" }],
  "output_format": "mp3",
  "audio_config": { "sample_rate": 44100, "speech_rate": 0, "loudness_rate": 0, "pitch_rate": 0 },
  "include": ["subtitles.srt"],
  "watermark": true
}
```

- `content[]` 支持 `text` / `audio_url` / `image_url` / `video_url`，每项带 `type` 和 `role`（`reference_audio` / `reference_image` / `reference_video` / `dubbing_video` / `separate_audio`）。
- **四类互斥任务**：文生音频、多模态参考生音频（音频 0–6 段 + 视频 0–1 + 图片 0–1，图片不能与音视频同传）、音频分轨（≤6 轨）、视频翻配（30 种目标语言）。
- **响应**：普通 JSON，**不是 SSE、不是二进制**：

```json
{
  "id": "cg-...",
  "model": "doubao-seed-audio-1-5-261128",
  "content": { "audios": [{ "url": "https://ark-acg-cn-beijing.tos-cn-beijing.volces.com/...mp3" }] },
  "output_format": "mp3",
  "created": 1796621925,
  "usage": { "duration_ms": 5000, "final_duration_ms": 4727 }
}
```

- 音频 URL 有效期 24 小时、最多下载 100 次；`usage.duration_ms` 是计费依据；单次上限 360000ms（分轨 2160000ms）。

**实测（本机 curl）**：

```text
HTTP 200
{"id":"0217966219254245f505d6745d4b07a5efbd0dd2f16cfcbb8ca16","model":"doubao-seed-audio-1-5-261128",
 "content":{"audios":[{"url":"https://ark-acg-cn-beijing.tos-cn-beijing.volces.com/.../10606575641295568994.mp3?<签名参数省略>"}]},
 "output_format":"mp3","created":1796621925,"usage":{"duration_ms":5000,"final_duration_ms":4727}}
```

下载后 `ffprobe`：`duration=4.754286`，`Audio: MPEG ADTS, layer III, 64 kbps, 44.1 kHz, Stereo`，`volumedetect` 有正常波形（非静音）。

### 2.2 Doubao-Seed-TTS-3.0

官方文档：<https://www.volcengine.com/docs/doubao-voice/seed-tts-3-0-http-streaming>

- **端点**：`POST https://voice.cn-beijing.volces.com/api/v3/text-to-speech/{voice_id}/streaming`
  - `{voice_id}` 必须是 **3.0 音色**（文档原文：仅支持语音合成大模型 3.0 音色，不支持 2.0 和 1.0 音色）
  - 双向流式 WebSocket：`wss://voice.cn-beijing.volces.com/api/v3/text-to-speech/{voice_id}/streaming-input`
- **鉴权**：请求头 `X-Api-Key: <豆包语音控制台 API Key>`（**不是** `Authorization`，也**不是**方舟 Key）
- **请求体**：`text`（≤10000 字符，与 `ssml` 互斥）、`model_id`（默认 `doubao-seed-tts-3.0`）、`language_code`、`output_format.format`（`mp3`/`pcm`/`ogg_opus`）、`output_format.sample_rate`
- **响应**：HTTP 流式 **JSONL 事件**，逐条事件里带 base64 音频分片——不是 SSE 的 `data:` 前缀，也不是裸二进制。

### 2.3 Doubao-流式语音识别

官方文档：<https://www.volcengine.com/docs/doubao-voice/unidirectional-streaming-automatic-speech-recognition-websocket>

- **端点**：`wss://openspeech.bytedance.com/api/v3/sauc/bigmodel_async`（双向）、`wss://openspeech.bytedance.com/api/v3/sauc/bigmodel_nostream`（单向）
- **鉴权**：`X-Api-Key` + `X-Api-Resource-Id`（2.0 小时版 `volc.seedasr.sauc.duration`，并发版 `volc.seedasr.sauc.concurrent`）+ `X-Api-Request-Id`
- **协议**：WebSocket 二进制帧（4 字节 header + optional + payload size + payload），不是 HTTP。

### 2.4 Doubao-录音文件识别2.0

官方文档：<https://www.volcengine.com/docs/doubao-voice/large-model-recording-file-recognition-standard-version-api>

- **提交**：`POST https://openspeech.bytedance.com/api/v3/auc/bigmodel/submit`
- **查询**：`POST https://openspeech.bytedance.com/api/v3/auc/bigmodel/query`（body 固定 `{}`）
- **鉴权（新控制台）**：`X-Api-Key` + `X-Api-Resource-Id: volc.seedasr.auc` + `X-Api-Request-Id: <UUID>` + `X-Api-Sequence: -1`
- **鉴权（旧控制台）**：`X-Api-App-Key`（APP ID）+ `X-Api-Access-Key`（Access Token）+ 上面三项
- **请求体**：

```json
{
  "user": { "uid": "test" },
  "audio": { "url": "https://example.com/a.mp3", "format": "mp3", "rate": 16000 },
  "request": { "model_name": "bigmodel", "enable_itn": true, "enable_punc": true }
}
```

- **响应**：响应体是 JSON（`result.text`、`result.utterances[]`），任务状态在**响应头** `X-Api-Status-Code` / `X-Api-Message` 里。

### 2.5 Doubao-实时语音交互

官方文档：<https://www.volcengine.com/docs/doubao-voice/end-to-endreal-time-speech-large-model-api-access-document>

- **端点**：`wss://openspeech.bytedance.com/api/v3/realtime/dialogue`
- **鉴权（4 个自定义头）**：`X-Api-App-ID`、`X-Api-Access-Key`、`X-Api-Resource-Id: volc.speech.dialog`、固定值 `X-Api-App-Key: PlgvMymc7f3tQnJ6`
- **协议**：WebSocket 二进制事件（StartConnection / StartSession / TaskRequest / FinishSession / FinishConnection…），只能 WS。

### 2.6 Model ID 对照

| 控制台名字 | 方舟目录名 | 真正能填进 `model` 的 ID |
| --- | --- | --- |
| Doubao-Seed-Audio-1.5 | `doubao-seed-audio-1-5` | `doubao-seed-audio-1-5-261128` |
| Doubao-Seed-TTS-3.0 | `doubao-seed-tts-3-0` | 没有方舟 Model ID；HTTP 请求体里写 `"model_id": "doubao-seed-tts-3.0"` |
| 流式语音识别 | `seedasr-streaming` | 没有 Model ID；用 `X-Api-Resource-Id: volc.seedasr.sauc.duration` |
| 录音文件识别2.0 | `doubao-seed-asr-2-0` | 没有 Model ID；用 `X-Api-Resource-Id: volc.seedasr.auc` |
| 实时语音交互 | `doubao-realtime` | 没有 Model ID；用 `X-Api-Resource-Id: volc.speech.dialog` |

---

## 3. B. 有没有 OpenAI 兼容的 `/audio/speech` 和 `/audio/transcriptions`？

**没有。实测带有效 Key 直接 404。**

```text
POST https://ark.cn-beijing.volces.com/api/v3/audio/speech          -> 404（无响应体）
POST https://ark.cn-beijing.volces.com/api/v3/audio/transcriptions  -> 404（无响应体）
POST https://ark.cn-beijing.volces.com/api/v3/audio/tts             -> 404
POST https://ark.cn-beijing.volces.com/api/v3/tts                   -> 404
POST https://ark.cn-beijing.volces.com/api/v3/audio/generations     -> 404
POST https://ark.cn-beijing.volces.com/api/v3/speech               -> 404
```

（Key 有效：同一把 Key 调 `/api/v3/contents/generations` 返回 200，所以 404 是「路由不存在」，不是鉴权失败。）

方舟官方的「OpenAI SDK 兼容」页只覆盖 Chat Completions：<https://ark.volcengine.com/region:cn-beijing/docs/compatible-with-openai-sdk>

方舟的音频生成是一个**自己的接口**：`/api/v3/contents/generations`（<https://ark.volcengine.com/region:cn-beijing/docs/generate-audio-api>）。

---

## 4. C. 浏览器能不能直连（CORS 实测）

### 4.1 curl 探测结果

| 端点 | OPTIONS 响应 | `Access-Control-Allow-Origin` | `Access-Control-Allow-Headers` |
| --- | --- | --- | --- |
| `ark.../api/v3/chat/completions` | 200 | 回显 `https://example.com` | `authorization,content-type` |
| `ark.../api/v3/contents/generations` | 200 | 回显 Origin | `authorization,content-type` |
| `ark.../api/v3/responses` | 200 | 回显 Origin | `authorization,content-type` |
| `ark.../api/v3/audio/speech` | **404** | **无** | 无 |
| `ark.../api/v3/audio/transcriptions` | **404** | **无** | 无 |
| `openspeech.../api/v3/tts/unidirectional` | 200 | `*` | 见下 |
| `openspeech.../api/v3/auc/bigmodel/submit` | 200 | `*` | 见下 |
| `openspeech.../api/v3/sauc/bigmodel_async` | 200 | `*` | 见下 |
| `openspeech.../api/v3/realtime/dialogue` | 200 | `*` | 见下 |
| `voice.cn-beijing.../text-to-speech/{id}/streaming` | 200 | `*` | 见下 |

`openspeech` / `voice.cn-beijing` 的 `Access-Control-Allow-Headers` 完整值是：

```text
DNT,X-Mx-ReqToken,Keep-Alive,User-Agent,X-Requested-With,If-Modified-Since,
Cache-Control,Content-Type,Authorization,X-Api-App-Key,X-Api-Access-Key,
X-Api-Request-Id,X-Api-Resource-Id,X-Api-Sequence
```

**没有 `X-Api-Key`。** 而 Seed-TTS-3.0 / 流式识别 / 录音文件识别2.0 的新控制台鉴权**就是** `X-Api-Key`。浏览器发这个头 → 预检失败 → 请求根本发不出去。

### 4.2 真实浏览器实测（不是 curl）

在 `http://127.0.0.1:3080` 页面上直接 `fetch`：

| 调用 | 结果 |
| --- | --- |
| `POST ark.../api/v3/contents/generations`（Seed-Audio TTS） | ✅ **status 200，拿到 `content.audios[].url`** |
| `POST ark.../api/v3/files`（multipart 上传音频） | ✅ 200，拿到 `file-...`，轮询到 `active` |
| `POST ark.../api/v3/responses`（`input_audio` 转写） | ✅ 200，返回原文「你好，我是豆包语音，这是一次浏览器直连测试。」 |
| `POST ark.../api/v3/audio/speech` | ❌ `TypeError: Failed to fetch` |
| `POST openspeech.../api/v3/tts/unidirectional` + `X-Api-Key` | ❌ `TypeError: Failed to fetch` |
| `POST voice.cn-beijing.../streaming` + `X-Api-Key` | ❌ `TypeError: Failed to fetch` |

**隔离实验（关键）**：同一条 openspeech 请求，只把 `X-Api-Key` 换成 CORS 允许列表里的 `Authorization`，浏览器立刻能读到响应：

```json
{"header":{"code":45000000,"message":"app key not found in header or query"}}
```

→ 说明网络通、CORS 通，**唯一卡点就是 `X-Api-Key` 不在 `Access-Control-Allow-Headers` 里**。这是服务端 CORS 配置问题，不是协议不可能；但今天你改不了它。

> 旁注：允许列表里**有** `X-Api-App-Key` / `X-Api-Access-Key`（旧控制台鉴权）和 `Authorization`。也就是说，技术上用「旧控制台 App ID + Access Token」或把 Key 塞进 `Authorization` 能过预检——但前者等于把长期凭据写进前端，后者服务端不认（实测报 `app key not found`）。不要走这条路。
>
> 另：这两个域名同时返回 `Access-Control-Allow-Origin: *` 和 `Access-Control-Allow-Credentials: true`，是自相矛盾的配置；对不带 Cookie 的请求仍可用。

### 4.3 WebSocket 类：不用测，原理上不行

浏览器 `new WebSocket(url)` **没有任何方式设置请求头**。流式语音识别、实时语音交互都把鉴权放在握手头里（`X-Api-Key` / `X-Api-App-ID` / `X-Api-Access-Key`），所以：

- **Doubao-流式语音识别 → 必须服务端代理**
- **Doubao-实时语音交互 → 必须服务端代理**

（理论上可用 `Sec-WebSocket-Protocol` 塞 token 或走 query 参数，但官方文档没有这两种方式，服务端是否接受未验证，不建议赌。）

---

## 5. D. 模型 ID 与开通

三种 Key，**互不通用**。下表第三列是「拿方舟 Key 去打这个域名」的实测结果：

| Key | 能调 | 实测 |
| --- | --- | --- |
| 方舟平台 API Key（`ARK_API_KEY`） | `ark.cn-beijing.volces.com/api/v3/*` | ✅ Seed-Audio 200 |
| 豆包语音控制台 API Key | `voice.cn-beijing.volces.com`、`openspeech.bytedance.com` | 反证：拿方舟 Key 打这两个域名均 ❌ 401 `Invalid X-Api-Key`（本机无语音 Key，正向未测） |
| Agent Plan 专属 API Key | `openspeech.../api/v3/plan/*`（只有 TTS 2.0 / ASR 2.0） | 未测（本机无此 Key） |

- 豆包语音 Key 在 <https://console.volcengine.com/speech/new/setting/apikeys?projectName=default> 获取，用法是请求头 `x-api-key`，「不用填写 appid」（<https://www.volcengine.com/docs/doubao-voice/api-key-usage>）。
- **方舟 Key 调豆包语音实测**：`HTTP 401 {"header":{"code":45000010,"message":"Invalid X-Api-Key"}}`。
- **方舟侧开通**：Seed-Audio-1.5 需要在「开通管理」开通（<https://ark.volcengine.com/region:cn-beijing/openManagement>）。未开通时调用返回：

```text
HTTP 404 {"error":{"code":"ModelNotOpen","message":"Your account ... has not activated the model
doubao-seed-audio-1-5-261128. Please activate the model service in the Ark Console. ..."}}
```

> 说明：本次探测第一次调用返回的正是这个 `ModelNotOpen`；约 1 分钟后同一条 curl 返回 200，账号下出现 `FreeInference` 资源包（3,600,000 ms）。我没有主动调用任何开通接口，至于是免费额度自动到账还是此前已在控制台开通，**未确认**。
- **豆包语音侧开通**：控制台按量开通（`ActivateService`，`Version=2025-05-20`，见 <https://www.volcengine.com/docs/doubao-voice/activate-service-activate-service>），按字符/时长计费，与方舟的「开通管理」是两套东西。
- **Agent Plan 语音**（<https://ark.volcengine.com/region:cn-beijing/docs/agent-plan-personal-voice-model>）只提供 `doubao-seed-tts-2.0` 与 `doubao-seed-asr-2.0`，用的是「专属 API Key」，**也不是**平台 `ARK_API_KEY`；没有 3.0、没有 Seed-Audio、没有实时对话。

---

## 6. 五个可直接跑的 curl

### ① 预检探测（判断某个端点今天放不放行）

```bash
curl -i -X OPTIONS "https://ark.cn-beijing.volces.com/api/v3/contents/generations" \
  -H "Origin: https://example.com" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: authorization,content-type"
# 有 access-control-allow-origin 回显 = 浏览器可发
```

### ② Seed-Audio-1.5 出声（方舟 Key，实测 200）

```bash
curl -sS -X POST "https://ark.cn-beijing.volces.com/api/v3/contents/generations" \
  -H "Authorization: Bearer $ARK_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "doubao-seed-audio-1-5-261128",
    "content": [{ "type": "text", "text": "你好，我是豆包语音，这是一次浏览器直连测试。" }],
    "output_format": "mp3"
  }'
# 拿到 .content.audios[0].url 后：
#   curl -o out.mp3 "<url>" && ffprobe out.mp3
# 前置条件：方舟控制台「开通管理」已开通 Doubao-Seed-Audio-1.5
```

### ③ Doubao-Seed-TTS-3.0 出声（豆包语音 Key，JSONL 流）

```bash
curl -sS -N -X POST \
  "https://voice.cn-beijing.volces.com/api/v3/text-to-speech/zh_female_tianmeitaozi_uranus_bigtts/streaming" \
  -H "X-Api-Key: $DOUBAO_VOICE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "text": "你好，我是豆包语音合成 3.0。", "model_id": "doubao-seed-tts-3.0", "output_format": { "format": "mp3" } }'
# 返回的是逐行 JSON 事件，音频分片在事件里（base64），需要自己拼
# voice_id 必须是 3.0 音色；$DOUBAO_VOICE_API_KEY 来自豆包语音控制台，不是 ARK_API_KEY
```

### ④ 录音文件识别2.0 提交（豆包语音 Key）

```bash
curl -sS -X POST "https://openspeech.bytedance.com/api/v3/auc/bigmodel/submit" \
  -H "X-Api-Key: $DOUBAO_VOICE_API_KEY" \
  -H "X-Api-Resource-Id: volc.seedasr.auc" \
  -H "X-Api-Request-Id: $(uuidgen)" \
  -H "X-Api-Sequence: -1" \
  -H "Content-Type: application/json" \
  -d '{
    "user": { "uid": "test" },
    "audio": { "url": "https://example.com/demo.mp3", "format": "mp3", "rate": 16000 },
    "request": { "model_name": "bigmodel", "enable_itn": true, "enable_punc": true }
  }'
# 任务 ID 就是你自己传的 X-Api-Request-Id（服务端会回显）；状态看响应头 X-Api-Status-Code
```

### ⑤ 录音文件识别2.0 查询（豆包语音 Key）

```bash
curl -sS -X POST "https://openspeech.bytedance.com/api/v3/auc/bigmodel/query" \
  -H "X-Api-Key: $DOUBAO_VOICE_API_KEY" \
  -H "X-Api-Resource-Id: volc.seedasr.auc" \
  -H "X-Api-Request-Id: <上一步的 UUID>" \
  -H "Content-Type: application/json" \
  -d '{}'
# 200 且 X-Api-Status-Code: 20000000 时，body 里是 result.text / result.utterances[]
```

> 流式语音识别、实时语音交互是 WebSocket，**没有 curl 示例**——curl 发不了 WS 帧。要命令行验证只能 `websocat`/Python `websockets`，且必须带握手头。

### 附：ASR 零代理路线（Responses API，浏览器可直连，实测通过）

```bash
# 1) 上传
curl -sS -X POST "https://ark.cn-beijing.volces.com/api/v3/files" \
  -H "Authorization: Bearer $ARK_API_KEY" \
  -F 'purpose=user_data' -F 'file=@./demo.mp3'
# 2) 转写
curl -sS -X POST "https://ark.cn-beijing.volces.com/api/v3/responses" \
  -H "Authorization: Bearer $ARK_API_KEY" -H "Content-Type: application/json" \
  -d '{
    "model": "doubao-seed-2-1-lite-260915",
    "input": [{ "role": "user", "content": [
      { "type": "input_audio", "file_id": "<上一步的 file id>" },
      { "type": "input_text", "text": "请识别音频中的内容，以文字形式返回识别结果。" }
    ]}]
  }'
```

实测输出（对 ② 生成的那段音频）：`你好，我是豆包语音，这是一次浏览器直连测试。`
文档：<https://ark.volcengine.com/region:cn-beijing/docs/audio-understanding>、<https://ark.volcengine.com/region:cn-beijing/docs/file-api>

---

## 7. 如果只能走代理，最小代理要转发哪几个端点

**需要代理的只有 4 个模型、5 个端点**（Seed-Audio 不用代理）：

| 要转发 | 方法 | 必须原样转发的头 | 备注 |
| --- | --- | --- | --- |
| `https://voice.cn-beijing.volces.com/api/v3/text-to-speech/{voice_id}/streaming` | POST | `X-Api-Key`、`Content-Type`、`X-Request-Id` | 流式 JSONL，代理要**边收边转**，别缓冲整个响应 |
| `https://openspeech.bytedance.com/api/v3/auc/bigmodel/submit` | POST | `X-Api-Key`、`X-Api-Resource-Id`、`X-Api-Request-Id`、`X-Api-Sequence` | 把 `X-Api-Status-Code`、`X-Api-Message` 也回给前端 |
| `https://openspeech.bytedance.com/api/v3/auc/bigmodel/query` | POST | 同上（少 `X-Api-Sequence`） | body 固定 `{}` |
| `wss://openspeech.bytedance.com/api/v3/sauc/bigmodel_async` | WS | `X-Api-Key`、`X-Api-Resource-Id`、`X-Api-Request-Id` | 双向二进制帧，代理要原样透传 |
| `wss://openspeech.bytedance.com/api/v3/realtime/dialogue` | WS | `X-Api-App-ID`、`X-Api-Access-Key`、`X-Api-Resource-Id`、`X-Api-App-Key` | 同上 |

代理只需要做三件事：**补鉴权头、原样转发 body/帧、把响应（含 `X-Api-*` 头）原样吐回**。不需要解析音频、不需要转码。
如果代理想省事，也可以在代理里统一用 `X-Api-Key`，前端只带自己的会话令牌。

---

## 8. 未确认 / 卡点

1. **TTS-3.0 / 流式识别 / 录音文件识别2.0 的真实出声/转写未验证**：本机没有豆包语音控制台 API Key，用方舟 Key 调用返回 401 `Invalid X-Api-Key`。要验证需要一把豆包语音 Key（卡在凭据）。
2. **实时语音交互未验证**：同上，且它需要 APP ID + Access Token 两件套。
3. **豆包语音侧「开通」状态未查**：没有语音控制台权限。
4. **Seed-Audio-1.5 的免费额度来源未确认**：第一次调用 `ModelNotOpen`，一分钟后 200，账号出现 `FreeInference` 资源包；我没有调用开通接口，无法判断是自动发放还是此前已开通。
5. **3.0 音色是否与方舟账号共享**：文档说 `voice_id` 必须是 3.0 音色，未验证方舟账号能否直接用豆包语音的音色 ID。

## 9. 复现方法

```bash
# 模型目录
arkcli models list --modality audio
arkcli models get doubao-seed-audio-1-5 --format json
# CORS
curl -i -X OPTIONS <url> -H "Origin: https://example.com" \
  -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: authorization,content-type"
# 浏览器侧：在 http://127.0.0.1:3080 的 devtools 里 fetch 同一 URL，看是否 TypeError
```

### 官方来源

- 音频生成 API：<https://ark.volcengine.com/region:cn-beijing/docs/generate-audio-api>
- OpenAI SDK 兼容（仅 Chat）：<https://ark.volcengine.com/region:cn-beijing/docs/compatible-with-openai-sdk>
- 音频理解（Responses/Chat + `input_audio`）：<https://ark.volcengine.com/region:cn-beijing/docs/audio-understanding>
- Files API：<https://ark.volcengine.com/region:cn-beijing/docs/file-api>
- Agent Plan 语音模型：<https://ark.volcengine.com/region:cn-beijing/docs/agent-plan-personal-voice-model>
- Seed-TTS-3.0 HTTP：<https://www.volcengine.com/docs/doubao-voice/seed-tts-3-0-http-streaming>
- Seed-TTS-3.0 WS：<https://www.volcengine.com/docs/doubao-voice/seed-tts-3-0-websocket>
- 录音文件识别2.0：<https://www.volcengine.com/docs/doubao-voice/large-model-recording-file-recognition-standard-version-api>
- 流式语音识别：<https://www.volcengine.com/docs/doubao-voice/unidirectional-streaming-automatic-speech-recognition-websocket>
- 实时语音交互：<https://www.volcengine.com/docs/doubao-voice/end-to-endreal-time-speech-large-model-api-access-document>
- 豆包语音 API Key 使用：<https://www.volcengine.com/docs/doubao-voice/api-key-usage>
