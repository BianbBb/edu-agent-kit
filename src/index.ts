import { EduAgentElement } from './element'

const TAG = 'edu-agent'

if (!customElements.get(TAG)) {
  customElements.define(TAG, EduAgentElement)
}

export interface EduAgentAPI {
  version: string
  get(target?: string | Element): EduAgentElement | null
  ask(text: string, target?: string | Element): Promise<void>
  open(target?: string | Element): void
  close(target?: string | Element): void
  configure(patch: unknown, target?: string | Element): void
}

const resolve = (target?: string | Element): EduAgentElement | null => {
  if (target instanceof Element) return target as EduAgentElement
  if (typeof target === 'string') return document.querySelector(target) as EduAgentElement | null
  return document.querySelector(TAG) as EduAgentElement | null
}

const api: EduAgentAPI = {
  version: '0.1.0',
  get: resolve,
  ask: (text, target) => resolve(target)?.send(text) ?? Promise.resolve(),
  open: (target) => resolve(target)?.open(),
  close: (target) => resolve(target)?.close(),
  configure: (patch, target) => resolve(target)?.configure(patch),
}

declare global {
  interface Window {
    EduAgent?: EduAgentAPI
  }
}

window.EduAgent = api

export { EduAgentElement }
export { defaultConfig } from './config'
export type { AgentConfig, ConfigPatch, Layout, ThemeName } from './types'
