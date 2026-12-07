export const CSS = `
:host { all: initial; }
:host([data-mode="float"]) .wrap,
:host([data-mode="side"]) .wrap {
  position: fixed; inset: 0; z-index: 2147483000; pointer-events: none;
}
:host([data-mode="inline"]) .wrap {
  position: relative; display: block; width: 100%; max-width: 760px; margin: 32px auto; padding: 0 24px;
}

.wrap {
  --ea-bg: #FBF7EF;
  --ea-surface: #FFFFFF;
  --ea-input: #FFFFFF;
  --ea-text: #2B241C;
  --ea-muted: #8A7E6E;
  --ea-line: #E8DECB;
  --ea-hover: rgba(43, 36, 28, 0.06);
  --ea-accent: #C96F4A;
  --ea-accent-ink: #FFFFFF;
  --ea-accent-soft: #F7E7DD;
  --ea-user: #F3E4D8;
  --ea-user-text: #33271E;
  --ea-radius: 18px;
  --ea-panel-w: 380px;
  --ea-panel-h: 560px;
  --ea-font: -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
  --ea-shadow: 0 18px 48px -12px rgba(60, 44, 24, 0.28), 0 2px 6px rgba(60, 44, 24, 0.08);
  font-family: var(--ea-font);
  color: var(--ea-text);
  -webkit-font-smoothing: antialiased;
}
.wrap[data-theme="ink"] {
  --ea-bg: #F7F5EC; --ea-surface: #FFFFFF; --ea-input: #FFFFFF;
  --ea-text: #1E2A23; --ea-muted: #6F7A6F; --ea-line: #DDDBCB;
  --ea-hover: rgba(30, 42, 35, 0.06); --ea-accent: #2F6B4F; --ea-accent-soft: #E3EDE5;
  --ea-user: #E6EDE6; --ea-user-text: #1D2A22;
  --ea-shadow: 0 18px 48px -12px rgba(30, 50, 38, 0.24), 0 2px 6px rgba(30, 50, 38, 0.06);
}
.wrap[data-theme="lab"] {
  --ea-bg: #101A2B; --ea-surface: #16223A; --ea-input: #131E31;
  --ea-text: #E7EEF9; --ea-muted: #8FA0BA; --ea-line: #24334D;
  --ea-hover: rgba(231, 238, 249, 0.07); --ea-accent: #4CC9F0; --ea-accent-ink: #062033;
  --ea-accent-soft: #16324A; --ea-user: #1B3A55; --ea-user-text: #EAF4FF;
  --ea-shadow: 0 18px 48px -12px rgba(0, 0, 0, 0.55), 0 2px 6px rgba(0, 0, 0, 0.3);
}
.wrap[data-density="comfortable"] { --ea-panel-w: 420px; --ea-panel-h: 640px; }
.wrap[data-density="compact"] { --ea-panel-w: 360px; --ea-panel-h: 520px; }

.launcher {
  position: absolute; bottom: 22px; right: 22px; width: 54px; height: 54px;
  border-radius: 18px; border: 0; cursor: pointer; pointer-events: auto;
  background: var(--ea-accent); color: var(--ea-accent-ink);
  display: grid; place-items: center;
  box-shadow: var(--ea-shadow);
  transition: transform .18s ease, box-shadow .18s ease;
}
.wrap[data-pos="left"] .launcher { right: auto; left: 22px; }
.launcher:hover { transform: translateY(-2px); }
.launcher:active { transform: translateY(0) scale(.96); }
.launcher svg { width: 26px; height: 26px; }
.launcher .badge {
  position: absolute; top: -3px; right: -3px; width: 11px; height: 11px; border-radius: 50%;
  background: #E0483D; border: 2px solid var(--ea-bg);
}

.panel {
  position: absolute; pointer-events: auto; display: flex; flex-direction: column;
  background: var(--ea-bg); border: 1px solid var(--ea-line);
  border-radius: var(--ea-radius); box-shadow: var(--ea-shadow);
  width: var(--ea-panel-w); height: var(--ea-panel-h); max-height: calc(100dvh - 110px);
  overflow: hidden; opacity: 0; visibility: hidden;
  transform: translateY(10px) scale(.98); transform-origin: bottom right;
  transition: opacity .18s ease, transform .18s ease, visibility .18s;
}
.wrap[data-open="true"] .panel { opacity: 1; visibility: visible; transform: none; }
.wrap[data-mode="float"][data-open="true"] .launcher,
.wrap[data-mode="side"][data-open="true"] .launcher { opacity: 0; pointer-events: none; }
.wrap[data-mode="float"] .panel { bottom: 88px; right: 22px; }
.wrap[data-pos="left"][data-mode="float"] .panel { right: auto; left: 22px; transform-origin: bottom left; }
.wrap[data-mode="inline"] .panel {
  position: relative; opacity: 1; visibility: visible; transform: none;
  width: 100%; height: var(--ea-panel-h); max-width: 100%;
}

/* sidebar：贴右侧，收起时只留一条窄标签 */
.wrap[data-mode="side"] .launcher {
  top: 50%; bottom: auto; right: 0; width: 40px; height: 92px;
  border-radius: 14px 0 0 14px; transform: translateY(-50%);
}
.wrap[data-pos="left"][data-mode="side"] .launcher {
  right: auto; left: 0; border-radius: 0 14px 14px 0;
}
.wrap[data-mode="side"] .launcher:hover { transform: translateY(-50%) translateX(-2px); }
.wrap[data-mode="side"] .panel {
  top: 0; right: 0; bottom: 0; height: 100%; border-radius: 16px 0 0 16px;
  transform: translateX(12px); transform-origin: right center; border-right: 0;
}
.wrap[data-pos="left"][data-mode="side"] .panel {
  right: auto; left: 0; border-radius: 0 16px 16px 0; border-left: 0;
  transform: translateX(-12px); transform-origin: left center;
}
.wrap[data-mode="side"] .panel { max-height: 100%; }

/* 内嵌：没有悬浮球，面板就是页面里的一个块 */
.wrap[data-mode="inline"] .launcher { display: none; }
.wrap[data-mode="inline"] .panel { box-shadow: none; }

.head {
  display: flex; align-items: center; gap: 10px;
  padding: 12px 10px 12px 14px; border-bottom: 1px solid var(--ea-line);
  flex: 0 0 auto; background: var(--ea-bg);
}
.avatar {
  width: 32px; height: 32px; border-radius: 11px; flex: 0 0 auto;
  display: grid; place-items: center; background: var(--ea-accent); color: var(--ea-accent-ink);
  font-size: 15px; font-weight: 650; background-size: cover; background-position: center;
}
.who { flex: 1; min-width: 0; }
.who b { display: block; font-size: 14.5px; font-weight: 650; letter-spacing: .01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.state { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--ea-muted); margin-top: 2px; }
.dot { width: 5px; height: 5px; border-radius: 50%; background: var(--ea-muted); }
.state[data-busy="true"] .dot { background: var(--ea-accent); animation: ea-pulse 1.1s ease-in-out infinite; }
.icon {
  width: 34px; height: 34px; border-radius: 10px; border: 0; background: transparent;
  color: var(--ea-muted); display: grid; place-items: center; cursor: pointer; flex: 0 0 auto;
  transition: background .15s, color .15s;
}
.icon:hover { background: var(--ea-hover); color: var(--ea-text); }
.icon svg { width: 18px; height: 18px; }

.log {
  flex: 1 1 auto; overflow-y: auto; overscroll-behavior: contain;
  padding: 18px 16px 6px; scrollbar-width: thin;
}
.log::-webkit-scrollbar { width: 6px; }
.log::-webkit-scrollbar-thumb { background: var(--ea-line); border-radius: 3px; }

.empty { padding: 6px 2px; }
.empty p { margin: 0; font-size: 15px; line-height: 1.6; color: var(--ea-text); }
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.chip {
  border: 1px solid var(--ea-line); background: var(--ea-surface); color: var(--ea-text);
  border-radius: 999px; padding: 7px 12px; font-size: 13px; cursor: pointer; font-family: inherit;
  transition: border-color .15s, background .15s;
}
.chip:hover { border-color: var(--ea-accent); background: var(--ea-accent-soft); }

.msg { display: flex; flex-direction: column; margin-bottom: 18px; }
.msg.user { align-items: flex-end; }
.msg .bubble { max-width: 88%; font-size: 15px; line-height: 1.66; word-break: break-word; }
.msg.user .bubble {
  background: var(--ea-user); color: var(--ea-user-text);
  padding: 9px 13px; border-radius: 16px 16px 4px 16px; white-space: pre-wrap; line-height: 1.55;
}
.msg.bot .bubble { max-width: 100%; padding-left: 1px; }
.msg.bot .bubble > :first-child { margin-top: 0; }
.msg.bot .bubble > :last-child { margin-bottom: 0; }
.bubble p { margin: 0 0 10px; }
.bubble ul, .bubble ol { margin: 0 0 10px; padding-left: 21px; }
.bubble li { margin: 3px 0; }
.bubble .md-h { font-weight: 650; margin: 14px 0 6px; }
.bubble blockquote {
  margin: 0 0 10px; padding: 2px 0 2px 12px; color: var(--ea-muted);
  border-left: 2px solid var(--ea-line);
}
.bubble code {
  font-family: "SF Mono", ui-monospace, Menlo, monospace; font-size: .88em;
  background: var(--ea-hover); padding: 1.5px 5px; border-radius: 5px;
}
.bubble .md-pre {
  position: relative; margin: 0 0 10px; padding: 12px 12px; overflow-x: auto;
  background: var(--ea-surface); border: 1px solid var(--ea-line); border-radius: 10px;
  font-size: 12.5px; line-height: 1.55;
}
.bubble .md-pre code { background: transparent; padding: 0; font-size: inherit; }
.md-lang { position: absolute; top: 6px; right: 10px; font-size: 10.5px; color: var(--ea-muted); }
.bubble a { color: var(--ea-accent); text-underline-offset: 2px; }
.bubble strong { font-weight: 650; }
.cursor {
  display: inline-block; width: 7px; height: 15px; margin-left: 2px;
  background: var(--ea-accent); vertical-align: -2px; border-radius: 1px;
  animation: ea-blink 1s steps(1, end) infinite;
}
.acts { display: flex; gap: 2px; margin-top: 3px; opacity: 0; transition: opacity .15s; }
.msg:hover .acts, .msg:focus-within .acts { opacity: 1; }
@media (hover: none) { .acts { opacity: .7; } }
.acts button {
  height: 26px; padding: 0 7px; border-radius: 7px; border: 0; background: transparent;
  color: var(--ea-muted); font-size: 12px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;
  font-family: inherit;
}
.acts button:hover { background: var(--ea-hover); color: var(--ea-text); }
.acts svg { width: 14px; height: 14px; }
.msg.error .bubble { color: #C0402A; }
.msg[data-stopped="true"] .acts .retry { display: inline-flex; }

.jump {
  position: absolute; left: 50%; transform: translateX(-50%); bottom: 96px;
  border: 1px solid var(--ea-line); background: var(--ea-surface); color: var(--ea-text);
  border-radius: 999px; height: 30px; padding: 0 12px; font-size: 12px; cursor: pointer;
  box-shadow: 0 4px 12px rgba(0,0,0,.12); display: none; align-items: center; gap: 4px; z-index: 3;
}
.jump[data-show="true"] { display: inline-flex; }

.composer { flex: 0 0 auto; padding: 10px 12px 12px; border-top: 1px solid var(--ea-line); background: var(--ea-bg); }
.recbar {
  display: flex; align-items: center; gap: 10px; margin-bottom: 8px;
  background: var(--ea-accent-soft); border-radius: 12px; padding: 8px 10px;
}
.recbar[hidden] { display: none; }
.wave { display: flex; align-items: center; gap: 2px; height: 18px; flex: 1; }
.wave i { width: 3px; border-radius: 2px; background: var(--ea-accent); height: 20%; transition: height .08s linear; }
.rec-time { font-size: 12px; color: var(--ea-text); font-variant-numeric: tabular-nums; min-width: 36px; }
.rec-hint { font-size: 12px; color: var(--ea-muted); }

.box {
  display: flex; align-items: flex-end; gap: 4px;
  background: var(--ea-input); border: 1px solid var(--ea-line); border-radius: 18px;
  padding: 5px 5px 5px 12px; transition: border-color .15s;
}
.box:focus-within { border-color: var(--ea-accent); }
textarea {
  flex: 1 1 auto; border: 0; outline: 0; background: transparent; resize: none; color: inherit;
  font: inherit; font-size: 15px; line-height: 1.45; padding: 6px 0; max-height: 132px; min-height: 22px;
}
textarea::placeholder { color: var(--ea-muted); }
.send { background: var(--ea-accent); color: var(--ea-accent-ink); border-radius: 13px; width: 36px; height: 36px; }
.send:hover { background: var(--ea-accent); filter: brightness(1.05); color: var(--ea-accent-ink); }
.send[disabled] { opacity: .38; cursor: default; }
.send svg { width: 18px; height: 18px; }
.mic[data-recording="true"] { color: #E0483D; background: rgba(224, 72, 61, .12); }
.mic[disabled] { opacity: .35; }

.foot { text-align: center; font-size: 11px; color: var(--ea-muted); padding-top: 8px; opacity: .85; }
.foot[hidden] { display: none; }

.toast {
  position: absolute; left: 50%; bottom: 92px; transform: translateX(-50%) translateY(6px);
  background: #221F1A; color: #FFF; font-size: 12.5px; line-height: 1.45;
  padding: 8px 13px; border-radius: 10px; max-width: 84%; text-align: center;
  opacity: 0; pointer-events: none; transition: opacity .18s, transform .18s; z-index: 9;
}
.toast[data-show="true"] { opacity: 1; transform: translateX(-50%) translateY(0); }

.sheet {
  position: absolute; inset: 0; background: var(--ea-bg); z-index: 5;
  display: flex; flex-direction: column;
}
.sheet[hidden] { display: none; }
.sheet-head {
  display: flex; align-items: center; gap: 6px; padding: 10px 10px 10px 6px;
  border-bottom: 1px solid var(--ea-line); flex: 0 0 auto;
}
.sheet-head b { font-size: 14.5px; font-weight: 650; }
.sheet-body { flex: 1; overflow-y: auto; padding: 14px 16px 20px; }
.sheet-foot { padding: 10px 14px 14px; border-top: 1px solid var(--ea-line); display: flex; gap: 8px; }
.btn {
  flex: 1; height: 38px; border-radius: 11px; border: 1px solid var(--ea-line);
  background: var(--ea-surface); color: var(--ea-text); font-size: 14px; font-family: inherit; cursor: pointer;
}
.btn:hover { border-color: var(--ea-accent); }
.btn.primary { background: var(--ea-accent); border-color: var(--ea-accent); color: var(--ea-accent-ink); font-weight: 600; }
.btn.ghost { flex: 0 0 auto; padding: 0 12px; color: var(--ea-muted); }
.tabs { display: flex; gap: 2px; padding: 0 16px; border-bottom: 1px solid var(--ea-line); flex: 0 0 auto; }
.tab {
  padding: 11px 8px 9px; font-size: 13.5px; color: var(--ea-muted); background: none; border: 0;
  border-bottom: 2px solid transparent; cursor: pointer; font-family: inherit; margin-bottom: -1px;
}
.tab[aria-selected="true"] { color: var(--ea-text); border-bottom-color: var(--ea-accent); font-weight: 600; }
.field { margin-bottom: 15px; }
.field > label { display: block; font-size: 12px; color: var(--ea-muted); margin-bottom: 5px; letter-spacing: .02em; }
.field input, .field select, .field textarea {
  width: 100%; box-sizing: border-box; background: var(--ea-input); color: var(--ea-text);
  border: 1px solid var(--ea-line); border-radius: 10px; font-family: inherit; font-size: 14px;
  height: 38px; padding: 0 10px; outline: 0;
}
.field textarea { height: auto; min-height: 76px; padding: 8px 10px; line-height: 1.55; resize: vertical; }
.field input:focus, .field select:focus, .field textarea:focus { border-color: var(--ea-accent); }
.field .row { display: flex; gap: 8px; }
.field .row > * { flex: 1; min-width: 0; }
.hint { font-size: 11.5px; color: var(--ea-muted); line-height: 1.5; margin-top: 5px; }
.hint.warn { color: #B4732A; }
.switch { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 9px 0; }
.switch span { font-size: 13.5px; }
.switch small { display: block; color: var(--ea-muted); font-size: 11.5px; margin-top: 2px; }
.toggle {
  flex: 0 0 auto; width: 40px; height: 24px; border-radius: 999px; background: var(--ea-line);
  border: 0; position: relative; cursor: pointer; transition: background .15s;
}
.toggle::after {
  content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%;
  background: #FFF; transition: transform .15s;
}
.toggle[aria-checked="true"] { background: var(--ea-accent); }
.toggle[aria-checked="true"]::after { transform: translateX(16px); }
.testline { display: flex; align-items: center; gap: 8px; margin-top: -6px; margin-bottom: 12px; }
.testline .result { font-size: 12px; color: var(--ea-muted); }
.testline .result.ok { color: #2E7D57; }
.testline .result.bad { color: #C0402A; }
.testline .btn { flex: 0 0 auto; height: 30px; padding: 0 10px; font-size: 12.5px; }

@media (max-width: 767px) {
  .wrap { --ea-panel-w: 100vw; --ea-panel-h: 100dvh; }
  .wrap[data-mode="float"] .panel,
  .wrap[data-mode="side"] .panel {
    inset: 0; width: 100vw; height: 100dvh; border-radius: 0; border: 0;
    bottom: 0; right: 0; transform: translateY(14px);
  }
  .wrap[data-mode="inline"] .panel { height: 70vh; min-height: 420px; }
  .launcher { bottom: 16px; right: 16px; }
  .msg .bubble { font-size: 15.5px; }
  .acts { opacity: .55; }
  .log { padding: 16px 14px 4px; }
}
@media (prefers-reduced-motion: reduce) {
  .wrap * { transition: none !important; animation: none !important; }
}
@keyframes ea-blink { 0%, 49% { opacity: 1 } 50%, 100% { opacity: 0 } }
@keyframes ea-pulse { 0%, 100% { opacity: .35 } 50% { opacity: 1 } }
`
