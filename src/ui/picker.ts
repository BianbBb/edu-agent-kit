/**
 * 让老师在页面上"点一下"选中一块内容。
 * 覆盖层挂在 document.body（不是 Shadow DOM 内），这样能盖住宿主页面全部元素。
 */

export interface Picked {
  selector: string
  label: string
}

/** 给元素算一个尽量短又唯一的选择器 */
export function selectorFor(el: Element): string {
  const doc = el.ownerDocument
  if (el.id) return `#${CSS.escape(el.id)}`

  const path: string[] = []
  let node: Element | null = el
  while (node && node.nodeType === 1 && node !== doc.body && path.length < 4) {
    let part = node.tagName.toLowerCase()
    const cls = [...node.classList].filter((c) => !/^ea-/.test(c)).slice(0, 2)
    if (cls.length) part += `.${cls.map((c) => CSS.escape(c)).join('.')}`
    const parent: Element | null = node.parentElement
    if (parent) {
      const same = [...parent.children].filter((c) => c.tagName === node!.tagName)
      if (same.length > 1) part += `:nth-of-type(${same.indexOf(node) + 1})`
    }
    path.unshift(part)
    const candidate = path.join(' > ')
    try {
      if (doc.querySelectorAll(candidate).length === 1) return candidate
    } catch {
      /* 选择器不合法就继续往上拼 */
    }
    node = parent
  }
  return path.join(' > ') || 'body'
}

function labelFor(el: Element): string {
  const text = (el.textContent || '').replace(/\s+/g, ' ').trim()
  const tag = el.tagName.toLowerCase()
  const first = (el.querySelector('h1,h2,h3')?.textContent || text).replace(/\s+/g, ' ').trim()
  return `${first.slice(0, 18) || tag}${first.length > 18 ? '…' : ''}`
}

export function pickElement(): Promise<Picked | null> {
  return new Promise((resolve) => {
    const box = document.createElement('div')
    box.setAttribute('data-ea-picker', '')
    Object.assign(box.style, {
      position: 'fixed',
      zIndex: '2147483600',
      pointerEvents: 'none',
      border: '2px solid #C96F4A',
      borderRadius: '6px',
      background: 'rgba(201,111,74,.10)',
      transition: 'all .06s linear',
      display: 'none',
    } as CSSStyleDeclaration)

    const tag = document.createElement('div')
    Object.assign(tag.style, {
      position: 'fixed',
      zIndex: '2147483601',
      pointerEvents: 'none',
      padding: '3px 8px',
      borderRadius: '999px',
      background: '#2B211C',
      color: '#fff',
      fontSize: '12px',
      fontFamily: 'system-ui, sans-serif',
      lineHeight: '1.4',
      whiteSpace: 'nowrap',
      display: 'none',
    } as CSSStyleDeclaration)

    let current: Element | null = null

    const cleanup = (): void => {
      window.removeEventListener('pointermove', onMove, true)
      window.removeEventListener('click', onClick, true)
      window.removeEventListener('keydown', onKey, true)
      box.remove()
      tag.remove()
    }

    const done = (value: Picked | null): void => {
      cleanup()
      resolve(value)
    }

    const paint = (el: Element | null): void => {
      current = el
      if (!el) {
        box.style.display = 'none'
        tag.style.display = 'none'
        return
      }
      const rect = el.getBoundingClientRect()
      Object.assign(box.style, {
        display: 'block',
        left: `${rect.left - 2}px`,
        top: `${rect.top - 2}px`,
        width: `${rect.width + 4}px`,
        height: `${rect.height + 4}px`,
      } as CSSStyleDeclaration)
      tag.textContent = `<${el.tagName.toLowerCase()}> ${labelFor(el)}`
      const below = rect.top > 44
      Object.assign(tag.style, {
        display: 'block',
        left: `${Math.max(6, rect.left)}px`,
        top: `${below ? rect.top - 30 : rect.bottom + 6}px`,
      } as CSSStyleDeclaration)
    }

    function onMove(event: PointerEvent): void {
      const el = document.elementFromPoint(event.clientX, event.clientY)
      if (!el || !el.tagName || el.hasAttribute('data-ea-picker')) return
      if (el.closest('edu-agent')) return
      paint(el)
    }

    function onClick(event: MouseEvent): void {
      const el = document.elementFromPoint(event.clientX, event.clientY)
      event.preventDefault()
      event.stopPropagation()
      if (!el || el.closest('edu-agent') || el.hasAttribute('data-ea-picker') || el === document.body) {
        done(null)
        return
      }
      done({ selector: selectorFor(el), label: labelFor(el) })
    }

    function onKey(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        event.preventDefault()
        done(null)
      }
    }

    document.body.append(box, tag)
    window.addEventListener('pointermove', onMove, true)
    window.addEventListener('click', onClick, true)
    window.addEventListener('keydown', onKey, true)
    void current
  })
}
