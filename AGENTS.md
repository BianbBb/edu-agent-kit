# edu-agent-kit

教学网页用的 AI 助教套件。产物只有一个文件 `dist/edu-agent.js` 和一个自定义元素 `<edu-agent>`。

**如果你是被叫来「按这个仓库给页面加个助教」的 AI：这份文件就是给你的执行契约，README 是写给人的。** 按下面的顺序做，做完逐条跑第六节的验收清单。

---

## 一、动手前先确认两件事

**1) 老师有 Key 吗。** 没有 Key 也能接，但打字不能问、朗读没有声，页面上只显示「未配置模型密钥」。所以先问一句，并给出申请方法：

| 供应商 | 老师要做的事 | 用它能干什么 |
| --- | --- | --- |
| 火山方舟（推荐） | 注册 → 完成实名认证 → 控制台「API Key 管理」创建 Key。要用朗读/识别，还得在「开通管理」里开通 **Doubao-Seed-Audio-1.5** | 对话 + 语音（同一把 Key） |
| DeepSeek | 注册 → 充值 → 「API Keys」创建 | 只有对话，没有语音 |

方舟的接口地址和模型都不用手填，组件里已经写死；老师只需要把 Key 粘进去。

**2) 老师的页面是哪种。** 单文件 `.html`、框架项目（Vite/Next/Vue）里的模板文件、或者别人做好的整包课件，插入方式不同，见第二节。**先看文件再改，不要猜。**

如果老师只给了线上地址（`https://…`），先问清楚源文件在哪：你只能改他能保存的东西。改不了线上已发布的页面，就把「拷贝 edu-agent.js + 两行标签」写成一页操作说明给他，不要凭空假装改好了。

## 二、接入（只有这一种做法）

1. 从仓库取 `dist/edu-agent.js`，放到老师页面能引用的位置。
   - 单文件课件：放在 `index.html` 同一目录。
   - 框架项目：放 `public/` 下，用绝对路径 `/edu-agent.js` 引用。
   - 线上固定地址：`https://cdn.jsdelivr.net/gh/BianbBb/edu-agent-kit@v1.0.0/dist/edu-agent.js`（换版本时改 tag）。注意 jsDelivr 缓存一天，调试时用本地文件。
2. 在 `</body>` 之前加两行：

```html
<edu-agent name="小助教" theme="warm" layout="floating" density="auto" context-selector="main"></edu-agent>
<script src="./edu-agent.js" defer></script>
```

3. **禁止**：`type="module"`、`import`、`npm install`、把组件塞进框架的组件树、改动 `dist/` 里的代码。它是一个自带样式和状态的独立元素，只要标签和脚本。

不确定写成什么样时，直接照 `demo/index.html` 末尾那十几行抄——那是可用状态的完整示例（含 `configure()` 的写法）。

## 三、参数怎么选（判断依据，不是清单）

| 属性 | 怎么定 |
| --- | --- |
| `theme` | 页面是米白/暖色纸感 → `warm`；宣纸、墨绿、国风 → `ink`；深底、理科、代码 → `lab`。拿不准就用 `warm`。 |
| `layout` | 正文很长（阅读页、讲义）→ `sidebar`；普通课件、想少占地方 → `floating`；页面本身是卡片/窄栏，要把助教排进流程里 → `inline`。 |
| `density` | 默认 `auto`（按屏宽自动切），不要手填。 |
| `position` | 只要 `floating` 下有意义：右下 `br`（默认）、左下 `bl`。 |
| `context-selector` | 见第四节，**这是最容易做错的一项**。 |
| `provider` | 老师用方舟就留空（默认 `ark`），用 DeepSeek 才写 `provider="deepseek"`。 |
| `name` | 起个具体名字（「小英」「历史君」），不要叫「AI 助手」。 |

## 四、让助教读到这一页（context-selector）

助教的回答质量，一半取决于它读没读到页面。

- 要写一个**能 `querySelector` 到的、只包含正文的容器**，不要用 `body`，否则会把页眉页脚菜单全塞进提示词。
- 页面本来没有合适容器时，给正文包一层：`<main class="lesson-body">…</main>`，然后写 `context-selector=".lesson-body"`。
- 内容会被截到前 4000 字，够用；不要把整本书塞进一个选择器。
- 页面有多篇内容、或切换后要换范围时，用 JS：`document.querySelector('edu-agent').configure({ behavior: { contextSelector: '.lesson-body' } })`。
- 验证：在控制台跑 `document.querySelector('edu-agent').cfg.behavior.contextSelector` 后，再用 `document.querySelector(那个值).innerText.length` 看是否只包含正文（几百到几千字都正常，几万说明选错了）。

## 五、人设与课程信息（可选，但值得加）

```html
<script>
  document.querySelector('edu-agent').configure({
    behavior: { gradeLevel: '高一', subject: '英语', socratic: true },
    persona: { greeting: '我是这节阅读课的助教。哪一句读不懂，或者想让我讲讲作者为什么这么写，都可以问我。' },
    quickCount: 3
  })
</script>
```

- `socratic: true` 让助教先给提示、不直接报答案；数理和阅读课都建议开。
- `quickCount` 是**推荐问题的条数**（0–4）。每一轮回答结束后，组件会用同一把 Key 再调一次模型，按刚才那一问一答重拟这 3 条，所以它一直在变、始终贴着学生当下卡住的地方；你不需要、也没法在页面里固定它们。
- 老师**还没有 Key** 时不会调用模型，这时用 `quickPrompts` 写 3 条兜底（从页面正文里提炼，例如英语阅读课就写「第二段在说什么」「contagious 什么意思」「作者持什么态度」）。填了 Key 之后这几条会被自动生成的替换。
- 开场白写这一课的具体场景，不要写「你好，我是 AI 助手」。

## 六、验收清单（逐条跑，缺一条就是没交付）

先跑一条命令：

```js
document.querySelector('edu-agent').selfTest()
// { registered, mounted, launcher, panel, composer, provider, model, hasKey, voice }
```

| # | 检查 | 通过标准 |
| --- | --- | --- |
| 1 | `selfTest()` | 前五项全 `true`；`provider`/`model` 是老师要的那家；`hasKey` 反映真实情况 |
| 2 | 控制台 | 没有 404（脚本路径错）、没有 CORS 报错 |
| 3 | 悬浮球 | 出现在右下（或左下），不遮挡页面主要内容 |
| 4 | 面板 | 点开有开场白和 3 条推荐问题；窄屏（≤767px）全屏显示 |
| 5 | 未填 Key | 底部提示「未配置模型密钥 · 点右上角设置」，不是报错堆栈 |
| 6 | 填 Key 后 | 发一句能逐字出现；流式中能点「停止」，停止后内容保留 |
| 7 | 朗读 | 有 Key 时喇叭能出声；没声音就按 `docs/voice.md` 排查（不给老师装软件） |
| 8 | `file://` | 如果老师是双击打开的，必须同样可用（不要依赖 fetch 配置文件） |
| 9 | 主题 | 与页面同色系，没有突兀的白底/黑底 |

第 5、6 条需要老师在页面上点齿轮填 Key，**这一步只能由老师本人做**，你要在交付说明里写清楚。

## 七、交付时对老师说的三句话

1. 打开课件 → 点右下角的助教 → 点右上角齿轮 → 选「火山方舟」或「DeepSeek」→ 粘贴 Key → 保存。
2. 要用朗读和语音输入，方舟账号还要在「开通管理」里开通 Doubao-Seed-Audio-1.5。
3. Key 只存在这台电脑的这个浏览器里；换电脑、换浏览器、清缓存都要重填。

## 八、常见失败

| 症状 | 原因 | 处理 |
| --- | --- | --- |
| 悬浮球没有 | 脚本 404 或标签写在 `</body>` 之后 | 看控制台，确认 `edu-agent.js` 路径与标签位置 |
| 面板打开是空白 | 元素被注册前就 `configure()` 了 | 改成 `customElements.whenDefined('edu-agent').then(...)` |
| 发消息报「API Key 无效」 | Key 复制不全、或用了别家的 Key | 重粘；方舟的 Key 是 `ark-…` 打头，DeepSeek 是 `sk-…` |
| 报「模型未开通」 | 方舟没在「开通管理」里开这个模型 | 去控制台开通，或换「均衡版」 |
| 一直显示「正在想…」 | 网络慢或开了「先想再答」 | 等 10–20 秒；设置里关掉「先想再答」 |
| 样式正常但没语音 | 走浏览器自带且这台电脑没中文音色 | 用 Edge 打开，或换方舟直连（见 `docs/voice.md`） |

## 九、不要做的事

- 不要替老师写 Key、不要把 Key 写进 HTML 或配置文件。
- 不要改宿主页面的全局样式（组件全在 Shadow DOM 里，只有 CSS 变量能穿透）。
- **不要 fork 改源码来满足单个页面**——属性已经覆盖外观，`configure()` 覆盖人设；真要加能力，先读 `SPEC.md`。
- 不要承诺「一定有声音」：语音取决于 Key、账号是否开通、浏览器是否允许播放。

---

## 目录

| 路径 | 职责 |
| --- | --- |
| `src/index.ts` | 注册元素、暴露 `window.EduAgent` |
| `src/element.ts` | 自定义元素、布局与渲染、公开方法 |
| `src/config.ts` | 配置结构、默认值、localStorage、导入导出 |
| `src/ark.ts` | 方舟 / DeepSeek 的 SSE 流式客户端 |
| `src/voice/` | 录音、识别、朗读（方舟直连 / 火山 Worker / 浏览器自带） |
| `src/ui/` | 样式字符串、图标、设置面板、取色面板 |
| `server/worker/` | 火山语音与方舟透传的 Cloudflare Worker（可选） |
| `dist/` | 构建产物，唯一需要拷走的文件 |
| `demo/` | 演示课件（英语阅读课，可直接双击） |
| `templates/starter/` | 给老师改的空模板 |
| `提示词.md` | 给老师复制的一句话提示词（让 AI 接页面） |
| `接入指南.md` | 老师看的接入步骤，含 Key、验收与排错 |
| `docs/` | 技术细节：属性表、语音、发布流程 |

## 约定

- **不改宿主页面的全局样式**：所有 UI 在 Shadow DOM 内，只通过 CSS 自定义属性向外暴露（`--ea-accent` 等）。
- **零运行时依赖**：`src/` 不允许引入第三方包；构建产物是单个 IIFE 文件，`file://` 也能跑。
- **老师不跑构建**：仓库提交 `dist/`，`pnpm pack` 生成可下载 zip。
- **密钥只存 localStorage**：不写进 `config.json`、不打日志、不发往除模型服务与自建 Worker 以外的地址。
- **文字能直连就不代理**：方舟 / DeepSeek 的对话与方舟语音都走浏览器直连；只有火山语音走 `server/worker`。

细节见 `SPEC.md`（接口与行为规格）、`docs/`。
