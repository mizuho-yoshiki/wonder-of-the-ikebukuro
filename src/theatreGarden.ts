import * as T from 'three'
import type { Habit } from './treeSeasons.ts'
import type { Batch } from './shops/mesh.ts'
import type { World } from './world.ts'
import type { Point } from './bounds.ts'
import { finish } from './fixtures.ts'

// The theatre is built before the park. Keep planting centres with their
// local batches until the terrace and forecourt transforms are known.
type Plant = { centre: T.Vector3; phase: number; tree: boolean; hedge: boolean }
const beds = new WeakMap<Batch, Plant[]>()
const groves = new WeakMap<World, Plant[]>()

export function theatreShrub(
  b: Batch,
  x: number,
  y: number,
  z: number,
  j: number,
  k: number,
  kind: 'shrub' | 'sapling' | 'hedge' = 'shrub',
) {
  const row = beds.get(b) ?? []
  const phase = x * 7.32 + z * 3.11 + j * 5.86 + k * 1.72
  row.push({ centre: new T.Vector3(x, y, z), phase, tree: kind === 'sapling', hedge: kind === 'hedge' })
  beds.set(b, row)
}

export function finishTheatreBed(w: World, b: Batch, name: string, at: Point, yaw: number) {
  const fixture = finish(w, b, name, at, yaw)
  fixture.updateMatrix()
  const plants = groves.get(w) ?? []
  for (const plant of beds.get(b) ?? []) {
    plant.centre.applyMatrix4(fixture.matrix)
    plants.push(plant)
  }
  groves.set(w, plants)
  beds.delete(b)
}

type Frond = (
  p: T.Vector3,
  size: number,
  angle: number,
  lift: number,
  tint: T.Color,
  habit: Habit,
) => void
// Reuse the park's four twig patterns, seasonal colours and single canopy
// draw call. Crossed branches fill the sides, then a flatter one caps the
// hedge so it stays dense from eye level and the upper gallery.
export function theatreLeaves(w: World, frond: Frond) {
  const tint = new T.Color()
  for (const { centre, phase, tree, hedge } of groves.get(w) ?? []) {
    const habit: Habit = tree ? 'sapling' : 'hedge'
    const size = (tree ? 1.13 : 0.86) + 0.085 * Math.sin(phase)
    centre.y += 0.04 * Math.cos(phase * 3.17)
    tint.setHSL(
      (tree ? 0.22 : 0.244) + 0.028 * Math.sin(phase * 2.1),
      0.39,
      (tree ? 0.5 : 0.34) + 0.061 * Math.cos(phase * 1.63),
      T.SRGBColorSpace,
    )
    frond(centre, size, phase, 0.12 + 0.26 * Math.cos(phase), tint, habit)
    frond(centre, size, phase + 1.56, 0.43 + 0.4 * Math.sin(phase), tint, habit)
    if (!w.mobile) frond(centre, size * 1.08, phase + 0.71, -0.56, tint, habit)
    centre.y += size * (tree ? 0.09 : 0.205)
    // The low rows at the theatre drop-off form a continuous clipped top
    // between openings. Broaden the horizontal spray only, keeping the
    // same height and not inserting a new tree at the steps.
    frond(centre, size * (hedge ? 1.21 : 1), phase + 1.19, 1.39, tint, habit)
  }
  groves.delete(w)
}
