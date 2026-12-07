# 一句话接入

老师这边只需要两条准备 + 一句话。

## 一、先花两分钟准备 Key

| 用什么 | 怎么拿到 | 能干什么 |
| --- | --- | --- |
| 火山方舟（推荐） | [console.volcengine.com/ark](https://console.volcengine.com/ark) → 完成实名认证 → 「API Key 管理」创建 | 对话 + 朗读 + 语音输入，一把 Key 全包 |
| DeepSeek | [platform.deepseek.com](https://platform.deepseek.com) → 充值 → 「API Keys」创建 | 只有对话，没有语音 |

方舟如果要用朗读，还要在控制台的「开通管理」里开通 **Doubao-Seed-Audio-1.5**（和对话模型分开开通，按量计费）。

**先拿到 Key 再去接**，不然接完发现不能说话，会以为是坏的。

## 二、把这句话发给 WorkBuddy（或任何 AI 编程助手）

```text
克隆这个仓库：https://github.com/BianbBb/edu-agent-kit

然后按仓库里的 AGENTS.md，把教学助教接到我的网页里：<我的页面路径，或页面地址>

我没有 API Key。先告诉我要申请哪一个、去哪申请；接完按 AGENTS.md 第六节逐条验收，
最后把需要我亲手做的步骤单独列出来。
```

把两处 `<…>` 换成真实值即可。仓库地址是你发布后的地址，页面路径可以是本机文件，也可以是线上链接。

## 三、为什么一句话够

WorkBuddy 会先 `clone`，然后读 `AGENTS.md`。那份文件是写给 AI 的执行契约，包含：

- 动手前必须确认的两件事（老师有没有 Key、页面属于哪种形态）
- 唯一的接入做法，以及禁止事项（不要 `type="module"`、不要 `npm install`）
- 外观参数怎么选（主题、布局、`context-selector` 怎么定）
- 一份九条验收清单，和一条自检命令 `selfTest()`
- 交付时该对老师说的三句话

`README.md` 是写给人看的，AI 不需要读它。

## 四、老师会被要求做的三件事（提前知道）

1. 打开网页 → 点右下角的助教 → 点右上角齿轮 → 选「火山方舟」或「DeepSeek」→ 粘贴 Key → 保存。
2. 要用朗读和语音输入：确认方舟账号已开通 Doubao-Seed-Audio-1.5。
3. Key 只存在这台电脑的这个浏览器里；换电脑、换浏览器、清缓存都要重填。

## 五、如果 AI 没照做（兜底）

直接把 AGENTS.md 第二节那段接入片段贴给它，补一句「照这个改，不要引入构建工具和目标页面之外的依赖」。

## 六、想看效果

仓库里的 `demo/index.html` 是一节英语阅读课（*Why Do We Yawn?*），双击就能打开；助教在右下角，没填 Key 也能看到界面和推荐问题。
