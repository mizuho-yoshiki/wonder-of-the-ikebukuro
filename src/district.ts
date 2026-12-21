import { arcadeHeight, underArcadeRoof } from './arcadeSteps.ts'
import { squareStair, inCabin } from './square.ts'
import { atStation, underShelter } from './west.ts'
import { inPorch, stationHeight } from './west.ts'
import type { Bounds, Point } from './bounds.ts'
import { insideGame, underCanopy, arcadeFloor } from './nishiike.ts'
import { elevation } from './pavement.ts'

// Positive u and v follow the two sides of the theatre, measured from the
// corner of the glass canopy facing the park. All dimensions are in metres.
export const angle = Math.atan2(303, 122)
const c = Math.cos(angle),
  s = Math.sin(angle)
export const hall = (u: number, v: number): Point => [
  -41.88 - c * u - s * v,
  -11.97 + s * u - c * v,
]
export const foyer = (x: number, z: number): Point => [
  -(x + 41.88) * c + (z + 11.97) * s,
  -(x + 41.88) * s - (z + 11.97) * c,
]
export const bar = (r: number, d: number): Point => [
  r * Math.cos(0.13) - d * Math.sin(0.13),
  r * Math.sin(0.13) + d * Math.cos(0.13),
]
export const door = 3.2 + 5 * 1.19
export const well = hall(23.5, 15)
export const columns: Point[] = [
  [13.2, 6.61],
  [13.2, 25.4],
  [33.4, 12.6],
  [33.4, 25.4],
]
export const booth = hall(11.4, 21.8)
export function inHall(x: number, z: number, margin = 3.2) {
  if (x > -41) return false
  const [u, v] = foyer(x, z)
  return u >= margin && v >= margin && u < 41.5 && v < 41.5
}
export function inCafe(x: number, z: number) {
  if (x < 16 || x > 26) return false
  const r = x * x + z * z,
    a = Math.atan2(z, x)
  return r >= 18.88 ** 2 && r < 25.16 ** 2 && a > -0.251 && a < 0.515
}
export function covered(x: number, z: number) {
  return (
    inPorch(x, z) ||
    underShelter(x, z) ||
    !!squareStair(x, z) ||
    (x > 86 && z < -65 && inCabin(...atStation(x, z))) ||
    inHall(x, z, 0) ||
    inCafe(x, z) ||
    underArcadeRoof(x, z) ||
    underCanopy(x, z) ||
    (Math.abs(z + 39.1) < 0.8 && [-5.1, -21.9, -37.1].some((u) => Math.abs(x - u) < 4.95)) ||
    Math.hypot(x - 13.84, z - 4.37) < 1.31 ||
    Math.hypot(x - 14.5, z + 0.67) < 1.31
  )
}
export function floorHeight(x: number, z: number) {
  if (insideGame(x, z)) return arcadeFloor - elevation(x, z)
  if (x >= 109) return stationHeight(x, z)
  if (x > 55 && x < 65 && z < -64) return arcadeHeight(x, z)
  if (inHall(x, z, 2.86)) return 0.074
  if (x < 12 || x > 26) return 0
  const a = Math.atan2(z, x),
    r = Math.hypot(x, z)
  if (a <= -0.251 || a >= 0.515 || r > 25.16) return 0
  if (r >= 18.5) return 0.066 + 0.144 * Math.min(1, (r - 18.5) / 0.5)
  if (r > 13 && Math.abs(a - 0.13) < 0.3) return 0.066 * Math.min(1, (r - 13) * 2)
  return 0
}
export function hallBounds(w: Bounds) {
  const box = (u: number, v: number, width: number, depth: number) =>
    w.box(...hall(u, v), width, depth, angle)
  // Openings in both walls, no invisible box across the foyer.
  for (const [lo, hi] of [
    [3.15, door - 1.19],
    [door + 1.19, 41.6],
  ]) {
    box((lo + hi) / 2, 3.2, hi - lo, 0.19)
    box(3.2, (lo + hi) / 2, 0.19, hi - lo)
  }
  box(38.36, 22.2, 6.5, 38.6)
  box(22.2, 38.36, 38.6, 6.5)
  box(27, 5.57, 15.9, 3.95)
  box(5.65, 27, 3.92, 16)
  w.disc(...well, 8.14)
  w.disc(...booth, 2.46)
  box(20.5, 30.15, 14.1, 3.85)
  box(17.42, 7.2, 2.56, 7.7)
  for (const [u, v] of columns) w.disc(...hall(u, v), 0.51)
  for (const u of [11.4, 28.5]) box(u, 33, 3.8, 0.56)
  w.disc(...hall(11.71, 32.56), 0.243)
  for (const v of [9.5, 22.4, 29.5]) box(34.45, v, 0.82, 1.91)
}
export function cafeBounds(w: Bounds) {
  const polar = (r: number, i: number): Point => [
    r * Math.cos(-0.251 + (i * 0.766) / 12),
    r * Math.sin(-0.251 + (i * 0.766) / 12),
  ]
  const wall = (a: Point, b: Point) => {
    w.box(
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      Math.hypot(a[0] - b[0], a[1] - b[1]) + 0.06,
      0.135,
      Math.atan2(a[1] - b[1], b[0] - a[0]),
    )
  }
  for (let i = 0; i < 12; i++) {
    if (i !== 1 && i !== 2) wall(polar(19, i), polar(19, i + 1))
    wall(polar(25.1, i), polar(25.1, i + 1))
  }
  for (const i of [0, 12]) wall(polar(19, i), polar(25.1, i))
  w.box(...bar(21.97, 0.44), 3.64, 8.94, -0.13)
  w.box(...bar(19.09, 0), 0.24, 5.88, -0.13)
  w.box(...bar(21.58, -5.98), 2.6, 3.9, -0.13)
  w.box(...bar(21.19, 6.76), 5.63, 3.84, -0.13)
}
