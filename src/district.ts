import {
  civicCanopy,
  towerCanopy,
  annexCanopy,
  annexLocal,
  outfitterCover,
  nearOutfitter,
} from './shops/junctionSites.ts'
import { shelteredEntrance } from './junctionAccess.ts'
import { cafeArc } from './shops/openings.ts'
import { atPharmacy } from './shops/drugPlan.ts'
import { lobby, directories, bridgePiers } from './atriumLayout.ts'
import { eastRise } from './theatreEastAccess.ts'
import { westFloor } from './theatreWestFloor.ts'
import { courtBounds, theatreCover, theatreEast, vestibule, porchEnd } from './theatreCourt.ts'
import { deckBounds, parasolCover, salonAngle, takeout, terraceAt, terraceYaw } from './cafeDeck.ts'
import { extraRoof } from './shelterRoofs.ts'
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
export const hall = (u: number, v: number): Point => [-41.88 - c * u - s * v, -11.97 + s * u - c * v]
export const foyer = (x: number, z: number): Point => [
  -(x + 41.88) * c + (z + 11.97) * s,
  -(x + 41.88) * s - (z + 11.97) * c,
]
export const bar = terraceAt
export const door = vestibule + 3 * 1.19
export const well = hall(lobby.wellU, lobby.wellV)
export const columns: Point[] = [
  [33.4, 12.6],
  [33.4, 25.4],
]
export const booth = hall(11.4, 21.8)
export function inHall(x: number, z: number, margin = 3.2) {
  if (x > theatreEast) return false
  const [u, v] = foyer(x, z)
  const sill = Math.max(u, v) <= porchEnd ? margin - (3.2 - vestibule) : margin
  return Math.min(u, v) >= Math.max(0, sill) && u < 41.5 && v < 41.5
}
export function inCafe(x: number, z: number) {
  if (x < 16 || x > 26) return false
  const r = x * x + z * z,
    a = Math.atan2(z, x)
  return r >= 18.88 ** 2 && r < 25.16 ** 2 && a > -0.251 && a < 0.515
}
export function covered(x: number, z: number) {
  if (x < -179 && z < -201 && annexCanopy(x, z)) return true
  if (nearOutfitter(x, z) && outfitterCover(x, z)) return true
  if (x < -65 && x > -75 && z < -81 && z > -93 && civicCanopy(x, z)) return true
  if (x < -24 && z < -49 && (shelteredEntrance(x, z) || (z < -119 && towerCanopy(x, z)))) return true
  return (
    inPorch(x, z) ||
    underShelter(x, z) ||
    !!squareStair(x, z) ||
    (x > 86 && z < -65 && inCabin(...atStation(x, z))) ||
    (x <= theatreEast && theatreCover(...foyer(x, z))) ||
    inCafe(x, z) ||
    underArcadeRoof(x, z) ||
    underCanopy(x, z) ||
    atPharmacy(x, z, 0.402) ||
    extraRoof(x, z) ||
    parasolCover(x, z)
  )
}
// Standalone geometry queries describe the published street. Live callers
// pass the currently visible floor, including while on the built-in fallback.
export function floorHeight(x: number, z: number, pavedCafe = true) {
  if (x < -179 && z < -201 && annexCanopy(x, z)) {
    const [, d] = annexLocal(x, z)
    return Math.min(0.028, Math.max(0, d * 0.18))
  }
  if (insideGame(x, z)) return arcadeFloor - elevation(x, z)
  if (x >= 109) return stationHeight(x, z)
  if (x > 55 && x < 65 && z < -64) return arcadeHeight(x, z)
  if (x <= theatreEast) {
    const [u, v] = foyer(x, z)
    if (v > 46) return westFloor(u, v)
    if (u >= 42 && v < 0) return eastRise(u, v, elevation(x, z))
    const d = Math.min(u, v),
      along = Math.max(u, v)
    if (d >= 3.12 && along < 41.5) return 0.074
    if (along <= porchEnd && d >= vestibule - 0.04) return 0.074
    // The two long sloped sills taper off past the fixed frames, so
    // approaching the door diagonally cannot cause a 74 mm camera pop.
    if (d > vestibule - 0.84 && d < vestibule - 0.04)
      return (
        0.074 *
        ((d - vestibule + 0.84) / 0.8) *
        Math.max(0, Math.min(1, (1.57 - Math.abs(along - door)) / 0.4))
      )
    return 0
  }
  if (x < 12 || x > 26) return 0
  const a = Math.atan2(z, x),
    r = Math.hypot(x, z)
  if (a <= -0.251 || a >= 0.515 || r > 25.16) return 0
  // The fallback and historical experiments have the narrower timber deck.
  if (!pavedCafe) {
    if (r >= 18.5) return 0.066 + 0.144 * Math.min(1, (r - 18.5) / 0.5)
    if (r > 13 && Math.abs(a - 0.13) < 0.3) return 0.066 * Math.min(1, (r - 13) * 2)
    return 0
  }
  if (r >= cafeArc.radius) return 0.21
  if (r <= 13) return 0
  // The two sliding bays start at the end of the first fixed window.
  // Flare the approach to that jamb. Taper at the exposed edges so a
  // diagonal step cannot jump 66 mm at either corner of the deck.
  const jamb = cafeArc.start + cafeArc.span / cafeArc.count
  const flare = Math.max(0, Math.min(1, (r - 16.4) / 1.7))
  const left = -0.17 + (jamb + 0.17) * flare
  const margin = Math.min(a - left, 0.43 - a) * r
  const terrace = 0.066 * Math.max(0, Math.min(1, (r - 13) * 2, 1 + margin / 0.36))
  return terrace + (0.21 - terrace) * Math.max(0, 1 - (cafeArc.radius - r) / 0.5)
}
export function hallBounds(w: Bounds) {
  courtBounds(w, hall, angle)
  const box = (u: number, v: number, width: number, depth: number) =>
    w.box(...hall(u, v), width, depth, angle)
  // Openings in both walls, no invisible box across the foyer.
  for (const [lo, hi] of [
    [vestibule, door - 1.19],
    [door + 1.19, porchEnd],
  ]) {
    box((lo + hi) / 2, vestibule, hi - lo, 0.19)
    box(vestibule, (lo + hi) / 2, 0.19, hi - lo)
  }
  const width = 41.5 - porchEnd
  box(porchEnd + width / 2, 3.2, width, 0.18)
  box(3.2, porchEnd + width / 2, 0.18, width)
  box(porchEnd, 2.2, 0.16, 2)
  box(2.2, porchEnd, 2, 0.16)
  box(38.36, 22.2, 6.5, 38.6)
  box(22.2, 38.36, 38.6, 6.5)
  // Bar stools along the garden bay, kept clear of the through route.
  box(7.84, 34.718, 3.98, 0.806)
  // The steps and escalators lead beyond the playable ground floor.
  const { left, right } = lobby
  const buffer = 0.64
  box(
    (left.start + left.end - buffer) / 2,
    (left.low + left.high) / 2,
    left.end - left.start + buffer,
    left.high - left.low,
  )
  box(
    (right.low + right.high) / 2,
    (right.start + right.end - buffer) / 2,
    right.high - right.low,
    right.end - right.start + buffer,
  )
  w.disc(...well, lobby.radius + 0.35)
  w.disc(...booth, 2.46)
  for (const { u, v, faceV } of directories) box(u, v, faceV ? 0.94 : 0.54, faceV ? 0.54 : 0.94)
  for (const u of bridgePiers) w.disc(...hall(u, 31.54), 0.148)
  for (const [u, v] of columns) w.disc(...hall(u, v), 0.265)
  for (const u of [11.4, 28.5]) box(u, 33, 3.8, 0.56)
  w.disc(...hall(11.71, 32.56), 0.243)
  for (const v of [9.5, 22.4, 29.5]) box(34.45, v, 0.82, 1.91)
}
export function cafeBounds(w: Bounds) {
  deckBounds(w)
  const { start, span, count, radius, back } = cafeArc
  const angle = (i: number) => start + (i * span) / count
  const polar = (r: number, i: number): Point => [r * Math.cos(angle(i)), r * Math.sin(angle(i))]
  const wall = (a: Point, b: Point) => {
    w.box(
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      Math.hypot(a[0] - b[0], a[1] - b[1]) + 0.06,
      0.135,
      Math.atan2(a[1] - b[1], b[0] - a[0]),
    )
  }
  for (let i = 0; i < count; i++) {
    // Keep the outside line at r=18.93. The timber diagonals and
    // brackets extend to r=19.31 on the customer side of each bay.
    if (i !== 1 && i !== 2) {
      const a = angle(i + 0.5)
      w.box(...polar(19.125, i + 0.5), 0.397, 1.28, -a)
    }
    // Unplayable service spaces behind the cabinetry meet the outer
    // skin. A copied position must not land in a gap between them.
    const a = angle(i + 0.5)
    w.box(...polar(24.27, i + 0.5), 1.775, 1.602, -a)
  }
  for (const i of [0, count]) wall(polar(radius, i), polar(back, i))
  // Keep both versions walkable along the same customer aisle, including
  // the projecting shelves and opaque partition behind the takeout window.
  const c = Math.cos(start)
  const s = Math.sin(start)
  for (const { x, depth, width, thickness } of [takeout.counter, takeout.back, takeout.shelves]) {
    const r = takeout.radius - x
    w.box(r * c - depth * s, r * s + depth * c, width, thickness, -start)
  }
  // The staff area includes the service gap. The three window tables
  // follow the actual tangent and leave a continuous 1.4 m customer aisle.
  w.box(...bar(22.28, 0), 3.75, 8.105, terraceYaw)
  w.box(...bar(22.523, 4.534), 2.798, 1.338, terraceYaw)
  w.box(...bar(21.87, -5.98), 2.99, 3.875, terraceYaw)
  w.box(
    ...bar(21.39 * Math.cos(salonAngle), 21.39 * Math.sin(salonAngle)),
    4.08,
    2.83,
    terraceYaw - salonAngle,
  )
  w.box(...bar(20.52 * Math.cos(0.375), 20.52 * Math.sin(0.375)), 2.92, 0.242, terraceYaw - 0.375)
}
