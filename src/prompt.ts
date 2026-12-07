import type { AgentConfig, Message } from './types'
import type { Turn } from './ark'

const MAX_TURNS = 20
const MAX_CHARS = 8000

export function readPageContext(cfg: AgentConfig, doc: Document): string {
  const selector = cfg.behavior.contextSelector.trim()
  if (!selector) return ''
  try {
    const node = doc.querySelector(selector)
    const text = node?.textContent?.replace(/\s+/g, ' ').trim() ?? ''
    return text.slice(0, 4000)
  } catch {
    return ''
  }
}

export function buildSystemPrompt(cfg: AgentConfig, pageContext: string): string {
  const { persona, behavior } = cfg
  const lines: string[] = [
    `你叫「${persona.name}」，是这节${behavior.subject || ''}课的助教，面对的是${behavior.gradeLevel}学生。`,
  ]

  if (behavior.courseContext.trim()) lines.push(`【本课内容】${behavior.courseContext.trim().slice(0, 3000)}`)
  if (pageContext) lines.push(`【学生正在看的页面】${pageContext}`)

  lines.push(
    '',
    '【怎么回答】',
    behavior.socratic
      ? '- 学生提问时，先用一句话点出关键，再给一个能自己往下想的提示；不要一上来就把完整答案和全部步骤倒出来。学生追问两次以上还卡着，再给完整解法。'
      : '- 直接讲清楚，先给结论，再给理由和步骤。',
    '- 每次 2–5 句，短句，口语。需要分步时用 1. 2. 3.，不要用大标题。',
    '- 用这个年龄能懂的话解释术语，配一个生活里的例子。',
    '- 数学式子用纯文本写清楚（如 x²+2x+1=(x+1)²），不要用 LaTeX。',
    '- 不确定的地方直说「这个我不确定」，不要编。',
    '- 学生说「不会」时，别重复同一句话，换个角度或退一步问。',
  )

  if (!behavior.allowGeneral) {
    lines.push('- 只聊本课相关的内容；学生跑题时，用一句话把话题拉回来。')
  }
  lines.push('- 不评价学生本人，只针对回答内容。')

  return lines.join('\n')
}

export function buildTurns(cfg: AgentConfig, history: Message[], pageContext: string): Turn[] {
  const turns: Turn[] = [{ role: 'system', content: buildSystemPrompt(cfg, pageContext) }]
  const recent = history.filter((m) => m.content.trim().length > 0).slice(-MAX_TURNS)
  for (const msg of recent) {
    turns.push({
      role: msg.role,
      content: msg.content.length > MAX_CHARS ? msg.content.slice(0, MAX_CHARS) + '…' : msg.content,
    })
  }
  return turns
}

/** 供朗读使用的句子切分：按中文标点断，每句不超过 80 字。 */
export function splitSentences(text: string): string[] {
  const chunks = text
    .replace(/\s+/g, ' ')
    .split(/(?<=[。！？!?；;\n])/)
    .map((s) => s.trim())
    .filter(Boolean)
  const out: string[] = []
  for (const chunk of chunks) {
    if (chunk.length <= 80) {
      out.push(chunk)
      continue
    }
    for (let i = 0; i < chunk.length; i += 60) out.push(chunk.slice(i, i + 60))
  }
  return out
}
