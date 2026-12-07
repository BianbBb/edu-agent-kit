import type { AgentConfig } from '../types'
import { toSpeechText } from '../markdown'
import { splitSentences } from '../prompt'
import { voiceEngine } from '../config'
import { synthSentence } from './ark'

export type SpeakState = 'idle' | 'speaking'

const delay = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))

export class Speaker {
  private getCfg: () => AgentConfig
  private cancelled = false
  private state: SpeakState = 'idle'
  private audio: HTMLAudioElement | null = null
  private urls = new Set<string>()
  private voicePick: SpeechSynthesisVoice | null = null
  private waitVoices: Promise<void> | null = null
  /** 上一次是"打断正在播的内容"，Chrome 在这种情况会吞掉紧接着的 speak() */
  private interrupted = false
  /** 关掉朗读时掐断还在路上的语音请求 */
  private abort: AbortController | null = null
  /** 每次朗读一个编号：旧循环看到编号变了就闭嘴，避免打断后两段一起念 */
  private runId = 0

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
    this.runId += 1
    this.interrupted = this.state === 'speaking'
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
    if (cfg.voice.mode === 'volc' && !cfg.voice.workerUrl) {
      this.onerror?.('还没填语音服务地址：设置里填一下，或换成浏览器自带')
      return
    }
    const speech = toSpeechText(text)
    if (!speech) return
    const sentences = splitSentences(speech)
    if (!sentences.length) return

    const run = ++this.runId
    this.setState('speaking')
    this.abort?.abort()
    this.abort = new AbortController()
    try {
      const engine = voiceEngine(cfg)
      if (engine === 'ark') {
        await this.speakArk(cfg, sentences, run)
      } else if (engine === 'volc') {
        await this.speakVolc(cfg, sentences, run)
      } else {
        await this.speakBrowser(sentences, cfg.voice.speed, run)
      }
    } catch (err) {
      if (!this.cancelled) this.onerror?.((err as Error).message || '朗读失败')
    } finally {
      this.audio = null
      this.abort = null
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

  /** Chrome 首次取声音列表是空的，要等 voiceschanged；这之前 speak 会静默失败 */
  private voicesReady(): Promise<void> {
    if (window.speechSynthesis?.getVoices().length) return Promise.resolve()
    if (this.waitVoices) return this.waitVoices
    this.waitVoices = new Promise<void>((resolve) => {
      const synth = window.speechSynthesis
      if (!synth) {
        resolve()
        return
      }
      let settled = false
      const finish = (): void => {
        if (settled) return
        settled = true
        synth.removeEventListener('voiceschanged', finish)
        resolve()
      }
      synth.addEventListener('voiceschanged', finish)
      setTimeout(finish, 1200)
    }).then(() => {
      this.waitVoices = null
    })
    return this.waitVoices
  }

  private utterChunk(text: string, rate: number, run: number, retried = false): Promise<void> {
    return new Promise((resolve, reject) => {
      const synth = window.speechSynthesis
      if (!synth) {
        reject(new Error('这个浏览器不支持语音朗读。'))
        return
      }
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'zh-CN'
      utterance.rate = Math.min(2, Math.max(0.5, rate))
      const voice = this.pickVoice()
      if (voice) utterance.voice = voice

      let settled = false
      let started = false
      const timers: number[] = []
      const clear = (): void => {
        for (const id of timers) window.clearTimeout(id)
      }
      const finish = (err?: Error): void => {
        if (settled) return
        settled = true
        clear()
        if (err) reject(err)
        else resolve()
      }
      // Chrome 偶尔把第一句吞掉：1.2 秒还没开始，就重发一次
      const startGuard = window.setTimeout(() => {
        if (settled || started) return
        try {
          synth.cancel()
        } catch {
          /* ignore */
        }
        if (!retried) {
          void this.utterChunk(text, rate, run, true).then(resolve, reject)
          settled = true
          clear()
          return
        }
        finish(new Error('这台电脑的朗读引擎没有出声：先在系统里装中文语音包，或改用火山语音。'))
      }, 1200)
      timers.push(startGuard)
      // 引擎挂掉时 onend 永远不来：到点收手，别让按钮卡在"朗读中"
      timers.push(
        window.setTimeout(() => {
          try {
            synth.cancel()
          } catch {
            /* ignore */
          }
          finish()
        }, Math.max(5000, text.length * 420)),
      )

      utterance.onstart = () => {
        started = true
      }
      utterance.onend = () => finish()
      utterance.onerror = (event) => {
        const reason = (event as SpeechSynthesisErrorEvent).error || 'synthesis-failed'
        if (reason === 'interrupted' || reason === 'canceled' || this.cancelled || run !== this.runId) {
          finish()
          return
        }
        if (!retried) {
          void this.utterChunk(text, rate, run, true).then(resolve, reject)
          settled = true
          clear()
          return
        }
        if (reason === 'not-allowed') finish(new Error('浏览器拦截了自动朗读，先在页面上点一下，再点喇叭。'))
        else finish(new Error('朗读没有出声：换一个音色，或改用火山语音。'))
      }
      try {
        synth.speak(utterance)
      } catch (err) {
        finish(err as Error)
      }
    })
  }

  private async speakBrowser(sentences: string[], rate: number, run: number): Promise<void> {
    if (!window.speechSynthesis) throw new Error('这个浏览器不支持语音朗读。')
    await this.voicesReady()
    if (this.interrupted) {
      // 上一次是被打断的：先让 cancel 落地，否则新句子不会出声
      await delay(80)
      try {
        window.speechSynthesis.resume()
      } catch {
        /* ignore */
      }
      this.interrupted = false
    }
    if (!window.speechSynthesis.getVoices().length) {
      throw new Error('这台电脑没有中文朗读音色：换 Edge 打开这一页，或在系统里装一个中文语音包。')
    }
    for (const sentence of sentences) {
      if (this.cancelled || run !== this.runId) return
      await this.utterChunk(sentence, rate, run)
      if (this.cancelled || run !== this.runId) return
      // 句子之间留一点缝，Chrome 连续 speak 容易把后一句吞掉
      await delay(60)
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

  /** 方舟直连：逐句合成成音频地址，预取下一句；用 <audio> 播（音频域名不带 CORS）。 */
  private async speakArk(cfg: AgentConfig, sentences: string[], run: number): Promise<void> {
    const signal = this.abort?.signal
    let next: Promise<string> | null = null
    for (let i = 0; i < sentences.length; i++) {
      if (this.cancelled || run !== this.runId) return
      const current = next ?? synthSentence(cfg, sentences[i], signal)
      next = i + 1 < sentences.length ? synthSentence(cfg, sentences[i + 1], signal) : null
      next?.catch(() => undefined)
      const url = await current
      if (this.cancelled || run !== this.runId) return
      await this.playUrl(url)
    }
  }

  private async speakVolc(cfg: AgentConfig, sentences: string[], run: number): Promise<void> {
    let next: Promise<string> | null = null
    for (let i = 0; i < sentences.length; i++) {
      if (this.cancelled || run !== this.runId) return
      const current = next ?? this.fetchTts(cfg, sentences[i])
      next = i + 1 < sentences.length ? this.fetchTts(cfg, sentences[i + 1]) : null
      // 预取下一句失败不能让整段朗读崩掉：这里单独吞掉，循环下一轮会重新取。
      next?.catch(() => undefined)
      const url = await current
      if (this.cancelled || run !== this.runId) return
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
