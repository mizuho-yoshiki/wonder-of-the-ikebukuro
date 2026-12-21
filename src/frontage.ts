import type { Point } from './bounds'

type Shape = { p: Point[] }
type Lot = { p: Point[]; x0: number; x1: number; z0: number; z1: number }
function bounds({ p }: Shape): Lot {
  const x = p.map((a) => a[0]),
    z = p.map((a) => a[1])
  return { p, x0: Math.min(...x), x1: Math.max(...x), z0: Math.min(...z), z1: Math.max(...z) }
}
function inside(a: Lot, x: number, z: number) {
  if (x < a.x0 || x > a.x1 || z < a.z0 || z > a.z1) return false
  let hit = false
  for (let j = a.p.length - 1, i = 0; i < a.p.length; j = i++) {
    const [u, v] = a.p[j],
      [r, s] = a.p[i]
    if (v > z !== s > z && x < u + ((z - v) * (r - u)) / (s - v)) hit = !hit
  }
  return hit
}
// Sample the entire bay, not just the midpoint of a long building. Exclude
// courtyards, blank party walls and side passages with no road connection.
export function frontage(city: { buildings: Shape[]; roads: Shape[] }) {
  const lots = city.buildings.map(bounds),
    roads = city.roads.map(bounds)
  const nearby = (a: Lot[], x: number, z: number) =>
    a.filter((b) => x >= b.x0 - 13 && x <= b.x1 + 13 && z >= b.z0 - 13 && z <= b.z1 + 13)
  return (a: Point, b: Point) => {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      w = Math.hypot(dx, dz)
    if (w < 3.1) return false
    const cx = a[0] + dx / 2,
      cz = a[1] + dz / 2
    const walls = nearby(lots, cx, cz),
      streets = nearby(roads, cx, cz)
    let frontage = 0
    for (const u of [0.09, 0.29, 0.5, 0.71, 0.91]) {
      let street = 0
      for (let i = 1; i <= 32; i++) {
        const t = i * 0.25,
          x = a[0] + u * dx - (t * dz) / w,
          z = a[1] + u * dz + (t * dx) / w
        if (walls.some((o) => inside(o, x, z))) {
          if (t <= 3.5) return false
          break
        }
        if (streets.some((o) => inside(o, x, z))) street += 0.25
      }
      if (street >= 1.75) frontage++
    }
    return frontage >= 3
  }
}
