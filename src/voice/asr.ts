import type { AgentConfig } from '../types'

interface SRAlternative {
  transcript: string
}
interface SRResult {
  0: SRAlternative
  isFinal: boolean
}
interface SREvent extends Event {
  resultIndex: number
  results: { length: number; [index: number]: SRResult }
}
interface SRErrorEvent extends Event {
  error?: string
}
interface SpeechRecognitionLike extends EventTarget {
  lang: string
  interimResults: boolean
  continuous: boolean
  maxAlternatives: number
  start(): void
  stop(): void
  abort(): void
  onresult: ((event: SREvent) => void) | null
  onerror: ((event: SRErrorEvent) => void) | null
  onend: (() => void) | null
}

type SRCtor = new () => SpeechRecognitionLike

function ctor(): SRCtor | null {
  const w = window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export function browserAsrAvailable(): boolean {
  return ctor() !== null
}

/** 浏览器自带识别：零配置，但国内 Chrome 依赖谷歌服务，常常不可用。 */
export class BrowserASR {
  private rec: SpeechRecognitionLike | null = null

  start(opts: {
    onInterim: (text: string) => void
    onFinal: (text: string) => void
    onError: (message: string) => void
  }): boolean {
    const Ctor = ctor()
    if (!Ctor) {
      opts.onError('这个浏览器不支持语音识别，请在设置里改用火山语音。')
      return false
    }
    this.stop()
    const rec = new Ctor()
    this.rec = rec
    rec.lang = 'zh-CN'
    rec.interimResults = true
    rec.continuous = false
    rec.maxAlternatives = 1

    let finalText = ''
    rec.onresult = (event) => {
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        const text = result[0]?.transcript ?? ''
        if (result.isFinal) finalText += text
        else interim += text
      }
      opts.onInterim((finalText + interim).trim())
    }
    rec.onerror = (event) => {
      const code = event.error ?? ''
      if (code === 'not-allowed' || code === 'service-not-allowed')
        opts.onError('麦克风被拒绝，检查浏览器授权。')
      else if (code === 'network') opts.onError('浏览器识别连不上服务（国内常见），请在设置里改用火山语音。')
      else if (code === 'no-speech') opts.onError('没听清，再说一次。')
      else if (code && code !== 'aborted') opts.onError(`语音识别失败：${code}`)
    }
    rec.onend = () => {
      this.rec = null
      if (finalText.trim()) opts.onFinal(finalText.trim())
    }

    try {
      rec.start()
    } catch {
      opts.onError('识别器启动失败，稍后再试。')
      return false
    }
    return true
  }

  stop(): void {
    try {
      this.rec?.stop()
    } catch {
      /* ignore */
    }
    this.rec = null
  }
}

export async function transcribeVolc(cfg: AgentConfig, pcm: Int16Array): Promise<string> {
  const base = cfg.voice.workerUrl.replace(/\/+$/, '')
  if (!base) throw new Error('还没有填语音服务地址。')
  if (!cfg.voice.apiKey) throw new Error('还没有填语音 API Key。')

  const headers: Record<string, string> = {
    'Content-Type': 'application/octet-stream',
    'x-tt-voice-key': cfg.voice.apiKey,
  }
  if (cfg.voice.appId) headers['x-tt-appid'] = cfg.voice.appId

  let res: Response
  try {
    res = await fetch(`${base}/asr?rate=16000&format=pcm&channels=1`, {
      method: 'POST',
      headers,
      body: pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + pcm.byteLength) as ArrayBuffer,
    })
  } catch {
    throw new Error('连不上语音服务，检查 Worker 地址是否可访问。')
  }

  const payload = (await res.json().catch(() => ({}))) as { text?: string; error?: string; detail?: string }
  if (!res.ok) throw new Error(payload.error || payload.detail || `语音识别失败（${res.status}）`)
  const text = (payload.text ?? '').trim()
  if (!text) throw new Error('没有识别到内容，靠近麦克风再说一次。')
  return text
}
