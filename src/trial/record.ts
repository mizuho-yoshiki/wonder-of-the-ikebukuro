import type { Condition } from './walk.ts'
import type { WebGLRenderer } from 'three'

export type Entry = {
  condition: Condition
  scores: (number | null)[]
  note: string
  heard: boolean
  guided: boolean
  finished: boolean
  stats: ReturnType<Recorder['report']>
}
export const questions = [
  '歩いていて本物らしい',
  '誰かの暮らしを感じる',
  'もう少しここにいたい',
  '操作しやすい',
]

export function summarize(values: number[]) {
  const frames = values.length
  if (!frames) return
  const sorted = values.slice().sort((a, b) => a - b)
  const elapsed = sorted.reduce((n, x) => n + x, 0)
  const at = (p: number) => +sorted[Math.ceil(p * frames) - 1].toFixed(2)
  return {
    frames,
    slowPerMinute: +((sorted.filter((v) => v > 50).length * 60000) / elapsed).toFixed(2),
    seconds: +(elapsed / 1000).toFixed(1),
    fps: +((frames * 1000) / elapsed).toFixed(1),
    p50: at(0.5),
    p95: at(0.95),
    p99: at(0.99),
    max: at(1),
    slow: sorted.filter((v) => v > 50).length,
    verySlow: sorted.filter((v) => v > 100).length,
  }
}

// Counts intervals between real draws, including a slow shader or a long
// frame. Do not convert the fixed simulation step into a frame rate.
export class Recorder {
  ready = 0
  private last?: number
  private slowRun = 0
  private longest = 0
  private stalls = 0
  private byStage: Record<string, number[]> = {}
  audioReadyMs?: number
  private ms: number[] = []
  private calls = 0
  private triangles = 0
  private size = ''
  private textures = 0
  private changed = false
  private minutes = 0
  readonly events: Record<string, number> = {}
  readonly stops: string[] = []
  private stop?: number
  mixed = false
  record(name: string, seconds: number) {
    this.events[name] ??= +seconds.toFixed(3)
  }
  stand(time: number, moving: boolean, x: number, z: number) {
    if (moving) {
      this.stop = undefined
      return
    }
    this.stop ??= time
    if (this.stops.length < 24 && time - this.stop >= 1) {
      this.stops.push(this.stop.toFixed(1) + 's (' + x.toFixed(1) + ',' + z.toFixed(1) + ')')
      this.stop = Infinity
    }
  }
  pause() {
    this.last = undefined
    this.slowRun = 0
  }
  frame(now: number, gpu: WebGLRenderer, stage = 'walk') {
    const { info, domElement: el } = gpu
    const size = el.width + '×' + el.height
    if (this.size && this.size !== size) this.changed = true
    this.size = size
    this.textures = Math.max(this.textures, info.memory.textures)
    if (this.last !== undefined && now > this.last) {
      const delta = now - this.last
      this.minutes += delta / 60000
      // Keep long self-guided visits bounded. The 15-minute test fits even at 120Hz.
      if (this.ms.length < 144000) {
        this.ms.push(delta)
        const intervals = (this.byStage[stage] ??= [])
        intervals.push(delta)
        this.slowRun = delta > 50 ? this.slowRun + delta : 0
        this.longest = Math.max(this.longest, this.slowRun)
        if (delta > 100) this.stalls += delta - 100
        this.calls += info.render.calls
        this.triangles += info.render.triangles
      }
    }
    this.last = now
  }
  report() {
    const n = this.ms.length
    const timings = summarize(this.ms)
    return {
      readyMs: Math.round(this.ready),
      soundSetupMs: this.audioReadyMs,
      ...timings,
      slowestRunMs: Math.round(this.longest),
      clampedMs: Math.round(this.stalls),
      legs: Object.fromEntries(Object.entries(this.byStage).map(([key, group]) => [key, summarize(group)])),
      minutes: +this.minutes.toFixed(2),
      calls: n ? Math.round(this.calls / n) : null,
      triangles: n ? Math.round(this.triangles / n) : null,
      peakTextures: this.textures,
      buffer: this.size,
      resized: this.changed,
      mixed: this.mixed,
      truncated: n === 144000,
      events: { ...this.events },
      stops: this.stops.slice(),
    }
  }
}
export function cautions(entries: Entry[]) {
  const reasons: string[] = []
  if (entries.some((e) => !e.guided)) reasons.push('自由散策')
  if (entries.some((e) => e.guided && !e.finished)) reasons.push('途中終了')
  if (entries.some((e) => !e.heard)) reasons.push('消音または音の中断')
  if (entries.some((e) => e.stats.mixed)) reasons.push('条件の変更')
  if (entries.some((e) => e.stats.resized) || new Set(entries.map((e) => e.stats.buffer)).size > 1)
    reasons.push('表示サイズの変更')
  if (
    entries.some(
      (e) =>
        e.guided && e.finished && (e.stats.events.order === undefined || e.stats.events.leave === undefined),
    )
  )
    reasons.push('接客の未完了')
  // A single survey cannot establish a device-specific performance effect.
  // A large spread is a reason to repeat the set before interpreting scores.
  const times = entries
    .map((e) => e.stats.p95)
    .filter((t): t is number => t !== undefined && Number.isFinite(t) && t > 0)
  if (times.length < entries.length) reasons.push('滑らかさを測れなかった回あり')
  else if (times.length > 1 && Math.max(...times) > 1.1 * Math.min(...times))
    reasons.push('滑らかさの差（フレーム時間の95%点が1割超）')
  return reasons
}
export function suggestions(entries: Entry[]) {
  const base = entries.find((e) => e.condition === 'A')
  if (!base) return []
  const warnings: string[] = []
  if (entries.some((e) => e.stats.readyMs > base.stats.readyMs + 500))
    warnings.push('基準より準備に0.5秒以上かかった回があります。読み込み済みの状態でも比べてください。')
  if (entries.some((e) => (e.stats.slowPerMinute ?? 0) >= (base.stats.slowPerMinute ?? Infinity) + 2))
    warnings.push('50 msを超える描画の間隔が基準より毎分2回以上増えた回があります。')
  return warnings
}

export function repeatOffsets(entries: Entry[]) {
  if (entries.length !== 2 || !entries.every((e) => e.condition === 'A') || cautions(entries).length) return
  return questions.map((_, i) => {
    const a = entries[0].scores[i],
      b = entries[1].scores[i]
    return a == null || b == null ? null : Math.abs(b - a)
  })
}
export function contrasts(entries: Entry[], index: number) {
  if (cautions(entries).length) return
  const score = (c: Condition) => entries.find((v) => v.condition === c)?.scores[index]
  const a = score('A'),
    b = score('B'),
    c = score('C'),
    d = score('D')
  if (a == null || b == null || c == null || d == null) return
  return { light: [b - a, d - c], life: [c - a, d - b], together: d - c - b + a }
}
