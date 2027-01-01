import { avenueStairs } from './avenuePlan.ts'
import { outfitterLocal } from './shops/junctionSites.ts'
import { belowStation } from './west.ts'
export type Point = [number, number]
export const area = { west: -99, east: 129, north: -146, south: 64 }
// Join the surveyed streets without unlocking the unmodelled quarters on
// either side. The park crossing opens both pavements along Theatre-dori.
export const junctionArea = { west: -125.3, east: -10.5, north: -204, south: -112 }
export const forecourtArea = { west: -110.5, east: -86, north: -114, south: -57 }
export const porchArea = { left: -0.21, right: 11.07, front: -3.72, back: 4.471 }
// Separate the two through pavements from the alley mouths. Avoid
// opening the blocks behind Sato and the rear of the IT construction lot.
export const westAreas = [
  { west: -178.5, east: -121, north: -201.2, south: -157 },
  { west: -204.6, east: -171, north: -208.25, south: -153.33 },
  { west: -136.9, east: -122, north: -212, south: -182.5 },
  { west: -181.12, east: -173.01, north: -209.1, south: -198 },
  { west: -167.5, east: -152, north: -165, south: -146.6 },
]
export const overview = {
  ...area,
  west: Math.min(...westAreas.map((a) => a.west)),
  north: Math.min(...westAreas.map((a) => a.north)),
}
function inset(x: number, z: number, a: typeof area) {
  return Math.min(x - a.west, a.east - x, z - a.north, a.south - z)
}
export function edgeDistance(x: number, z: number) {
  let d = Math.max(inset(x, z, area), inset(x, z, junctionArea), inset(x, z, forecourtArea))
  if (x < -105 && z < -132) for (const a of westAreas) d = Math.max(d, inset(x, z, a))
  // The rectangular northern limit cuts through the 12 roof. Include only
  // the surveyed pavement alongside the doughnut shop and the turning
  // space in front of the stair, not the traffic lane or the next block.
  if (x > 68 && x < 86 && z > -159 && z < -139) {
    const [u, depth] = avenueStairs[4].local(x, z)
    return Math.max(d, Math.min(u + 1.83, 6.52 - u, depth + 3.21, 10.84 - depth))
  }
  if (x < -106 && x > -118 && z > -83 && z < -60) {
    const [u, v] = outfitterLocal(x, z)
    return Math.max(
      d,
      Math.min(u - porchArea.left, porchArea.right - u, v - porchArea.front, porchArea.back - v),
    )
  }
  return x > 124 && z < -50 ? Math.max(d, belowStation(x, z)) : d
}
type Footprint = { p: Point[]; x0: number; x1: number; z0: number; z1: number }
export class Bounds {
  private discs: { x: number; z: number; r: number }[] = []
  private lots: Footprint[] = []
  // Static footprints are immutable. Pedestrians can avoid surfaces (such as
  // the wet apron of the fountain) that the player can still walk over.
  fork() {
    const child = new Bounds()
    child.discs = this.discs.slice()
    child.lots = this.lots.slice()
    return child
  }
  disc(x: number, z: number, r: number) {
    this.discs.push({ x, z, r })
  }
  box(x: number, z: number, w: number, d: number, yaw = 0) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    this.polygon(
      [
        [-w, -d],
        [w, -d],
        [w, d],
        [-w, d],
      ].map(([u, v]) => [x + (c * u + s * v) / 2, z + (c * v - s * u) / 2]),
    )
  }
  polygon(p: Point[]) {
    if (p.length < 3) return
    const xx = p.map((t) => t[0]),
      zz = p.map((t) => t[1])
    const x0 = Math.min(...xx),
      x1 = Math.max(...xx),
      z0 = Math.min(...zz),
      z1 = Math.max(...zz)
    if (x0 < area.east + 26 && x1 > overview.west - 1 && z0 < area.south + 1 && z1 > overview.north - 1)
      this.lots.push({ p, x0, x1, z0, z1 })
  }
  clear(x: number, z: number, r = 0.255) {
    if (edgeDistance(x, z) < 0) return false
    for (const a of this.discs) if ((x - a.x) ** 2 + (z - a.z) ** 2 < (r + a.r) ** 2) return false
    for (const a of this.lots) {
      if (x < a.x0 - r || z < a.z0 - r || x > a.x1 + r || z > a.z1 + r) continue
      let inside = false
      for (let i = 0, j = a.p.length - 1; i < a.p.length; j = i++) {
        const [ax, az] = a.p[j],
          [bx, bz] = a.p[i],
          dx = bx - ax,
          dz = bz - az
        if (az > z !== bz > z && x < ax + ((z - az) * dx) / dz) inside = !inside
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
        if ((ax + t * dx - x) ** 2 + (az + t * dz - z) ** 2 < r * r) return false
      }
      if (inside) return false
    }
    return true
  }
  land(x: number, z: number): Point {
    if (this.clear(x, z)) return [x, z]
    for (let r = 0.15; r < 10; r += 0.15)
      for (let a = 0; a < 6.28; a += 0.18) {
        const u = x + Math.cos(a) * r,
          v = z + Math.sin(a) * r
        if (this.clear(u, v)) return [u, v]
      }
    throw Error('歩行地点が見つかりません')
  }
  move(x: number, z: number, dx: number, dz: number): Point {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.105))
    for (let i = 0; i < n; i++) {
      const u = x + dx / n,
        v = z + dz / n
      if (this.clear(u, v)) {
        x = u
        z = v
      } else if (this.clear(u, z)) x = u
      else if (this.clear(x, v)) z = v
    }
    return [x, z]
  }
}
