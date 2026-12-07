# 接入

## 最小接入

```html
<edu-agent name="小绿" theme="warm" layout="floating"></edu-agent>
<script src="./edu-agent.js"></script>
```

`edu-agent.js` 和页面放同一目录，或者换成任意可访问的地址。元素出现的位置不影响悬浮球的定位，`inline` 布局才占位。

## 标签属性

| 属性 | 取值 | 默认 | 作用 |
| --- | --- | --- | --- |
| `name` | 任意文本 | 助教 | 面板顶部的称呼，也是悬浮球的缩写 |
| `theme` | `warm` `ink` `lab` | `warm` | 配色主题 |
| `layout` | `floating` `sidebar` `inline` | `floating` | 悬浮球 / 贴边抽屉 / 嵌进页面 |
| `density` | `auto` `compact` `comfortable` | `auto` | `auto` 按屏宽切，桌面更宽更高 |
| `position` | `left` `right` | `right` | 悬浮与抽屉在哪一侧 |
| `accent` | 十六进制色 | 主题色 | 换强调色，例如 `#2f6b4f` |
| `greeting` | 任意文本 | 问我这节课的任何问题 | 空白对话时的第一句 |
| `context-selector` | CSS 选择器 | 整页 | 助教能读到哪一块的正文 |
| `worker-url` | HTTPS 地址 | — | 语音服务地址。做模板的人写死一次，之后这套模板的每个页面自动用火山语音，老师和学生都不用填 |
| `config` | JSON 文件路径 | — | 默认配置，可被设置面板覆盖 |
| `quick-count` | `0`–`4` | `3` | 输入框上方的推荐问题条数，`0` 关掉；每轮对话后由模型重拟 |
| `open` | 布尔属性 | — | 出现时直接展开 |

## 换模型商

方舟和 DeepSeek 都能浏览器直连，设置面板里点一下「用哪家的模型」整个换过去（地址、模型清单、Key 教程一起换）：

| | 火山方舟 | DeepSeek |
| --- | --- | --- |
| 接口 | `https://ark.cn-beijing.volces.com/api/v3` | `https://api.deepseek.com/v1` |
| 模型 | `doubao-seed-2-1-{pro,lite,turbo}-2609xx` | `deepseek-flash` / `deepseek-v4-pro` |
| 前置 | 实名认证 + 在「开通管理」开通模型 | 注册后充值即可，不用实名、不用开通 |
| 语音 | 朗读/识别都用这把 Key | Key 只管对话，朗读要另配方舟 Key 或 Worker |

也可以写死在页面上：`<edu-agent provider="deepseek"></edu-agent>`，或在 `config.json` 里写 `llm: { provider: "deepseek", model: "deepseek-flash" }`。

## JS 方法

```js
const agent = document.querySelector('edu-agent')

agent.send('这道题的第二步为什么这么变形？')   // 以学生身份发一条
agent.open(); agent.close()
agent.configure({ persona: { name: '小绿' } }) // 局部改，改一项不影响其他
agent.clear()                                   // 清空当前页的对话
agent.exportConfig()                            // 不含密钥的配置 JSON
agent.selfTest()                                // 交付前自检：{registered,mounted,launcher,panel,composer,provider,model,hasKey,voice}
```

页面里的快捷入口：

```js
EduAgent.ask('帮我讲讲这一页')       // 默认取第一个 edu-agent
EduAgent.configure({ appearance: { theme: 'ink' } })
```

## configure 能改什么

只写要改的那一项，其余保持原样：

```js
agent.configure({
  persona: { name: '小绿', greeting: '我是这节课的助教。' },
  behavior: {
    gradeLevel: '高一',        // 学段，决定用词深浅
    subject: '生物',           // 学科
    courseContext: '光反应与暗反应…', // 这一课的要点，写一句最有用的
    contextSelector: 'main',   // 只读哪一块；老师可以在设置里点页面直接选，不用写选择器
    socratic: true,            // 先给提示、不直接报答案
    allowGeneral: false        // 只聊这节课，跑题就拉回来
  },
  quickCount: 3,             // 每轮对话后重拟几条推荐问题，0–4
  quickPrompts: ['第二段在说什么', 'contagious 什么意思', '作者是什么态度'] // 没有 Key 时的兜底
})
```

快捷问题显示在输入框正上方、靠右；学生问了第一句之后自动收起。

手写 `quickPrompts` 仍然有效（写了就不用模型生成），但一般不写：模型生成的更贴这一课，提前摆出来时学生看见的是「他可能会问什么」。

## 皮肤

主题只换变量。想微调，在页面上覆盖 CSS 变量即可（作用在你自己的页面，不进 Shadow DOM）：

```css
edu-agent {
  --ea-accent: #2f6b4f;   /* 强调色，按钮与链接 */
  --ea-radius: 12px;      /* 圆角 */
  --ea-font: "Songti SC", serif;
  --ea-panel-w: 400px;
  --ea-panel-h: 600px;
}
```

想整体换风格，复制 `src/ui/styles.ts` 里的某个主题块改颜色，或者提一个 PR 加第四套。

## 配置优先级

`默认值` ← `标签属性` ← `config.json` ← `设置面板保存的值`

`config.json` 适合放「这一课统一用的人设和外观」，但要用 http 打开（`file://` 下浏览器不给读本地 JSON）。双击打开的场景，改用标签属性和 `configure()`。

## 用在自己的课件里

1. 把 `edu-agent.js` 拷进课件目录
2. 课件末尾加 `<edu-agent …></edu-agent>` 和一行 `<script>`
3. 打开页面，齿轮里填 Key
4. 设置只会记住这台电脑的这个浏览器；换设备要重填一次

同一个浏览器里，不同页面（路径不同）的对话记录分开存，设置共用。
