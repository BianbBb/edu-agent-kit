# 浏览器朗读中文：Windows / macOS / Edge 查证

> 查证日期：2026-12-07。环境：macOS 15.4.1、Microsoft Edge 158（无头）、未安装 Google Chrome、无 Windows 实机。
> 标记：**[文档]** 官方/厂商文档；**[实测]** 本次在本机跑出来的结果；**[社区]** 用户/开发者实测或问答；**[推断]** 由前两类证据推出；**[未确认]** 证据不足。
> 边界：只查证与写作，未改 `src/`、`server/`；未安装软件；未调用付费接口。

## 结论摘要（10 行）

1. Windows 中文版/已装中文语言包通常自带 Huihui（慧慧）；英文版干净安装默认只有英文音色，需在设置里加“中文 + 文本转语音”。**[文档+社区；无 Windows 实机]** [MS VoiceInformation](https://learn.microsoft.com/en-us/uwp/api/windows.media.speechsynthesis.voiceinformation?view=winrt-22621) · [Q&A](https://learn.microsoft.com/en-ie/answers/questions/3984110/do-all-computers-that-come-with-windows-os-have-en)
2. 没有“给浏览器用的中文语音 exe”这种官方零安装包；官方路径就是“设置 → 语言 → 添加语言 → 勾选文本转语音”。**[文档]** [MS 步骤](https://support.microsoft.com/zh-cn/education/learning-accelerators/download-languages-and-voices-for-immersive-reader-read-mode-and-read-aloud)
3. macOS 本机 Tingting（婷婷）可用：`say -v '?'` 和 Edge 的 `getVoices()` 都列出；Apple 只说声音可下载，没承诺每台都预装。**[实测+文档]** [Apple](https://support.apple.com/zh-cn/guide/mac-help/mchlp2290/mac)
4. Chrome 看不到中文音色，常见原因：系统声音没下载、页面没等 `voiceschanged`、或以为 Chrome 会有 Edge 的在线音色。**[文档+实测+推断]** [Apple](https://support.apple.com/zh-cn/guide/mac-help/mchlp2290/mac) · [MDN](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices)
5. Edge 的在线自然音色（Xiaoxiao 等）确实通过 `speechSynthesis` 暴露给网页，不只是“大声朗读”功能；官方策略原文明确。**[文档]** [Edge policy](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-policies/configureonlinetexttospeech)
6. 条件：Edge 桌面版（Windows/macOS ≥77）、策略未禁用、联网；Android/iOS/WebView2 不支持。**[文档+社区]** [Edge policy](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-policies/configureonlinetexttospeech) · [WebView2 #2660](https://github.com/MicrosoftEdge/WebView2Feedback/issues/2660)
7. Windows 上最省事的零安装方案是“换 Edge 打开同一页”；macOS 先下载婷婷，不必换浏览器。**[推断]** [1](#1-windows-1011) · [5](#3-edge-在线自然音色结论)
8. 免费 Edge TTS 客户端不能网页直连：WebSocket 需要浏览器不允许设置的 Origin/Sec-MS-GEC 鉴权，必须本地程序或代理。**[文档+源码]** [edge-tts constants](https://github.com/rany2/edge-tts/blob/master/src/edge_tts/constants.py) · [edge-tts-universal](https://github.com/travisvn/edge-tts-universal)
9. 系统外挂语音只有装成系统 SAPI/系统声音后才会被 `speechSynthesis` 看到；仍需本机安装。**[推断]** [Chrome tts](https://developer.chrome.com/docs/extensions/reference/api/tts) · [Apple](https://support.apple.com/zh-cn/guide/mac-help/mchlp2290/mac)
10. 学校组策略若禁用 Edge 在线 TTS，换 Edge 也拿不到在线音色；可退回本地慧慧或装语言包。**[未确认具体策略]** [Edge policy](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-policies/configureonlinetexttospeech)

## 1. Windows 10/11

### 1.1 默认有没有 Huihui / 中文

先给结论，再给证据：

| 场景 | 中文音色 | 证据等级 |
| --- | --- | --- |
| 中文版 Windows 10/11 | 通常有 Huihui；Win11 还常见 Kangkang、Yaoyao | **[文档+社区]**，无 Windows 实机 |
| 英文版干净安装 | 默认只有英文（Zira/David 等），没有中文 | **[文档+社区]**，无 Windows 实机 |
| 已装中文语言包、但没勾“文本转语音” | 没有中文音色 | **[文档]** |
| 只装了中文输入法 | 不等于有中文语音 | **[推断]** |

- 微软的 `VoiceInformation` 文档写明：只有系统里已安装、微软签名的音色才能被语音合成器使用；它列出的 Windows 自带音色中，`Chinese PRC / Female / Huihui` 从 Windows 8 起就在表里。**[文档]** [VoiceInformation](https://learn.microsoft.com/en-us/uwp/api/windows.media.speechsynthesis.voiceinformation?view=winrt-22621)
- Narrator 的“支持的语言和语音”表把 Windows 11 的 Chinese (Simplified) 列为 Kangkang（男）、Huihui/Yaoyao（女）；Windows 10 表里也有 Huihui。**[文档]** [Narrator 附录 A](https://support.microsoft.com/en-us/accessibility/windows/narrator/appendix-a-supported-languages-and-voices)
- 微软 Q&A 的答复大意是：所有 Windows 都预装 TTS 音色，但音色是本地化的，默认跟随安装时的 Windows 界面语言；其他语言要自己加。**[社区，非官方默认清单]** [Q&A 3984110](https://learn.microsoft.com/en-ie/answers/questions/3984110/do-all-computers-that-come-with-windows-os-have-en)
- 微软没有公开一张“每个 Windows 版本/每种语言默认装了哪些音色”的逐版本清单，所以具体一台机器以 `speechSynthesis.getVoices()` 为准；本次没有 Windows 实机，不能给“100% 预装”的实测结论。

**不要把 Narrator 的自然语音当成网页可用音色。** Windows 11 的 Narrator 另有 Xiaoxiao/Yunxi 等“自然语音”，需要在 Narrator 设置里单独安装；它和 SAPI/系统 TTS 是两套，普通网页的 `speechSynthesis` 不会自动多出晓晓（Edge 的在线晓晓是另一条路）。**[文档+社区]** [Narrator 附录 A](https://support.microsoft.com/en-us/accessibility/windows/narrator/appendix-a-supported-languages-and-voices) · [Q&A: Natural Voices 为什么只在 Narrator 里](https://learn.microsoft.com/en-us/answers/questions/4125876/why-are-natural-voices-only-available-for-narrator)

### 1.2 没包含时：安装中文语音的精确路径

#### Windows 11

1. 开始 → **设置** → **时间和语言** → **语言和区域**。
2. 点 **添加语言**，搜索 **中文(简体，中国)**，点 **下一页**。
3. 在功能列表里勾 **文本转语音**；如果也想让系统界面变中文，再勾 **设置为我的 Windows 显示语言**。点 **安装**。
4. 打开 **设置 → 时间和语言 → 语音**，在 **语音** 下拉里选 **Microsoft Huihui - Chinese (Simplified, PRC)**（中文界面显示“慧慧”）；可调速度、点“预览”试听。
5. 列表里没有：重启电脑；或回 **语言和区域 → 中文(简体，中国) → 语言选项**，确认 **文本转语音** 已安装。

#### Windows 10

1. **设置 → 时间和语言 → 语言 → 添加语言**，选 **中文(简体)** → **下一页**。
2. 勾 **文本转语音** → **安装**。
3. **设置 → 时间和语言 → 语音**，在“语音”里选 **慧慧**。

要点：

- 不需要单独购买语音包；勾选“文本转语音”时系统会下载对应的语音数据。**[文档]** [MS 步骤](https://support.microsoft.com/zh-cn/education/learning-accelerators/download-languages-and-voices-for-immersive-reader-read-mode-and-read-aloud)
- 不是所有语言包都支持 TTS；中文(简体)支持。**[文档]** 同上（页面明确写“并非所有语言包都支持文本转语音转换”）。
- 只装中文显示/输入、不勾“文本转语音”，不会多出中文音色。**[文档+推断]**
- 装完要**重启浏览器**。Windows 上 Chrome 的语音走 SAPI 5，Edge 的本地音色也来自系统；浏览器启动时才枚举系统音色，不重启可能还是旧列表。**[文档]** [chrome.tts](https://developer.chrome.com/docs/extensions/reference/api/tts)
- 如果“添加语言/下载”按钮是灰的，通常是学校组织策略、网络或 Microsoft Store 限制；具体策略名未确认，找 IT 处理。**[未确认]**

### 1.3 有没有“直接下载中文语音包”的官方途径？

有官方 MSI，但**不是给浏览器/系统“语音”设置用的**：

- 微软下载中心有 **Microsoft Speech Platform - Runtime Languages (Version 11)**，其中包含 `MSSpeech_TTS_zh-CN_HuiHui.msi`。**[文档]** [下载页](https://www.microsoft.com/en-us/download/details.aspx?id=27224)
- 它属于 **Speech Platform Runtime 11** 这套独立的服务器/SDK 语音栈，需要先装 Runtime 11；不是 Windows 设置里“语音”下拉那套 SAPI 音色。**[文档+推断]** [Speech Platform SDK 中文示例](https://stackoverflow.com/questions/24522652/using-microsoft-speech-platform-sdk-v11-0-can-not-speak-chinese)
- 因此，给老师**不要**推荐这条路：多装一个运行时，Chrome/Edge 也未必多出音色。**[推断]**
- macOS 没有对应的独立安装包；只能在“系统设置 → 辅助功能 → 朗读内容/阅读与朗读 → 系统声音”里下载。**[文档]** [Apple](https://support.apple.com/zh-cn/guide/mac-help/mchlp2290/mac)

> 取证说明：本机网络打开微软下载中心超时，`MSSpeech_TTS_zh-CN_HuiHui.msi` 这个文件名来自镜像页与搜索摘要，未逐字节核验；下载页 URL 是微软官方地址。

## 2. macOS

### 2.1 Tingting 是不是默认可用？

- **文档**：Apple 只说明“声音并非在所有语言中都可用”，并且“声音只有在下载完成后才可用”；没有承诺每台 Mac 默认预装婷婷。**[文档]** [Apple 中文支持页](https://support.apple.com/zh-cn/guide/mac-help/mchlp2290/mac)
- **实测（本机 macOS 15.4.1）**：`say -v '?'` 列出 `Tingting zh_CN`、`Meijia zh_TW`、`Sinji zh_HK`，以及 Eddy/Flo/Grandma 等中文 novelty 音色；`~/Library/Speech/Voices` 为空，系统语音资产在 `com_apple_MobileAsset_MacinTalkVoiceAssets` 等目录。**[实测]**
- **实测（无头 Edge 158）**：`speechSynthesis.getVoices()` 首次返回 0；1.5 秒后返回 190 个，其中中文 21 个，包含 `婷婷 | zh-CN | local=true`、`美嘉 | zh-TW`、`善怡 | zh-HK`。**[实测]**
- **结论**：这台 Mac 上婷婷默认可用；不能保证每台都如此（可能未下载、被删除、或系统版本不同）。**[实测+文档]**

两个容易踩的坑：

- macOS 会把音色名本地化，`voiceURI` 可能返回“婷婷”而不是 `Tingting`；按名字精确匹配会失败。用 `lang.startsWith('zh')` + `localService === true` 过滤更稳。**[社区]** [Readium WebSpeech 笔记](https://github.com/readium/speech/blob/main/docs/WebSpeech.md)
- Siri 的声音不在 Web Speech API 的列表里；别拿 Siri 音色判断网页有没有中文声音。**[社区]** 同上（该文明确说 Siri 音色无法通过 Web Speech API 使用）。

### 2.2 下载/添加中文声音的精确路径

1. 苹果菜单 → **系统设置** → **辅助功能**。
2. 点 **朗读内容**（新版 macOS 也可能显示为 **阅读与朗读**）。
3. 点 **系统声音** 下拉，或点旁边的 **管理声音…** / 更多按钮。
4. 左侧选 **中文（中国大陆）**，右侧点 **婷婷**。
5. 声音名称旁若出现下载图标，点它；系统会从 Apple 自动下载（必须联网）。**[文档]** Apple 说明：声音旁出现下载图标时，会从 Apple 自动下载；下载完成后才可用。
6. 下载完成后点 **完成**，回到 **系统声音** 选 **婷婷**；刷新网页。

补充：

- 如果列表里没有中文，左侧语言列表往下滚，选 **中文（中国大陆）**；确认“婷婷”出现在右侧列表。**[文档]**
- 删除已下载的声音后，网页也会看不到；要重新下载。**[文档]**
- Apple 没有提供独立的语音包下载页；官方路径是系统设置里的下载按钮。**[文档+推断]**

### 2.3 Chrome 里看不到中文音色，可能是什么原因

按可能性排序：

1. **系统声音没下载/被删了。** Apple 明确说下载完成后才可用；系统里没有，Chrome 也不会有。**[文档]** [Apple](https://support.apple.com/zh-cn/guide/mac-help/mchlp2290/mac)
2. **页面取列表太早。** `getVoices()` 第一次常常返回空数组，必须等 `voiceschanged` 再取；本次实测就是 0 → 190。**[文档+实测]** [MDN](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices)
3. **以为 Chrome 会有 Edge 的在线音色。** Edge 的 Xiaoxiao 等是 Edge 通过 Azure 在线服务提供的，Chrome 不会拿到；Chrome 通常用系统声音，另外还带自己的 Google 在线音色。**[文档+社区]** [Edge policy](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-policies/configureonlinetexttospeech) · [Readium](https://github.com/readium/speech/blob/main/docs/WebSpeech.md)
4. **名字本地化了。** 代码里写死 `Tingting`，中文系统可能返回“婷婷”。**[社区]** [Readium](https://github.com/readium/speech/blob/main/docs/WebSpeech.md)
5. **Chrome 的 Google 在线音色需要联网，和系统音色是两套。** 离线或受限网络下列表/可用性会不同。**[社区]** 同上。

排查顺序（给做支持的人）：

1. 系统设置里确认“婷婷”已下载，且能被“朗读内容”预览。
2. 完全退出 Chrome 再开（不是只关标签页）。
3. 打开课件，按 F12 → Console，粘贴：

```js
speechSynthesis.onvoiceschanged = () => {
  console.table(speechSynthesis.getVoices()
    .filter(v => v.lang.toLowerCase().startsWith('zh'))
    .map(v => ({ name: v.name, lang: v.lang, local: v.localService })));
};
```

4. 同一页换 Edge 打开：Edge 有晓晓、Chrome 没有 → 是 Edge 在线音色差异，不是系统没声音；两边都没有 → 回到系统声音排查。
5. 仍然没有，再考虑 Edge 或方舟 TTS。

> 本机没有安装 Google Chrome，以上第 3 条是“Chrome 不含 Edge 在线音色”的文档/社区结论，不是本机 Chrome 实测；第 1、2 条有 Apple 文档和本机 Edge 实测支撑。

## 3. Edge 在线自然音色结论

### 3.1 官方答案：是，通过 speechSynthesis 暴露

微软 Edge 的企业策略文档 `ConfigureOnlineTextToSpeech` 原文：

> If you enable or don't configure this policy, web-based applications that use the SpeechSynthesis API can use Online Text to Speech voice fonts. If you disable this policy, the voice fonts aren't available.

翻译：只要启用或未配置该策略，**使用 SpeechSynthesis API 的网页应用**就能使用在线 TTS 音色；禁用则不可用。**[文档]** [ConfigureOnlineTextToSpeech](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-policies/configureonlinetexttospeech)

支持范围（同一页）：

| 平台 | 支持 |
| --- | --- |
| Windows | ≥ 77 |
| macOS | ≥ 77 |
| Android | 不支持 |
| iOS | 不支持 |

所以：

- **不是只在“大声朗读”功能里。** 网页的 `speechSynthesis.getVoices()` 能拿到 `Microsoft Xiaoxiao Online (Natural) - Chinese (Mainland)` 这类音色，`speak()` 也能用。**[文档+社区]** [Edge policy](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-policies/configureonlinetexttospeech) · [SO 68730947](https://stackoverflow.com/questions/68730947/edge-browser-speech-synthesis-stop-working-after-call-speak-with-some-empty-para)
- **不需要特殊 flag。** 该策略默认就是启用/未配置；除非学校/公司用组策略把它关掉。**[文档]**
- **需要联网。** 这些是 Azure Cognitive Services 的在线音色；官方说它们“比系统预装音色质量更高”，没有说可离线。**[文档]** 同上；第三方也明确说 Edge 的自然音色都依赖在线访问。**[社区]** [Readium](https://github.com/readium/speech/blob/main/docs/WebSpeech.md)
- **仅 Edge 桌面版。** Android/iOS 不支持；WebView2 也不行（见下）。**[文档+社区]**

### 3.2 社区实测证据

- StackOverflow 68730947（Edge 92、Windows 10 19043、已装中文语言包）：代码从 `getVoices()` 里按 `voiceURI` 找到 `Microsoft Huihui - Chinese (Simplified, PRC)` 和 `Microsoft Xiaoxiao Online (Natural) - Chinese (Mainland)`，两者都能 `speak()`；问题是晓晓遇到空段落会停。**[社区实测]** [SO 68730947](https://stackoverflow.com/questions/68730947/edge-browser-speech-synthesis-stop-working-after-call-speak-with-some-empty-para)
- WebView2Feedback #2660（2022）：同一台机器，Edge 的 `getVoices()` 列出 Huihui/Kangkang/Yaoyao 以及一长串 `Microsoft * Online (Natural)`（含 Xiaoxiao）；WebView2 只有 3 个本地音色。微软开发者回复大意：WebView2 关掉了一些更昂贵的服务，Natural Voices 可能属于此类。**[社区]** [WebView2 #2660](https://github.com/MicrosoftEdge/WebView2Feedback/issues/2660)
- Readium 的跨平台实测笔记：Edge 桌面版有 250+ 音色、75 种语言（2024-04）；自然音色是在线 ML 音色；macOS 上有个怪 bug——Edge 初始只显示 18 个自然音色，用 Web Speech API 朗读一次后会扩展到 250+。**[社区实测]** [Readium WebSpeech](https://github.com/readium/speech/blob/main/docs/WebSpeech.md)
- Windows 11 的系统“自然语音”（Narrator 用）和 Edge 在线音色不是同一套；不要因为 Narrator 里有晓晓，就以为 Chrome 的 `getVoices()` 也会有。**[文档+社区]** [Q&A](https://learn.microsoft.com/en-us/answers/questions/4125876/why-are-natural-voices-only-available-for-narrator)

### 3.3 macOS 上的保留意见（未确认）

- 官方策略说 macOS ≥77 支持；Readium 也说 Edge 在 macOS 有 250+ 在线音色，但“要先朗读一次才扩展”。**[文档+社区]**
- 本次在 macOS 15.4.1 的无头 Edge 158 里，**朗读前**只看到 190 个音色、21 个中文，**没有任何 Online/Natural/Xiaoxiao**；尝试先 `speak()` 再复查时页面被其他进程导航，实验中断。**[实测，未完成]**
- 因此：**“Edge 在线音色在 macOS 上是否稳定出现”未确认**。如果要在 Mac 上推荐 Edge，先实机打开课件点一次朗读，再在 Console 里确认列表。**[未确认]**
- Windows 上也没有做无头验证（无 Windows 机器）；Windows 的结论来自官方策略 + 社区实测，不是本次实测。

### 3.4 在一台老师电脑上怎么确认

在 Edge 打开课件，按 F12 → Console：

```js
speechSynthesis.onvoiceschanged = () => {
  console.table(speechSynthesis.getVoices()
    .filter(v => v.lang.toLowerCase().startsWith('zh'))
    .map(v => ({ name: v.name, lang: v.lang, local: v.localService })));
};
```

期望看到：

- `Microsoft Huihui - Chinese (Simplified, PRC)`（本地）
- `Microsoft Xiaoxiao Online (Natural) - Chinese (Mainland)`（在线）
- `Microsoft Yunxi Online (Natural) - Chinese (Mainland)` 等

如果只有本地、没有 Online：

1. 确认是 Edge 桌面版，不是微信/钉钉/学校 App 的内嵌浏览器（那些常是 WebView2/CEF）。**[文档+推断]**
2. 确认能联网；离线时在线音色不可用。**[文档+社区]**
3. 检查 `edge://policy` 里 `ConfigureOnlineTextToSpeech` 是否被设为 Disabled。**[文档]**
4. 在页面上先点一下，再点朗读（浏览器自动播放策略可能要求用户手势；项目文档也提到 Chrome 会拦未点击的自动朗读）。**[项目文档+推断]** [docs/voice.md](../voice.md)

## 4. 免费第三方中文 TTS 能不能在浏览器里直接用？

### 4.1 Edge TTS 的开源客户端：不能网页直连

Edge TTS 客户端（如 `rany2/edge-tts`）走的是 Edge“大声朗读”背后的非官方 WebSocket 服务，免费、不需要 API Key，但要联网。**[文档]** [edge-tts](https://github.com/rany2/edge-tts)

它不能直接在网页里用的原因：

- `edge-tts` 的 WebSocket 请求带 `Origin: chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold`；浏览器的 `WebSocket` API 不允许网页设置 `Origin`（这是 forbidden header）。**[源码]** [constants.py](https://github.com/rany2/edge-tts/blob/master/src/edge_tts/constants.py)
- 服务端还要求 `Sec-MS-GEC` / `Sec-MS-GEC-Version` 令牌；2026-10 起旧令牌大量 403，`edge-tts` 要专门升级到 v2 令牌。**[源码+PR]** [PR #492](https://github.com/rany2/edge-tts/pull/492) · [PR #491](https://github.com/rany2/edge-tts/pull/491)
- `edge-tts-universal` 的 README 直接写：“Microsoft's TTS service now requires a custom WebSocket header (`Sec-WebSocket-Version`) that browsers do not allow setting via the WebSocket API. As a result, direct browser usage is limited to the Microsoft Edge browser only... Other browsers (Chrome, Firefox, Safari) will fail to connect. There are no known workarounds at this time.” **[第三方文档]** [edge-tts-universal](https://github.com/travisvn/edge-tts-universal)
- 所以：**需要本地 Python/Node 程序，或自建代理/Worker 替网页加头、签名、转发音频。** 这不是零安装。**[推断]**
- 主要障碍不是 CORS，而是 **WebSocket 握手鉴权 + 浏览器禁止设置的自定义头**；通用云 TTS 的 HTTP 接口才会常遇到 CORS 和 Key 暴露。**[推断]**

### 4.2 系统外挂语音：装上以后浏览器能看到

- Windows 上 Chrome 的语音合成走 **SAPI 5**；Edge 的本地音色同样来自系统 SAPI。如果第三方中文音色以 SAPI 5 voice 的形式注册到系统（`HKLM\SOFTWARE\Microsoft\Speech\Voices`），浏览器重启后就能在 `getVoices()` 里看到。**[文档+推断]** [chrome.tts](https://developer.chrome.com/docs/extensions/reference/api/tts)
- macOS 上系统声音（包括下载的婷婷）会被 `speechSynthesis` 列出；本次实测已确认。**[文档+实测]** [Apple](https://support.apple.com/zh-cn/guide/mac-help/mchlp2290/mac)
- 但“外挂语音”仍然是**本机安装**：要下载/购买/注册，质量、授权、系统版本都可能有问题；它不是网页 API，不能靠一行 JS 零安装获得。**[推断]**

### 4.3 一句话结论

**除了 Edge 自带的在线自然音色，本次没有找到“免费、稳定、网页直接调用、零安装”的中文 TTS 路径。** Edge TTS 客户端需要本地程序/代理；系统外挂语音需要先装进系统；云 TTS 需要 Key，通常还要代理。**[推断，基于以上证据]**

## 5. 可以写进给老师说明的三句话

> 每句后面括号里是给编写者看的来源，不必原样印给老师。

1. **Windows 上没声音，先用 Edge 打开同一个网页**：Edge 自带在线中文音色（晓晓等），不用装语音包、不用填 Key，但要联网。（[Edge policy](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-policies/configureonlinetexttospeech) · [SO 68730947](https://stackoverflow.com/questions/68730947/edge-browser-speech-synthesis-stop-working-after-call-speak-with-some-empty-para)）
2. **Mac 上 Chrome 没有中文声音**：系统设置 → 辅助功能 → 朗读内容 → 系统声音 → 管理声音，下载“婷婷”，再刷新网页。（[Apple](https://support.apple.com/zh-cn/guide/mac-help/mchlp2290/mac) · 本机实测）
3. **如果换 Edge、装好中文语音仍没声音**，再用方舟 TTS：设置里填 API Key，按量计费。（[docs/voice.md](../voice.md)）

## 6. 给项目的建议：值不值得推荐换浏览器

| 老师电脑 | 首选 | 备选 | 不要推荐 |
| --- | --- | --- | --- |
| Windows 10/11 | Edge 打开同一页，用在线晓晓（零安装、要联网） | 设置里加中文语言 + 文本转语音，用慧慧（离线） | Speech Platform MSI、edge-tts、第三方 SAPI 语音包 |
| macOS | 系统设置下载婷婷（离线） | Edge（若在线音色可见） | 第三方语音包、edge-tts |
| 两者都不行 | 方舟 TTS（付费、要 Key，项目默认） | 火山 Worker（需部署） | 让老师自己装 Python/Node |

判断：

- **Windows：值得优先推荐 Edge。** 理由：Win10/11 自带 Edge；在线晓晓通过 `speechSynthesis` 可用；不用装语音包、不用 Key；官方称在线音色音质高于系统预装音色。代价：要联网；学校组策略可能禁用；英文版 Windows 是否无需中文语言包就能列出晓晓，未确认（见下）。
- **macOS：先修系统声音，不必换浏览器。** 婷婷下载好后，按 Chromium 使用系统语音的机制，Chrome 也应能看到（本机 Edge 已实测；Chrome 未装，未直接实测）。如果 Chrome 仍不行，再用 Edge 对照。
- **不要为了朗读让老师装 Edge TTS 客户端或 Speech Platform。** 前者要本地程序且服务经常变；后者是另一套运行时，不能解决浏览器音色问题。
- **产品侧建议**：朗读前检查 `getVoices()` 里有没有 `zh` 音色；没有就提示“换 Edge 或安装系统中文语音”，比只报“没有声音”更有用。此次不改代码，仅建议。**[推断]**

## 7. 未确认清单

1. **Windows 每个版本/每种语言包是否 100% 预装 Huihui**：微软没有逐版本默认清单；本次无 Windows 实机。只能确认 Huihui 是 Windows 自带音色、默认音色跟随系统语言。**[未确认]**
2. **英文版 Windows 不装中文语言包时，Edge 是否仍列出 Xiaoxiao Online**：SO 案例同时装了中文语言包，无法从该案例分离变量；官方策略只说 Edge 支持在线音色，没说依赖系统语言包。**[未确认]**
3. **Edge 在线音色在 macOS 上是否稳定出现**：官方说支持 macOS ≥77；Readium 说要先朗读一次才扩展；本次无头 Edge 朗读前没看到 Online，实验被页面导航打断。**[未确认]**
4. **Edge 在线音色是否完全免费/有无配额**：官方只说这是 Edge 的在线 TTS 能力，未提收费或配额；本次没有调用计费接口。**[未确认]**
5. **学校组策略是否禁用 `ConfigureOnlineTextToSpeech`**：取决于学校环境，未查具体学校。**[未确认]**
6. **Chrome 在 macOS 上是否一定列出婷婷**：本机未装 Chrome；按 Chromium/Chrome 使用系统语音的文档推断“应该会”，未直接实测。**[未确认]**
7. **Windows 11 Narrator 的自然语音是否会被 `speechSynthesis` 看到**：文档/社区称是另一套；本次无 Windows 实机，未验证。**[未确认]**

## 8. 来源与取证边界

### 官方文档

- Microsoft：下载 Immersive Reader / Read Mode / Read Aloud 的语言和语音（中文步骤）  
  https://support.microsoft.com/zh-cn/education/learning-accelerators/download-languages-and-voices-for-immersive-reader-read-mode-and-read-aloud
- Microsoft：同页英文版（语音表：Huihui/Hanhan/Tracy 等）  
  https://support.microsoft.com/en-us/education/learning-accelerators/download-languages-and-voices-for-immersive-reader-read-mode-and-read-aloud
- Microsoft：Narrator 支持的语言和语音（Win10/11 表，含 Kangkang/Huihui/Yaoyao 与 Natural voices）  
  https://support.microsoft.com/en-us/accessibility/windows/narrator/appendix-a-supported-languages-and-voices
- Microsoft：`VoiceInformation`（Windows 自带音色表，Huihui 自 Windows 8 起）  
  https://learn.microsoft.com/en-us/uwp/api/windows.media.speechsynthesis.voiceinformation?view=winrt-22621
- Microsoft Edge 策略：`ConfigureOnlineTextToSpeech`（SpeechSynthesis API 可用在线音色；Win/macOS ≥77）  
  https://learn.microsoft.com/en-us/deployedge/microsoft-edge-policies/configureonlinetexttospeech
- Microsoft Q&A：Windows 默认 TTS 音色是否都有（答复：有，但跟随系统语言）  
  https://learn.microsoft.com/en-ie/answers/questions/3984110/do-all-computers-that-come-with-windows-os-have-en
- Microsoft Q&A：为什么 Natural Voices 只在 Narrator 里  
  https://learn.microsoft.com/en-us/answers/questions/4125876/why-are-natural-voices-only-available-for-narrator
- Microsoft Q&A：如何获得云端 Natural TTS 音色（需联网）  
  https://learn.microsoft.com/en-us/answers/questions/2371880/how-to-get-cloud-powered-natural-tts-voices
- Microsoft 下载中心：Speech Platform - Runtime Languages (Version 11)  
  https://www.microsoft.com/en-us/download/details.aspx?id=27224
- Apple：更改 Mac 用来朗读文本的声音（中文）  
  https://support.apple.com/zh-cn/guide/mac-help/mchlp2290/mac
- Apple：同页英文版  
  https://support.apple.com/en-us/guide/mac-help/mchlp2290/mac
- Chrome for Developers：`chrome.tts`（Windows 用 SAPI 5；macOS 用系统语音）  
  https://developer.chrome.com/docs/extensions/reference/api/tts
- MDN：`SpeechSynthesis.getVoices()`（异步、`voiceschanged`）  
  https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices

### 社区实测 / 第三方资料

- StackOverflow 68730947：Edge 92 / Win10 19043 上 Huihui 与 Xiaoxiao Online 都可用  
  https://stackoverflow.com/questions/68730947/edge-browser-speech-synthesis-stop-working-after-call-speak-with-some-empty-para
- WebView2Feedback #2660：Edge 有 Online Natural 列表，WebView2 只有 3 个本地音色  
  https://github.com/MicrosoftEdge/WebView2Feedback/issues/2660
- Readium `speech` 项目：各浏览器/OS 的 Web Speech 实测笔记（Edge 250+、macOS 18→250+ bug、Safari 可下载音色问题）  
  https://github.com/readium/speech/blob/main/docs/WebSpeech.md
- StackOverflow 24522652：Speech Platform SDK v11 装 HuiHui MSI 的中文示例  
  https://stackoverflow.com/questions/24522652/using-microsoft-speech-platform-sdk-v11-0-can-not-speak-chinese
- `rany2/edge-tts`：Edge 在线 TTS 的 Python 客户端  
  https://github.com/rany2/edge-tts
- `edge-tts` 源码常量（WSS URL、Origin、Sec-MS-GEC 版本）  
  https://github.com/rany2/edge-tts/blob/master/src/edge_tts/constants.py
- `edge-tts` PR #492：2026-10 起 Sec-MS-GEC v2 成为必需，修 403  
  https://github.com/rany2/edge-tts/pull/492
- `edge-tts` PR #491：改走 `api.msedgeservices.com`，处理 403  
  https://github.com/rany2/edge-tts/pull/491
- `edge-tts-universal` README：浏览器限制（只有 Edge 浏览器可直连；其他浏览器失败）  
  https://github.com/travisvn/edge-tts-universal

### 本次实测记录

- 机器：macOS 15.4.1（24E263），Microsoft Edge 158（无头，UA `HeadlessChrome/158.0.0.0 ... Edg/158.0.0.0`）。
- `say -v '?'`：Tingting/Meijia/Sinji 及中文 novelty 音色；`~/Library/Speech/Voices` 为空。
- 无头 Edge 页面：`speechSynthesis.getVoices()` 首次 0；1.5 秒后 190 个，中文 21 个；`婷婷 | zh-CN | local=true`；未出现 Online/Natural/Xiaoxiao。
- 尝试 `speak()` 后再查在线音色时，页面被其他进程导航，实验中断；因此 macOS 上 Edge 在线音色**未确认**。
- 未安装 Google Chrome，未做 Chrome 实机测试；未在 Windows 实机测试。
- 微软下载中心、部分 Microsoft Q&A 页面在本机网络超时；相关结论用了搜索摘要/镜像页，已在正文标注。

## 9. 一句话总结

**Windows 老师先换 Edge（零安装、联网用晓晓）；Mac 老师先下载婷婷；两者都不行再回到方舟 TTS。不要把 Edge TTS 客户端或 Speech Platform 当成给老师的零安装方案。**
