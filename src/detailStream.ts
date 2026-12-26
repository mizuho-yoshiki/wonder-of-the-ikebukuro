import * as T from 'three'

// Road, collision, silhouettes and the simulation are permanent. Only
// disposable *detail* geometry lives here. Grid coordinates use the same
// metres as the walking map, including west and north of the origin.
export const tileSize = 32
export const districtAt = (x: number, z: number) =>
  Math.floor(x / tileSize) + '/' + Math.floor(z / tileSize)

export type Extent = { left: number; right: number; top: number; bottom: number }
export function extent(x: number, z: number): Extent {
  return { left: x, right: x, top: z, bottom: z }
}
export function include(e: Extent, x: number, z: number) {
  e.left = Math.min(e.left, x)
  e.right = Math.max(e.right, x)
  e.top = Math.min(e.top, z)
  e.bottom = Math.max(e.bottom, z)
}
function separation(x: number, z: number, e: Extent) {
  const dx = Math.max(0, e.left - x, x - e.right)
  const dz = Math.max(0, e.top - z, z - e.bottom)
  return Math.sqrt(dx * dx + dz * dz)
}

// Shared inert placeholder. Never dispose it, edit its draw range, or
// attach attributes. Only the unique geometry returned by build() is owned.
const vacant = new T.BufferGeometry()
const prepare = 8
const release = 20

type Layer = {
  mesh: T.Mesh
  build: () => T.BufferGeometry
  range?: (distance: number, radius: number, g: T.BufferGeometry) => void
}
type Band = { bounds: Extent; radius: number; layers: Layer[]; distance: number; count: number }
type District = Map<number, Band>

export class DistrictStream {
  private cells = new Map<string, District>()
  private visible: Band[] = []
  private ahead: Band[] = []
  private built = 0
  private freed = 0
  private total = 0
  private lastX = NaN
  private lastZ = NaN
  private pending = true

  // All layers with the same draw distance in one tile enter the residency
  // window together. Their real union, not the tile centre, defines the edge.
  register(key: string, box: Extent, radius: number, layer: Layer) {
    let cell = this.cells.get(key)
    if (!cell) this.cells.set(key, (cell = new Map()))
    let band = cell.get(radius)
    if (!band) {
      band = { bounds: { ...box }, radius, layers: [], count: 0, distance: Infinity }
      cell.set(radius, band)
    }
    include(band.bounds, box.left, box.top)
    include(band.bounds, box.right, box.bottom)
    layer.mesh.geometry = vacant
    layer.mesh.visible = false
    band.layers.push(layer)
    this.pending = true
    this.total++
  }

  private load(band: Band) {
    const layer = band.layers[band.count]
    const geometry = layer.build()
    geometry.computeBoundingSphere()
    layer.mesh.geometry = geometry
    band.count++
    this.built++
  }

  update(x: number, z: number) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return
    if (x === this.lastX && z === this.lastZ && !this.pending) return
    this.lastX = x
    this.lastZ = z
    this.visible.length = this.ahead.length = 0
    // Release before loading. A map jump can cross the entire play area in
    // one frame. No factory creates collision, timers or materials on re-entry.
    for (const cell of this.cells.values())
      for (const band of cell.values()) {
        const d = (band.distance = separation(x, z, band.bounds))
        if (d <= band.radius) {
          this.visible.push(band)
          continue
        }
        if (d < band.radius + prepare && band.count < band.layers.length) this.ahead.push(band)
        for (let i = 0; i < band.count; i++) {
          const { mesh } = band.layers[i]
          mesh.visible = false
          if (d >= band.radius + release) {
            mesh.geometry.dispose()
            mesh.geometry = vacant
            this.freed++
          }
        }
        if (d >= band.radius + release) band.count = 0
      }

    // Never defer something that is already in range, even after a teleport.
    for (const band of this.visible) {
      while (band.count < band.layers.length) this.load(band)
      for (const { mesh, range } of band.layers) {
        mesh.visible = true
        if (range) range(band.distance, band.radius, mesh.geometry)
      }
    }
    this.pending = this.ahead.length > 0
    if (!this.pending) return
    this.ahead.sort((a, b) => a.distance - a.radius - (b.distance - b.radius))
    // Walking gives several metres of warning. Spread preparation over frames.
    this.load(this.ahead[0])
  }

  stats() {
    let active = 0
    for (const cell of this.cells.values()) {
      for (const band of cell.values())
        if (band.count) {
          active++
          break
        }
    }
    return {
      active,
      cells: this.cells.size,
      loaded: this.built - this.freed,
      total: this.total,
      built: this.built,
      freed: this.freed,
      pending: this.pending,
    }
  }
}
