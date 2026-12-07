import type { AgentConfig } from '../types'
import { toSpeechText } from '../markdown'
import { splitSentences } from '../prompt'

export type SpeakState = 'idle' | 'speaking'

export class Speaker {
  private getCfg: () => AgentConfig
  private cancelled = false
  private state: SpeakState = 'idle'
  private audio: HTMLAudioElement | null = null
  private urls = new Set<string>()
  private voicePick: SpeechSynthesisVoice | null = null

  onstate?: (state: SpeakState) => void
  onerror?: (message: string) => void

  constructor(getCfg: () => AgentConfig) {
    this.getCfg = getCfg
  }

  get speaking(): boolean {
    return this.state === 'speaking'
  }

  stop(): void {
    this.cancelled = true
    try {
      window.speechSynthesis?.cancel()
    } catch {
      /* ignore */
    }
    if (this.audio) {
      try {
        this.audio.pause()
        this.audio.removeAttribute('src')
      } catch {
        /* ignore */
      }
    }
    this.audio = null
    this.releaseUrls()
    this.setState('idle')
  }

  async speak(text: string): Promise<void> {
    this.stop()
    this.cancelled = false

    const cfg = this.getCfg()
    if (cfg.voice.mode === 'off') return
    const speech = toSpeechText(text)
    if (!speech) return
    const sentences = splitSentences(speech)
    if (!sentences.length) return

    this.setState('speaking')
    try {
      if (cfg.voice.mode === 'volc' && cfg.voice.workerUrl) {
        await this.speakVolc(cfg, sentences)
      } else {
        await this.speakBrowser(sentences, cfg.voice.speed)
      }
    } catch (err) {
      if (!this.cancelled) this.onerror?.((err as Error).message || '朗读失败')
    } finally {
      this.audio = null
      this.releaseUrls()
      this.setState('idle')
    }
  }

  private setState(state: SpeakState): void {
    if (this.state === state) return
    this.state = state
    this.onstate?.(state)
  }

  private releaseUrls(): void {
    for (const url of this.urls) URL.revokeObjectURL(url)
    this.urls.clear()
  }

  private pickVoice(): SpeechSynthesisVoice | null {
    if (this.voicePick) return this.voicePick
    const voices = window.speechSynthesis?.getVoices() ?? []
    this.voicePick =
      voices.find((v) => /^zh[-_]CN/i.test(v.lang) && /female|女|xiaoxiao|ting|hui/i.test(v.name)) ??
      voices.find((v) => /^zh/i.test(v.lang)) ??
      null
    return this.voicePick
  }

  private utter(text: string, rate: number): Promise<void> {
    return new Promise((resolve) => {
      if (!window.speechSynthesis) {
        resolve()
        return
      }
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'zh-CN'
      utterance.rate = Math.min(2, Math.max(0.5, rate))
      const voice = this.pickVoice()
      if (voice) utterance.voice = voice
      utterance.onend = () => resolve()
      utterance.onerror = () => resolve()
      window.speechSynthesis.speak(utterance)
    })
  }

  private async speakBrowser(sentences: string[], rate: number): Promise<void> {
    if (!window.speechSynthesis) throw new Error('这个浏览器不支持语音朗读。')
    for (const sentence of sentences) {
      if (this.cancelled) return
      await this.utter(sentence, rate)
    }
  }

  private async fetchTts(cfg: AgentConfig, text: string): Promise<string> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (cfg.voice.apiKey) headers['x-tt-voice-key'] = cfg.voice.apiKey
    if (cfg.voice.appId) headers['x-tt-appid'] = cfg.voice.appId

    const res = await fetch(`${cfg.voice.workerUrl.replace(/\/+$/, '')}/tts`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        text,
        voiceType: cfg.voice.voiceType,
        speed: cfg.voice.speed,
        appid: cfg.voice.appId || undefined,
      }),
    })
    if (!res.ok) {
      const payload = (await res.json().catch(() => ({}))) as { error?: string }
      throw new Error(payload.error || `朗读服务返回 ${res.status}`)
    }
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    this.urls.add(url)
    return url
  }

  private async playUrl(url: string): Promise<void> {
    const audio = new Audio(url)
    this.audio = audio
    await new Promise<void>((resolve) => {
      audio.onended = () => resolve()
      audio.onerror = () => resolve()
      audio.play().catch(() => resolve())
    })
    if (this.audio === audio) this.audio = null
  }

  private async speakVolc(cfg: AgentConfig, sentences: string[]): Promise<void> {
    let next: Promise<string> | null = null
    for (let i = 0; i < sentences.length; i++) {
      if (this.cancelled) return
      const current = next ?? this.fetchTts(cfg, sentences[i])
      next = i + 1 < sentences.length ? this.fetchTts(cfg, sentences[i + 1]) : null
      // 预取下一句失败不能让整段朗读崩掉：这里单独吞掉，循环下一轮会重新取。
      next?.catch(() => undefined)
      const url = await current
      if (this.cancelled) return
      await this.playUrl(url)
      URL.revokeObjectURL(url)
      this.urls.delete(url)
    }
  }
}

export interface HealthResult {
  ok: boolean
  voice: boolean
  chat: boolean
}

export async function checkWorker(workerUrl: string): Promise<HealthResult> {
  const base = workerUrl.replace(/\/+$/, '')
  if (!base) throw new Error('还没有填语音服务地址。')
  let res: Response
  try {
    res = await fetch(`${base}/health`)
  } catch {
    throw new Error('连不上这个地址，确认 Worker 已部署且域名没写错。')
  }
  if (!res.ok) throw new Error(`服务返回 ${res.status}`)
  return (await res.json()) as HealthResult
}
