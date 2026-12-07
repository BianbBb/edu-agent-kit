export type Layout = 'floating' | 'sidebar' | 'inline'
export type ThemeName = 'warm' | 'ink' | 'lab'
export type Density = 'auto' | 'compact' | 'comfortable'
export type VoiceMode = 'auto' | 'browser' | 'volc' | 'off'
export type MsgRole = 'user' | 'assistant'
export type MsgStatus = 'streaming' | 'done' | 'stopped' | 'error'

export interface Message {
  id: string
  role: MsgRole
  content: string
  status: MsgStatus
  error?: string
  at: number
}

export interface LLMConfig {
  /** 哪家的接口：决定默认地址、模型清单和 Key 教程 */
  provider: 'ark' | 'deepseek'
  baseUrl: string
  model: string
  apiKey: string
  temperature: number
  maxTokens?: number
  /** 让模型先想再答（只对方舟内置接口生效，默认关：课堂上等不起） */
  thinking: boolean
}

export interface VoiceConfig {
  mode: VoiceMode
  workerUrl: string
  appId: string
  apiKey: string
  voiceType: string
  autoRead: boolean
  speed: number
}

export interface PersonaConfig {
  name: string
  avatar: string
  greeting: string
  placeholder: string
}

export interface BehaviorConfig {
  socratic: boolean
  gradeLevel: string
  subject: string
  courseContext: string
  contextSelector: string
  allowGeneral: boolean
}

export interface AppearanceConfig {
  accent: string
  position: 'right' | 'left'
  theme: ThemeName
  layout: Layout
  density: Density
}

export interface AgentConfig {
  llm: LLMConfig
  voice: VoiceConfig
  persona: PersonaConfig
  behavior: BehaviorConfig
  appearance: AppearanceConfig
  /** 手写的快捷问题；留空则由模型按本课内容自动生成 */
  quickPrompts: string[]
  /** 自动生成几条快捷问题，0 表示不显示 */
  quickCount: number
}

export type ConfigPatch = {
  [K in keyof AgentConfig]?: AgentConfig[K] extends readonly unknown[] ? AgentConfig[K] : Partial<AgentConfig[K]>
}
