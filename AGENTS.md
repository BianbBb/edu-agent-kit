# edu-agent-kit

教学网页用的 AI 智能体套件。产物是一个自定义元素 `<edu-agent>`：拷一个文件夹、加一行 script，页面上就有助教；外观走 CSS 变量与 `theme` / `layout` 属性。

## 约定

- **不改宿主页面的全局样式**：所有 UI 在 Shadow DOM 内，只通过 CSS 自定义属性向外暴露（`--ea-accent` 等）。
- **零运行时依赖**：`src/` 不允许引入第三方包；构建产物是单个 IIFE 文件，老师双击 `index.html`（file://）也能跑。
- **老师不跑构建**：仓库提交 `dist/`，`pnpm pack` 生成可下载 zip。源码改动只面向开发者。
- **密钥只存 localStorage**：不写进 `config.json`、不打日志、不发往除模型服务与自建 Worker 以外的地址。
- **文字能直连就不代理**：方舟 LLM 走浏览器直连；火山 ASR/TTS 必须经 `server/worker`。

## 目录

| 路径 | 职责 |
| --- | --- |
| `src/index.ts` | 注册元素、暴露 `window.EduAgent` |
| `src/element.ts` | 自定义元素、布局与渲染、公开方法 |
| `src/config.ts` | 配置结构、默认值、localStorage、导入导出 |
| `src/ark.ts` | 方舟 SSE 流式客户端 |
| `src/prompt.ts` | 系统提示词构建（人设/学段/苏格拉底式） |
| `src/markdown.ts` | 安全的极简 Markdown 渲染 |
| `src/voice/` | 录音、ASR、TTS（浏览器 / 火山双路） |
| `src/ui/` | 样式字符串、图标、设置面板 |
| `server/worker/` | 火山 ASR/TTS 与方舟透传的 Cloudflare Worker |
| `demo/` | 可直接打开的演示课件 |
| `docs/` | 接入、配置、皮肤、FAQ |

细节见 `SPEC.md`（接口与行为规格）、`docs/`。
