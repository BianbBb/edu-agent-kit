# 语音

默认用浏览器自带的一套：不要配置，点麦克风就能说话，回答可以点「朗读」听。

声音和识别不够好时，换成火山豆包。火山的两项服务在浏览器里都没法直接调：

- 识别走 WebSocket，浏览器不允许给握手请求加自定义鉴权头
- 合成走 HTTP，预检不返回 CORS 头

所以要经过一次 `server/worker/` 的转发。Worker 只做三件事：加鉴权头、转发、把结果原样交回。

## 一、准备凭证

1. 在火山引擎控制台开通「豆包语音」的**流式语音识别**和**语音合成**。
2. 拿到语音服务的 API Key（新版），或 AppID + Access Token（旧版二选一）。

方舟的模型 Key 和语音 Key 不是同一个，分两次开通。

## 二、部署 Worker

```bash
cd server/worker
npm i -g wrangler
wrangler login
wrangler deploy
wrangler secret put VOICE_API_KEY     # 语音服务的 Key
wrangler secret put VOICE_APPID       # 旧版鉴权才需要
wrangler secret put ARK_API_KEY       # 想用 /chat 透传方舟时才需要
```

部署完会得到一个 `https://xxx.workers.dev` 地址。`ALLOWED_ORIGINS` 默认 `*`，固定课件域名后请改成你自己的域名，避免别人白嫖转发。

接口契约：

| 路径 | 用途 |
| --- | --- |
| `GET /health` | 自检，返回 `{ ok, voice, chat }` |
| `POST /tts` | 文本 → MP3 字节 |
| `POST /asr` | 16k/16bit/单声道 PCM → `{ text }` |
| `POST /chat` | 方舟 SSE 透传，用于把模型 Key 留在服务端 |

## 三、页面里切过去

设置面板 → 语音：

1. **语音方式**选「火山豆包」
2. **服务地址**填 Worker 根地址（不要带 `/tts`）
3. **语音 API Key** 填语音服务的 Key；旧版鉴权再填 **AppID**
4. 点「测试连接」，`/health` 通了再保存

音色在「音色」里填，例如 `zh_female_tianmeitaozi_mars_bigtts`（甜美女声）。换音色不用重新部署，改设置即可。

## 使用规则

- 点一下开录，录音条出现计时和波形；再点一次结束，转写结果进输入框，**不自动发送**——教室里口音和噪音多，先让老师/学生看一眼
- 单次最长 60 秒，太短（不到 0.4 秒）会提示重说
- 朗读逐句播，随时能停；新回答开始播报前会先停旧的
- 录音和播报互斥：开录会先停朗读，避免设备自己录自己
- 「自动朗读回答」默认关，打开后每条回答都会念

## 费用与失败

- 识别按音频时长计费，合成按字符计费；免费额度以控制台为准
- Worker 返回的 `detail` 会脱敏，不会把 Key 回显给前端
- 识别失败会在页面上直接提示原因（鉴权、额度、网络），不会静默吞掉

## 已知限制

- iOS Safari 上，录完到转写完成之间页面必须保持在前台
- 浏览器自带识别在 Chrome / Edge 上依赖 Google 服务，离线或受限网络下不可用；这时换火山
- 火山 ASR 的二进制协议里有一批字段是按社区文档实现的，第一次真机联调请按 `server/worker/README.md` 末尾的自测清单逐条核对
