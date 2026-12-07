import type { AgentConfig } from '../types'
import { defaultConfig, sanitize, stripSecrets } from '../config'
import { testLLM } from '../ark'
import { checkWorker } from '../voice/tts'
import { escapeHtml } from '../markdown'
import { icons } from './icons'

export interface SettingsDeps {
  sheet: HTMLElement
  getConfig: () => AgentConfig
  onSave: (cfg: AgentConfig) => void
  onToast: (message: string) => void
  onClearChat: () => void
}

export interface SettingsHandle {
  open(): void
  close(): void
  isOpen(): boolean
}

const MODELS = [
  'doubao-seed-2-1-pro-260915',
  'doubao-seed-2-1-lite-260915',
  'doubao-seed-2-1-turbo-260628',
]

const field = (label: string, input: string, hint = ''): string =>
  `<div class="field"><label>${label}</label>${input}${hint ? `<div class="hint">${hint}</div>` : ''}</div>`

const textInput = (name: string, value: string, placeholder = '', type = 'text'): string =>
  `<input name="${name}" type="${type}" value="${escapeHtml(value)}" placeholder="${escapeHtml(placeholder)}" spellcheck="false" autocomplete="off">`

const toggleRow = (path: string, label: string, sub: string, on: boolean): string =>
  `<div class="switch"><span>${label}${sub ? `<small>${sub}</small>` : ''}</span><button class="toggle" data-toggle="${path}" aria-checked="${on}" role="switch"></button></div>`

export function createSettings(deps: SettingsDeps): SettingsHandle {
  const { sheet } = deps
  let tab = 'model'

  function body(): string {
    const c = deps.getConfig()
    const tabs = (
      [
        ['model', '模型'],
        ['voice', '语音'],
        ['persona', '角色'],
        ['look', '外观'],
      ] as const
    )
      .map(
        ([id, label]) =>
          `<button class="tab" role="tab" data-tab="${id}" aria-selected="${tab === id}">${label}</button>`,
      )
      .join('')

    return `
      <div class="sheet-head">
        <button class="icon" data-act="close" aria-label="返回">${icons.back}</button>
        <b>设置</b>
        <span style="flex:1"></span>
        <button class="icon" data-act="export" title="导出配置">${icons.download}</button>
        <button class="icon" data-act="import" title="导入配置">${icons.upload}</button>
      </div>
      <div class="tabs" role="tablist">${tabs}</div>
      <div class="sheet-body">
        <section data-panel="model" ${tab === 'model' ? '' : 'hidden'}>
          ${field('API Key', textInput('llm.apiKey', c.llm.apiKey, '火山方舟的 API Key', 'password'))}
          <div class="hint">只保存在这台电脑的浏览器里，不会写进页面源码。</div>
          ${field('模型 ID', `<input name="llm.model" value="${escapeHtml(c.llm.model)}" list="ea-models" spellcheck="false" autocomplete="off"><datalist id="ea-models">${MODELS.map((m) => `<option value="${m}">`).join('')}</datalist>`)}
          ${field('接口地址', textInput('llm.baseUrl', c.llm.baseUrl, 'https://ark.cn-beijing.volces.com/api/v3'))}
          ${field('温度', `<input name="llm.temperature" type="number" min="0" max="2" step="0.1" value="${c.llm.temperature}">`, '0 更稳，1 更发散。教学答疑建议 0.3–0.7。')}
          <div class="testline"><button class="btn" data-test="llm">测试连接</button><span class="result"></span></div>
        </section>

        <section data-panel="voice" ${tab === 'voice' ? '' : 'hidden'}>
          ${field(
            '语音方式',
            `<select name="voice.mode">
              <option value="browser" ${c.voice.mode === 'browser' ? 'selected' : ''}>浏览器自带（免部署，质量一般）</option>
              <option value="volc" ${c.voice.mode === 'volc' ? 'selected' : ''}>火山语音（需先部署服务）</option>
              <option value="off" ${c.voice.mode === 'off' ? 'selected' : ''}>关闭语音</option>
            </select>`,
          )}
          ${field('服务地址', textInput('voice.workerUrl', c.voice.workerUrl, 'https://你的worker.workers.dev'), '部署 server/worker 后把地址填这里。')}
          <div class="testline"><button class="btn" data-test="voice">测试连接</button><span class="result"></span></div>
          ${field('语音 Key', textInput('voice.apiKey', c.voice.apiKey, '豆包语音的 API Key', 'password'))}
          ${field('AppID', textInput('voice.appId', c.voice.appId, '旧版控制台的 appid，可留空'))}
          ${field('音色', textInput('voice.voiceType', c.voice.voiceType, 'zh_female_tianmeitaozi_mars_bigtts'))}
          ${field('语速', `<input name="voice.speed" type="number" min="0.5" max="2" step="0.1" value="${c.voice.speed}">`)}
          ${toggleRow('voice.autoRead', '自动朗读回复', '回答完就念出来', c.voice.autoRead)}
        </section>

        <section data-panel="persona" ${tab === 'persona' ? '' : 'hidden'}>
          ${field('名字', textInput('persona.name', c.persona.name, '小语老师'))}
          ${field('头像地址', textInput('persona.avatar', c.persona.avatar, '可留空，用首字'))}
          ${field('开场白', textInput('persona.greeting', c.persona.greeting))}
          <div class="field"><label>学段</label><input name="behavior.gradeLevel" value="${escapeHtml(c.behavior.gradeLevel)}"></div>
          <div class="field"><label>学科</label><input name="behavior.subject" value="${escapeHtml(c.behavior.subject)}" placeholder="语文 / 数学 / 英语"></div>
          <div class="field"><label>本课内容</label><textarea name="behavior.courseContext" placeholder="贴课文、知识点或本课要点，助教会照着讲">${escapeHtml(c.behavior.courseContext)}</textarea></div>
          ${field('页面内容选择器', textInput('behavior.contextSelector', c.behavior.contextSelector, '#lesson'), '填一个 CSS 选择器，页面里对应区块的文字会作为上下文。')}
          ${toggleRow('behavior.socratic', '苏格拉底式', '先给提示，不直接给答案', c.behavior.socratic)}
          ${toggleRow('behavior.allowGeneral', '允许聊课外话题', '关掉后跑题会被拉回', c.behavior.allowGeneral)}
        </section>

        <section data-panel="look" ${tab === 'look' ? '' : 'hidden'}>
          ${field(
            '主题',
            `<select name="appearance.theme">
              <option value="warm" ${c.appearance.theme === 'warm' ? 'selected' : ''}>米黄暖橙</option>
              <option value="ink" ${c.appearance.theme === 'ink' ? 'selected' : ''}>宣纸墨绿</option>
              <option value="lab" ${c.appearance.theme === 'lab' ? 'selected' : ''}>深蓝青</option>
            </select>`,
          )}
          ${field(
            '布局',
            `<select name="appearance.layout">
              <option value="floating" ${c.appearance.layout === 'floating' ? 'selected' : ''}>悬浮球</option>
              <option value="sidebar" ${c.appearance.layout === 'sidebar' ? 'selected' : ''}>右侧栏</option>
              <option value="inline" ${c.appearance.layout === 'inline' ? 'selected' : ''}>嵌在页面里</option>
            </select>`,
          )}
          ${field(
            '尺寸',
            `<select name="appearance.density">
              <option value="auto" ${c.appearance.density === 'auto' ? 'selected' : ''}>自动</option>
              <option value="compact" ${c.appearance.density === 'compact' ? 'selected' : ''}>紧凑</option>
              <option value="comfortable" ${c.appearance.density === 'comfortable' ? 'selected' : ''}>投屏大字</option>
            </select>`,
          )}
          ${field(
            '位置',
            `<select name="appearance.position">
              <option value="right" ${c.appearance.position === 'right' ? 'selected' : ''}>右侧</option>
              <option value="left" ${c.appearance.position === 'left' ? 'selected' : ''}>左侧</option>
            </select>`,
          )}
          ${field('主色', textInput('appearance.accent', c.appearance.accent, '#C96F4A，留空用主题色'))}
          <div class="field"><label>快捷问题</label><textarea name="quickPrompts" placeholder="一行一个">${escapeHtml(c.quickPrompts.join('\n'))}</textarea></div>
          <div class="switch"><span>清空这个页面的对话<small>只删本机记录</small></span><button class="btn ghost" data-act="clear">清空</button></div>
        </section>
      </div>
      <div class="sheet-foot">
        <button class="btn ghost" data-act="reset">恢复默认</button>
        <button class="btn primary" data-act="save">保存</button>
      </div>
      <input type="file" accept="application/json,.json" hidden data-act="file">
    `
  }

  function render(): void {
    sheet.innerHTML = body()
  }

  function val(name: string): string {
    const el = sheet.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(`[name="${name}"]`)
    return el ? el.value : ''
  }

  function checked(path: string): boolean {
    return sheet.querySelector(`[data-toggle="${path}"]`)?.getAttribute('aria-checked') === 'true'
  }

  function collect(): AgentConfig {
    const base = deps.getConfig()
    return sanitize(
      {
        llm: {
          apiKey: val('llm.apiKey'),
          model: val('llm.model'),
          baseUrl: val('llm.baseUrl'),
          temperature: Number(val('llm.temperature')),
        },
        voice: {
          mode: val('voice.mode'),
          workerUrl: val('voice.workerUrl'),
          apiKey: val('voice.apiKey'),
          appId: val('voice.appId'),
          voiceType: val('voice.voiceType'),
          speed: Number(val('voice.speed')),
          autoRead: checked('voice.autoRead'),
        },
        persona: {
          name: val('persona.name'),
          avatar: val('persona.avatar'),
          greeting: val('persona.greeting'),
        },
        behavior: {
          gradeLevel: val('behavior.gradeLevel'),
          subject: val('behavior.subject'),
          courseContext: val('behavior.courseContext'),
          contextSelector: val('behavior.contextSelector'),
          socratic: checked('behavior.socratic'),
          allowGeneral: checked('behavior.allowGeneral'),
        },
        appearance: {
          theme: val('appearance.theme'),
          layout: val('appearance.layout'),
          density: val('appearance.density'),
          position: val('appearance.position'),
          accent: val('appearance.accent'),
        },
        quickPrompts: val('quickPrompts')
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      },
      base,
    )
  }

  async function runTest(kind: 'llm' | 'voice'): Promise<void> {
    const line = sheet.querySelector(`[data-test="${kind}"]`)?.parentElement
    const out = line?.querySelector<HTMLElement>('.result')
    const button = line?.querySelector<HTMLButtonElement>('button')
    if (!out || !button) return
    out.className = 'result'
    out.textContent = '检查中…'
    button.disabled = true
    const draft = collect()
    try {
      if (kind === 'llm') {
        await testLLM(draft)
        out.classList.add('ok')
        out.textContent = '通了'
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

  function download(): void {
    const cfg = stripSecrets(deps.getConfig())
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
        const merged = sanitize(parsed, deps.getConfig())
        deps.onSave(merged)
        render()
        deps.onToast('配置已导入')
      } catch {
        deps.onToast('这个文件不是有效的配置')
      }
    }
  }

  sheet.addEventListener('click', (event) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-act],[data-tab],[data-test],[data-toggle]')
    if (!target) return

    const tabId = target.dataset.tab
    if (tabId) {
      tab = tabId
      render()
      return
    }

    const togglePath = target.dataset.toggle
    if (togglePath) {
      const next = target.getAttribute('aria-checked') !== 'true'
      target.setAttribute('aria-checked', String(next))
      return
    }

    const testKind = target.dataset.test
    if (testKind === 'llm' || testKind === 'voice') {
      void runTest(testKind)
      return
    }

    switch (target.dataset.act) {
      case 'close':
        close()
        break
      case 'save': {
        const cfg = collect()
        deps.onSave(cfg)
        close()
        deps.onToast('已保存')
        break
      }
      case 'reset': {
        const base = defaultConfig()
        const current = deps.getConfig()
        deps.onSave({ ...base, llm: { ...base.llm, apiKey: current.llm.apiKey }, voice: { ...base.voice, apiKey: current.voice.apiKey, appId: current.voice.appId } })
        render()
        deps.onToast('已恢复默认')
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
      default:
        break
    }
  })

  function open(): void {
    render()
    sheet.hidden = false
  }
  function close(): void {
    sheet.hidden = true
  }
  function isOpen(): boolean {
    return !sheet.hidden
  }

  return { open, close, isOpen }
}
