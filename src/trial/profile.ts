import type { WebGLRenderer } from 'three'
import { sceneStorage } from '../frameStats.ts'
import { summarize } from './record.ts'
import type { World } from '../world.ts'

// Additional timings are opt-in. A timer query can itself change a frame.
// One outstanding query, no gl.finish, screenshots or polling in a wait loop.
export class Profile {
  private gl?: WebGL2RenderingContext
  private ext?: { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number }
  private current?: WebGLQuery
  private open = false
  private draws = 0
  private discarded = 0
  private cpu: number[] = []
  private gpu: number[] = []
  private frame = 0
  private shadow = 0
  private mirror = 0
  private pages: Record<string, number[]> = {}
  private since = 0
  private memory?: ReturnType<typeof sceneStorage>
  private startHeap: number | null = null
  private peakHeap: number | null = null
  private highest = 0
  private attempts = 0

  private heap() {
    return (
      (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize ?? null
    )
  }
  setup(world: World, gpu: WebGLRenderer) {
    this.memory = sceneStorage(world.scene)
    this.startHeap = this.heap()
    this.peakHeap = this.startHeap
    const gl = (this.gl = gpu.getContext() as WebGL2RenderingContext)
    this.ext = gl.getExtension('EXT_disjoint_timer_query_webgl2') ?? undefined
  }
  begin(gpu: WebGLRenderer, started: number) {
    this.since = started
    this.frame = gpu.info.render.frame
    if (gpu.shadowMap.needsUpdate) this.shadow++
    if (++this.draws % 120 === 1) {
      const heap = this.heap()
      if (heap !== null) this.peakHeap = Math.max(heap, this.peakHeap ?? 0)
    }
    const gl = this.gl,
      ext = this.ext
    if (!gl || !ext || gl.isContextLost()) return
    if (this.current && gl.getQueryParameter(this.current, gl.QUERY_RESULT_AVAILABLE)) {
      if (gl.getParameter(ext.GPU_DISJOINT_EXT)) this.discarded++
      else {
        const ns = gl.getQueryParameter(this.current, gl.QUERY_RESULT)
        if (ns > 0) this.gpu.push(ns / 1e6)
        else this.discarded++
      }
      gl.deleteQuery(this.current)
      this.current = undefined
    }
    if (!this.current && this.draws % 23 === 1 && this.gpu.length < 8192) {
      const q = gl.createQuery()
      if (q) {
        this.attempts++
        gl.beginQuery(ext.TIME_ELAPSED_EXT, q)
        this.current = q
        this.open = true
      }
    }
  }
  end(gpu: WebGLRenderer, stage: string) {
    if (this.open) {
      this.gl!.endQuery(this.ext!.TIME_ELAPSED_EXT)
      this.open = false
    }
    // CPU wall time includes any driver stalls, not the GPU time.
    const ms = performance.now() - this.since
    if (this.cpu.length < 144000) {
      this.cpu.push(ms)
      ;(this.pages[stage] ??= []).push(ms)
    }
    if (gpu.info.render.frame - this.frame > 1) this.mirror++
    this.highest = Math.max(this.highest, gpu.info.memory.geometries)
  }
  report() {
    const costs = (ms: number[]) => {
      const n = summarize(ms)
      return n && { samples: n.frames, p50: n.p50, p95: n.p95, p99: n.p99 }
    }
    return {
      frames: this.draws,
      cpuSubmitMs: costs(this.cpu),
      gpuMs: costs(this.gpu) ?? null,
      gpuTimer: !!this.ext,
      queries: this.attempts,
      discarded: this.discarded,
      shadowUpdates: this.shadow,
      reflections: this.mirror,
      stages: Object.fromEntries(Object.entries(this.pages).map(([k, v]) => [k, costs(v)])),
      initialMesh: this.memory,
      peakGeometries: this.highest,
      heapStart: this.startHeap,
      heapPeak: this.peakHeap,
      heapEnd: this.heap(),
    }
  }
}

export function transfers() {
  // Totals only. Do not export resource URLs, browser identity or player data.
  const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[]
  let transfer = 0,
    encoded = 0,
    decoded = 0,
    unknown = 0
  for (const item of resources) {
    transfer += item.transferSize || 0
    encoded += item.encodedBodySize || 0
    decoded += item.decodedBodySize || 0
    if (!item.transferSize) unknown++
  }
  return { resources: resources.length, transfer, encoded, decoded, zeroOrUnavailable: unknown }
}
