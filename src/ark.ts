import type { AgentConfig } from './types'

const ARK_HOST = 'ark.cn-beijing.volces.com'
const DEEPSEEK_HOST = 'api.deepseek.com'

/** 两家都认 {thinking:{type}}；自建兼容端点不认，传了会 400 */
const supportsThinking = (url: string): boolean => url.includes(ARK_HOST) || url.includes(DEEPSEEK_HOST)

export interface Turn {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export class AgentError extends Error {
  code: string
  constructor(code: string, message: string) {
    super(message)
    this.name = 'AgentError'
    this.code = code
  }
}

function friendly(status: number, detail: string): AgentError {
  const trimmed = detail.trim().slice(0, 300)
  if (status === 401) return new AgentError('auth', 'API Key 无效，去控制台确认没有复制错。')
  if (status === 402) return new AgentError('balance', '账户余额不够了，去控制台充一点再试。')
  if (status === 403) return new AgentError('auth', '这个 Key 没有该模型的权限，检查项目是否一致。')
  if (status === 404) return new AgentError('model', '模型还没开通或 ID 写错了：去控制台的「开通管理」开通它。')
  if (status === 429) return new AgentError('rate', '请求太频繁或免费额度用完了，等一会儿再试。')
  if (status === 400) return new AgentError('request', `请求被拒绝：${trimmed || '参数不合法'}`)
  if (status >= 500) return new AgentError('server', '模型服务暂时不可用，稍后重试。')
  return new AgentError('http', `请求失败（${status}）${trimmed ? '：' + trimmed : ''}`)
}

function extractDelta(payload: unknown): string {
  const data = payload as {
    choices?: Array<{
      delta?: { content?: string | Array<{ text?: string }> }
      message?: { content?: string }
    }>
    error?: { message?: string }
  }
  const choice = data?.choices?.[0]
  const content = choice?.delta?.content ?? (choice as { text?: string } | undefined)?.text
  if (typeof content === 'string') return content
  if (Array.isArray(content)) return content.map((part) => part?.text ?? '').join('')
  return ''
}

/**
 * 方舟（OpenAI 兼容）SSE 流式对话。返回完整文本；中断时抛出 AbortError。
 * 不依赖任何 SDK：浏览器直接 fetch，逐块解析 data: {...}。
 */
export async function streamChat(
  cfg: AgentConfig,
  turns: Turn[],
  onDelta: (text: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  if (!cfg.llm.apiKey) throw new AgentError('auth', '还没有填 API Key。')
  const url = `${cfg.llm.baseUrl.replace(/\/+$/, '')}/chat/completions`
  const body: Record<string, unknown> = {
    model: cfg.llm.model,
    messages: turns,
    stream: true,
    temperature: cfg.llm.temperature,
  }
  if (cfg.llm.maxTokens) body.max_tokens = cfg.llm.maxTokens
  if (supportsThinking(url)) body.thinking = { type: cfg.llm.thinking ? 'enabled' : 'disabled' }

  let res: Response
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cfg.llm.apiKey}` },
      body: JSON.stringify(body),
      signal,
    })
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') throw err
    throw new AgentError('network', '连不上模型服务。检查网络，或确认这个域名允许跨域调用。')
  }

  if (!res.ok) {
    let detail = ''
    try {
      const text = await res.text()
      try {
        detail = (JSON.parse(text) as { error?: { message?: string } }).error?.message ?? text
      } catch {
        detail = text
      }
    } catch {
      /* ignore */
    }
    throw friendly(res.status, detail)
  }
  if (!res.body) throw new AgentError('stream', '浏览器不支持流式响应。')

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let full = ''

  const consume = (block: string): boolean => {
    const payload = block
      .split(/\r?\n/)
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice(5).trimStart())
      .join('\n')
    if (!payload) return false
    if (payload === '[DONE]') return true
    try {
      const json = JSON.parse(payload)
      if (json?.error?.message) throw new AgentError('stream', String(json.error.message))
      const delta = extractDelta(json)
      if (delta) {
        full += delta
        onDelta(delta)
      }
    } catch (err) {
      if (err instanceof AgentError) throw err
      /* 半截 JSON 或心跳行，跳过 */
    }
    return false
  }

  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      let index = buffer.indexOf('\n\n')
      while (index >= 0) {
        const block = buffer.slice(0, index)
        buffer = buffer.slice(index + 2)
        if (consume(block)) return full
        index = buffer.indexOf('\n\n')
      }
    }
    if (buffer.trim()) consume(buffer)
  } finally {
    reader.releaseLock()
  }

  if (!full) throw new AgentError('empty', '模型没有返回内容。换个问法，或检查模型是否可用。')
  return full
}

/** 设置页的「测试连接」：发一条最短的请求，只为确认 key 与模型名可用。 */
export async function testLLM(cfg: AgentConfig): Promise<void> {
  if (!cfg.llm.apiKey) throw new AgentError('auth', '还没有填 API Key。')
  const url = `${cfg.llm.baseUrl.replace(/\/+$/, '')}/chat/completions`
  let res: Response
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cfg.llm.apiKey}` },
      body: JSON.stringify({ model: cfg.llm.model, messages: [{ role: 'user', content: 'hi' }], max_tokens: 1 }),
    })
  } catch {
    throw new AgentError('network', '连不上模型服务，检查网络或跨域设置。')
  }
  if (!res.ok) {
    let detail = ''
    try {
      const text = await res.text()
      detail = (JSON.parse(text) as { error?: { message?: string } }).error?.message ?? text
    } catch {
      /* ignore */
    }
    throw friendly(res.status, detail)
  }
  await res.arrayBuffer()
}

/**
 * 一次性短问答（非流式）。用来让模型先生成"这节课最可能被问的问题"。
 * 失败不抛给用户，调用方自己兜底。
 */
export async function chatOnce(cfg: AgentConfig, turns: Turn[], signal?: AbortSignal): Promise<string> {
  if (!cfg.llm.apiKey) throw new AgentError('auth', '还没有填 API Key。')
  const url = `${cfg.llm.baseUrl.replace(/\/+$/, '')}/chat/completions`
  let res: Response
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cfg.llm.apiKey}` },
      body: JSON.stringify({
        model: cfg.llm.model,
        messages: turns,
        temperature: 0.6,
        max_tokens: 200,
        stream: false,
        ...(supportsThinking(url) ? { thinking: { type: 'disabled' } } : {}),
      }),
      signal,
    })
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') throw err
    throw new AgentError('network', '连不上模型服务。')
  }
  if (!res.ok) {
    let detail = ''
    try {
      const text = await res.text()
      detail = (JSON.parse(text) as { error?: { message?: string } }).error?.message ?? text
    } catch {
      /* ignore */
    }
    throw friendly(res.status, detail)
  }
  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> }
  const content = data?.choices?.[0]?.message?.content
  if (typeof content !== 'string' || !content.trim()) throw new AgentError('empty', '模型没有返回内容。')
  return content.trim()
}
