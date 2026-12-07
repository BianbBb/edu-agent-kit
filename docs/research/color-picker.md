# 颜色选择方案调研

约束：`src/` 零运行时依赖、单文件 IIFE、面板在 Shadow DOM 内、桌面与手机同一套、许可可商用。

体积口径：2026-12-07 从 jsDelivr 取当前 min 产物，`gzip -9` 实测；CSS 单列时已计入合计。当前整包 `dist/edu-agent.js` 为 26.5 KB gzip，用作增量参照。

## 结论

选 **8 个预设色块 + 自研展开面板**（色相条 + 饱和度/明度方块 + 十六进制输入 + 还原默认），约 300–390 行，预计 +2.5–3.5 KB gzip（整包 +10–13%）。

四个第三方库都能用、也都可商用，但没有一个能直接落进 Shadow DOM：全都要额外处理样式注入或弹层挂载，省下的工还不如自己写。原生 `<input type="color">` 是唯一真正零成本的备选，但它做不出「预设 + 还原默认（未设置态）」，且 iOS 会跳出系统面板。

自研在四个维度同时占优：

- **依赖与许可**：0 行第三方代码，0 条许可声明要进产物。
- **Shadow DOM**：DOM 与 CSS 同在一棵树里，没有 body 级弹层、没有 head 级样式、没有全局单实例。
- **体积**：+2.5–3.5 KB gzip，是四个库（6.7–10.2 KB）的 1/3 左右。
- **交互**：预设、未设置态、面板内展开这三件事，只有自研能同时做到；原生和四个库都要另加一层胶水。

## 一、六个方案对照

| 方案 | 体积 min / gzip | 许可 | Shadow DOM | 移动端 | 无障碍 | 活跃度（2026-12） |
| --- | --- | --- | --- | --- | --- | --- |
| 原生 `<input type="color">` | 0（平台） | 平台特性，无独立许可 | ✅ 原生可用 | ⚠️ 系统面板，不可控 | ✅ 系统级 | 跟随浏览器 |
| 自研 HSV 面板 | 300–390 行 / +2.5–3.5 KB | 本仓库 | ✅ 天然在 shadow 内 | ✅ 内联布局，无弹层 | ⚠️ 需自己写 | 自己维护 |
| Coloris | 14.3 KB / **7.4 KB**（JS 5.3 + CSS 2.1） | MIT | ⚠️ 默认挂 `body`，CSS 外链 | ✅ 声明支持触控 | ✅ 键盘 + 标签 | 活跃（2026-11，626★） |
| vanilla-picker | 18.6 KB / **6.7 KB**（CSS 打进 JS） | ISC | ❌ 样式写进 `document.head` | ⚠️ 固定 25em 宽，控件偏小 | ❌ 无 slider 角色/方向键 | 低（2025-03，222★） |
| Pickr | 23.3 KB + 主题 CSS / **10.2 KB** | MIT | ⚠️ 元素查找支持 `>>`，主题 CSS 仍需自注入 | ✅ 声明支持触控 | ✅ `role=slider/listbox` | 活跃但功能冻结（2026-11，4.5k★） |
| iro.js | 28.2 KB / **10.0 KB** | MPL-2.0 | ✅ SVG 内联样式 | ✅ 尺寸可调 | ❌ 无 ARIA / 无键盘 | 停滞（发布停在 2022-04，1.5k★） |

### 原生 `<input type="color">`

- 文档：https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/color
- 支持面：桌面 Chrome/Firefox/Safari、iOS Safari 12.2+ 均已支持（https://web-platform-dx.github.io/web-features-explorer/features/input-color/）。
- 优点：零代码、系统级无障碍、Shadow DOM 内无坑。
- 代价：UI 完全由 OS 决定（Chrome 是色相条 + 方块 + 吸管，Firefox 走原生对话框，iOS 是全屏 sheet）；只输出 `#rrggbb`，没有 alpha；空值会被归一成 `#000000`，**无法表达「跟随主题」的未设置态**。

### 自研 HSV 面板

- 只做本产品需要的三件事：色相、饱和度/明度、十六进制。没有 alpha、CMYK、取色器、主题系统、i18n。
- 无外部 CSS、无 body 级弹层、无全局实例，天然适配 Shadow DOM 与单文件构建。
- 代价：键盘与 ARIA 要自己补齐（见第三节），这是唯一真正的工作量。

### Coloris

- 仓库：https://github.com/mdbassit/Coloris ｜ 站点：https://coloris.js.org ｜ MIT
- 实测 0.26.x（npm 包是 @melloware 维护的镜像）：JS 5.3 KB + CSS 2.1 KB gzip。功能完整（预设、alpha、主题、格式切换、i18n 标签）。
- 坑：**弹层默认 append 到 `document.body`**，CSS 靠页面 `<head>` 里的 `<link>`；两者都进不了 shadow root。官方未声明 Shadow DOM 支持，社区有「shadow DOM 内不工作」的报告（https://stackoverflow.com/questions/71929214/how-do-i-implement-coloris-npm-package-as-a-custom-element）。
- 绕法：`Coloris({ parent: shadowEl, el: [input] })`，再把 `coloris.min.css` 注入同一个 shadow root。可行但属未验证组合，且全局单实例、`focusInput: true` 会在手机上直接弹键盘。

### vanilla-picker

- 仓库：https://github.com/Sphinxxxx/vanilla-picker ｜ ISC ｜ 2.12.3
- 坑（决定性）：`dist/vanilla-picker.js:1002` 把 `<style>` append 到 `document.documentElement.firstElementChild`，即 document head。弹层 DOM 虽然 append 在传入的 parent 里（`dist/vanilla-picker.js:863`），但样式跨不过 shadow 边界，面板会是裸 HTML。
- 已知 issue：#15（https://github.com/Sphinxxxx/vanilla-picker/issues/15）。CSP 版（`vanilla-picker.csp.js`）不注入样式，可手动把 `vanilla-picker.csp.css` 注入 shadow root——但要改构建与样式作用域，已不算「拿来即用」。
- 无障碍弱：没有 `role="slider"`、没有 `aria-valuenow`、没有方向键，只有 Esc 和一个 wrapper 级 `tabindex`。键盘用户基本无法选色。

### Pickr

- 仓库：https://github.com/simonwep/pickr ｜ 文档：https://simonwep.github.io/pickr/ ｜ MIT ｜ 1.10.3
- README 明确写「Shadow-dom support」，但那是**元素查找**：`el: '.entry >> .innr >> .pickr'`，或直接传 HTMLElement 给 `container`。DOM 能进 shadow root，样式仍要自己注入（主题是独立的 `dist/themes/*.min.css`，单个约 2 KB gzip）。
- 两个额外坑：`useAsButton: true` 会强制 `appendToBody: true`，弹层直接逃出 shadow root；`.pcr-app` 是 `position: fixed`，一旦面板祖先有 `transform`/`filter`（常见的滑入动画），定位基准会变成那个祖先，弹层错位。
- 无障碍最好：`role="slider"`、`role="listbox"`、多处 `aria-label`、i18n。但作者已在 README 声明功能冻结，只修安全与 bug。

### iro.js

- 仓库：https://github.com/jaames/iro.js ｜ 站点：https://iro.js.org ｜ **MPL-2.0**
- Shadow DOM 最干净：纯 SVG，颜色与尺寸走元素属性，没有外链 CSS，`parent` 传元素即可。
- 两个硬伤：① MPL-2.0 是文件级弱 copyleft，可商用但不在「MIT/Apache/BSD」预期内，打包时须保留声明、改过的 MPL 文件须公开；② 全包未找到 `aria-*` 与键盘处理，不可键盘操作。
- 发布停在 2022-04（5.5.2），仓库 2025 年只有零星提交。

## 二、能不能「几百行自己写」

**可以内联自写**
- 原生 `<input type="color">`：0 行，但功能对不上（无预设、无未设置态、UI 不可控）。
- 自研 HSV 面板：300–390 行，见第三节。

**必须引入第三方（本项目不可接受）**
- Coloris、vanilla-picker、Pickr、iro.js 都是「把 dist 文件抄进 `src/`」才能用。规则字面写的是「不许引入 npm 运行时依赖」，抄文件能绕字面，但绕不过意图：单文件 IIFE 里多一份别人的运行时代码 + 许可声明，升级与排障都归自己。
- 即使只看工程成本也不划算：四个库在 Shadow DOM 下都要额外做样式注入，Coloris/vanilla-picker 还要处理弹层逃逸；真正省下的只有颜色换算那 60 行。

**有坑清单（Shadow DOM）**

| 库 | 具体坑 | 规避成本 |
| --- | --- | --- |
| Coloris | 弹层默认 `body`；CSS 在 head；全局单实例 | 传 `parent` + 注入 CSS，未验证 |
| vanilla-picker | `<style>` 写进 head，shadow 内完全无样式 | 换 CSP 版 + 手动注入 CSS |
| Pickr | 主题 CSS 外链；`useAsButton` 强制挂 body；`position: fixed` 遇 transform 祖先错位 | 传 container + 注入主题 + 禁动画祖先 |
| iro | 无样式问题，但无键盘/ARIA | 自己包一层，等于重写交互 |

**有坑清单（移动端）**
- Coloris：`focusInput: true` 打开即聚焦十六进制框，手机直接弹键盘，遮住半个面板。
- vanilla-picker：`.layout_default` 固定 `width: 25em`，320px 屏上溢出；选择器 1em 见方，手指命中率低。
- Pickr：`position: fixed` 弹层 + 十六进制键盘，小屏上要么遮控件要么被键盘顶飞。
- 原生：iOS 是全屏 sheet，选完才回面板；`input` 事件在确认时才发，不能做实时预览。

## 三、推荐实现

### 结构

```
[8 个色块] [当前色圆点 + "自定义"] [还原默认]
                    ↓ 展开（aria-expanded）
┌──────────────────────────────┐
│ 饱和度/明度方块（aspect 1:1） │
│ 色相条（16px 高，全宽）        │
│ #C96F4A  [十六进制输入]        │
└──────────────────────────────┘
```

预设 8 色 = 三套主题色（`#C96F4A` / `#2F6B4F` / `#4CC9F0`）+ 通用色（`#D9534F` / `#E0A458` / `#3E7CB1` / `#7B5EA7` / `#4A4A4A`）；选中态另有对勾，不单靠颜色区分。

面板在文档流里展开，不做浮层：不涉及定位、z-index、overflow 裁剪、focus trap，手机键盘只是把面板往下推。桌面宽度 `min(100%, 320px)`，方块最大 180px。

### 状态与数据流

单一状态源是 HSV（`h: 0–360`，`s/v: 0–1`），不是 RGB 字符串：

- 十六进制只是 HSV 的投影；输入框失焦/回车时才反向解析。
- **灰阶陷阱**：`s=0` 或 `v=0` 时 RGB 推不出色相，`rgbToHsv` 会返回 `h=0`。若每次渲染都从 RGB 反推，用户把明度拉到 0 再拉回来，色相会跳回红色。因此拖动过程中只改 HSV，绝不回读 RGB。
- 「还原默认」= 清空自定义值（`accent: ''`），由主题变量接管；这与「设成某个颜色」是两种状态，必须分开存。

### 颜色换算（约 60–80 行）

```ts
type HSV = { h: number; s: number; v: number }; // h 0-360, s/v 0-1

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

function hsvToRgb({ h, s, v }: HSV): [number, number, number] {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  const [r, g, b] =
    h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] :
    h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [r, g, b].map(n => Math.round((n + m) * 255)) as [number, number, number];
}

function rgbToHsv(r: number, g: number, b: number): HSV {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max ? d / max : 0, v: max };
}

const toHex = ({ h, s, v }: HSV) =>
  '#' + hsvToRgb({ h, s, v }).map(n => n.toString(16).padStart(2, '0')).join('');

function fromHex(input: string, fallbackHue = 0): HSV | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(input.trim());
  if (!m) return null;
  const hex = m[1].length === 3 ? [...m[1]].map(c => c + c).join('') : m[1];
  const n = parseInt(hex, 16);
  const hsv = rgbToHsv(n >> 16, (n >> 8) & 255, n & 255);
  if (hsv.s === 0 || hsv.v === 0) hsv.h = fallbackHue; // 灰阶保留原色相
  return hsv;
}
```

### 绘制

```ts
const paint = () => {
  const { h, s, v } = state;
  sv.style.background =
    `linear-gradient(to top, #000, transparent),` +
    `linear-gradient(to right, #fff, hsl(${h} 100% 50%))`;
  svThumb.style.left = `${s * 100}%`;
  svThumb.style.top = `${(1 - v) * 100}%`;
  hueThumb.style.left = `${(h / 360) * 100}%`;
  hexInput.value = toHex(state);
  sv.setAttribute('aria-valuetext', `饱和度 ${Math.round(s * 100)}%，明度 ${Math.round(v * 100)}%`);
  hue.setAttribute('aria-valuenow', String(Math.round(h)));
  // host: 自定义元素本身
  host.style.setProperty('--ea-accent', toHex(state));
  host.style.setProperty('--ea-accent-ink', contrastInk(state)); // 见第四节
};
```

方块底色用两层渐变叠加：`to right` 的「白 → 纯色相」铺底色，`to top` 的「黑 → 透明」压暗下半部，不用 canvas。

### 指针（约 50 行）

```ts
function track(el: HTMLElement, onMove: (x: number, y: number, end: boolean) => void) {
  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    el.setPointerCapture(e.pointerId);
    const r = el.getBoundingClientRect();
    const at = (ev: PointerEvent, end: boolean) =>
      onMove(clamp01((ev.clientX - r.left) / r.width),
             clamp01((ev.clientY - r.top) / r.height), end);
    at(e, false);
    const move = (ev: PointerEvent) => at(ev, false);
    const up = (ev: PointerEvent) => {
      at(ev, true);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  });
}
```

配套 CSS：轨道 `touch-action: none; user-select: none;`，否则手机上拖动会滚页面。整个方块都是命中区，滑块只是视觉标记（12px 圆点 + 20px 透明外圈）。

### 键盘与 ARIA（约 40 行）

- 色相条：`role="slider" tabindex="0" aria-label="色相" aria-valuemin="0" aria-valuemax="359"`；左右 ±1°，Shift ±10°，Home/End 到 0/359。
- 方块：`role="slider" tabindex="0" aria-label="饱和度与明度"`；左右改 S，上下改 V，步长 1%，Shift 10%；`aria-valuetext` 同时报两个值。WAI-ARIA 没有二维 slider，这是通行折中；精确输入由十六进制框兜底。
- 十六进制框：`<input type="text" inputmode="text" maxlength="7" spellcheck="false" aria-label="十六进制颜色">`。用 `text` 而非 `number`，否则手机键盘没有 `#`；失焦或回车解析，非法值回退并标 `aria-invalid`，不要弹窗。
- 展开按钮：`aria-expanded` + `aria-controls`；展开后焦点移到色相条，Esc 收起并把焦点还给按钮。
- 色块：原生 `<button>` + `aria-pressed`，选中态同时用对勾而非只靠颜色。

### 行数预算

| 模块 | 行数 |
| --- | --- |
| 颜色换算、hex 解析、对比色 | 70–85 |
| 模板 + Shadow CSS（含展开动画） | 90–120 |
| 指针 + 键盘 | 80–100 |
| hex 输入、重置、展开/收起、焦点、持久化 | 60–85 |
| **合计** | **300–390** |

接入点：`src/ui/settings.ts:138` 目前是 `textInput('appearance.accent', ...)`，替换为「色块组 + 展开区」；CSS 写进 `src/ui/styles.ts` 的模板字符串，保持单文件产物。值仍走 `appearance.accent`，空串表示跟随主题。

### 验收清单

- 桌面鼠标拖动方块/色相条，颜色实时变，松手才写 localStorage。
- 手机 Safari/Chrome：拖动时页面不滚动，键盘弹起不遮住方块。
- 键盘：Tab 到色块可选；Tab 到色相条/方块，方向键改值，Shift 加速，Esc 收起并回到触发按钮。
- 屏幕阅读器：色相报「色相 24」，方块报「饱和度 62%，明度 80%」。
- 十六进制：输入 `#abc`、`abc`、`#AABBCC` 都接受；`#abcd`、`red` 回退且标错。
- 还原默认后 `--ea-accent` 回到主题值，且按钮置灰。
- 无第三方 `<script>`/`<link>`，构建后 `dist/edu-agent.js` 增量 < 4 KB gzip。

## 四、潜在坑

1. **iOS 原生取色器的表现**：`<input type="color">` 在 iOS 上是全屏 sheet（网格/光谱/滑块三个页签），确认后才发 `input`；不能实时预览、不能改样式、不能选 alpha。桌面 Safari 打开的是系统取色面板（可用屏幕吸管），但视觉与页面脱节。若用原生，必须额外做「未设置」状态，因为它的 value 不能为空。
2. **accent 改了，文字对比度没改**：`--ea-accent-ink` 和 `--ea-accent-soft` 要跟着算。按 WCAG 相对亮度：`L > 0.179` 用 `#1a1a1a`，否则用 `#fff`（这是白/黑对比度相等的分界点），soft 用 `color-mix(in srgb, var(--ea-accent) 12%, var(--ea-bg))`；否则浅色 accent 上白字直接不可读。
3. **灰阶丢色相**：见第三节。拖动时只维护 HSV，别从 RGB 反推。
4. **`input` 事件写盘**：`pointermove` 每帧都存 localStorage 会卡；拖动中只更新 DOM，`pointerup`/`change` 时防抖 200ms 再存。
5. **`position: fixed` 与 transform 祖先**：自研方案不做浮层即可绕开；若以后改成浮层，注意面板动画的 `transform` 会成为 fixed 子元素的包含块。
6. **`touch-action`**：漏了 `none`，手机拖动会变成滚页面，且 `pointercancel` 打断拖动。
7. **RTL**：方块的水平轴要按 `direction` 翻转，用 `inset-inline-start` 而不是 `left`。
8. **高对比度模式**：`forced-colors: active` 下渐变会失效，加一条纯色边框兜底。
9. **不要用 `offsetX/offsetY`**：祖先有 transform 时坐标会偏，统一用 `getBoundingClientRect`。

## 五、来源

- MDN `<input type="color">`：https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/color
- 支持面：https://web-platform-dx.github.io/web-features-explorer/features/input-color/
- Coloris：https://github.com/mdbassit/Coloris ｜ https://coloris.js.org
- Shadow DOM 报告：https://stackoverflow.com/questions/71929214/how-do-i-implement-coloris-npm-package-as-a-custom-element
- vanilla-picker：https://github.com/Sphinxxxx/vanilla-picker ｜ issue #15：https://github.com/Sphinxxxx/vanilla-picker/issues/15
- Pickr：https://github.com/simonwep/pickr ｜ https://simonwep.github.io/pickr/
- iro.js：https://github.com/jaames/iro.js ｜ https://iro.js.org
- 许可与活跃度：各仓库 `LICENSE` 与 GitHub API（stars / pushed_at，2026-12-07 读取）；版本与体积取自 npm registry 与 jsDelivr 当前 min 产物。
