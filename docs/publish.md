# 把它放到 GitHub 上（零基础版）

目标：仓库公开、有个在线演示页、老师能下载一个 zip。全程只做一次，以后改完代码点两下就更新。

## 一、先想清楚三个网址

| 用途 | 长什么样 | 谁来改 |
| --- | --- | --- |
| 仓库首页 | `https://github.com/<你的用户名>/edu-agent-kit` | 你 |
| 在线演示 | `https://bianbbb.github.io/edu-agent-kit/demo/` | 自动 |
| 下载包 | 仓库首页右侧 **Releases** 里的 `edu-agent-kit.zip` | 你每次发版时传 |

三个都没建之前，第一个要解决的是「把本机的文件夹变成 GitHub 仓库」。

## 二、上传：装一个 GitHub Desktop 最省事

你说没用过 GitHub，那就别用网页拖文件——macOS 的 Finder 默认隐藏 `.gitignore`、`.github/` 这类以点开头的文件，网页拖拽很容易漏掉，漏了 Actions 就不跑。

1. 注册账号：<https://github.com/signup>
2. 下载 GitHub Desktop：<https://desktop.github.com>，装好，用刚注册的账号登录。
3. 打开 Desktop → 菜单 **File → Add local repository…** → 选这个文件夹（`1206-智能体套件`）→ **Add**。
   它已经是一个 git 仓库（有 `.git`），会直接识别。
4. 右上角 **Publish repository**：
   - Name：`edu-agent-kit`
   - 取消勾选 **Keep this code private**（要公开才叫开源，Pages 免费版也只对公开仓库开放）
   - Publish。
5. 去 `https://github.com/<你的用户名>/edu-agent-kit` 看一眼，文件都在就成。

> 本地已经有提交历史了，Publish 之后这些提交会一起上去，不用重做。

## 三、开在线演示页

1. 仓库页 → **Settings** → 左侧 **Pages**。
2. **Build and deployment → Source** 选 **GitHub Actions**（不要选 Deploy from a branch）。
3. 回到仓库 → **Actions** 标签 → 应该有一条「发布演示页」在跑；绿了点进去能看到网址。
4. 打开 `https://<你的用户名>.github.io/edu-agent-kit/demo/` —— 这就是能发给别人看的在线课件。
   模板页同理：`…/templates/starter/`。

工作流写在 `.github/workflows/pages.yml`：它只把 `demo/`、`templates/`、`dist/` 复制到一个临时目录再发布，不会把源码和文档一起暴露成网页。以后每次 `push` 到 `main` 都会自动重发。

## 四、发第一个版本（老师下载的就是这个）

1. 仓库右侧 **Releases → Create a new release**。
2. Tag：`v0.3.0`（点 “Choose a tag” → 输入 → Create new tag）；Title 随便写，比如「第一个可用版本」。
3. 把本机的 `edu-agent-kit.zip` 拖到 **Attach binaries** 区域（这个文件在项目根目录，每次 `pnpm pack` 会重生成）。
4. **Publish release**。
5. 老师那边只需要打开 Releases 页面 → 下载 `edu-agent-kit.zip` → 解压 → 双击 `demo/index.html`。

以后每次改完：`pnpm build && pnpm pack`，Desktop 里点 **Push**，再发一个新 tag（`v0.3.1`…）。

## 五、日常改代码的循环

1. 让我在本地改（源码、文档、截图都在这个文件夹）。
2. 打开 GitHub Desktop，左下角会列出改动，填一句 Summary（比如「修朗读没声音」）→ **Commit to main**。
3. 点右上角 **Push origin**。
4. 要发版就重复第四节。

## 六、老师最省事的三条路（写进 README 也行）

| 场景 | 怎么做 | 用时 |
| --- | --- | --- |
| 只想看看效果 | 打开在线演示页，点右下角助教 | 10 秒 |
| 要把助教放自己课件里 | 下载 zip → 解压 → 把 `templates/starter/` 里的 `index.html` 和 `edu-agent.js` 拷到课件旁边 → 改标题 → 打开 | 2 分钟 |
| 想让 AI 帮自己接 | 把 `docs/agent-prompt.md` 里的提示词连同仓库地址发给 AI | 5 分钟 |

三条路都**不需要**老师懂 git、不需要装 Node、不需要跑构建。

## 七、容易踩的坑

- **仓库名会影响网址**：叫 `edu-agent-kit`，演示页就是 `…/edu-agent-kit/demo/`。改名要重开 Pages。
- **私有仓库不能免费用 Pages**：所以第二节必须取消 private。
- **附件上限**：Release 单个附件 2 GB，我们 310 KB，随便放。
- **Actions 第一次可能失败**：多半是 Settings → Pages 里 Source 还没切到 GitHub Actions。切完去 Actions 点 **Re-run all jobs**。
- **别把 Key 提交上去**：仓库里没有任何 Key；`edu-agent:keys:v1` 只存在浏览器 localStorage。真要检查，`git grep -i "sk-"` 应该是空。
