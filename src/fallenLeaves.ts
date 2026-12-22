import * as T from 'three'
import { accessCovers, ribs, warning } from './tactile.ts'
import { elevation } from './pavement.ts'
import type { World } from './world.ts'
import type { Season } from './calendar.ts'
import { ripeness, type TreeSite } from './treeSeasons.ts'

const routes = [...ribs()]
// Keep all four edges of even the widest leaf clear of raised tiles and covers.
export function canSettle(x: number, z: number) {
  for (const [u, v] of warning) if ((x - u) ** 2 + (z - v) ** 2 < 0.54 ** 2) return false
  for (const [u, v] of accessCovers) if ((x - u) ** 2 + (z - v) ** 2 < 0.46 ** 2) return false
  for (const [a, b, u, v] of routes) {
    const dx = u - a,
      dz = v - b
    const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)))
    if ((x - a - t * dx) ** 2 + (z - b - t * dz) ** 2 < 0.36 ** 2) return false
  }
  return true
}

const amount: Record<Season, number> = { spring: 0.055, summer: 0.032, autumn: 1, winter: 0.31 }
export function scatterPlan(sites: TreeSite[], mobile: boolean) {
  const patches = []
  for (const site of sites) {
    const { x, z, radius, habit } = site
    let seed = (ripeness(x, z) * 4294967296) >>> 0
    const next = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
    const side = next() * Math.PI * 2
    // Two little drifts per tree, and a few singles further out. The phone
    // keeps a subset of the same leaves around every well, in every season.
    const count = habit === 'green' ? 20 : 64
    for (let j = 0; j < (mobile ? count * 0.625 : count); j++) {
      const a = side + (j % 4 === 0 ? next() * Math.PI * 2 : (j % 2) * 2.31 + (next() - 0.5) * 1.34)
      const r = radius + 0.108 + next() ** 2 * (j % 4 === 0 ? 1.85 : 0.59)
      const u = x + r * Math.cos(a),
        v = z + r * Math.sin(a)
      const angle = next() * 6.28,
        size = 0.036 + next() * 0.04
      const priority = next(),
        tone = next()
      if (!canSettle(u, v)) continue
      patches.push({ x: u, z: v, angle, size, priority, tone, habit })
    }
  }
  return patches.sort((a, b) => a.priority - b.priority)
}

export function fallenLeaves(w: World, sites: TreeSite[]) {
  const patches = scatterPlan(sites, w.mobile).filter(({ x, z }) => w.clear(x, z, 0.081))
  const xyz: number[] = [],
    indices: number[] = [],
    rgb: number[] = []
  const faces = [0, 1, 2, 0, 2, 3, 1, 4, 2, 2, 4, 5, 2, 5, 3]
  const light = [0.63, 0.78, 1.13, 0.96, 0.74, 0.88]
  for (const { x, z, size, angle, habit, tone } of patches) {
    const c = Math.cos(angle) * size,
      s = Math.sin(angle) * size
    const start = xyz.length / 3
    // Fold about the midrib. A split fan follows the golden street trees.
    const fan = habit === 'gold'
    const width = fan ? 0.75 : 0.42
    for (const [a, b, h] of [
      [-1, 0, 0.05],
      [0.02, -width, 0],
      [0.13, 0, 0.16],
      [0.02, width, 0.06],
      [fan ? 0.97 : 0.85, fan ? -0.42 : -0.14, 0.2],
      [fan ? 0.9 : 1, fan ? 0.48 : 0.02, 0.12],
    ]) {
      const u = x + a * c - b * s,
        v = z + a * s + b * c
      xyz.push(u, elevation(u, v) + 0.005 + size * h * (0.62 + tone), v)
      rgb.push(0, 0, 0)
    }
    for (const j of faces) indices.push(start + j)
  }
  const geometry = new T.BufferGeometry()
  const color = new T.Float32BufferAttribute(rgb, 3)
  geometry.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geometry.setAttribute('color', color)
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  const fallen = new T.Mesh(geometry, mat)
  fallen.name = 'Trees / litter'
  fallen.receiveShadow = true
  w.scene.add(fallen)
  w.tick(() => mat.color.setScalar(1 - 0.36 * w.wetness))
  const tint = new T.Color()
  return (season: Season) => {
    let n = 0
    for (const { priority, habit, tone } of patches) {
      if (priority > amount[season]) break
      const hue =
        season === 'autumn'
          ? (habit === 'gold' ? 0.118 : 0.034) + 0.075 * tone
          : 0.068 + 0.06 * tone
      tint.setHSL(hue, season === 'autumn' ? 0.68 : 0.33, 0.29 + 0.26 * tone, T.SRGBColorSpace)
      for (const k of light) {
        color.setXYZ(n++, tint.r * k, tint.g * k, tint.b * k)
      }
    }
    color.needsUpdate = true
    geometry.setDrawRange(0, (n / light.length) * faces.length)
  }
}
