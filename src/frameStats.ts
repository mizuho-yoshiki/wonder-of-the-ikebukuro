import type { Object3D, Mesh, InstancedMesh } from 'three'

// A rolling window of actual animation intervals. The simulation clamps its
// time step for physics, so it must never be used to calculate frame rates.
export class FrameStats {
  private previous?: number
  private head = 0
  private count = 0
  private times = new Float64Array(120)
  private triangles = new Float64Array(120)
  private calls = new Float64Array(120)

  pause() {
    this.previous = undefined
  }
  clear() {
    this.pause()
    this.count = this.head = 0
  }
  sample(time: number, triangles: number, calls: number) {
    const last = this.previous
    this.previous = time
    if (last === undefined || time <= last) return
    this.times[this.head] = time - last
    this.triangles[this.head] = triangles
    this.calls[this.head] = calls
    this.head = (this.head + 1) % this.times.length
    this.count = Math.min(this.times.length, this.count + 1)
  }
  summary() {
    if (!this.count) return
    const times = this.times.slice(0, this.count).sort()
    const avg = (values: Float64Array) =>
      values.subarray(0, this.count).reduce((a, b) => a + b, 0) / this.count
    return {
      count: this.count,
      fps: 1000 / avg(times),
      median: (times[Math.floor((this.count - 1) / 2)] + times[Math.floor(this.count / 2)]) / 2,
      slowest: times[this.count - 1],
      p95: times[Math.ceil(this.count * 0.95) - 1],
      triangles: Math.round(avg(this.triangles)),
      calls: Math.round(avg(this.calls)),
    }
  }
}

// Mesh attributes and indices resident in the scene, even on invisible
// meshes. Include interleaved and shared buffers once. No textures, driver
// memory, JS recipes or device information. No references survive the call.
export function sceneStorage(scene: Object3D) {
  const objects = new Set(),
    buffers = new Set()
  let bytes = 0
  function visit(a: { array: ArrayLike<number> }) {
    const data = a.array
    if (!ArrayBuffer.isView(data) || buffers.has(data.buffer)) return
    bytes += data.buffer.byteLength
    buffers.add(data.buffer)
  }
  scene.traverse((o) => {
    // Instance attributes belong to each object, even for shared geometry.
    const obj = o as InstancedMesh
    if (obj.isInstancedMesh) {
      visit(obj.instanceMatrix)
      if (obj.instanceColor) visit(obj.instanceColor)
    }
    const g = (o as Mesh).geometry
    if (!g || objects.has(g) || !g.attributes.position) return
    objects.add(g)
    if (g.index) visit(g.index)
    for (const a of Object.values(g.attributes)) visit(a)
    for (const morphs of Object.values(g.morphAttributes)) {
      if (morphs) for (const a of morphs) visit(a)
    }
  })
  return { bytes, geometries: objects.size }
}
