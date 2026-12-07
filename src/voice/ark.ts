// 方舟的语音：和文字对话同一个 Key，浏览器直连，不需要转发服务。
// TTS 走 /contents/generations 拿音频地址，用 <audio> 播放（音频域名不带 CORS，不能 fetch 成 blob）。
// ASR 走 /files 上传 + /responses 的 input_audio，让多模态模型把录音转成文字。

import type { AgentConfig } from '../types'

export const ARK_SPEECH_MODEL = 'doubao-seed-audio-1-5-261128'
export const ARK_ASR_MODEL = 'doubao-seed-2-1-lite-260915'

function friendly(status: number, body: string): string {
  if (status === 401 || status === 403) return '方舟的 Key 无效，或者没有这个语音模型的权限。'
  if (/ModelNotOpen|not open/i.test(body)) {
    return '这个语音模型还没开通：去方舟控制台「开通管理」把 Doubao-Seed-Audio-1.5 打开。'
  }
  if (status === 429) return '调用太频繁了，等一下再试。'
  if (/InvalidEndpointOrModel|NotFound/i.test(body)) return '语音模型不可用（可能已经下线），换一个再用。'
  return `语音服务返回 ${status}`
}

async function postJson(url: string, key: string, payload: unknown, signal?: AbortSignal): Promise<any> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify(payload),
    signal,
  })
  const text = await res.text()
  if (!res.ok) throw new Error(friendly(res.status, text))
  try {
    return JSON.parse(text)
  } catch {
    throw new Error('语音服务返回的不是 JSON')
  }
}

/** 一句话合成成音频地址。地址 24 小时内有效，用 <audio src> 直接播。 */
export async function synthSentence(cfg: AgentConfig, text: string, signal?: AbortSignal): Promise<string> {
  const rate = Math.round((cfg.voice.speed - 1) * 100)
  const data = await postJson(
    `${cfg.llm.baseUrl}/contents/generations`,
    cfg.llm.apiKey,
    {
      model: ARK_SPEECH_MODEL,
      content: [{ type: 'text', text }],
      output_format: 'mp3',
      audio_config: { speech_rate: Math.max(-50, Math.min(100, rate)) },
    },
    signal,
  )
  const url = data?.content?.audios?.[0]?.url
  if (!url) throw new Error('没有拿到音频地址')
  return url as string
}

/** 把 16k 单声道 PCM 包成 WAV，方便上传。 */
function toWav(pcm: Int16Array, rate = 16000): Blob {
  const bytes = pcm.length * 2
  const buffer = new ArrayBuffer(44 + bytes)
  const view = new DataView(buffer)
  const ascii = (offset: number, text: string): void => {
    for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i))
  }
  ascii(0, 'RIFF')
  view.setUint32(4, 36 + bytes, true)
  ascii(8, 'WAVE')
  ascii(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, rate, true)
  view.setUint32(28, rate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  ascii(36, 'data')
  view.setUint32(40, bytes, true)
  new Int16Array(buffer, 44).set(pcm)
  return new Blob([buffer], { type: 'audio/wav' })
}

/** 录音转文字：先传文件，再让多模态模型转写。 */
export async function transcribeArk(cfg: AgentConfig, pcm: Int16Array, signal?: AbortSignal): Promise<string> {
  const form = new FormData()
  form.append('purpose', 'user_data')
  form.append('file', toWav(pcm), 'speech.wav')

  const up = await fetch(`${cfg.llm.baseUrl}/files`, {
    method: 'POST',
    headers: { authorization: `Bearer ${cfg.llm.apiKey}` },
    body: form,
    signal,
  })
  const upText = await up.text()
  if (!up.ok) throw new Error(friendly(up.status, upText))
  let fileId = ''
  try {
    fileId = (JSON.parse(upText) as { id?: string }).id || ''
  } catch {
    /* 下面统一报错 */
  }
  if (!fileId) throw new Error('录音上传失败')

  const data = await postJson(
    `${cfg.llm.baseUrl}/responses`,
    cfg.llm.apiKey,
    {
      model: ARK_ASR_MODEL,
      input: [
        {
          role: 'user',
          content: [
            { type: 'input_audio', file_id: fileId },
            { type: 'input_text', text: '把这段录音转成文字，只输出转写结果，不要解释。' },
          ],
        },
      ],
    },
    signal,
  )

  const text = pickText(data)
  if (!text) throw new Error('没听出内容，再说一次')
  return text.trim()
}

/** Responses 的正常形状是 output[].content[].type==='output_text'，但接口会加 reasoning 项，这里只挑 message。 */
function pickText(data: any): string {
  const out: any[] = Array.isArray(data?.output) ? data.output : []
  for (const item of out) {
    if (item?.type !== 'message') continue
    const parts: any[] = Array.isArray(item.content) ? item.content : []
    const text = parts
      .filter((p) => p?.type === 'output_text' && typeof p.text === 'string')
      .map((p) => p.text)
      .join('')
    if (text) return text
  }
  return typeof data?.output_text === 'string' ? data.output_text : ''
}
