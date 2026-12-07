# edu-agent-kit · 教学网页的 AI 助教

给课件加一个能随时提问的助教。拷一个文件夹，加一行 `<script>`，页面右下角就有一个。

不是聊天站，是**嵌进课件的零件**：一行标签注册成自定义元素，外观用属性调，API 在页面上填，密钥只留在这台电脑的浏览器里。

- 单文件 90 KB（gzip 31 KB），无框架、无运行时依赖，双击 `index.html` 也能跑
- 两家模型商：火山方舟（豆包）与 DeepSeek，都是浏览器直连；默认关掉深度思考，首字 4 秒左右
- 语音三路：方舟直连（和对话同一个 Key，开箱即用）/ 浏览器自带（零配置兜底，没声音就换 Edge）/ 火山豆包（走自带 Worker，音色更稳）
- 三套皮肤、三种摆放、自动按屏宽切密度；所有 UI 在 Shadow DOM 里，不会污染课件样式

## 三十秒开始

```html
<edu-agent name="助教" theme="warm" layout="floating"></edu-agent>
<script src="./edu-agent.js"></script>
```

打开页面 → 点助教右上角的齿轮 → 选模型商（方舟 / DeepSeek）→ 填 Key。密钥只存在这台浏览器：填一次，同域名下的其它课件都能用；人设与外观按页面各记各的。

设置面板只有两档：**初级**是 Key、三张模型卡片（深度 / 均衡 / 极速）、语音方式和「主题 / 怎么出现 / 大小 / 位置 / 主色」几个胶囊组；**高级**收在折叠里（模型 ID、接口地址、温度），老师不用碰。头像默认一张内置图案，点一下可以换成自己的图片；页面范围点一下就能在页面上圈；主色有八个色块加一个自己调的取色面板；快捷问题只填条数，每轮回答后由模型按那一问一答重拟，贴在输入框正上方；没填 Key 时用 `configure()` 里的三条兜底。

![助教在课件里的样子](docs/preview.png)

| 设置 · 初级（老师看的） | 设置 · 外观（按钮组 + 取色） |
| --- | --- |
| ![模型与 Key](docs/settings-model.png) | ![主题与主色](docs/settings-look.png) |

完整的可改模板在 [`templates/starter/`](templates/starter/)，或者下载 [edu-agent-kit.zip](edu-agent-kit.zip) 解压双击。

## 三种用法

| 你是谁 | 怎么做 |
| --- | --- |
| 老师，第一次接 | 读 [`接入指南.md`](接入指南.md)：拿 Key、加两行、验收四条，二十分钟能跑通 |
| 老师，只想用 | 下载 [edu-agent-kit.zip](edu-agent-kit.zip) → 解压 → 双击 `demo/index.html` 看效果，把 `templates/starter/` 里的两个文件拷进自己的课件 |
| 想让 AI 帮你接 | 把 [`提示词.md`](提示词.md) 里那段话发给 WorkBuddy / Cursor / Claude Code，它会 clone 仓库、读 `AGENTS.md` 自己接 |
| 想改源码 | `pnpm install && pnpm dev`，改完 `pnpm build` 会同步到 `demo/` 和 `templates/starter/` |

**在线演示**：<https://bianbbb.github.io/edu-agent-kit/demo/> · **下载整包**：<https://github.com/BianbBb/edu-agent-kit/releases/latest/download/edu-agent-kit.zip> · **一行引用**：`<script src="https://cdn.jsdelivr.net/gh/BianbBb/edu-agent-kit@v1.0.0/dist/edu-agent.js" defer></script>`

仓库已经建好，发布流程留在 [`docs/publish.md`](docs/publish.md)，以后改完代码照它更新一版。

## 让 AI 帮你接（一句话）

这个仓库按「给 AI 读」的规格写：WorkBuddy 这类助手 clone 下来会先读 [`AGENTS.md`](AGENTS.md)，里面是执行契约——接入步骤、参数怎么选、九条验收清单、以及必须由老师亲手做的那几步。`README.md` 只写给人看。

```text
克隆 https://github.com/BianbBb/edu-agent-kit 到本地，
先读 AGENTS.md，再把我这个页面接上助教：<你的页面文件路径>

我没有 API Key，先告诉我要申请哪一个、去哪申请；接完按 AGENTS.md
第六节逐条验收，最后把需要我亲手做的步骤单独列出来。
```

需要老师提前准备的只有一件事：一个火山方舟（或 DeepSeek）的 API Key。一步步的走法见 [`接入指南.md`](接入指南.md)，可以直接复制的那段话见 [`提示词.md`](提示词.md)。

AI 容易踩的六个坑、兜底做法见 [`AGENTS.md`](AGENTS.md) 第八节；仓库根另有给 AI 读的 [`llms.txt`](llms.txt)。

## 能做什么

| 能力 | 说明 |
| --- | --- |
| 流式回答 | SSE 逐字上屏，随时可停，停止保留已生成的部分 |
| 读这一页 | 助教能读到当前页面的正文（`context-selector` 指定范围），回答跟着课件走 |
| 课堂人设 | 学段、科目、本课要点写进配置，默认苏格拉底式：先给提示，不直接报答案 |
| 语音输入 | 点一下开录，说完再点一次；转写结果进输入框，可以改了再发 |
| 语音播报 | 逐句朗读，可随时停；用方舟的豆包语音模型，和文字对话同一个 Key |
| 快捷问题 | 对话框上沿右侧摆 0–4 条，内容由模型按这节课的要点和页面文字现拟 |
| 皮肤 | `warm` 米黄 / `ink` 宣纸墨 / `lab` 深色实验室，强调色一个变量换掉 |
| 摆放 | `floating` 悬浮球 / `sidebar` 贴边抽屉 / `inline` 直接嵌进页面 |

## 目录

| 路径 | 内容 |
| --- | --- |
| `dist/edu-agent.js` | 构建产物，唯一需要发给老师的东西 |
| `templates/starter/` | 教学页模板，改三处就能用 |
| `demo/` | 一页真课件（光合作用），演示怎么配 |
| `src/` | 源码，按职责拆开 |
| `src/voice/ark.ts` | 方舟语音直连（合成 + 识别），默认走这条 |
| `server/worker/` | 火山语音与方舟透传的 Cloudflare Worker（可选） |
| `docs/` | 接入、语音、常见问题 |
| `SPEC.md` | 接口与行为规格（开发者看） |

## 开发

```bash
pnpm install
npx vite build && node scripts/sync-template.mjs   # 构建并同步模板副本
node scripts/mock-ark.mjs 8891                     # 本地假方舟，联调流式与错误分支
npx tsc --noEmit                                   # 类型检查
node scripts/pack.mjs                              # 打 zip
```

`scripts/mock-ark.mjs` 完全不连模型：把设置里的「接口地址」临时改成 `http://127.0.0.1:8891/api/v3` 就能试。

## 配置优先级

`默认值` ← `标签属性` ← `config.json` ← `页面设置面板保存的值`

老师改过的值优先级最高，不会被标签覆盖；想全部重置用设置里的「恢复默认」。

## 关于密钥

- 密钥只写浏览器 `localStorage`，不写进 HTML、不进 git、不打日志
- 页面导出的配置文件默认去掉密钥
- 浏览器直连方舟，密钥会出现在网络请求里——公开部署给陌生人用的站点，请改用 `server/worker` 里的 `/chat` 透传，把密钥留在服务端
- 火山 ASR/TTS 在浏览器里加不了鉴权头，必须经 Worker 转发

## 致谢

交互方案参考了 [deep-chat](https://github.com/OvidijusParsiunas/deep-chat)（Web Component 单文件嵌入）、Vercel Chatbot（停止/重试的状态切换）与 [talky](https://github.com/archibate/talky)（按住开流、松手收尾包的语音流程）；实现全部重写，未拷贝其代码。

## 许可

MIT
