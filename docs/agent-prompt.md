# 让 AI 帮你接到页面上

老师手里通常只有一句需求：「给我加一个能问答的教学助教」。下面这段是给 AI 编程助手（Cursor、Claude Code、Trae、Copilot 都行）的提示词，粘过去再补上你的项目地址即可。

## 一、复制这段给 AI

```text
请给这个教学网页（当前目录里的 index.html 及其资源）加一个教学智能体。
组件来自开源项目 edu-agent-kit：<填你的仓库地址，例如 https://github.com/你的名字/edu-agent-kit>

规则：
1. 只改这个页面本身，不要重写页面结构，不要动已有的 CSS 变量和脚本。
2. 组件是单文件自定义元素。把 dist/edu-agent.js 复制到页面同级目录，在 </body> 前加
   <script src="edu-agent.js" defer></script>
   <edu-agent name="小助教" theme="warm" layout="floating" density="auto" quick-count="3"></edu-agent>
3. 主题按页面气质选：白底暖色/语文 → warm；宣纸、墨绿、国学 → ink；深色或理科 → lab。
   页面有明确主色时，在元素上加 accent="#那个色值"。
4. 页面是长文阅读 → layout="sidebar"；页面本身是一块窄卡片 → layout="inline"；其余用 floating。
5. 让助教读这一页：加 context-selector 指到正文容器（例如 "main" 或 "article"）。
6. 不要写任何 API Key，也不要伪造配置；交付时告诉老师：打开页面点右下角齿轮，粘贴自己的 API Key。
7. 改完自检并报告：右下角有悬浮球、点开有开场白和三条推荐问题、输入框能发消息、控制台无报错。
8. 若页面用 file:// 直接双击打开，不要用 fetch 读 config.json（会被拦），把所有配置写成元素属性。
```

## 二、AI 还需要知道的四条

- **组件不依赖任何库**：`dist/edu-agent.js` 是自包含 IIFE，`file://` 下也能跑；不要教老师装 Node。
- **样式全在 Shadow DOM 里**：它不会污染页面，也不受页面 CSS 影响；要改外观只动 `theme`/`accent` 两个属性。
- **语音默认走云端**：填了方舟或 DeepSeek 的 Key 才有朗读；没 Key 时退浏览器自带（部分电脑没中文音色）。
  DeepSeek 的 Key 只够对话，朗读仍需方舟 Key 或自建 Worker——交付时要说清。
- **配置优先级**：默认值 ← 元素属性 ← 同目录 `config.json` ← 本机保存。改属性会被本机保存覆盖，所以老师保存过就别再指望改 HTML 生效。

## 三、老师这边的三个动作

| 步骤 | 老师要做什么 | 谁说清 |
| --- | --- | --- |
| 1 | 拿到 `edu-agent.js`（zip 解压或 AI 已放好） | 交付时说明文件位置 |
| 2 | 双击打开页面，点右下角齿轮 | AI 交付时提示 |
| 3 | 选模型商、粘 Key、保存 | 页面里有「还没有 Key？」教程 |

## 四、AI 常见的六个坑

1. 把 `<edu-agent>` 写进 `<head>`：必须放在 `<body>` 里，`defer` 之后自定义元素才注册得上。
2. 用 `type="module"` 引 `edu-agent.js`：那是 IIFE，不需要 module，`file://` 下 module 反而会被 CORS 拦。
3. 忘了把 `dist/edu-agent.js` 复制过去，只写了 `<script src>`：路径 404，页面静默无组件。
4. 把 Key 写进 HTML：泄露，且换机器就失效。密钥只能经齿轮写入本机浏览器。
5. 只改元素属性却让老师「清一下缓存」：属性优先级低于本机保存，正确做法是让老师在设置里改，或控制台清 `edu-agent:*`。
6. 页面有严格 CSP：`script-src` 不含来源时会拒载，需要把组件文件放到同源目录。

## 五、一条命令自检

改完在控制台跑：

```js
document.querySelector('edu-agent').selfTest()
```

返回 `{ registered, mounted, launcher, panel, composer, provider, model, hasKey, voice }`：前五个必须是 `true`，`provider`/`model` 是你期望的那家，`hasKey` 为 `false` 说明老师还没填 Key（正常），`voice` 是实际会走的语音引擎（`ark` / `volc` / `browser`）。

## 六、验收清单（AI 交付前自查）

- [ ] 打开页面能看到右下角悬浮球，点开有开场白和 3 条推荐问题（无 Key 时是兜底问法）
- [ ] 输入一个问题，回答逐字出现，能点停止
- [ ] 设置齿轮打开后四个页签都在，语音页能点「试听一句」
- [ ] 控制台没有 404、没有 CORS 报错
- [ ] 老师照着第 2、3 步能独立填 Key（不需要 AI 再介入）
