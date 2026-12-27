import * as T from 'three'
import type { World } from '../world'
import type { Point } from '../bounds.ts'
import { elevation } from '../pavement.ts'
import { Store, materials, wood, metal, light, tile } from './mesh.ts'
import { fascia, closed, northSigns, motif, print } from './northSigns.ts'
import { northSites } from './northSites.ts'
import { barber, parlor, bouquet, tsukemen, guitar } from './northInteriors.ts'

const iron = 0x292a2c,
  brass = 0xc7a16b,
  oak = 0x734631
const tenants = [barber, parlor, bouquet, tsukemen, guitar]
export function northShops(w: World, camera: T.Camera) {
  const assets = materials(w, northSigns(w.mobile))
  return (i: number, a: Point, b: Point) => {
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
    const { door, key } = northSites[i]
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
      box(iron, side * (h - 0.16), 0.148, -1.65, 0.105, 0.165, 3.36)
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
      shop.pane(door, 1.333, -0.023, 1.119, 2.47)
      for (const side of [-1, 1]) {
        box(frame, door + side * 0.55, 1.32, -0.034, 0.06, 2.57, 0.071)
        box(frame, door, 1.314 + side * 1.163, -0.035, 1.107, 0.12, 0.071)
      }
      box(brass, door - 0.41, 1.24, 0.044, 0.039, 0.398, 0.052, metal)
      for (const y of [1.066, 1.418]) box(brass, door - 0.41, y, 0.007, 0.042, 0.037, 0.117)
      B.sign(print(i), door, 1.668, 0.014, 0.582, 0.323)
    })
    slide()
    const sill = [0.32, 0.49, 0.16, 0.23, 0.38][i]
    box(frame, (left + right) / 2, sill / 2, 0.02, display, sill, 0.164, wood)
    box(frame, 0, 2.67, 0.02, width, 0.312, 0.199, wood)
    box(iron, 0, 2.55, 0.119, width, 0.048, 0.075)
    if (i !== 2) {
      const count = i === 4 ? 3 : 2
      for (let j = 0; j < count; j++) {
        shop.pane(
          left + ((j + 0.5) * display) / count,
          1.26 + sill / 2,
          0.057,
          display / count,
          2.52 - sill,
        )
        if (j)
          box(
            frame,
            left + (j * display) / count,
            1.26 + sill / 2,
            0.075,
            0.063,
            2.52 - sill,
            0.102,
            wood,
          )
      }
    }
    // Pendants on differing drops, with narrow brass ferrules and luminous undersides.
    const lamps = width > 6 ? 4 : 2
    for (let j = 0; j < lamps; j++) {
      const u = left + (display * (j + 0.5)) / lamps,
        y = i === 1 ? 2.01 : i === 4 ? 2.5 : 2.161
      B.rod(iron, [u, 2.84, -1.28], [u, y + 0.12, -1.28], 0.012)
      B.pot(brass, u, y + 0.145, -1.28, 0.049, 0.125, 1, metal)
      B.pot(i === 1 ? 0x49715d : frame, u, y, -1.28, 0.185, 0.193, 0.33)
      B.pot(0xffe0a1, u, y - 0.095, -1.28, 0.175, 0.018, 1, light)
      G.oval(0xffefcd, u, y - 0.108, -1.28, 0.071, 0.052, 0.071, 0, 0, light)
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
      for (const side of [-1, 1])
        B.rod(iron, [side * (h - 0.08), 2.15, 0.195], [side * (h - 0.08), 2.615, 1.13], 0.021)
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
