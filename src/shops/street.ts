import { pubDoor, leafTravel } from './openings.ts'
import { overlap, boards, lattice, panel, reedBlind, sash } from './joinery.ts'
import { noren } from './serviceware.ts'
import { lane, laneNames } from './lane.ts'
import { printed } from '../fixtures.ts'
import { market } from './market.ts'
import { marketSigns } from './marketSigns.ts'
import * as T from 'three'
import type { World } from '../world'
import type { Point } from '../bounds'
import { elevation } from '../pavement.ts'
import { Store, materials, light, wood, metal, tile } from './mesh.ts'
import { board, fascia, cloth, poster, card } from './signs.ts'
import { tavern, ramen, mart, lantern } from './interiors.ts'

export const shopKeys = ['izakaya', 'mart', 'ramen', 'gyoza', 'rice', 'flowers'] as const
const dark = 0x211f21,
  oak = 0x895433,
  beam = 0x49312a,
  brass = 0xc89053
// Identify the two PLATEAU street edges, then use the same division as the original facade.
export function tenancy(id: string, a: Point, b: Point, j: number) {
  if (id === 'c69e78b4' && a[0] === 56.46 && b[0] === 81.43 && j < 3) return j + 6
  if (id === '14329a65' && a[0] === 43.13 && b[1] === -24.66 && j < 2) return j
  if (id === '66ae395a' && a[0] === 43.18 && b[1] === -18.97 && j === 0) return 2
  if (id === 'd3cfe29c' && a[0] === 43.42 && b[1] === -4.95 && j === 0) return 3
  if (id === '9ca138c3' && a[0] === 43.59 && b[1] === 0.31 && j === 0) return 4
  if (id === '9b5ccbf9' && a[0] === 42.56 && b[1] === 15.44 && j === 0) return 5
  return -1
}
export function storefronts(w: World, camera: T.Camera) {
  const palette = materials(w),
    south = materials(w, marketSigns()),
    east = materials(w, printed(w))
  return (i: number, a: Point, b: Point) => {
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2
    const width = Math.hypot(b[0] - a[0], b[1] - a[1])
    const s = new Store(
      w,
      new T.Vector3(x, elevation(x, z), z),
      -Math.atan2(b[1] - a[1], b[0] - a[0]),
      width,
      i * 1231 + 52,
    )
    if (i >= 6) {
      lane(s, i - 6)
      s.finish(laneNames[i - 6], east, camera)
      return
    }
    if (i >= 3) market(s, i - 3)
    else shell(s, i)
    if (i === 0) tavern(s)
    if (i === 1) mart(s)
    if (i === 2) ramen(s)
    s.finish(shopKeys[i], i < 3 ? palette : south, camera)
  }
}
function pubFront(s: Store, tavern: boolean, l: number, r: number, left: boolean) {
  const inset = 0.795
  const head = 2.311
  sash(s, [l, r, 2.385, 2.672], beam, 0xe0c899, 0.067, 0.023)
  if (tavern) {
    if (left) {
      // The table next to the entrance sits behind two sandblasted
      // lights. Its poster is on the second light, clear of the stiles.
      const split = (l + r) / 2
      for (const [a, b] of [
        [l, split],
        [split, r],
      ]) {
        sash(s, [a, b, inset, 1.773], beam, 0xe7d1a5, 0.087)
        sash(s, [a, b, 1.773, head], beam)
        lattice(s, [a + 0.047, b - 0.047, 1.809, 2.277], oak, 0.149, 0.024)
      }
      lattice(s, [l + 0.05, split - 0.05, 0.83, 1.743], oak, 0.145, 0.028)
    } else {
      // Lower the blind over the end table. From the right there is
      // still a view of the used place setting by the window.
      boards(s, [l, r, inset, 1.109], 0x77422a)
      sash(s, [l, r, 1.109, head], beam)
      reedBlind(s, [l + 0.039, r - 0.039, 1.766, 2.292])
      lattice(s, [r - 0.631, r - 0.043, 1.143, 1.757], oak, 0.099, 0.037)
    }
  } else if (left) {
    const cut = -1.094
    boards(s, [l, cut, inset, head], 0x553629)
    sash(s, [cut, r, 1.091, head], beam)
    reedBlind(s, [cut + 0.042, r - 0.042, 1.838, 2.297])
    lattice(s, [cut + 0.043, cut + 0.325, 1.091, 1.829], oak, 0.091, 0.035)
    panel(s, [cut, r, 0.799, 1.092], oak)
  } else {
    sash(s, [l, r, inset, head], beam, 0xffdea3, 0.079)
    lattice(s, [l, r, 1.898, head], oak)
    panel(s, [l, r, 1.882, 1.917], beam, wood, 0.109)
  }
}

function shell(s: Store, i: number) {
  const b = s.base,
    f = s.small,
    h = s.width / 2
  const modern = i === 1,
    paint = [0x271d18, 0xfafbf3, 0x802016][i]
  const frame = modern ? 0x737d85 : dark
  const door = [pubDoor.centre, -0.35, 0.77][i],
    span = [pubDoor.span, 1.96, 1.39][i]
  const wall = [0xa26b48, 0xf3f4ef, 0xeebab0][i]
  b.box(wall, 0, 1.52, -4.33, s.width, 3.36, 0.17, i === 0 ? wood : tile)
  b.box(modern ? 0xdddeda : 0x634e43, 0, -0.021, -2.1, s.width, 0.18, 4.46, tile)
  b.box(modern ? 0xdfdfdf : 0x3b2921, 0, 2.85, -2.07, s.width, 0.21, 4.64)
  b.box(dark, 0, 0.035, 0.156, s.width, 0.145, 0.361)
  b.box(beam, 0, 3.27, -0.06, s.width, 1.16, 0.34, wood)
  for (const side of [-1, 1]) {
    b.box(wall, side * (h - 0.048), 1.45, -2.18, 0.094, 3.21, 4.45, i === 0 ? wood : tile)
    b.box(frame, side * (h - 0.085), 1.48, 0.079, 0.168, 2.96, 0.21, metal)
    b.box(frame, door + side * (span / 2 + 0.041), 1.421, 0.03, 0.094, 2.8, 0.209)
    const l = side < 0 ? -h + 0.157 : door + span / 2 + 0.082,
      r = side < 0 ? door - span / 2 - 0.082 : h - 0.157
    const width = r - l,
      x = (l + r) / 2
    b.box(modern ? 0x848b8f : beam, x, 0.183, 0.028, width, 0.301, 0.21, wood)
    b.box(modern ? 0xc0beb7 : oak, x, 0.331, 0.064, width, 0.056, 0.267, wood)
    if (modern) {
      s.pane(x, 1.493, 0.031, width, 2.31)
      if (width > 1.85) b.box(frame, x, 1.51, 0.07, 0.049, 2.324, 0.089)
    } else {
      pubFront(s, i === 0, l, r, side < 0)
      b.box(oak, x, 0.52, 0.08, width, 0.373, 0.071, wood)
      for (let t = l + 0.043; t < r; t += 0.105) b.box(beam, t, 0.512, 0.131, 0.031, 0.401, 0.046, wood)
      b.box(beam, x, 0.753, 0.095, width, 0.089, 0.131, wood)
      b.box(beam, x, 2.35, 0.09, width, 0.082, 0.102)
      for (let t = l + 0.071; t < r; t += 0.214) b.box(beam, t, 2.534, 0.092, 0.027, 0.28, 0.067)
    }
    const finish = s.leaf(span * leafTravel * side)
    const dx = door + side * span * 0.25
    s.fixture(0, modern ? 0 : -0.205, 0, () => {
      if (modern) s.pane(dx, 1.393, -0.027, span * 0.5, 2.56)
      else {
        const lo = dx - span / 4,
          hi = dx + span / 4
        sash(s, [lo, hi, 0.779, 1.327], beam, i === 0 ? 0xcaa574 : 0xfce4b6, 0.053)
        sash(s, [lo, hi, 1.327, 2.546], beam, 0, 0.053)
        overlap(s, door, span / 2, 2.546, 0.04, frame, 0.096, side)
        panel(s, [lo, hi, 1.884, 1.914], oak, wood, 0.054)
      }
      b.box(frame, door + side * 0.027, modern ? 1.38 : 1.316, 0.015, 0.048, modern ? 2.59 : 2.458, 0.081)
      b.box(frame, dx, 0.177, 0.016, span * 0.5, 0.127, 0.078)
      if (!modern) {
        b.box(beam, dx, 0.485, 0.014, span * 0.5, 0.506, 0.066, wood)
        b.box(oak, dx, 0.74, 0.021, span * 0.5, 0.079, 0.103, wood)
        b.box(brass, door + side * 0.106, 1.215, 0.094, 0.03, 0.548, 0.044, metal)
      } else {
        b.box(0x117b71, dx, 1.18, 0.028, span * 0.5, 0.122, 0.016)
        b.box(0xffbe3b, dx, 1.091, 0.028, span * 0.5, 0.033, 0.017)
      }
    })
    finish()
  }
  b.box(frame, 0, 2.737, 0.078, s.width, 0.144, 0.199)
  if (!modern) panel(s, [door - span / 2, door + span / 2, 2.518, 2.67], beam, wood, 0.064, 0.091)
  b.box(modern ? 0xdddddd : oak, door, 2.355, 0.059, span, 0.127, 0.144, wood)
  const slide = s.leaf(span * leafTravel)
  b.sign(card(7), door + span * 0.214, 1.46, modern ? 0.069 : -0.16, 0.219, 0.135)
  slide()
  b.box(paint, 0, 3.321, 0.16, s.width - 0.01, 0.976, 0.396)
  b.sign(fascia(i), 0, 3.327, 0.364, s.width - 0.1, 0.826)
  b.box(modern ? 0xbcbdbc : dark, 0, 3.791, 0.263, s.width, 0.112, 0.674, metal)
  b.box(frame, 0, 2.835, 0.282, s.width, 0.12, 0.617)
  if (modern) {
    for (let n = 0; n < 3; n++) {
      const depth = 1.05 - 0.284 * n
      b.box([0x007e76, 0xffa51f, 0x23407d][n], 0, 2.721 - 0.017 * n, depth, s.width, 0.111, 0.274)
    }
    b.box(0xfafffc, 0, 2.63, 0.716, s.width - 0.14, 0.024, 0.628, light)
    b.box(0x7c8385, door, 2.22, 0.1, span, 0.133, 0.155, metal)
    b.box(dark, door, 2.226, 0.192, 0.22, 0.074, 0.045)
    for (const side of [-1, 1]) b.box(0x0d766d, side * (h - 0.11), 1.52, 0.191, 0.132, 2.648, 0.079)
    for (let j = 0; j < 3; j++) b.sign(poster(3 + j), [-2.64, 1.56, 3.01][j], 1.92, 0.068, 0.484, 0.672)
  } else {
    const color = i === 0 ? 0x28201b : 0xa11c13
    b.box(color, 0, 2.8, 0.574, s.width, 0.104, 1.056, 0, 0, 0.234)
    b.box(color, 0, 2.603, 1.084, s.width, 0.212, 0.053)
    b.box(0xd69352, 0, 2.516, 1.119, s.width, 0.017, 0.018, metal)
    const pieces = i === 0 ? 3 : 5,
      wide = i === 0 ? 1.88 : 2.2
    noren(
      s,
      Array.from({ length: pieces }, (_, j) => cloth(i === 0 ? j : j + 3)),
      door,
      2.468,
      wide,
      0.563,
      0.536,
      2.786,
    )
    for (const a of [-0.75, -0.24, 0.24, 0.75]) {
      const x = h * a
      b.rod(dark, [x, 3.727, 0.444], [x, 3.782, 0.941], 0.021)
      b.pot(dark, x, 3.732, 0.941, 0.118, 0.119, 0.48, metal)
      b.pot(0xffdf94, x, 3.666, 0.941, 0.094, 0.025, 1, light)
    }
    if (i === 0) {
      for (const x of [-2.935, -1.97, 1.937, 2.911]) lantern(s, x, 2.181, 0.724, 0.194, true)
    } else lantern(s, -1.745, 2.225, 0.763, 0.224, false)
  }
  for (const x of [-h + 0.14, h - 0.14]) s.obstacle(x, 0.145, 0.252, 0.246)
  // A freestanding menu, or a narrow illuminated column at the corner.
  const px = i === 0 ? -2.447 : i === 1 ? 2.929 : -1.845,
    z = i === 1 ? 0.567 : 0.89
  const tall = i === 1 ? 1.38 : 1.18
  const angle = i === 2 ? -0.14 : 0.139
  b.box(modern ? 0xcecece : beam, px, tall * 0.52, z, 0.726, tall, 0.114, wood, angle)
  b.sign(
    board(i),
    px + 0.067 * Math.sin(angle),
    tall * 0.52,
    z + 0.067 * Math.cos(angle),
    0.647,
    tall - 0.092,
    angle,
  )
  s.obstacle(px, z, 0.841, 0.653)
  // The foot and screw heads rotate with the board. Its support
  // touches the rear face and stays inside the existing obstacle.
  s.fixture(px, z, angle, () => {
    const rise = tall * 0.81 - 0.019
    for (const side of [-1, 1]) {
      const x = side * 0.305
      b.box(
        dark,
        x,
        0.019 + rise * 0.5,
        -0.147,
        0.049,
        Math.hypot(rise, 0.176),
        0.048,
        metal,
        0,
        Math.atan2(0.176, rise),
      )
      b.box(dark, x, 0.019, -0.235, 0.059, 0.038, 0.082, metal)
      f.box(brass, x, tall * 0.956, 0.061, 0.017, 0.017, 0.028, metal)
    }
  })
}
