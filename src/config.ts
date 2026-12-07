import type { AgentConfig, ConfigPatch, Density, Layout, ThemeName, VoiceConfig, VoiceMode } from './types'

export const CFG_KEY = 'edu-agent:config:v1'
/** 连接类设置（密钥、模型、语音）跨页面共用；人设与外观按页面分别存 */
export const KEYS_KEY = 'edu-agent:keys:v1'
export const CHAT_KEY = 'edu-agent:chat:v1'

export const DEFAULT_MODEL = 'doubao-seed-2-1-pro-260915'
export const ARK_BASE = 'https://ark.cn-beijing.volces.com/api/v3'
export const DEFAULT_VOICE = 'zh_female_tianmeitaozi_mars_bigtts'

/** 填了服务地址、且没关掉，就走火山；auto 也按这个判断。 */
export function useVolc(voice: VoiceConfig): boolean {
  if (voice.mode === 'off' || voice.mode === 'browser') return false
  return Boolean(voice.workerUrl.trim())
}

export type VoiceEngine = 'ark' | 'volc' | 'browser'

/**
 * 语音到底用哪一路：
 * - auto：有方舟 Key 就用方舟语音（和文字同一个 Key，最省事）；没有就退回火山 Worker，再没有就浏览器。
 * - volc：强制走 Worker；没填地址时退回浏览器。
 */
export function voiceEngine(cfg: AgentConfig): VoiceEngine {
  const { mode, workerUrl } = cfg.voice
  if (mode === 'off' || mode === 'browser') return 'browser'
  if (mode === 'volc') return workerUrl.trim() ? 'volc' : 'browser'
  if (cfg.llm.apiKey.trim()) return 'ark'
  if (workerUrl.trim()) return 'volc'
  return 'browser'
}

export function defaultConfig(): AgentConfig {
  return {
    llm: {
      provider: 'ark',
      baseUrl: ARK_BASE,
      model: DEFAULT_MODEL,
      apiKey: '',
      temperature: 0.7,
      thinking: false,
    },
    voice: {
      mode: 'auto',
      workerUrl: '',
      appId: '',
      apiKey: '',
      voiceType: DEFAULT_VOICE,
      autoRead: false,
      speed: 1,
    },
    persona: {
      name: '助教',
      avatar: '',
      greeting: '问我这节课的任何问题。',
      placeholder: '输入问题，或按住麦克风说话',
    },
    behavior: {
      socratic: true,
      gradeLevel: '初中',
      subject: '',
      courseContext: '',
      contextSelector: '',
      allowGeneral: false,
    },
    appearance: {
      accent: '',
      position: 'right',
      theme: 'warm',
      layout: 'floating',
      density: 'auto',
    },
    quickPrompts: [],
    quickCount: 3,
  }
}

const LAYOUTS: Layout[] = ['floating', 'sidebar', 'inline']
const THEMES: ThemeName[] = ['warm', 'ink', 'lab']
const DENSITIES: Density[] = ['auto', 'compact', 'comfortable']
const VOICE_MODES: VoiceMode[] = ['auto', 'browser', 'volc', 'off']

function pick<T extends string>(value: unknown, allowed: T[], fallback: T): T {
  return typeof value === 'string' && (allowed as string[]).includes(value) ? (value as T) : fallback
}

function str(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback
}

function num(value: unknown, fallback: number, min: number, max: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback
}

function bool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function obj(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {}
}

/** 把任意来源（config.json / localStorage / configure() 入参）收敛成合法配置。 */
export function sanitize(raw: unknown, base: AgentConfig): AgentConfig {
  const r = obj(raw)
  const llm = obj(r.llm)
  const voice = obj(r.voice)
  const persona = obj(r.persona)
  const behavior = obj(r.behavior)
  const appearance = obj(r.appearance)

  return {
    llm: {
      provider: pick(llm.provider, ['ark', 'deepseek'] as const, base.llm.provider),
      baseUrl: str(llm.baseUrl, base.llm.baseUrl).replace(/\/+$/, ''),
      model: str(llm.model, base.llm.model),
      apiKey: str(llm.apiKey, base.llm.apiKey),
      temperature: num(llm.temperature, base.llm.temperature, 0, 2),
      thinking: bool(llm.thinking, base.llm.thinking),
      maxTokens:
        typeof llm.maxTokens === 'number' && llm.maxTokens > 0 ? Math.floor(llm.maxTokens) : base.llm.maxTokens,
    },
    voice: {
      mode: pick(voice.mode, VOICE_MODES, base.voice.mode),
      workerUrl: str(voice.workerUrl, base.voice.workerUrl).replace(/\/+$/, ''),
      appId: str(voice.appId, base.voice.appId),
      apiKey: str(voice.apiKey, base.voice.apiKey),
      voiceType: str(voice.voiceType, base.voice.voiceType),
      autoRead: bool(voice.autoRead, base.voice.autoRead),
      speed: num(voice.speed, base.voice.speed, 0.5, 2),
    },
    persona: {
      name: str(persona.name, base.persona.name),
      avatar: str(persona.avatar, base.persona.avatar),
      greeting: str(persona.greeting, base.persona.greeting),
      placeholder: str(persona.placeholder, base.persona.placeholder),
    },
    behavior: {
      socratic: bool(behavior.socratic, base.behavior.socratic),
      gradeLevel: str(behavior.gradeLevel, base.behavior.gradeLevel),
      subject: str(behavior.subject, base.behavior.subject),
      courseContext: str(behavior.courseContext, base.behavior.courseContext),
      contextSelector: str(behavior.contextSelector, base.behavior.contextSelector),
      allowGeneral: bool(behavior.allowGeneral, base.behavior.allowGeneral),
    },
    appearance: {
      accent: str(appearance.accent, base.appearance.accent),
      position: appearance.position === 'left' ? 'left' : 'right',
      theme: pick(appearance.theme, THEMES, base.appearance.theme),
      layout: pick(appearance.layout, LAYOUTS, base.appearance.layout),
      density: pick(appearance.density, DENSITIES, base.appearance.density),
    },
    quickPrompts: Array.isArray(r.quickPrompts)
      ? r.quickPrompts.filter((p): p is string => typeof p === 'string' && p.trim().length > 0).slice(0, 6)
      : base.quickPrompts,
    quickCount: Math.round(num(r.quickCount, base.quickCount, 0, 4)),
  }
}

export function merge(base: AgentConfig, patch: ConfigPatch | unknown): AgentConfig {
  const p = obj(patch)
  const merged: Record<string, unknown> = { ...base }
  for (const key of Object.keys(p)) {
    const section = p[key]
    if (key === 'quickPrompts' || key === 'quickCount') {
      merged[key] = section
    } else if (section && typeof section === 'object') {
      merged[key] = { ...obj((base as unknown as Record<string, unknown>)[key]), ...obj(section) }
    }
  }
  return sanitize(merged, base)
}

function pageKey(): string {
  let path = '/'
  try {
    path = location.pathname || '/'
  } catch {
    /* 非浏览器环境 */
  }
  return CFG_KEY + ':' + path
}

export function loadStoredConfig(): Partial<AgentConfig> | null {
  try {
    const raw = localStorage.getItem(pageKey())
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? (parsed as Partial<AgentConfig>) : null
  } catch {
    return null
  }
}

export function loadStoredKeys(): Partial<AgentConfig> | null {
  try {
    const raw = localStorage.getItem(KEYS_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? (parsed as Partial<AgentConfig>) : null
  } catch {
    return null
  }
}

export function saveStoredConfig(cfg: AgentConfig): void {
  try {
    const keys: Partial<AgentConfig> = {
      llm: { ...defaultConfig().llm, ...cfg.llm },
      voice: { ...defaultConfig().voice, ...cfg.voice },
    }
    localStorage.setItem(KEYS_KEY, JSON.stringify(keys))
    localStorage.setItem(pageKey(), JSON.stringify(cfg))
  } catch {
    /* 隐私模式或空间不足时静默失败，不影响当前会话 */
  }
}

export function clearStoredConfig(): void {
  try {
    localStorage.removeItem(pageKey())
    localStorage.removeItem(CFG_KEY)
  } catch {
    /* ignore */
  }
}

export function stripSecrets(cfg: AgentConfig): AgentConfig {
  return {
    ...cfg,
    llm: { ...cfg.llm, apiKey: '' },
    voice: { ...cfg.voice, apiKey: '', appId: '' },
  }
}

export function hasSecrets(cfg: AgentConfig): boolean {
  return Boolean(cfg.llm.apiKey || cfg.voice.apiKey || cfg.voice.appId)
}

export function ensureApiKeyHint(cfg: AgentConfig): string | null {
  if (!cfg.llm.apiKey) return '还没有填模型 API Key，点右上角设置。'
  if (!/^ark[-_]|^[a-f0-9-]{20,}$/i.test(cfg.llm.apiKey) && cfg.llm.apiKey.length < 16) {
    return '模型 API Key 看起来不完整，点右上角设置检查。'
  }
  return null
}
