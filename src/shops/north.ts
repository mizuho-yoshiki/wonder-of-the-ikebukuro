import * as T from 'three'
import type { World } from '../world'
import type { Point } from '../bounds.ts'
import { elevation } from '../pavement.ts'
import { brace, overlap, boards, lattice, panel, reedBlind, reveal, sash } from './joinery.ts'
import { placard } from './serviceware.ts'
import { Store, materials, wood, metal, light, tile, fabric } from './mesh.ts'
import { fascia, closed, northSigns, motif, print } from './northSigns.ts'
import { northSlot, northSites } from './northSites.ts'
import { barber, parlor, bouquet, tsukemen, guitar } from './northInteriors.ts'

const iron = 0x292a2c,
  brass = 0xc7a16b,
  oak = 0x734631
const tenants = [barber, parlor, bouquet, tsukemen, guitar]
export function northShops(
  w: World,
  camera: T.Camera,
  active = northSites,
  texture = northSigns(w.mobile, active),
) {
  const assets = materials(w, texture)
  return (index: number, a: Point, b: Point) => {
    // Design slot, random seed and texture coordinates must survive a move.
    const i = northSlot(active[index])
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2
    const width = Math.hypot(b[0] - a[0], b[1] - a[1]),
      h = width / 2
    const shop = new Store(
      w,
      new T.Vector3(x, elevation(x, z), z),
      -Math.atan2(b[1] - a[1], b[0] - a[0]),
      width,
      841 + i * 991,
    )
    const { door, key } = active[index]
    const B = shop.base,
      G = shop.goods,
      box = B.box.bind(B)
    const frame = [0x274453, 0x4c2d22, 0x234c42, 0x40271c, 0x2a2521][i]
    const wall = [0xc4d3d2, 0x794431, 0xdce1c9, 0xd4b283, 0x98633f][i]
    const floor = [0x958c7f, 0x784c35, 0x8b8875, 0x524739, 0x73503d][i]
    const material = i === 0 || i === 3 ? tile : wood
    // Recessed working room. Dark reveals and a skirting shadow anchor the wall
    // without adding realtime lights or a second pass in the reflection.
    box(floor, 0, -0.02, -1.68, width, 0.17, 3.65, material)
    box(wall, 0, 1.49, -3.42, width, 3.04, 0.15, material)
    box(iron, 0, 2.87, -1.64, width, 0.175, 3.63)
    box(0x352d26, 0, 0.18, -3.31, width, 0.23, 0.09)
    for (const side of [-1, 1]) {
      box(wall, side * (h - 0.053), 1.46, -1.66, 0.106, 2.95, 3.47, material)
      box(frame, side * (h - 0.12), 1.45, 0, 0.22, 2.93, 0.27, wood)
      const stop = i === 1 || i === 3 ? -0.236 : 0.03
      box(iron, side * (h - 0.16), 0.148, (stop - 3.33) / 2, 0.105, 0.165, 3.33 + stop)
      box(0x27221f, side * (h - 0.17), 1.48, -3.29, 0.13, 2.83, 0.126)
    }
    box(frame, 0, 3.3, 0.1, width, 1.08, 0.38, wood)
    box(iron, 0, 3.8, 0.25, width, 0.09, 0.51)
    box(brass, 0, 2.903, 0.22, width, 0.039, 0.285, metal)
    const span = Math.min(6.23, width - 0.32)
    B.sign(fascia(i), 0, 3.343, 0.3, span, i === 3 ? 0.89 : 0.788)
    for (const k of [-1, 0, 1]) {
      const u = k * width * 0.34
      B.rod(iron, [u, 3.81, 0.32], [u, 3.94, 0.705], 0.023)
      B.pot(frame, u, 3.88, 0.715, 0.105, 0.16, 0.57, metal)
      B.pot(0xffe3af, u, 3.8, 0.715, 0.096, 0.018, 1, light)
    }
    // A sliding door behind the shutter plane, with a clear way to the staff aisle.
    box(iron, door, 0.066, 0.02, 1.26, 0.074, 0.356, metal)
    const left = door + 0.64,
      right = h - 0.192,
      display = right - left
    for (const u of [door - 0.61, door + 0.61]) box(frame, u, 1.44, 0.055, 0.075, 2.81, 0.135, wood)
    const slide = shop.leaf(1.136)
    // Recess the leaf, including its handle, behind the display sill.
    shop.fixture(0, i === 1 || i === 3 ? -0.162 : 0, 0, () => {
      if (i === 1 || i === 3) {
        overlap(shop, door, 0.58, 2.545, -0.01, frame)
        const l = door - 0.524,
          r = door + 0.524
        panel(shop, [l, r, 0.208, 0.934], frame, wood, -0.004)
        panel(shop, [l + 0.059, r - 0.059, 0.286, 0.864], oak, wood, 0.005, 0.009)
        sash(shop, [l, r, 0.934, 2.422], frame, i === 3 ? 0xe7d3ad : 0, 0.004)
        if (i === 3) {
          for (const h of [1.114, 1.398, 1.921, 2.188])
            panel(shop, [l, r, h, h + 0.028], frame, wood, 0.011, 0.03)
          for (const x of [door - 0.34, door + 0.34])
            panel(shop, [x, x + 0.024, 0.937, 2.412], frame, wood, 0.012, 0.027)
        } else panel(shop, [l, r, 2.018, 2.05], brass, metal, 0.014, 0.027)
      } else shop.pane(door, 1.333, -0.023, 1.119, 2.47)
      for (const side of [-1, 1]) {
        box(frame, door + side * 0.55, 1.32, -0.034, 0.06, 2.57, 0.071)
        box(frame, door, 1.314 + side * 1.163, -0.035, 1.107, 0.12, 0.071)
      }
      box(brass, door - 0.41, 1.24, 0.044, 0.039, 0.398, 0.052, metal)
      for (const y of [1.066, 1.418]) box(brass, door - 0.41, y, 0.007, 0.042, 0.037, 0.117)
      B.sign(print(i), door, 1.668, 0.014, 0.582, 0.323)
    })
    slide()
    // The corner pier encloses the left jamb. Close the back of the
    // right pocket, between the sliding sash and the ticket machine.
    if (i === 3) panel(shop, [door + 0.574, -1.012, 0.1, 2.551], frame, wood, -0.24, 0.018)
    const sill = [0.32, 0.49, 0.16, 0.23, 0.38][i]
    box(frame, (left + right) / 2, sill / 2, 0.02, display, sill, 0.164, wood)
    box(frame, 0, 2.67, 0.02, width, 0.312, 0.199, wood)
    box(iron, 0, 2.55, 0.119, width, 0.048, 0.075)
    if (i === 1) coffeeLights(shop, left, right, frame)
    else if (i === 3) noodleLights(shop, left, right, frame)
    else if (i !== 2) {
      const count = i === 4 ? 3 : 2
      for (let j = 0; j < count; j++) {
        shop.pane(left + ((j + 0.5) * display) / count, 1.26 + sill / 2, 0.057, display / count, 2.52 - sill)
        if (j)
          box(frame, left + (j * display) / count, 1.26 + sill / 2, 0.075, 0.063, 2.52 - sill, 0.102, wood)
      }
    }
    // Pendants on differing drops, with narrow brass ferrules and luminous undersides.
    // Silver Chair has one shade over each table and one over the bar.
    // The gap between the tables serves as the approach to the bench.
    const lounge = key === 'parlor'
    const lamps = lounge ? 3 : width > 6 ? 4 : 2
    for (let j = 0; j < lamps; j++) {
      const u = lounge ? (j ? 1.428 : -0.093) : left + (display * (j + 0.5)) / lamps,
        v = lounge ? [-1.569, -0.795, -2.052][j] : -1.28,
        y = lounge ? 2.119 : i === 4 ? 2.5 : 2.161
      B.rod(iron, [u, 2.84, v], [u, y + 0.12, v], 0.012)
      B.pot(brass, u, y + 0.145, v, 0.049, 0.125, 1, metal)
      B.pot(i === 1 ? 0x49715d : frame, u, y, v, 0.185, 0.193, 0.33)
      B.pot(0xffe0a1, u, y - 0.095, v, 0.175, 0.018, 1, light)
      G.oval(0xffefcd, u, y - 0.108, v, 0.071, 0.052, 0.071, 0, 0, light)
    }
    if (i === 1 || i === 2) {
      const n = i === 1 ? 12 : 16
      for (let j = 0; j < n; j++) {
        const u = ((j + 0.5) / n - 0.5) * width,
          shade = j % 2 ? (i === 1 ? 0xe3ba90 : 0xede1bd) : frame
        box(shade, u, 2.792, 0.67, width / n + 0.002, 0.044, 1.04, 0, 0, 0.288)
        box(shade, u, 2.536, 1.159, width / n + 0.002, 0.212, 0.036)
        if (i === 1) B.oval(shade, u, 2.433, 1.158, (width / n) * 0.5, 0.079, 0.021)
      }
      for (const side of [-1, 1]) brace(shop, iron, side * (h - 0.08), 2.824, 2.647)
    } else if (i !== 0) {
      const u = h - 0.31
      box(iron, u, 3.396, 0.812, 0.105, 0.819, 0.954, metal)
      B.sign(motif(i), u + 0.056, 3.39, 0.815, 0.862, 0.758, Math.PI / 2)
      B.sign(motif(i), u - 0.056, 3.39, 0.815, 0.862, 0.758, -Math.PI / 2)
    }
    tenants[i](shop)
    shop.finish(key, assets, camera, closed(i))
  }
}

// Two gathered cafe curtains, on the room side of the bronze sash. The
// cotton folds have actual depth and a scalloped hem even on mobile.
function pleat() {
  const shape = new T.PlaneGeometry(1, 1, 96, 5)
  const { position: p, uv } = shape.attributes
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i),
      v = uv.getY(i)
    const angle = u * 24 * Math.PI
    p.setXYZ(
      i,
      (u - 0.5) * (0.994 - 0.025 * v),
      v + 0.036 * Math.cos(angle * 0.5) * (1 - v),
      0.023 * (1.5 - 0.54 * v) * Math.sin(angle),
    )
  }
  shape.computeVertexNormals()
  return shape
}
const curtain = pleat()

function coffeeLights(s: Store, l: number, r: number, frame: number) {
  const split = 0.572
  for (const [a, b, h] of [
    [l, split, 1.385],
    [split, r, 1.269],
  ]) {
    const mid = (a + b) / 2
    sash(s, [a, b, 0.49, 2.117], frame)
    s.base.add(curtain, 0xf8e1c5, [mid, 0.657, -0.023], [b - a - 0.059, h - 0.666, 1], fabric)
    s.base.rod(brass, [a + 0.026, h, -0.018], [b - 0.026, h, -0.018], 0.014, metal, 9)
    for (let i = 0; i < 12; i++) {
      const u = a + 0.056 + ((i + 0.5) * (b - a - 0.112)) / 12
      s.goods.box(0xe0cfaf, u, h - 0.013, -0.018, 0.041, 0.062, 0.037, fabric)
    }
    // The coloured strip at the top is leaded glass.
    for (let i = 0; i < 5; i++) {
      const lo = a + ((b - a) * i) / 5,
        hi = lo + (b - a) / 5
      sash(s, [lo, hi, 2.117, 2.516], frame, i % 2 ? 0x5a9081 : 0xf0bb6d, 0.084, 0.022)
      s.base.box(brass, (lo + hi) / 2, 2.314, 0.066, 0.119, 0.119, 0.008, metal, 0, 0, Math.PI / 4)
      s.base.box(0x8f3522, (lo + hi) / 2, 2.314, 0.073, 0.081, 0.081, 0.007, 0, 0, 0, Math.PI / 4)
    }
  }
  for (const y of [0.546, 2.118]) panel(s, [l, r, y, y + 0.023], brass, metal, 0.118, 0.037)
}

function noodleLights(s: Store, l: number, r: number, frame: number) {
  // The ticket machine is just inside the entrance. Leave a slit
  // beside its return wall, then cut down to counter height in the middle.
  const end = r - 1.842
  boards(s, [l, -1.33, 0.23, 2.521], 0x63412c, 0.097)
  sash(s, [-1.33, -0.914, 0.23, 2.521], frame, 0xffe1ab)
  lattice(s, [-1.33, -0.914, 0.23, 2.521], frame, 0.108, 0.036)
  reveal(s, [-0.914, end, 0.23, 2.521], [-0.744, 1.512, 1.153, 1.877], 0xe5d4b9, 0, frame)
  // Two drops on a common rail. The long right blind comes down to
  // the sill. The short one leaves the bowl rack just in sight.
  const drop = -0.069
  panel(s, [-0.76, 1.525, 1.882, 1.926], frame, wood, 0.137, 0.058)
  reedBlind(s, [-0.715, drop - 0.012, 1.704, 1.91], 0.154)
  reedBlind(s, [drop, 1.482, 1.193, 1.91], 0.154)
  panel(s, [drop - 0.033, drop + 0.021, 1.174, 1.887], frame, wood, 0.101)
  boards(s, [-0.914, end, 0.23, 0.817], oak, 0.218, 0.103)
  panel(s, [-0.914, end, 0.804, 0.871], frame, wood, 0.123)
  sash(s, [end, r, 0.23, 2.521], frame, 0xf2dab5)
  lattice(s, [end, r, 0.268, 2.48], 0x764425, 0.099, 0.056, 0.105)
  placard(s, 'tsukemen', 2.618, 1.456, 0.126, 0.654)
}
