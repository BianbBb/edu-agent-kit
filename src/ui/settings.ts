import type { AgentConfig } from '../types'
import { defaultConfig, sanitize, stripSecrets } from '../config'
import { testLLM } from '../ark'
import { checkWorker } from '../voice/tts'
import { escapeHtml } from '../markdown'
import { defaultAvatar, icons } from './icons'
import { pickElement } from './picker'
import { createColorPanel, normalizeHex, type ColorPanel } from './color'

export interface SettingsDeps {
  sheet: HTMLElement
  getConfig: () => AgentConfig
  onSave: (cfg: AgentConfig) => void
  /** 改外观时就地预览，不改存储 */
  onPreview: (cfg: AgentConfig) => void
  /** 没点保存就关掉：退回打开前的样子 */
  onRestore: (cfg: AgentConfig) => void
  onToast: (message: string) => void
  onClearChat: () => void
  /** 试听一句，用来确认这台电脑的朗读能出声 */
  onSpeak: (text: string) => void
}

export interface SettingsHandle {
  open(): void
  close(): void
  isOpen(): boolean
}

interface Option {
  id: string
  name: string
  desc?: string
  colors?: [string, string]
}

interface Provider {
  id: 'ark' | 'deepseek'
  name: string
  baseUrl: string
  keyPlace: string
  keyPlaceholder: string
  models: Option[]
}

/** 老师只认名字：模型 ID 藏在高级设置里，这里给几档白话说清差别 */
const PROVIDERS: Provider[] = [
  {
    id: 'ark',
    name: '火山方舟',
    baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
    keyPlace: '火山方舟',
    keyPlaceholder: '粘贴火山方舟的 API Key',
    models: [
      { id: 'doubao-seed-2-1-pro-260915', name: '深度版', desc: '复杂题、长解释，回答最细' },
      { id: 'doubao-seed-2-1-lite-260915', name: '均衡版', desc: '日常答疑够用，速度与质量平衡' },
      { id: 'doubao-seed-2-1-turbo-260628', name: '极速版', desc: '最快最省，适合全班轮流提问' },
    ],
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
    keyPlace: 'DeepSeek 开放平台',
    keyPlaceholder: '粘贴 DeepSeek 的 sk-… Key',
    models: [
      { id: 'deepseek-chat', name: '深度对话', desc: '快、便宜，适合日常答疑' },
      { id: 'deepseek-reasoner', name: '深度推理', desc: '先推理再答，难题更准，慢一些' },
    ],
  },
]

const providerOf = (id: string): Provider => PROVIDERS.find((p) => p.id === id) ?? PROVIDERS[0]

const THEMES: Option[] = [
  { id: 'warm', name: '米黄', colors: ['#FBF7EF', '#C96F4A'] },
  { id: 'ink', name: '宣纸墨绿', colors: ['#F5F1E6', '#2F6B4F'] },
  { id: 'lab', name: '深蓝青', colors: ['#101A2B', '#4CC9F0'] },
]

const LAYOUTS: Option[] = [
  { id: 'floating', name: '悬浮球' },
  { id: 'sidebar', name: '右侧栏' },
  { id: 'inline', name: '嵌在页面里' },
]

const DENSITIES: Option[] = [
  { id: 'auto', name: '自动' },
  { id: 'compact', name: '紧凑' },
  { id: 'comfortable', name: '投屏' },
]

const POSITIONS: Option[] = [
  { id: 'right', name: '右下' },
  { id: 'left', name: '左下' },
]

const ACCENTS = ['#C96F4A', '#2F6B4F', '#3A6EA5', '#7A4FB5', '#B23A48', '#D08A2A', '#2B2B2B', '#4CC9F0']

const GRADES = ['小学', '初中', '高中', '大学']
const SUBJECTS = ['语文', '数学', '英语', '物理', '化学', '生物', '历史', '地理', '政治', '科学', '信息技术', '音乐', '美术']

const clone = (cfg: AgentConfig): AgentConfig => JSON.parse(JSON.stringify(cfg)) as AgentConfig

const esc = escapeHtml

const field = (label: string, input: string, hint = ''): string =>
  `<div class="field"><label>${label}</label>${input}${hint ? `<div class="hint">${hint}</div>` : ''}</div>`

const textInput = (name: string, value: string, placeholder = '', type = 'text'): string =>
  `<input name="${name}" type="${type}" value="${esc(value)}" placeholder="${esc(placeholder)}" spellcheck="false" autocomplete="off">`

const toggleRow = (path: string, label: string, sub: string, on: boolean): string =>
  `<div class="switch"><span>${label}${sub ? `<small>${sub}</small>` : ''}</span><button class="toggle" data-toggle="${path}" aria-checked="${on}" role="switch"></button></div>`

const seg = (path: string, options: Option[], value: string, extra = ''): string =>
  `<div class="seg" data-seg="${path}" ${extra}>${options
    .map((o) => {
      const dots =
        o.colors && o.colors.length === 2
          ? `<span class="dots"><i style="background:${o.colors[0]};box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)"></i><i style="background:${o.colors[1]}"></i></span>`
          : ''
      return `<button type="button" data-seg-val="${o.id}" aria-pressed="${value === o.id}">${dots}${o.name}</button>`
    })
    .join('')}</div>`

const range = (name: string, value: number, min: number, max: number, step: number, left: string, right: string): string =>
  `<div class="range"><span>${left}</span><input name="${name}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"><span>${right}</span></div>`

export function createSettings(deps: SettingsDeps): SettingsHandle {
  const { sheet } = deps
  let tab = 'model'
  let draft = defaultConfig()
  let snapshot: AgentConfig | null = null
  let colorPanel: ColorPanel | null = null

  /* ---------- 读界面 ---------- */

  function syncFromDom(): void {
    const get = (name: string): HTMLElement | null => sheet.querySelector<HTMLElement>(`[name="${name}"]`)
    const val = (name: string, fallback: string): string => {
      const el = get(name) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null
      return el && 'value' in el ? el.value : fallback
    }
    const num = (name: string, fallback: number): number => {
      const n = Number(val(name, ''))
      return Number.isFinite(n) && val(name, '') !== '' ? n : fallback
    }
    const toggle = (path: string, fallback: boolean): boolean => {
      const el = sheet.querySelector(`[data-toggle="${path}"]`)
      return el ? el.getAttribute('aria-checked') === 'true' : fallback
    }
    const current = draft
    draft = sanitize(
      {
        llm: {
          provider: current.llm.provider,
          apiKey: val('llm.apiKey', current.llm.apiKey),
          model: val('llm.model', current.llm.model),
          baseUrl: val('llm.baseUrl', current.llm.baseUrl),
          temperature: num('llm.temperature', current.llm.temperature),
          thinking: toggle('llm.thinking', current.llm.thinking),
        },
        voice: {
          mode: val('voice.mode', current.voice.mode),
          workerUrl: val('voice.workerUrl', current.voice.workerUrl),
          apiKey: val('voice.apiKey', current.voice.apiKey),
          appId: val('voice.appId', current.voice.appId),
          voiceType: val('voice.voiceType', current.voice.voiceType),
          speed: num('voice.speed', current.voice.speed),
          autoRead: toggle('voice.autoRead', current.voice.autoRead),
        },
        persona: {
          name: val('persona.name', current.persona.name),
          avatar: current.persona.avatar,
          greeting: val('persona.greeting', current.persona.greeting),
        },
        behavior: {
          gradeLevel: val('behavior.gradeLevel', current.behavior.gradeLevel),
          subject: val('behavior.subject', current.behavior.subject),
          courseContext: val('behavior.courseContext', current.behavior.courseContext),
          contextSelector: val('behavior.contextSelector', current.behavior.contextSelector),
          socratic: toggle('behavior.socratic', current.behavior.socratic),
          allowGeneral: toggle('behavior.allowGeneral', current.behavior.allowGeneral),
        },
        appearance: {
          theme: current.appearance.theme,
          layout: current.appearance.layout,
          density: current.appearance.density,
          position: current.appearance.position,
          accent: current.appearance.accent,
        },
        quickPrompts: current.quickPrompts,
        quickCount: num('quickCount', current.quickCount),
      },
      current,
    )
  }

  /* ---------- 画界面 ---------- */

  function tabsBar(): string {
    const list = [
      ['model', '模型'],
      ['voice', '语音'],
      ['persona', '角色'],
      ['look', '外观'],
    ] as const
    return `<div class="tabs" role="tablist">${list
      .map(([id, label]) => `<button class="tab" role="tab" data-tab="${id}" aria-selected="${tab === id}">${label}</button>`)
      .join('')}</div>`
  }

  function modelPanel(): string {
    const c = draft
    const provider = providerOf(c.llm.provider)
    const cards = provider.models.map((m) => {
      const on = c.llm.model === m.id
      return `<button type="button" class="card" role="radio" data-model="${m.id}" aria-checked="${on}">
        <span><b>${m.name}</b><small>${m.desc}</small></span>
        <span class="tick">${icons.check}</span>
      </button>`
    }).join('')

    return `<section data-panel="model" ${tab === 'model' ? '' : 'hidden'}>
      <div class="field">
        <label>用哪家的模型</label>
        <div class="seg" data-provider-group>
          ${PROVIDERS.map(
            (p) =>
              `<button type="button" data-provider="${p.id}" aria-pressed="${p.id === provider.id}">${p.name}</button>`,
          ).join('')}
        </div>
      </div>
      ${field('API Key', textInput('llm.apiKey', c.llm.apiKey, provider.keyPlaceholder, 'password'))}
      <div class="testline"><button class="btn" data-test="llm">测试连接</button><span class="result"></span></div>
      <details class="fold">
        <summary>还没有 Key？${provider.id === 'deepseek' ? '两步' : '三步'}拿到</summary>
        ${
          provider.id === 'deepseek'
            ? `<ol>
          <li>手机号登录 <a href="https://platform.deepseek.com/" target="_blank" rel="noreferrer">DeepSeek 开放平台</a>，在「充值」里充一点余额（按量扣，几块钱能问很多次）。</li>
          <li>左侧「API keys」→「创建 API key」，复制那串 <code>sk-…</code>，粘到上面。</li>
        </ol>
        <p class="hint">DeepSeek 不用实名认证、不用开通模型，这是它比方舟省事的地方；Key 只存在这台电脑的浏览器里。</p>`
            : `<ol>
          <li>手机号登录 <a href="https://www.volcengine.com/" target="_blank" rel="noreferrer">火山引擎</a>，先在右上角「认证享权益」完成实名认证——不认证开不了模型。</li>
          <li>进 <a href="https://console.volcengine.com/ark" target="_blank" rel="noreferrer">火山方舟控制台</a>，左侧「API Key 管理」→「创建 API Key」，复制那串字符（一个账号最多 50 个）。</li>
          <li>左侧「开通管理」里开通要用的豆包模型（新账号有免费额度），回到这里粘贴。</li>
        </ol>
        <p class="hint">Key 属于当前项目，换项目要重新建；只存在这台电脑的浏览器里，同域名下的其它课件不用再填。</p>`
        }
      </details>
      <div class="field">
        <label>用哪个模型</label>
        <div class="cards" role="radiogroup">${cards}</div>
      </div>
      <details class="fold">
        <summary>高级设置</summary>
        <div class="field">
          <label>模型 ID</label>
          <input name="llm.model" value="${esc(c.llm.model)}" list="ea-models" spellcheck="false" autocomplete="off">
          <datalist id="ea-models">${PROVIDERS.flatMap((p) => p.models).map((m) => `<option value="${m.id}">${m.name}</option>`).join('')}</datalist>
          <div class="hint">模型的准确名字，形如 ${provider.id === 'deepseek' ? 'deepseek-chat' : 'doubao-seed-…'}</div>
        </div>
        ${field('接口地址', textInput('llm.baseUrl', c.llm.baseUrl, provider.baseUrl))}
        <div class="field">
          <label>回答风格</label>
          ${range('llm.temperature', c.llm.temperature, 0, 1, 0.1, '稳妥', '发散')}
          <div class="hint">偏左更稳、更像标准答案；偏右更活泼。教学答疑建议偏左。</div>
        </div>
        ${
          provider.id === 'ark'
            ? toggleRow('llm.thinking', '先想再答', '回答前先推理一遍，复杂题更稳，但要多等十几秒', c.llm.thinking)
            : ''
        }
      </details>
    </section>`
  }

  function voicePanel(): string {
    const c = draft
    const mode = c.voice.mode
    const volcReady = Boolean(c.voice.workerUrl.trim())
    const heads: Record<string, string> = {
      auto: volcReady
        ? '用方舟的语音模型（和文字对话同一个 Key）；服务不通时退回火山 Worker。'
        : '用方舟的语音模型，和文字对话同一个 Key，不用另配服务；没填 Key 时先用浏览器自带。',
      volc: '走自建的 Worker，用豆包语音 3.0 的音色和流式识别；要先部署 server/worker。',
      browser: '用浏览器自带的识别与朗读。没声音就换 Edge 打开，或在系统里装中文语音包。',
      off: '语音输入与朗读都已关闭，只保留文字对话。',
    }
    const volcFields = `<details class="fold"${mode === 'volc' && !volcReady ? ' open' : ''}>
      <summary>火山语音服务（可选）</summary>
      ${field(
        '服务地址',
        textInput('voice.workerUrl', c.voice.workerUrl, 'https://xxx.workers.dev'),
        '只有选了「火山语音」才需要。做这个网页的人部署一次 server/worker，把地址填在这里，学生和任课老师都不用管。',
      )}
      ${field('语音 Key', textInput('voice.apiKey', c.voice.apiKey, '豆包语音的 API Key', 'password'))}
      ${field('AppID', textInput('voice.appId', c.voice.appId, '旧版控制台的 appid，可留空'))}
      ${field('音色', textInput('voice.voiceType', c.voice.voiceType, 'zh_female_tianmeitaozi_mars_bigtts'))}
      <div class="testline"><button class="btn" data-test="voice">测试连接</button><span class="result"></span></div>
    </details>`

    return `<section data-panel="voice" ${tab === 'voice' ? '' : 'hidden'}>
      <div class="field"><label>语音方式</label>${seg(
        'voice.mode',
        [
          { id: 'auto', name: '自动' },
          { id: 'volc', name: '火山语音' },
          { id: 'browser', name: '浏览器自带' },
          { id: 'off', name: '关闭' },
        ],
        mode,
      )}
        <div class="hint">${heads[mode] || heads.auto}</div>
      </div>
      ${volcFields}
      <div class="testline" style="margin-top:14px"><button class="btn" data-act="speak-test">试听一句</button><span class="result">听一听这台电脑读得清不清楚</span></div>
      ${toggleRow('voice.autoRead', '自动朗读回复', '回答完就念出来，教室里不用盯屏幕', c.voice.autoRead)}
      <div class="field" style="margin-top:12px">
        <label>语速</label>
        ${range('voice.speed', c.voice.speed, 0.5, 2, 0.1, '慢', '快')}
      </div>
    </section>`
  }

  function personaPanel(): string {
    const c = draft
    const hasImg = Boolean(c.persona.avatar)
    return `<section data-panel="persona" ${tab === 'persona' ? '' : 'hidden'}>
      <div class="field">
        <label>头像</label>
        <button type="button" class="avatar-pick" data-act="avatar" data-img="${hasImg}"
          style="background-image:url(&quot;${esc(hasImg ? c.persona.avatar : defaultAvatar)}&quot;)"
          aria-label="更换头像"></button>
      </div>
      ${field('名字', textInput('persona.name', c.persona.name, '小语老师'))}
      <div class="field">
        <label>开场白</label>
        <textarea name="persona.greeting" rows="4" placeholder="第一句话说什么">${esc(c.persona.greeting)}</textarea>
      </div>
      <div class="field">
        <label>学段与学科</label>
        <div class="row">
          <input name="behavior.gradeLevel" value="${esc(c.behavior.gradeLevel)}" list="ea-grades" placeholder="学段" spellcheck="false">
          <input name="behavior.subject" value="${esc(c.behavior.subject)}" list="ea-subjects" placeholder="学科" spellcheck="false">
        </div>
        <datalist id="ea-grades">${GRADES.map((g) => `<option value="${g}">`).join('')}</datalist>
        <datalist id="ea-subjects">${SUBJECTS.map((s) => `<option value="${s}">`).join('')}</datalist>
      </div>
      <div class="field">
        <label>本课要点</label>
        <textarea name="behavior.courseContext" placeholder="贴课文、知识点或这一课要讲清的内容，助教会照着讲">${esc(c.behavior.courseContext)}</textarea>
      </div>
      <div class="field">
        <label>读页面上的哪一块</label>
        <div class="picked">
          <button class="btn" data-act="pick">在页面上点选</button>
          <input name="behavior.contextSelector" value="${esc(c.behavior.contextSelector)}" placeholder="不限（读整页）" spellcheck="false" style="flex:1;min-width:0">
        </div>
        <div class="hint">点一下按钮，再在页面上点你想让我读的那块。</div>
      </div>
      ${toggleRow('behavior.socratic', '苏格拉底式', '先给提示，不直接报答案', c.behavior.socratic)}
      ${toggleRow('behavior.allowGeneral', '允许聊课外话题', '关掉后跑题会被拉回本课', c.behavior.allowGeneral)}
    </section>`
  }

  function lookPanel(): string {
    const c = draft
    const accents = ACCENTS.map(
      (color) =>
        `<button type="button" class="swatch" data-swatch="${color}" aria-pressed="${
          c.appearance.accent.toLowerCase() === color.toLowerCase()
        }" style="background:${color}" aria-label="主色 ${color}"></button>`,
    ).join('')
    return `<section data-panel="look" ${tab === 'look' ? '' : 'hidden'}>
      <div class="field"><label>主题</label>${seg('appearance.theme', THEMES, c.appearance.theme)}</div>
      <div class="field"><label>怎么出现</label>${seg('appearance.layout', LAYOUTS, c.appearance.layout)}</div>
      <div class="field"><label>大小</label>${seg('appearance.density', DENSITIES, c.appearance.density)}</div>
      <div class="field"><label>位置</label>${seg('appearance.position', POSITIONS, c.appearance.position, c.appearance.layout === 'inline' ? 'data-disabled="true"' : '')}</div>
      <div class="field">
        <label>主色</label>
        <div class="cpwrap">
          <div class="swatches">
            ${accents}
            <button type="button" class="swatch custom" data-act="pickcolor" aria-label="自定义主色" style="${
              c.appearance.accent ? `background:${esc(c.appearance.accent)}` : ''
            }"></button>
          </div>
        </div>
        <div class="hint">点亮一个色块就换主色；彩色圈可以自己调，改完点旁边关闭。</div>
      </div>
      <div class="field">
        <label>快捷问题</label>
        <select name="quickCount">
          ${[0, 1, 2, 3, 4]
            .map((n) => `<option value="${n}" ${c.quickCount === n ? 'selected' : ''}>${n ? `${n} 条` : '不显示'}</option>`)
            .join('')}
        </select>
        <div class="hint">显示在对话框上沿的右侧，内容由模型按本课内容自动拟。</div>
      </div>
      <div class="switch"><span>清空这一页的对话<small>只删本机记录</small></span><button class="btn ghost" data-act="clear">清空</button></div>
    </section>`
  }

  function body(): string {
    return `
      <div class="sheet-head">
        <button class="icon" data-act="close" aria-label="返回">${icons.back}</button>
        <b>设置</b>
        <span style="flex:1"></span>
        <button class="icon" data-act="export" title="导出配置">${icons.download}</button>
        <button class="icon" data-act="import" title="导入配置">${icons.upload}</button>
      </div>
      ${tabsBar()}
      <div class="sheet-body">
        ${modelPanel()}
        ${voicePanel()}
        ${personaPanel()}
        ${lookPanel()}
      </div>
      <div class="sheet-foot">
        <button class="btn ghost" data-act="reset">恢复默认</button>
        <button class="btn primary" data-act="save">保存</button>
      </div>
      <input type="file" accept="application/json,.json" hidden data-act="file">
      <input type="file" accept="image/*" hidden data-act="avatar-file">
    `
  }

  function render(): void {
    closeColorPanel()
    sheet.innerHTML = body()
  }

  function preview(): void {
    deps.onPreview(draft)
  }

  /* ---------- 交互 ---------- */

  function setSeg(path: string, value: string): void {
    const [section, key] = path.split('.') as ['appearance' | 'voice', string]
    ;(draft as unknown as Record<string, Record<string, string>>)[section][key] = value
    draft = sanitize(draft, draft)
    render()
    preview()
  }

  function download(): void {
    const cfg = stripSecrets(draft)
    const blob = new Blob([JSON.stringify(cfg, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'edu-agent-config.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    deps.onToast('已导出（不含密钥）')
  }

  function importFile(): void {
    const input = sheet.querySelector<HTMLInputElement>('[data-act="file"]')
    if (!input) return
    input.value = ''
    input.click()
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) return
      try {
        const parsed = JSON.parse(await file.text())
        draft = sanitize(parsed, draft)
        render()
        preview()
        deps.onToast('配置已读入，点保存生效')
      } catch {
        deps.onToast('这个文件不是有效的配置')
      }
    }
  }

  async function readAvatar(file: File): Promise<string> {
    const url = URL.createObjectURL(file)
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image()
        image.onload = () => resolve(image)
        image.onerror = () => reject(new Error('这张图片读不出来'))
        image.src = url
      })
      const size = 128
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('这个浏览器不支持图片处理')
      const scale = Math.max(size / img.width, size / img.height)
      const w = img.width * scale
      const h = img.height * scale
      ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h)
      return canvas.toDataURL('image/webp', 0.85)
    } finally {
      URL.revokeObjectURL(url)
    }
  }

  sheet.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && sheet.querySelector('.cp')) {
      event.stopPropagation()
      closeColorPanel()
    }
  })

  function onAvatarFile(): void {
    const input = sheet.querySelector<HTMLInputElement>('[data-act="avatar-file"]')
    if (!input) return
    input.value = ''
    input.click()
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) return
      try {
        draft.persona.avatar = await readAvatar(file)
        render()
        preview()
      } catch (err) {
        deps.onToast((err as Error).message)
      }
    }
  }

  async function runTest(kind: 'llm' | 'voice'): Promise<void> {
    const line = sheet.querySelector(`[data-test="${kind}"]`)?.parentElement
    const out = line?.querySelector<HTMLElement>('.result')
    const button = line?.querySelector<HTMLButtonElement>('button')
    if (!out || !button) return
    syncFromDom()
    out.className = 'result'
    out.textContent = '检查中…'
    button.disabled = true
    try {
      if (kind === 'llm') {
        await testLLM(draft)
        out.classList.add('ok')
        out.innerHTML = icons.check
      } else {
        const health = await checkWorker(draft.voice.workerUrl)
        out.classList.add('ok')
        out.textContent = health.voice ? '服务在线' : '在线，但语音未配置'
      }
    } catch (err) {
      out.classList.add('bad')
      out.textContent = (err as Error).message
    } finally {
      button.disabled = false
    }
  }

  sheet.addEventListener('input', (event) => {
    const el = event.target as HTMLElement
    if (el.closest('[data-cp]')) return
    syncFromDom()
    if (tab === 'persona' || tab === 'look' || el.matches('[name^="llm."]')) preview()
  })

  sheet.addEventListener('change', () => {
    syncFromDom()
    preview()
  })

  sheet.addEventListener('click', (event) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>(
      '[data-act],[data-tab],[data-test],[data-toggle],[data-seg-val],[data-model],[data-swatch],[data-provider]',
    )
    if (!target) return

    const tabId = target.dataset.tab
    if (tabId) {
      syncFromDom()
      tab = tabId
      render()
      return
    }

    const togglePath = target.dataset.toggle
    if (togglePath) {
      const next = target.getAttribute('aria-checked') !== 'true'
      target.setAttribute('aria-checked', String(next))
      syncFromDom()
      preview()
      return
    }

    const segVal = target.dataset.segVal
    if (segVal) {
      const group = target.parentElement?.dataset.seg
      if (!group) return
      if (group === 'appearance.position' && draft.appearance.layout === 'inline') return
      setSeg(group, segVal)
      return
    }

    const providerId = target.dataset.provider
    if (providerId === 'ark' || providerId === 'deepseek') {
      syncFromDom()
      const p = providerOf(providerId)
      draft.llm.provider = p.id
      draft.llm.baseUrl = p.baseUrl
      if (!p.models.some((m) => m.id === draft.llm.model)) draft.llm.model = p.models[0].id
      render()
      preview()
      return
    }

    const modelId = target.dataset.model
    if (modelId) {
      syncFromDom()
      draft.llm.model = modelId
      render()
      preview()
      return
    }

    const swatch = target.dataset.swatch
    if (swatch) {
      draft.appearance.accent = swatch
      syncFromDom()
      render()
      preview()
      return
    }

    const testKind = target.dataset.test
    if (testKind === 'llm' || testKind === 'voice') {
      void runTest(testKind)
      return
    }

    switch (target.dataset.act) {
      case 'close':
        cancel()
        break
      case 'save': {
        closeColorPanel()
        syncFromDom()
        deps.onSave(draft)
        sheet.hidden = true
        deps.onToast('已保存')
        break
      }
      case 'reset': {
        const base = defaultConfig()
        const keys = { ...draft.llm, ...draft.voice }
        draft = {
          ...base,
          llm: { ...base.llm, apiKey: keys.apiKey },
          voice: { ...base.voice, apiKey: keys.apiKey, appId: keys.appId },
          persona: { ...base.persona, avatar: draft.persona.avatar },
        }
        render()
        preview()
        deps.onToast('已恢复默认，点保存生效')
        break
      }
      case 'clear':
        deps.onClearChat()
        deps.onToast('对话已清空')
        break
      case 'export':
        download()
        break
      case 'import':
        importFile()
        break
      case 'avatar':
        onAvatarFile()
        break
      case 'speak-test':
        deps.onSpeak('同学们好，我是这节课的助教，有不懂的地方可以直接问我。')
        break
      case 'pickcolor': {
        toggleColorPanel()
        break
      }
      case 'pick': {
        deps.onToast('把鼠标移到页面上，点一下要读的那块；Esc 取消')
        void pickElement().then((picked) => {
          if (!picked) return
          draft.behavior.contextSelector = picked.selector
          render()
          preview()
          deps.onToast(`已选中：${picked.label}`)
        })
        break
      }
      default:
        break
    }
  })

  function closeColorPanel(): void {
    sheet.querySelectorAll('.cp').forEach((el) => el.remove())
  }

  function toggleColorPanel(): void {
    const trigger = sheet.querySelector<HTMLElement>('[data-act="pickcolor"]')
    if (!trigger) return
    if (sheet.querySelector('.cp')) {
      closeColorPanel()
      return
    }
    if (!colorPanel) {
      let frame = 0
      colorPanel = createColorPanel((hex, final) => {
        draft.appearance.accent = hex
        trigger.style.background = hex
        sheet.querySelectorAll<HTMLElement>('.swatch').forEach((sw) => {
          if (!sw.classList.contains('custom')) sw.setAttribute('aria-pressed', 'false')
        })
        if (final) {
          preview()
          return
        }
        if (frame) return
        frame = requestAnimationFrame(() => {
          frame = 0
          preview()
        })
      })
    }
    // 挂到 .sheet 上，免得被 .sheet-body 的滚动容器裁掉
    const host = sheet
    const a = trigger.getBoundingClientRect()
    const b = host.getBoundingClientRect()
    colorPanel.el.style.position = 'absolute'
    const box = colorPanel.el.getBoundingClientRect().width || 234
    const left = Math.min(Math.max(8, a.left - b.left - 130), Math.max(8, b.width - box - 10))
    colorPanel.el.style.left = `${left}px`
    colorPanel.el.style.top = `${a.bottom - b.top + 8}px`
    host.append(colorPanel.el)
    colorPanel.setValue(normalizeHex(draft.appearance.accent) ?? '#C96F4A')
  }

  function cancel(): void {
    if (snapshot) deps.onRestore(snapshot)
    sheet.hidden = true
  }

  function open(): void {
    draft = clone(deps.getConfig())
    snapshot = clone(draft)
    render()
    sheet.hidden = false
  }
  function close(): void {
    cancel()
  }
  function isOpen(): boolean {
    return !sheet.hidden
  }

  return { open, close, isOpen }
}
