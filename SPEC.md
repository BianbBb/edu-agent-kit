# 规格

## 一、接入方式

```html
<script src="./edu-agent/edu-agent.js"></script>
<edu-agent
  layout="floating"     <!-- floating | sidebar | inline -->
  theme="warm"          <!-- warm | ink | lab -->
  density="auto"        <!-- auto | compact | comfortable -->
  config="./edu-agent/config.json">
</edu-agent>
```

- 无 `config` 时用默认值；`config.json` 只放非密钥配置。
- 优先级：默认值 ← 元素属性 ← `config.json` ← 本机保存的设置。`configure()` 只改当前页面，不写 localStorage。
- 存储分成两份：连接设置（密钥、模型、语音）跨页面共用，`edu-agent:keys:v1`；人设与外观按页面分开存，`edu-agent:config:v1:<pathname>`。
- 公开方法：`open()` `close()` `send(text)` `clear()` `configure(patch)` `exportConfig()`。

## 二、配置结构

```ts
{
  llm:       { baseUrl, model, temperature, maxTokens? },
  voice:     { mode: 'browser'|'volc'|'off', workerUrl, appId, voiceType, autoRead, speed },
  persona:   { name, avatar, greeting, placeholder },
  behavior:  { socratic, gradeLevel, subject, courseContext, contextSelector?, allowGeneral },
  appearance:{ accent, position: 'right'|'left', theme, layout, density },
  quickPrompts: string[]
}
```

密钥字段（`llm.apiKey`、`voice.apiKey`）只存在于 localStorage：`config.json` 里出现会被丢弃，`exportConfig()` 输出时清空。

## 三、会话与流式

- 请求：`POST {baseUrl}/chat/completions`，`Authorization: Bearer`，`stream: true`，SSE 逐行解析。
- 状态：`idle → streaming → done | stopped | error`；`stopped` 保留已收文本，`error` 保留原消息并可重试。
- 上下文：最近 20 条消息 + 系统提示；单条超过 8000 字截断。
- 持久化：`edu-agent:chat:v1:<pathname>`，最多 40 条。

## 四、语音

| 路径 | 触发 | 说明 |
| --- | --- | --- |
| 浏览器 ASR | `voice.mode=browser` | `SpeechRecognition`，中文；不可用时提示改配 Worker |
| 火山 ASR | `voice.mode=volc` | 录音 PCM16k → `POST {workerUrl}/asr` → 文本进输入框，**不自动发送** |
| 浏览器 TTS | 未配 Worker | `speechSynthesis`，按句队列，可打断 |
| 火山 TTS | 配了 Worker | 逐句 `POST {workerUrl}/tts`，`<audio>` 顺序播放，可打断 |

- 录音与播报互斥：开始录音先停播报；播报中录音键禁用。
- 朗读入口：每条助手消息悬浮「朗读」按钮 + 全局自动朗读开关。

## 五、皮肤

- `theme` 三套：`warm`（米黄暖橙，默认）、`ink`（宣纸墨绿，语文场景）、`lab`（深蓝青，理科场景）。
- `layout` 三种：`floating`（悬浮球 + 浮层）、`sidebar`（右侧固定栏）、`inline`（页面内嵌一块）。
- `density=auto`：视口 `<768px` 用移动全屏，`>=1440px` 用 `comfortable`（投屏），其余 `compact`。
- 对外 CSS 变量：`--ea-accent` `--ea-radius` `--ea-font` `--ea-panel-w` `--ea-panel-h`。

## 六、边界

- 只做文字 + 语音，不做数字人、不做实时电话式对话。
- 不内置任何密钥；不做多会话管理；不做文件上传。
- `file://` 下页面与文字对话可正常用；录音在 Chrome 可用、Safari 不可用，语音识别要联网。
