const ESC: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ESC[c])
}

function inline(escaped: string): string {
  const parts = escaped.split(/(`[^`\n]+`)/g)
  return parts
    .map((part, i) => {
      if (i % 2 === 1) return `<code>${part.slice(1, -1)}</code>`
      let out = part
      out = out.replace(
        /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
        '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>',
      )
      out = out.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
      out = out.replace(/(^|[\s，。；：、])\*([^*\n]+)\*(?=$|[\s，。；：、,.!?])/g, '$1<em>$2</em>')
      return out
    })
    .join('')
}

function isListItem(line: string): RegExpMatchArray | null {
  return line.match(/^\s*(?:[-*+]|\d+[.)])\s+(.*)$/)
}

/**
 * 极简 Markdown：标题行、列表、引用、围栏代码、加粗、斜体、行内代码、http 链接。
 * 先整体转义，再套标签 —— 任何输入都不会产生宿主页面上的脚本。
 * 流式输出时未闭合的围栏按代码块处理，不会把半截内容漏成 HTML。
 */
export function renderMarkdown(src: string): string {
  const lines = src.replace(/\r\n?/g, '\n').split('\n')
  const out: string[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    if (/^\s*```/.test(line)) {
      const lang = line.replace(/^\s*```/, '').trim().slice(0, 24)
      const buf: string[] = []
      i++
      while (i < lines.length && !/^\s*```/.test(lines[i])) buf.push(lines[i++])
      if (i < lines.length) i++
      const label = lang && !/^(text|txt|plain)$/i.test(lang) ? `<span class="md-lang">${escapeHtml(lang)}</span>` : ''
      out.push(`<pre class="md-pre">${label}<code>${escapeHtml(buf.join('\n'))}</code></pre>`)
      continue
    }

    if (/^\s*$/.test(line)) {
      i++
      continue
    }

    const heading = line.match(/^\s*(#{1,4})\s+(.*)$/)
    if (heading) {
      out.push(`<p class="md-h">${inline(escapeHtml(heading[2]))}</p>`)
      i++
      continue
    }

    if (/^\s*>\s?/.test(line)) {
      const buf: string[] = []
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^\s*>\s?/, ''))
      out.push(`<blockquote>${inline(escapeHtml(buf.join('\n')))}</blockquote>`)
      continue
    }

    const item = isListItem(line)
    if (item) {
      const ordered = /^\s*\d/.test(line)
      const items: string[] = []
      while (i < lines.length) {
        const current = isListItem(lines[i])
        if (!current || /^\s*\d/.test(lines[i]) !== ordered) break
        items.push(`<li>${inline(escapeHtml(current[1]))}</li>`)
        i++
      }
      out.push(ordered ? `<ol>${items.join('')}</ol>` : `<ul>${items.join('')}</ul>`)
      continue
    }

    const para: string[] = [line]
    i++
    while (i < lines.length) {
      const next = lines[i]
      if (/^\s*$/.test(next) || /^\s*```/.test(next) || /^\s*(#{1,4})\s+/.test(next) || /^\s*>\s?/.test(next))
        break
      if (isListItem(next)) break
      para.push(next)
      i++
    }
    out.push(`<p>${para.map((l) => inline(escapeHtml(l))).join('<br>')}</p>`)
  }

  return out.join('')
}

/** 朗读用：去掉标记与代码，只留能读出来的文字。 */
export function toSpeechText(src: string): string {
  return src
    .replace(/```[\s\S]*?```/g, '（这里有一段代码，略过）')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*_~]/g, '')
    .replace(/\n{2,}/g, '。')
    .replace(/\s+/g, ' ')
    .trim()
}
