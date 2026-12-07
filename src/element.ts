import type { AgentConfig, Density, Message } from './types'
import {
  CHAT_KEY,
  defaultConfig,
  loadStoredConfig,
  loadStoredKeys,
  merge,
  saveStoredConfig,
  stripSecrets,
} from './config'
import { chatOnce, streamChat } from './ark'
import { buildTurns, readPageContext } from './prompt'
import { escapeHtml, renderMarkdown } from './markdown'
import { CSS } from './ui/styles'
import { defaultAvatar, icons } from './ui/icons'
import { createSettings, type SettingsHandle } from './ui/settings'
import { Recorder } from './voice/recorder'
import { BrowserASR, browserAsrAvailable, transcribeVolc } from './voice/asr'
import { transcribeArk } from './voice/ark'
import { voiceEngine } from './config'
import { Speaker } from './voice/tts'

const uid = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

const TEMPLATE = `
<div class="wrap" data-theme="warm" data-mode="float" data-pos="right" data-density="compact" data-open="false">
  <button class="launcher" data-act="launcher" aria-label="打开助教">
    ${icons.chat}
    <span class="badge" hidden></span>
  </button>
  <section class="panel" role="dialog" aria-label="助教">
    <header class="head">
      <div class="avatar"></div>
      <div class="who">
        <b></b>
        <span class="state" data-busy="false"><i class="dot"></i><span class="state-text"></span></span>
      </div>
      <button class="icon" data-act="settings" aria-label="设置">${icons.gear}</button>
      <button class="icon" data-act="close" aria-label="收起">${icons.close}</button>
    </header>
    <div class="log" role="log" aria-live="polite"></div>
    <button class="jump" data-act="jump" hidden>回到底部</button>
    <div class="quickbar" hidden></div>
    <div class="composer">
      <div class="recbar" hidden>
        <span class="rec-time">0.0s</span>
        <div class="wave"></div>
        <span class="rec-hint">点完成转文字</span>
        <button class="btn ghost" data-act="rec-cancel">取消</button>
        <button class="btn" data-act="rec-stop">完成</button>
      </div>
      <div class="box">
        <textarea rows="1" placeholder="" aria-label="输入问题"></textarea>
        <button class="icon mic" data-act="mic" aria-label="语音输入">${icons.mic}</button>
        <button class="icon send" data-act="send" aria-label="发送">${icons.send}</button>
      </div>
      <div class="foot" hidden></div>
    </div>
    <div class="toast" role="status"></div>
    <div class="sheet" hidden></div>
  </section>
</div>`

export class EduAgentElement extends HTMLElement {
  static get observedAttributes(): string[] {
    return [
      'layout',
      'theme',
      'density',
      'position',
      'accent',
      'provider',
      'name',
      'greeting',
      'context-selector',
      'worker-url',
      'config',
      'open',
    ]
  }

  private cfg: AgentConfig = defaultConfig()
  private messages: Message[] = []
  private controller: AbortController | null = null
  private streamingId: string | null = null
  private speaker!: Speaker
  private settings!: SettingsHandle
  private recorder = new Recorder()
  private asr = new BrowserASR()
  private recState: 'idle' | 'recording' | 'transcribing' = 'idle'
  private recTimer = 0
  private rafId = 0
  private nearBottom = true
  private mounted = false
  private speakingId: string | null = null
  private toastTimer = 0
  private quickItems: string[] = []
  private quickToken = 0

  private wrap!: HTMLElement
  private panel!: HTMLElement
  private log!: HTMLElement
  private input!: HTMLTextAreaElement
  private sendBtn!: HTMLButtonElement
  private micBtn!: HTMLButtonElement
  private jumpBtn!: HTMLButtonElement
  private recbar!: HTMLElement
  private recTime!: HTMLElement
  private wave!: HTMLElement
  private toastEl!: HTMLElement
  private foot!: HTMLElement
  private state!: HTMLElement
  private stateText!: HTMLElement
  private nameEl!: HTMLElement
  private avatarEl!: HTMLElement
  private quickEl!: HTMLElement

  connectedCallback(): void {
    if (this.mounted) return
    this.mounted = true

    const shadow = this.attachShadow({ mode: 'open' })
    shadow.innerHTML = `<style>${CSS}</style>${TEMPLATE}`

    this.wrap = shadow.querySelector('.wrap') as HTMLElement
    this.panel = shadow.querySelector('.panel') as HTMLElement
    this.log = shadow.querySelector('.log') as HTMLElement
    this.input = shadow.querySelector('textarea') as HTMLTextAreaElement
    this.sendBtn = shadow.querySelector('[data-act="send"]') as HTMLButtonElement
    this.micBtn = shadow.querySelector('[data-act="mic"]') as HTMLButtonElement
    this.jumpBtn = shadow.querySelector('.jump') as HTMLButtonElement
    this.recbar = shadow.querySelector('.recbar') as HTMLElement
    this.recTime = shadow.querySelector('.rec-time') as HTMLElement
    this.wave = shadow.querySelector('.wave') as HTMLElement
    this.toastEl = shadow.querySelector('.toast') as HTMLElement
    this.foot = shadow.querySelector('.foot') as HTMLElement
    this.state = shadow.querySelector('.state') as HTMLElement
    this.stateText = shadow.querySelector('.state-text') as HTMLElement
    this.nameEl = shadow.querySelector('.who b') as HTMLElement
    this.avatarEl = shadow.querySelector('.avatar') as HTMLElement
    this.quickEl = shadow.querySelector('.quickbar') as HTMLElement

    for (let i = 0; i < 14; i++) this.wave.append(document.createElement('i'))

    this.speaker = new Speaker(() => this.cfg)
    this.speaker.onstate = () => this.updateStatus()
    this.speaker.onerror = (message) => this.toast(message)

    this.settings = createSettings({
      sheet: shadow.querySelector('.sheet') as HTMLElement,
      getConfig: () => this.cfg,
      onSave: (cfg) => {
        this.cfg = cfg
        saveStoredConfig(cfg)
        this.updateChrome()
        this.renderLog()
        this.resetQuick()
      },
      onPreview: (cfg) => {
        this.cfg = cfg
        this.updateChrome()
        this.renderQuick()
      },
      onRestore: (cfg) => {
        this.cfg = cfg
        this.updateChrome()
        this.renderLog()
      },
      onToast: (message) => this.toast(message),
      onClearChat: () => this.clearAll(),
      onSpeak: (text) => {
        void this.speaker.speak(text)
      },
    })

    shadow.addEventListener('click', (event) => this.onClick(event))
    this.input.addEventListener('input', () => this.resizeInput())
    this.input.addEventListener('keydown', (event) => this.onKeydown(event))
    this.log.addEventListener('scroll', () => this.onScroll())
    this.panel.addEventListener('click', (event) => {
      if (event.target === this.panel) event.stopPropagation()
    })
    this.recorder.onlevel = (level) => this.paintWave(level)
    this.recorder.onlimit = () => this.stopRecording()
    window.addEventListener('resize', () => {
      this.updateChrome()
    })

    this.initConfig()
    this.restoreChat()
    this.updateChrome()
    this.renderLog()
    this.resetQuick()
    if (this.cfg.appearance.layout === 'inline' || this.hasAttribute('open')) this.open()
  }

  disconnectedCallback(): void {
    this.controller?.abort()
    this.speaker?.stop()
    this.recorder.cancel()
    this.asr.stop()
    window.clearInterval(this.recTimer)
  }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (!this.mounted) return
    if (name === 'config') {
      void this.loadConfigFile()
      return
    }
    if (name === 'open') {
      if (value === null) this.close()
      else this.open()
      return
    }
    this.applyAttributes()
    this.updateChrome()
  }

  /* ---------- 公开方法 ---------- */

  open(): void {
    this.wrap.dataset.open = 'true'
    this.scrollToBottom()
    setTimeout(() => this.input.focus({ preventScroll: true }), 80)
  }

  close(): void {
    this.wrap.dataset.open = 'false'
    this.speaker.stop()
    this.speakingId = null
  }

  async send(text?: string): Promise<void> {
    const content = (text ?? this.input.value).trim()
    if (!content || this.streamingId) return
    if (!this.cfg.llm.apiKey) {
      this.toast('先在设置里填模型 API Key')
      this.settings.open()
      return
    }

    this.speaker.stop()
    this.speakingId = null
    const user: Message = { id: uid(), role: 'user', content, status: 'done', at: Date.now() }
    const bot: Message = { id: uid(), role: 'assistant', content: '', status: 'streaming', at: Date.now() }
    this.messages.push(user, bot)
    this.input.value = ''
    this.resizeInput()
    this.renderLog()
    this.scrollToBottom()
    await this.run(bot)
  }

  clear(): void {
    this.clearAll()
  }

  /** 只改这一次页面里的配置，不写入 localStorage —— 课件代码不该覆盖老师的本机设置。 */
  configure(patch: unknown): void {
    this.cfg = merge(this.cfg, patch)
    this.updateChrome()
    this.renderLog()
  }

  exportConfig(): string {
    return JSON.stringify(stripSecrets(this.cfg), null, 2)
  }

  /**
   * 交付前自检：让 AI 或老师用一条命令判断接得对不对。
   * 全部为 true 才说明组件真的挂上了。
   */
  selfTest(): Record<string, string | boolean> {
    const root = this.shadowRoot
    return {
      registered: customElements.get('edu-agent') === EduAgentElement,
      mounted: this.isConnected,
      launcher: Boolean(root?.querySelector('.launcher')),
      panel: Boolean(root?.querySelector('.panel')),
      composer: Boolean(root?.querySelector('textarea')),
      provider: this.cfg.llm.provider,
      model: this.cfg.llm.model,
      hasKey: Boolean(this.cfg.llm.apiKey),
      voice: voiceEngine(this.cfg),
    }
  }

  /* ---------- 配置 ---------- */

  private initConfig(): void {
    this.cfg = defaultConfig()
    this.applyAttributes()
    this.cfg = this.withLocal(this.cfg)
    void this.loadConfigFile()
  }

  /** 本机保存的连接设置 + 本页保存的设置，覆盖到 cfg 上 */
  private withLocal(cfg: AgentConfig): AgentConfig {
    let next = cfg
    const keys = loadStoredKeys()
    if (keys) next = merge(next, keys)
    const page = loadStoredConfig()
    if (page) next = merge(next, page)
    return next
  }

  private async loadConfigFile(): Promise<void> {
    const src = this.getAttribute('config')
    if (!src) return
    try {
      const res = await fetch(src)
      if (!res.ok) return
      const data = (await res.json()) as Record<string, any>
      // 配置文件不发密钥：密钥只能从设置面板写入这台浏览器
      if (data?.llm) delete data.llm.apiKey
      if (data?.voice) delete data.voice.apiKey
      const base = defaultConfig()
      const savedAttr = { layout: this.getAttribute('layout'), theme: this.getAttribute('theme') }
      const merged = merge(base, data)
      if (savedAttr.layout) merged.appearance.layout = savedAttr.layout as AgentConfig['appearance']['layout']
      if (savedAttr.theme) merged.appearance.theme = savedAttr.theme as AgentConfig['appearance']['theme']
      this.cfg = this.withLocal(merged)
      this.applyAttributes()
      this.updateChrome()
      this.renderLog()
    } catch {
      /* file:// 打不开本地 json，退回默认配置 */
    }
  }

  private applyAttributes(): void {
    const map: Record<string, string | null> = {
      layout: this.getAttribute('layout'),
      theme: this.getAttribute('theme'),
      density: this.getAttribute('density'),
      position: this.getAttribute('position'),
      accent: this.getAttribute('accent'),
      name: this.getAttribute('name'),
    }
    const patch: Record<string, unknown> = {}
    if (map.layout) patch.layout = map.layout
    if (map.theme) patch.theme = map.theme
    if (map.density) patch.density = map.density
    if (map.position) patch.position = map.position
    if (map.accent !== null) patch.accent = map.accent
    if (map.name) this.cfg.persona.name = map.name
    const greeting = this.getAttribute('greeting')
    if (greeting) this.cfg.persona.greeting = greeting
    const contextSelector = this.getAttribute('context-selector')
    if (contextSelector !== null) this.cfg.behavior.contextSelector = contextSelector
    // 换模型商：地址和默认模型一起切过去，已有的同家模型保留
    const provider = this.getAttribute('provider')
    if (provider === 'ark' || provider === 'deepseek') {
      const sameFamily = this.cfg.llm.model.startsWith(provider === 'deepseek' ? 'deepseek-' : 'doubao-')
      this.cfg.llm.provider = provider
      this.cfg.llm.baseUrl =
        provider === 'deepseek' ? 'https://api.deepseek.com/v1' : 'https://ark.cn-beijing.volces.com/api/v3'
      if (!sameFamily) this.cfg.llm.model = provider === 'deepseek' ? 'deepseek-flash' : 'doubao-seed-2-1-lite-260915'
    }
    // 做网页的人把语音服务地址写死在标签上，老师和学生都不用管这一项
    const workerUrl = this.getAttribute('worker-url')
    if (workerUrl) this.cfg.voice.workerUrl = workerUrl.replace(/\/+$/, '')
    if (Object.keys(patch).length) this.cfg = merge(this.cfg, { appearance: patch })
  }

  private updateChrome(): void {
    const a = this.cfg.appearance
    this.wrap.dataset.theme = a.theme
    this.wrap.dataset.mode = a.layout === 'floating' ? 'float' : a.layout === 'sidebar' ? 'side' : 'inline'
    this.setAttribute('data-mode', a.layout === 'floating' ? 'float' : a.layout === 'sidebar' ? 'side' : 'inline')
    this.wrap.dataset.pos = a.position
    this.wrap.dataset.density = this.effectiveDensity()
    if (a.accent && /^#[0-9a-f]{3,8}$/i.test(a.accent)) {
      this.wrap.style.setProperty('--ea-accent', a.accent)
    } else {
      this.wrap.style.removeProperty('--ea-accent')
    }
    if (a.layout === 'inline') this.wrap.dataset.open = 'true'

    this.nameEl.textContent = this.cfg.persona.name || '助教'
    this.avatarEl.textContent = ''
    this.avatarEl.style.backgroundImage = `url("${this.cfg.persona.avatar || defaultAvatar}")`
    this.input.placeholder = this.cfg.persona.placeholder
    this.foot.hidden = Boolean(this.cfg.llm.apiKey)
    this.foot.textContent = '未配置模型密钥 · 点右上角设置'
    this.updateStatus()
  }

  private effectiveDensity(): Density {
    if (this.cfg.appearance.density !== 'auto') return this.cfg.appearance.density
    return window.innerWidth >= 1440 ? 'comfortable' : 'compact'
  }

  /* ---------- 对话 ---------- */

  private chatKey(): string {
    return `${CHAT_KEY}:${location.pathname}`
  }

  private restoreChat(): void {
    try {
      const raw = localStorage.getItem(this.chatKey())
      if (!raw) return
      const parsed = JSON.parse(raw) as Message[]
      if (!Array.isArray(parsed)) return
      this.messages = parsed
        .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
        .map((m) => ({ ...m, status: m.status === 'error' || m.status === 'streaming' ? 'done' : m.status }))
    } catch {
      /* ignore */
    }
  }

  private persist(): void {
    try {
      const keep = this.messages.filter((m) => m.status !== 'streaming').slice(-40)
      localStorage.setItem(this.chatKey(), JSON.stringify(keep))
    } catch {
      /* ignore */
    }
  }

  private async run(bot: Message): Promise<void> {
    const controller = new AbortController()
    this.controller = controller
    this.streamingId = bot.id
    this.setBusy(true)
    this.renderQuick()

    const history = this.messages.filter((m) => m.id !== bot.id && m.status !== 'error')
    const turns = buildTurns(this.cfg, history, readPageContext(this.cfg, document))

    try {
      await streamChat(
        this.cfg,
        turns,
        (delta) => {
          bot.content += delta
          this.schedulePaint(bot.id)
        },
        controller.signal,
      )
      bot.status = 'done'
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        bot.status = 'stopped'
      } else {
        bot.status = 'error'
        bot.error = (err as Error)?.message || '出错了'
        if (!bot.content) bot.content = ''
      }
    } finally {
      this.controller = null
      this.streamingId = null
      this.renderLog()
      this.persist()
      this.setBusy(false)
      if (bot.status === 'done' || bot.status === 'stopped') void this.refreshQuick()
      if (bot.status === 'done' && this.cfg.voice.autoRead && this.cfg.voice.mode !== 'off') {
        this.speakMessage(bot)
      }
    }
  }

  private schedulePaint(id: string): void {
    if (this.rafId) return
    this.rafId = requestAnimationFrame(() => {
      this.rafId = 0
      this.paint(id)
    })
  }

  private paint(id: string): void {
    const msg = this.messages.find((m) => m.id === id)
    const bubble = this.log.querySelector<HTMLElement>(`[data-id="${id}"] .bubble`)
    if (!msg || !bubble) return

    if (msg.status === 'error') {
      bubble.innerHTML = `<p>${escapeHtml(msg.error || '出错了')}</p>`
    } else if (!msg.content && msg.status === 'streaming') {
      bubble.innerHTML = '<span class="cursor"></span>'
    } else {
      bubble.innerHTML =
        renderMarkdown(msg.content) + (msg.status === 'streaming' ? '<span class="cursor"></span>' : '')
    }

    if (this.nearBottom) this.scrollToBottom()
  }

  private renderLog(): void {
    if (!this.messages.length) {
      this.log.innerHTML = `<div class="empty"><p>${escapeHtml(this.cfg.persona.greeting)}</p></div>`
      this.nearBottom = true
      this.renderQuick()
      return
    }

    const rows = this.messages.map((msg, index) => {
      const isLast = index === this.messages.length - 1
      const canRetry = msg.role === 'assistant' && (isLast || msg.status === 'error')
      const speaking = this.speakingId === msg.id
      const acts =
        msg.role === 'assistant'
          ? `<div class="acts">
              <button data-act="copy" data-id="${msg.id}">${icons.copy}复制</button>
              <button data-act="speak" data-id="${msg.id}">${speaking ? icons.stop : icons.speaker}${
                speaking ? '停止' : '朗读'
              }</button>
              ${canRetry ? `<button data-act="retry" data-id="${msg.id}">${icons.refresh}重试</button>` : ''}
            </div>`
          : ''
      const pending = msg.status === 'streaming' && !msg.content
      const content =
        msg.status === 'error'
          ? `<p>${escapeHtml(msg.error || '出错了')}</p>`
          : pending
            ? '<span class="thinking">正在想…</span>'
            : renderMarkdown(msg.content) + (msg.status === 'streaming' ? '<span class="cursor"></span>' : '')
      return `<div class="msg ${msg.role === 'user' ? 'user' : 'bot'}${
        msg.status === 'error' ? ' error' : ''
      }" data-id="${msg.id}"><div class="bubble">${content}</div>${acts}</div>`
    })

    this.log.innerHTML = rows.join('')
    this.renderQuick()
    if (this.nearBottom) this.scrollToBottom()
    else this.updateJump(true)
  }

  /* ---------- 快捷问题（模型按本课内容生成） ---------- */

  private quickCacheKey(): string {
    const seed = [
      this.cfg.behavior.courseContext,
      this.cfg.persona.greeting,
      this.cfg.behavior.gradeLevel,
      this.cfg.behavior.subject,
      this.cfg.quickCount,
      readPageContext(this.cfg, document).slice(0, 240),
    ].join('|')
    let hash = 5381
    for (let i = 0; i < seed.length; i++) hash = ((hash << 5) + hash + seed.charCodeAt(i)) | 0
    return `edu-agent:quick:v1:${location.pathname}:${Math.abs(hash).toString(36)}`
  }

  private readQuickCache(): string[] | null {
    try {
      const raw = localStorage.getItem(this.quickCacheKey())
      const list = raw ? (JSON.parse(raw) as unknown) : null
      return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string').slice(0, 4) : null
    } catch {
      return null
    }
  }

  private writeQuickCache(items: string[]): void {
    try {
      localStorage.setItem(this.quickCacheKey(), JSON.stringify(items))
    } catch {
      /* ignore */
    }
  }

  private fallbackQuick(n: number): string[] {
    const pool = ['这一步没听懂', '举个例子', '用更简单的话说', '出两道题练练']
    return pool.slice(0, n)
  }

  private renderQuick(): void {
    const show = !this.streamingId && this.quickItems.length > 0
    this.quickEl.hidden = !show
    this.quickEl.innerHTML = show
      ? this.quickItems
          .map((p) => `<button class="chip" data-quick="${escapeHtml(p)}">${escapeHtml(p)}</button>`)
          .join('')
      : ''
  }

  /** 首屏：手写 > 缓存 > 兜底，有 Key 时再让模型按本课内容重拟 */
  private resetQuick(): void {
    const manual = this.cfg.quickPrompts.slice(0, 4)
    const n = Math.round(this.cfg.quickCount)
    if (manual.length) {
      this.quickItems = manual
      this.renderQuick()
      return
    }
    if (!n) {
      this.quickItems = []
      this.renderQuick()
      return
    }
    const cached = this.readQuickCache()
    if (cached?.length) {
      this.quickItems = cached
      this.renderQuick()
      return
    }
    this.quickItems = this.fallbackQuick(n)
    this.renderQuick()
    if (this.cfg.llm.apiKey) void this.generateQuick(n, false)
  }

  /** 每轮对话结束后重拟，跟着学生刚问的那句走 */
  private async refreshQuick(): Promise<void> {
    const n = Math.round(this.cfg.quickCount)
    if (!n) {
      this.quickItems = []
      this.renderQuick()
      return
    }
    if (!this.cfg.llm.apiKey) {
      if (!this.quickItems.length) {
        this.quickItems = this.cfg.quickPrompts.length ? this.cfg.quickPrompts.slice(0, n) : this.fallbackQuick(n)
      }
      this.renderQuick()
      return
    }
    await this.generateQuick(n, true)
  }

  /** followUp=false 是首屏（按整页拟），true 是每轮对话后（接着刚才那句拟） */
  private async generateQuick(n: number, followUp: boolean): Promise<void> {
    const token = ++this.quickToken
    const lastUser = [...this.messages].reverse().find((m) => m.role === 'user')
    const lastBot = [...this.messages].reverse().find((m) => m.role === 'assistant' && m.content)
    try {
      const page = readPageContext(this.cfg, document).slice(0, followUp ? 800 : 1200)
      const said = followUp
        ? `学生刚问：${(lastUser?.content || '').slice(0, 120)}
助教刚答：${(lastBot?.content || '').replace(/[#*>`]/g, '').slice(0, 400)}`
        : ''
      const text = await chatOnce(this.cfg, [
        {
          role: 'system',
          content:
            '你在给一节课堂网页拟"学生接下来最可能点的问题"。只输出问题本身：每行一条，不要编号、不要引号、不要解释，每条不超过 14 个字。',
        },
        {
          role: 'user',
          content: `学段：${this.cfg.behavior.gradeLevel}；学科：${this.cfg.behavior.subject || '未填'}；本课要点：${
            this.cfg.behavior.courseContext || '未填'
          }；页面文字：${page}
${said ? `\n${said}\n` : ''}
请给出 ${n} 条${followUp ? '这名学生接下来会追问' : '学生看完这一页最想问'}的问题。`,
        },
      ])
      const lines = text
        .split(/\r?\n/)
        .map((line) => line.replace(/^[\s\d.、)）\-*>#]+/, '').replace(/^["'“”]|["'“”]$/g, '').trim())
        .filter(Boolean)
      // 只收问句；模型偶尔跑题或整段返回时，宁可用上一组也不要摆一行陈述句
      const asked = lines.filter((line) => /[？?]$/.test(line))
      const items = (asked.length ? asked : lines.filter((line) => line.length <= 20)).slice(0, n)
      if (token !== this.quickToken || !items.length) return
      this.quickItems = items
      if (!followUp) this.writeQuickCache(items)
      this.renderQuick()
    } catch {
      /* 生成失败就保留上一组，不打扰老师 */
    }
  }

  private scrollToBottom(): void {
    this.log.scrollTop = this.log.scrollHeight
    this.updateJump(false)
  }

  private updateJump(show: boolean): void {
    this.jumpBtn.hidden = !show
    this.jumpBtn.dataset.show = String(show)
  }

  private onScroll(): void {
    const distance = this.log.scrollHeight - this.log.scrollTop - this.log.clientHeight
    this.nearBottom = distance < 56
    this.updateJump(!this.nearBottom && this.messages.length > 0)
  }

  private onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault()
      void this.send()
    }
  }

  private resizeInput(): void {
    this.input.style.height = 'auto'
    this.input.style.height = `${Math.min(132, this.input.scrollHeight)}px`
  }

  private setBusy(busy: boolean): void {
    this.sendBtn.innerHTML = busy ? icons.stop : icons.send
    this.sendBtn.dataset.busy = String(busy)
    this.sendBtn.title = busy ? '停止' : '发送'
    this.state.dataset.busy = String(busy)
    this.updateStatus()
  }

  private updateStatus(): void {
    const streaming = this.state.dataset.busy === 'true'
    const speaking = this.speaker?.speaking
    this.stateText.textContent = streaming ? '正在回答' : speaking ? '朗读中' : ''
    this.state.style.display = streaming || speaking ? 'inline-flex' : 'none'
  }

  private async retry(id: string): Promise<void> {
    const index = this.messages.findIndex((m) => m.id === id)
    if (index < 0 || this.streamingId) return
    this.messages = this.messages.slice(0, index)
    const bot: Message = { id: uid(), role: 'assistant', content: '', status: 'streaming', at: Date.now() }
    this.messages.push(bot)
    this.renderLog()
    await this.run(bot)
  }

  private clearAll(): void {
    this.controller?.abort()
    this.messages = []
    this.streamingId = null
    try {
      localStorage.removeItem(this.chatKey())
    } catch {
      /* ignore */
    }
    this.renderLog()
    this.toast('对话已清空')
  }

  /* ---------- 语音 ---------- */

  private async speakMessage(msg: Message): Promise<void> {
    if (this.speakingId === msg.id && this.speaker.speaking) {
      this.speaker.stop()
      this.speakingId = null
      this.renderLog()
      return
    }
    this.speakingId = msg.id
    this.renderLog()
    await this.speaker.speak(msg.content)
    this.speakingId = null
    this.renderLog()
  }

  private async startRecording(): Promise<void> {
    if (this.recState !== 'idle') return
    if (this.cfg.voice.mode === 'off') {
      this.toast('语音已关闭，去设置里打开')
      return
    }
    this.speaker.stop()
    this.speakingId = null

    if (voiceEngine(this.cfg) === 'browser') {
      if (!browserAsrAvailable()) {
        this.toast('这个浏览器不支持语音识别，请在设置里改用火山语音')
        return
      }
      this.setState('recording')
      this.input.placeholder = '正在听…说完再点一次麦克风'
      const started = this.asr.start({
        onInterim: (text) => {
          this.input.value = text
          this.resizeInput()
        },
        onFinal: (text) => {
          this.input.value = text
          this.resizeInput()
          this.setState('idle')
          this.input.placeholder = this.cfg.persona.placeholder
          this.input.focus()
        },
        onError: (message) => {
          this.toast(message)
          this.setState('idle')
          this.input.placeholder = this.cfg.persona.placeholder
        },
      })
      if (!started) this.setState('idle')
      return
    }

    if (!this.cfg.voice.workerUrl) {
      this.toast('先在设置里填语音服务地址')
      this.settings.open()
      return
    }

    try {
      await this.recorder.start()
    } catch (err) {
      this.toast((err as Error).message)
      return
    }
    this.setState('recording')
    this.recbar.hidden = false
    this.recTime.textContent = '0.0s'
    window.clearInterval(this.recTimer)
    this.recTimer = window.setInterval(() => {
      this.recTime.textContent = `${this.recorder.seconds.toFixed(1)}s`
    }, 100)
  }

  private stopRecording(): void {
    if (this.recState !== 'recording') return
    if (voiceEngine(this.cfg) === 'browser') {
      this.asr.stop()
      this.setState('idle')
      return
    }

    window.clearInterval(this.recTimer)
    const seconds = this.recorder.seconds
    const pcm = this.recorder.stop()
    this.recbar.hidden = true
    this.setState('idle')
    if (seconds < 0.4 || pcm.length < 6400) {
      this.toast('太短了，再说一次')
      return
    }
    void this.transcribe(pcm)
  }

  private async transcribe(pcm: Int16Array): Promise<void> {
    this.setState('transcribing')
    this.toast('转写中…')
    try {
      const text =
        voiceEngine(this.cfg) === 'ark'
          ? await transcribeArk(this.cfg, pcm)
          : await transcribeVolc(this.cfg, pcm)
      const existing = this.input.value.trim()
      this.input.value = existing ? `${existing} ${text}` : text
      this.resizeInput()
      this.input.focus()
    } catch (err) {
      this.toast((err as Error).message)
    } finally {
      this.setState('idle')
    }
  }

  private cancelRecording(): void {
    window.clearInterval(this.recTimer)
    this.recorder.cancel()
    this.asr.stop()
    this.recbar.hidden = true
    this.setState('idle')
  }

  private setState(state: 'idle' | 'recording' | 'transcribing'): void {
    this.recState = state
    this.micBtn.dataset.recording = String(state === 'recording')
    this.micBtn.disabled = state === 'transcribing'
    this.micBtn.title = state === 'recording' ? '停止录音' : '语音输入'
  }

  private paintWave(level: number): void {
    const bars = this.wave.children
    const height = Math.min(1, level * 6)
    for (let i = 0; i < bars.length; i++) {
      const jitter = 0.35 + Math.random() * 0.65
      ;(bars[i] as HTMLElement).style.height = `${Math.max(12, height * jitter * 100)}%`
    }
  }

  /* ---------- 交互 ---------- */

  private onClick(event: Event): void {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-act],[data-quick]')
    if (!target) return

    const quick = target.dataset.quick
    if (quick) {
      void this.send(quick)
      return
    }

    const id = target.dataset.id
    switch (target.dataset.act) {
      case 'launcher':
        if (this.wrap.dataset.open === 'true') this.close()
        else this.open()
        break
      case 'close':
        this.close()
        break
      case 'settings':
        if (this.settings.isOpen()) this.settings.close()
        else this.settings.open()
        break
      case 'jump':
        this.scrollToBottom()
        break
      case 'send':
        if (this.streamingId) {
          this.controller?.abort()
        } else {
          void this.send()
        }
        break
      case 'mic':
        if (this.recState === 'recording') this.stopRecording()
        else void this.startRecording()
        break
      case 'rec-stop':
        this.stopRecording()
        break
      case 'rec-cancel':
        this.cancelRecording()
        break
      case 'copy': {
        const msg = this.messages.find((m) => m.id === id)
        if (msg) void this.copy(msg.content)
        break
      }
      case 'speak': {
        const msg = this.messages.find((m) => m.id === id)
        if (msg) void this.speakMessage(msg)
        break
      }
      case 'retry':
        if (id) void this.retry(id)
        break
      default:
        break
    }
  }

  private async copy(text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text)
      this.toast('已复制')
    } catch {
      const area = document.createElement('textarea')
      area.value = text
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.append(area)
      area.select()
      try {
        document.execCommand('copy')
        this.toast('已复制')
      } catch {
        this.toast('复制失败')
      }
      area.remove()
    }
  }

  private toast(message: string): void {
    this.toastEl.textContent = message
    this.toastEl.dataset.show = 'true'
    window.clearTimeout(this.toastTimer)
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.dataset.show = 'false'
    }, 2600)
  }
}
