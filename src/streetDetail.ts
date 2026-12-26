import * as T from 'three'
import type { Point } from './bounds.ts'
import type { World } from './world.ts'
import { Batch, type Placement, placePart, Recipe, type V } from './shops/mesh.ts'
import { districtAt, extent, include, type Extent } from './detailStream.ts'

// The permanent batch is always drawn. Small parts are routed to their
// actual pavement cell, even on a rotated facade or on the station plaza.
type Rule = (shape: T.BufferGeometry, size: V, kind: number) => boolean
type Cell = { plan: Recipe; bounds: Extent }

export class StreetDetail extends Batch {
  private readonly details = new Map<string, Cell>()
  placement?: Placement
  private readonly small: Rule
  private readonly map?: (x: number, z: number) => Point
  constructor(mobile: boolean, small: Rule, map?: (x: number, z: number) => Point) {
    super(0, mobile)
    this.small = small
    this.map = map
  }
  override add(...args: Parameters<Batch['add']>) {
    const [shape, , [u, y, d], size, kind = 0] = args
    const pose = this.placement
    if (!this.small(shape, size, kind)) {
      const start = this.position.length
      super.add(...args)
      if (pose) placePart(this, start, pose)
      return
    }
    const [x, z] = pose
      ? [pose.x + u * pose.c - d * pose.s, pose.z + u * pose.s + d * pose.c]
      : this.map
        ? this.map(u, d)
        : [u, d]
    const key = districtAt(x, z)
    let cell = this.details.get(key)
    if (!cell) {
      cell = { plan: new Recipe(0, this.mobile), bounds: extent(x, z) }
      this.details.set(key, cell)
    }
    include(cell.bounds, x, z)
    const plan = cell.plan
    plan.placement = pose
    // Scatter the removal order across the whole bed instead of stripping
    // an entire row of plants, one grille or one side of a street at once.
    const hash = Math.sin(x * 12.9898 + y * 49.414 + z * 78.233) * 43758.545
    plan.order = Math.floor((hash - Math.floor(hash)) * 64)
    plan.add(...args)
  }
  mount(world: World, base: T.Mesh, metres: number) {
    const radius = metres * (this.mobile ? 0.84 : 1)
    for (const [key, cell] of this.details) attach(world, base, key, cell, radius)
  }
}

// Keep callbacks separate from the source batch. The expanded arrays of
// the permanent shell should be collectible as soon as construction ends.
function attach(world: World, base: T.Mesh, key: string, { plan, bounds }: Cell, radius: number) {
  const counts = plan.levels()
  const mesh = new T.Mesh(world.detail ? undefined : plan.geometry(), base.material)
  mesh.name = base.name + '/detail/' + key
  // A child inherits the site's real coordinate system, visibility, season
  // and closing colours, without taking ownership of any shared textures.
  mesh.renderOrder = base.renderOrder
  base.add(mesh)
  world.detail?.register(key, bounds, radius, {
    mesh,
    build: () => plan.geometry(),
    range: (distance, far, g) => {
      const fraction = 1 - T.MathUtils.smoothstep(distance, far * 0.59, far)
      const count = counts[Math.round(64 * fraction)]
      mesh.visible = count !== 0
      g.setDrawRange(0, count)
    },
  })
}
