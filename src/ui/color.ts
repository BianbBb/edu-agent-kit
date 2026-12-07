/** 一个够用的取色面板：色相条 + 明度饱和度方块 + 十六进制输入。不依赖三方库，天然在 Shadow DOM 里工作。 */

export interface ColorPanel {
  el: HTMLElement
  setValue(hex: string): void
}

interface Hsv {
  h: number
  s: number
  v: number
}

const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n))

export function normalizeHex(value: string): string | null {
  const hex = value.trim().replace(/^#/, '')
  if (/^[0-9a-f]{3}$/i.test(hex)) {
    return `#${hex
      .split('')
      .map((c) => c + c)
      .join('')}`.toLowerCase()
  }
  if (/^[0-9a-f]{6}$/i.test(hex)) return `#${hex.toLowerCase()}`
  return null
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = normalizeHex(hex) ?? '#000000'
  return [parseInt(clean.slice(1, 3), 16), parseInt(clean.slice(3, 5), 16), parseInt(clean.slice(5, 7), 16)]
}

const rgbToHex = (r: number, g: number, b: number): string =>
  `#${[r, g, b].map((n) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, '0')).join('')}`

export function hexToHsv(hex: string): Hsv {
  const [r0, g0, b0] = hexToRgb(hex)
  const r = r0 / 255
  const g = g0 / 255
  const b = b0 / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  let h = 0
  if (d) {
    if (max === r) h = ((g - b) / d) % 6
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h = (h * 60 + 360) % 360
  }
  return { h, s: max ? d / max : 0, v: max }
}

export function hsvToHex({ h, s, v }: Hsv): string {
  const c = v * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = v - c
  const table: [number, number, number][] = [
    [c, x, 0],
    [x, c, 0],
    [0, c, x],
    [0, x, c],
    [x, 0, c],
    [c, 0, x],
  ]
  const [r, g, b] = table[Math.floor((h % 360) / 60)]
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255)
}

export function createColorPanel(onChange: (hex: string, final: boolean) => void): ColorPanel {
  const el = document.createElement('div')
  el.className = 'cp'
  el.innerHTML = `
    <div class="cp-sv" tabindex="0" role="slider" aria-label="明暗与浓淡" aria-valuemin="0" aria-valuemax="100">
      <i class="cp-dot"></i>
    </div>
    <div class="cp-hue" tabindex="0" role="slider" aria-label="色相" aria-valuemin="0" aria-valuemax="359">
      <i class="cp-knob"></i>
    </div>
    <label class="cp-row"><span>#</span><input class="cp-hex" maxlength="7" spellcheck="false" autocomplete="off" aria-label="十六进制颜色"></label>
  `

  const sv = el.querySelector('.cp-sv') as HTMLElement
  const dot = el.querySelector('.cp-dot') as HTMLElement
  const hueEl = el.querySelector('.cp-hue') as HTMLElement
  const knob = el.querySelector('.cp-knob') as HTMLElement
  const hexEl = el.querySelector('.cp-hex') as HTMLInputElement

  let hsv: Hsv = { h: 16, s: 0.6, v: 0.8 }
  let typing = false

  function paint(final = false): void {
    const hex = hsvToHex(hsv)
    sv.style.background = `hsl(${hsv.h} 100% 50%)`
    dot.style.left = `${hsv.s * 100}%`
    dot.style.top = `${(1 - hsv.v) * 100}%`
    dot.style.background = hex
    knob.style.left = `${(hsv.h / 360) * 100}%`
    knob.style.background = `hsl(${hsv.h} 100% 50%)`
    sv.setAttribute('aria-valuetext', `明度 ${Math.round(hsv.v * 100)}，饱和 ${Math.round(hsv.s * 100)}`)
    hueEl.setAttribute('aria-valuenow', String(Math.round(hsv.h)))
    if (!typing) hexEl.value = hex.slice(1)
    onChange(hex, final)
  }

  function fromEvent(event: PointerEvent | MouseEvent, el2: HTMLElement, useX: boolean): void {
    const rect = el2.getBoundingClientRect()
    if (useX) {
      hsv.h = clamp(((event.clientX - rect.left) / rect.width) * 360, 0, 359.9)
    } else {
      hsv.s = clamp((event.clientX - rect.left) / rect.width, 0, 1)
      hsv.v = clamp(1 - (event.clientY - rect.top) / rect.height, 0, 1)
    }
  }

  function drag(el2: HTMLElement, useX: boolean): void {
    el2.addEventListener('pointerdown', (event) => {
      event.preventDefault()
      el2.setPointerCapture(event.pointerId)
      fromEvent(event, el2, useX)
      paint()
      const move = (ev: PointerEvent): void => {
        fromEvent(ev, el2, useX)
        paint()
      }
      const up = (): void => {
        el2.removeEventListener('pointermove', move)
        el2.removeEventListener('pointerup', up)
        el2.removeEventListener('pointercancel', up)
        paint(true)
      }
      el2.addEventListener('pointermove', move)
      el2.addEventListener('pointerup', up)
      el2.addEventListener('pointercancel', up)
    })
  }

  drag(sv, false)
  drag(hueEl, true)

  const nudge = (useX: boolean) => (event: KeyboardEvent): void => {
    const step = event.shiftKey ? 8 : 2
    if (useX) {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        hsv.h = (hsv.h + (event.key === 'ArrowRight' ? step : -step) + 360) % 360
        paint()
      }
      return
    }
    if (event.key === 'ArrowLeft') hsv.s = clamp(hsv.s - step / 100, 0, 1)
    else if (event.key === 'ArrowRight') hsv.s = clamp(hsv.s + step / 100, 0, 1)
    else if (event.key === 'ArrowUp') hsv.v = clamp(hsv.v + step / 100, 0, 1)
    else if (event.key === 'ArrowDown') hsv.v = clamp(hsv.v - step / 100, 0, 1)
    else return
    event.preventDefault()
    paint()
  }
  sv.addEventListener('keydown', nudge(false))
  hueEl.addEventListener('keydown', nudge(true))

  hexEl.addEventListener('input', () => {
    typing = true
  })
  hexEl.addEventListener('change', () => {
    typing = false
    const parsed = normalizeHex(hexEl.value)
    if (parsed) hsv = hexToHsv(parsed)
    paint(true)
  })

  return {
    el,
    setValue(hex: string) {
      hsv = hexToHsv(hex)
      paint(false)
    },
  }
}
