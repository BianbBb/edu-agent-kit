const TARGET_RATE = 16000
const MAX_SECONDS = 60

/** 采集麦克风，停止时压成 16k / 16bit / 单声道 PCM，供火山 ASR 使用。 */
export class Recorder {
  private ctx: AudioContext | null = null
  private stream: MediaStream | null = null
  private source: MediaStreamAudioSourceNode | null = null
  private node: ScriptProcessorNode | null = null
  private chunks: Float32Array[] = []
  private startedAt = 0
  private timer = 0
  private limitHit = false
  private recording = false

  onlevel?: (rms: number) => void
  onlimit?: () => void

  get isRecording(): boolean {
    return this.recording
  }

  get seconds(): number {
    return this.recording ? (performance.now() - this.startedAt) / 1000 : 0
  }

  async start(): Promise<void> {
    if (this.recording) return
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('这个浏览器不支持录音。')
    }
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
      })
    } catch {
      throw new Error('没有拿到麦克风权限，检查浏览器地址栏的授权。')
    }

    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx()
    const source = ctx.createMediaStreamSource(stream)
    const node = ctx.createScriptProcessor(4096, 1, 1)

    this.chunks = []
    this.limitHit = false
    this.stream = stream
    this.ctx = ctx
    this.source = source
    this.node = node

    node.onaudioprocess = (event) => {
      if (!this.recording) return
      const input = event.inputBuffer.getChannelData(0)
      this.chunks.push(new Float32Array(input))
      if (this.onlevel) {
        let sum = 0
        for (let i = 0; i < input.length; i += 4) sum += input[i] * input[i]
        this.onlevel(Math.sqrt(sum / (input.length / 4)))
      }
    }

    source.connect(node)
    node.connect(ctx.destination)
    await ctx.resume()

    this.recording = true
    this.startedAt = performance.now()
    this.timer = window.setTimeout(() => {
      this.limitHit = true
      this.onlimit?.()
    }, MAX_SECONDS * 1000)
  }

  stop(): Int16Array {
    const inputRate = this.ctx?.sampleRate ?? 48000
    this.teardown()
    return downsample(this.chunks, inputRate, TARGET_RATE)
  }

  cancel(): void {
    this.teardown()
    this.chunks = []
  }

  get hitLimit(): boolean {
    return this.limitHit
  }

  private teardown(): void {
    this.recording = false
    window.clearTimeout(this.timer)
    try {
      this.node?.disconnect()
      this.source?.disconnect()
    } catch {
      /* ignore */
    }
    this.stream?.getTracks().forEach((track) => track.stop())
    void this.ctx?.close().catch(() => undefined)
    this.node = null
    this.source = null
    this.stream = null
    this.ctx = null
  }
}

function downsample(chunks: Float32Array[], inputRate: number, targetRate: number): Int16Array {
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0)
  if (!total) return new Int16Array(0)

  const all = new Float32Array(total)
  let offset = 0
  for (const chunk of chunks) {
    all.set(chunk, offset)
    offset += chunk.length
  }

  const ratio = inputRate / targetRate
  const out = new Int16Array(Math.floor(total / ratio))
  for (let i = 0; i < out.length; i++) {
    const start = Math.floor(i * ratio)
    const end = Math.min(total, Math.floor((i + 1) * ratio))
    let sum = 0
    for (let j = start; j < end; j++) sum += all[j]
    const avg = sum / Math.max(1, end - start)
    const clamped = Math.max(-1, Math.min(1, avg))
    out[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff
  }
  return out
}
