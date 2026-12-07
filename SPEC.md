# 规格

## 一、接入方式

```html
<script src="./edu-agent/edu-agent.js"></script>
<edu-agent
  layout="floating"     <!-- floating | sidebar | inline -->
  theme="warm"          <!-- warm | ink | lab -->
  density="auto"        <!-- auto | compact | comfortable -->
  provider="deepseek"   <!-- ark | deepseek，换地址与默认模型 -->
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
  llm:       { provider: 'ark'|'deepseek', baseUrl, model, apiKey, temperature, maxTokens?, thinking },
  voice:     { mode: 'auto'|'ark'|'volc'|'browser'|'off', workerUrl, appId, apiKey, voiceType, autoRead, speed },
  persona:   { name, avatar, greeting, placeholder },
  behavior:  { socratic, gradeLevel, subject, courseContext, contextSelector?, allowGeneral },
  appearance:{ accent, position: 'right'|'left', theme, layout, density },
  quickPrompts: string[],   // 手写则优先，留空则由模型生成
  quickCount: number        // 0–4，0 表示不显示
  quickPrompts: string[]    // 无 Key 时的兜底问题；有 Key 后被模型生成的结果覆盖
}
```

### 设置面板

老师只看到两档：**初级**是 API Key、三张模型卡片（深度版 / 均衡版 / 极速版，对应 `doubao-seed-2-1-{pro,lite,turbo}-2609xx`）、语音方式与外观胶囊组；**高级**收在折叠里，是模型 ID、接口地址、温度、先想再答。面板四页签「模型 / 语音 / 角色 / 外观」，点开即改即预览，按「保存」才落盘，返回键回滚到打开前的样子。语音方式四选（自动 / 火山 / 浏览器自带 / 关）：`auto` 先看方舟 Key（走方舟语音），再看 Worker，最后浏览器；Worker 地址收在「语音服务」折叠里，也可以由模板在标签上写死（`worker-url`），老师和学生都不碰。头像默认是一张内置 SVG，上传后替换。快捷问题条贴在输入框正上方右侧，有第一条用户消息后收起。

- 头像：点一下打开本地文件，canvas 居中裁成 128px 方图存成 dataURL；不选则用名字首字。
- 读页面哪一块：点「在页面上点选」进入取元素模式（覆盖层跟随 `elementFromPoint`），选中后生成 CSS 选择器（id > 两级 class > nth-of-type 链，保证 `querySelectorAll` 唯一）。
- 主色：8 个预设色块 + 自研 HSV 面板（色相条、明度饱和度方块、hex 输入，pointer capture + 方向键），不用第三方库，天然在 Shadow DOM 内工作。
- 快捷问题：只给数量（0–4）。首次打开由模型按「本课要点 + 页面文字」拟 n 条 ≤14 字的问题，缓存键含课程信息与页面前 240 字；模型不可用时退回四条通用问题。

密钥字段（`llm.apiKey`、`voice.apiKey`）只存在于 localStorage：`config.json` 里出现会被丢弃，`exportConfig()` 输出时清空。

## 三、会话与流式

- 请求：`POST {baseUrl}/chat/completions`，`Authorization: Bearer`，`stream: true`，SSE 逐行解析。
- 思考开关：请求方舟默认带 `thinking: {type: 'disabled'}`（实测首字 25s → 3.8s），高级设置里「先想再答」打开才传 `enabled`；自建兼容端点不传这个字段。
- 首个 token 到达前气泡显示「正在想…」，避免长时间空白像卡死。
- 状态：`idle → streaming → done | stopped | error`；`stopped` 保留已收文本，`error` 保留原消息并可重试。
- 上下文：最近 20 条消息 + 系统提示；单条超过 8000 字截断。
- 持久化：`edu-agent:chat:v1:<pathname>`，最多 40 条。

## 四、语音

`voiceEngine(cfg)` 决定走哪条路，`voice.mode` 四值（`auto` 默认 / `ark` / `volc` / `browser` / `off`）：

| 引擎 | 触发 | 端点与说明 |
| --- | --- | --- |
| 方舟直连（默认） | `mode=ark`，或 `auto` 且填了方舟 Key | TTS `POST https://ark.cn-beijing.volces.com/api/v3/contents/generations`（`doubao-seed-audio-1-5-261128`，返回 TOS 音频链接，用 `<audio>` 播放）；ASR `/api/v3/files` 上传 + `/api/v3/responses`（`doubao-seed-2-1-lite-260915`，`input_audio`）。**需要同一个方舟 Key 在开启管理里开通 Seed-Audio-1.5**；浏览器直连已验证，无需自建服务 |
| 火山 Worker | `mode=volc` 且有 `voice.workerUrl`，或 `auto` 无方舟 Key 但有 Worker | 录音 PCM16k → `POST {workerUrl}/asr`；朗读逐句 `POST {workerUrl}/tts`。需要单独的豆包语音 Key |
| 浏览器自带 | `mode=browser`，或 `auto` 两者都没配 | `SpeechRecognition` + `speechSynthesis`；依赖本机中文语音包，引擎无响应时给出可操作提示 |
| 关闭 | `mode=off` | 不出麦克风与朗读按钮 |

- 录音与播报互斥：开始录音先停播报；播报中录音键禁用。
- 朗读入口：每条助手消息悬浮「朗读」按钮 + 全局自动朗读开关 + 设置里的「试听一句」。
- 打断安全：每次朗读带递增 `runId`，旧循环看到编号变了立即停，不会出现两段声音叠在一起。
- `cancel()` 之后立刻 `speak()` 会被 Chrome 吞掉：打断时先等 80ms 再 `resume()`，句与句之间留 60ms。

## 五、皮肤

- `theme` 三套：`warm`（米黄暖橙，默认）、`ink`（宣纸墨绿，语文场景）、`lab`（深蓝青，理科场景）。
- `layout` 三种：`floating`（悬浮球 + 浮层）、`sidebar`（右侧固定栏）、`inline`（页面内嵌一块）。
- `density=auto`：视口 `<768px` 用移动全屏，`>=1440px` 用 `comfortable`（投屏），其余 `compact`。
- 对外 CSS 变量：`--ea-accent` `--ea-radius` `--ea-font` `--ea-panel-w` `--ea-panel-h`。

## 六、边界

- 只做文字 + 语音，不做数字人、不做实时电话式对话。
- 不内置任何密钥；不做多会话管理；不做文件上传。
- `file://` 下页面与文字对话可正常用；录音在 Chrome 可用、Safari 不可用，语音识别要联网。
