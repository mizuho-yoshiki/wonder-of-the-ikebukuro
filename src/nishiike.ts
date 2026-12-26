import type { Bounds, Point } from './bounds.ts'

// First Nishiike, PLATEAU 13116-bldg-432. Local right is towards the park,
// depth is positive towards the square. Points on the front share one datum.
export const nishiike = 'c69e78b4'
export const walkway = 'e97900f0'
export const corners: Point[] = [
  [76.04, -52.84],
  [55.07, -61.12],
]
const [[x, z], [x1, z1]] = corners
export const span = Math.hypot(x1 - x, z1 - z)
export const ox = (x + x1) / 2,
  oz = (z + z1) / 2
export const cos = (x1 - x) / span,
  sin = (z - z1) / span
export const bearing = Math.atan2(sin, cos)
export const front = (u: number, d: number): Point => [ox + u * cos + d * sin, oz - u * sin + d * cos]
export const local = (x: number, z: number): Point => [
  (x - ox) * cos - (z - oz) * sin,
  (x - ox) * sin + (z - oz) * cos,
]
export const arcadeFloor = 0.232
// The shop and the central island keep their surveyed centre. Two banks
// of sliding doors flank the illuminated pier, one per approach aisle.
export const gameDoor = -1.25
export const gameEntries = [gameDoor - 2.226, gameDoor + 2.226]
export const entryHalfGap = 0.894
export function atGameDoor(gate: number, u: number, d: number) {
  return Math.abs(u - gate) < 1.545 && d > -1.42 && d < 2.061
}
export const aisles = [-4.71, 2.21]
export const rows = [-1.37, -3.14, -4.91, -6.68]
export function insideGame(x: number, z: number) {
  const [u, d] = local(x, z)
  return Math.abs(u - gameDoor) < 4.15 && d < 0 && d >= -8.76
}
// The metal shutter travels outside the sliding glass doors. Keep the
// walker (radius .255) beyond its projecting bottom lip at d=.401.
export const shutterDepth = 0.307
export const shutterWidth = 8.37
export const shutterClearance = 0.72
export const shutterPassable = 0.31
export function atGameShutter(x: number, z: number) {
  const [u, d] = local(x, z)
  return d >= 0 && d < shutterClearance && Math.abs(u - gameDoor) < shutterWidth / 2 + 0.265
}
export function enteringGame(x: number, z: number, nx: number, nz: number) {
  if (insideGame(x, z)) return false
  return insideGame(nx, nz) || (atGameShutter(nx, nz) && !atGameShutter(x, z))
}
export function shutterBlocks(closed: number, x: number, z: number, nx: number, nz: number) {
  return closed >= shutterPassable && enteringGame(x, z, nx, nz)
}
export function underCanopy(x: number, z: number) {
  const [u, d] = local(x, z)
  return (d > 0 && d < 1.68 && u > -5.7 && u < 7.42) || insideGame(x, z)
}
// Replace only the north edge. The other side keeps the existing alley shops.
export function shopFootprint(p: Point[]) {
  const i = p.findIndex(([x, z]) => x === 76.04 && z === -52.84)
  const outline = [...p.slice(i), ...p.slice(0, i)]
  return [
    outline[0],
    front(-5.4, 0),
    front(-5.4, -8.76),
    front(2.9, -8.76),
    front(2.9, 0),
    ...outline.slice(3),
  ]
}
export function gameFixtures(w: Bounds) {
  const box = (u: number, d: number, width: number, depth: number) =>
    w.box(...front(u, d), width, depth, bearing)
  // The deck reaches 0.767 m towards the aisle. Leave the wall-side edge
  // where it was so increasing the depth doesn't change the exterior.
  for (const [i, x] of aisles.entries()) box(x + (i ? -0.03 : 0.03), -4.025, 1.48, 7.09)
  const inner = gameEntries[1] - gameDoor - entryHalfGap
  const outer = inner + entryHalfGap * 2
  box(gameDoor, 0, inner * 2, 0.36)
  for (const sign of [-1, 1]) box(gameDoor + (sign * (outer + 4.15)) / 2, 0, 4.15 - outer, 0.36)
  box(-1.25, -8.24, 5.54, 0.98)
  box(-1.25, -4.03, 1.54, 2.93)
  box(3.49, 0.71, 0.51, 0.76)
}
