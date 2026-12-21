import * as T from 'three'
import type { World } from '../world'
import type { Point } from '../bounds'
import { elevation } from '../pavement.ts'
import { Store, materials, wood, metal, tile, light } from './mesh.ts'
import { nameplates, ticket, title } from './hours.ts'
const oak = 0x936140,
  cedar = 0xc89c6a,
  iron = 0x282524,
  ivory = 0xf4ecd9
export const rowKeys = ['tea', 'sushi', 'produce', 'soba'] as const
export function parcelShop(id: string, x: number, j: number) {
  if (id === '263ed88b' && x === 43.17) return j
  if (id === '9b5ccbf9' && x === 54.65 && j === 0) return 2
  if (id === 'c69e78b4' && x === 56.46 && j === 3) return 3
  return -1
}
export function shopRow(w: World, camera: T.Camera) {
  const ink = materials(w, nameplates(w))
  return (k: number, a: Point, b: Point) => {
    const x = (a[0] + b[0]) * 0.5,
      z = (a[1] + b[1]) * 0.5,
      width = Math.hypot(a[0] - b[0], a[1] - b[1])
    const s = new Store(
      w,
      new T.Vector3(x, elevation(x, z), z),
      -Math.atan2(b[1] - a[1], b[0] - a[0]),
      width,
      324 + k * 597,
    )
    const h = width / 2,
      key = rowKeys[k],
      base = s.base,
      g = s.goods,
      f = s.small,
      box = base.box.bind(base)
    const color = [0x384f3e, 0x242936, 0x843229, 0x532f21][k],
      frame = k === 1 ? cedar : k === 2 ? iron : oak
    box(0x4b4238, 0, 0.016, -1.57, width, 0.112, 3.31, tile)
    box(k === 1 ? 0xc99a68 : 0x87715c, 0, 1.48, -3.12, width, 3, 0.14, k === 1 ? wood : tile)
    box(iron, 0, 2.9, -1.37, width, 0.154, 3.56)
    for (const side of [-1, 1]) {
      box(frame, side * (h - 0.062), 1.434, -1.52, 0.126, 2.98, 3.22, wood)
      for (let i = 0; i < 7; i++)
        box(0x513a29, side * (h - 0.153), 1.47, -0.025 * i, 0.048, 2.94, 0.034, wood)
    }
    box(color, 0, 3.316, 0.129, width, 1.068, 0.38)
    base.sign(title(key), 0, 3.33, 0.324, width - 0.31, 0.829)
    box(iron, 0, 3.81, 0.198, width, 0.094, 0.517)
    for (const u of [-1.55, 0, 1.55]) {
      base.rod(iron, [u, 3.78, 0.255], [u, 3.92, 0.65], 0.022)
      base.pot(iron, u, 3.85, 0.649, 0.103, 0.153, 0.62)
      base.pot(0xffe4ba, u, 3.769, 0.649, 0.096, 0.019, 1, light)
    }
    // Sliding door on the left, unobstructed aisle from the back counter.
    const door = -1.638
    for (const u of [door - 0.578, door + 0.578]) box(frame, u, 1.44, 0.066, 0.068, 2.83, 0.108, wood)
    const finish = s.leaf(1.103)
    s.pane(door, 1.28, 0.114, 1.08, 2.29)
    box(iron, door, 0.194, 0.117, 1.12, 0.24, 0.077)
    box(frame, door + 0.51, 1.28, 0.103, 0.057, 2.561, 0.072)
    box(0xb5a681, door - 0.432, 1.22, 0.185, 0.049, 0.52, 0.064, metal)
    if (k === 1 || k === 3)
      for (let i = 0; i < 7; i++) box(frame, door - 0.47 + 0.158 * i, 1.274, 0.112, 0.03, 2.48, 0.044)
    finish()
    const right = h - 0.16,
      left = -1.04,
      span = right - left
    const wall = (right + left) * 0.5
    if (h > 2.26) box(frame, (-h - 2.21) / 2, 1.42, 0.033, h - 2.21, 2.95, 0.1, wood)
    if (k !== 2) {
      box(frame, wall, 0.244, 0.02, span, 0.481, 0.115, wood)
      for (let j = 0; j < 3; j++) {
        s.pane(left + ((j + 0.5) * span) / 3, 1.48, 0.025, span / 3, 2.011)
        box(frame, left + ((j + 1) * span) / 3, 1.483, 0.072, 0.054, 2.38, 0.113)
      }
    }
    box(frame, 0, 2.606, 0.062, width, 0.388, 0.13, wood)
    if (k === 3 || k === 1) {
      for (let j = 0; j < 8; j++) {
        const x = -h + ((j + 0.5) * width) / 8
        box(color, x, 2.369, 0.334, width / 8 - 0.028, 0.541, 0.043)
        box(0xeacda0, x, 2.15, 0.36, width / 8 - 0.038, 0.013, 0.009)
        if (j % 2) base.sign(title(key), x, 2.389, 0.366, width / 8 - 0.065, 0.183)
      }
      for (let j = 0; j < 16; j++) box(oak, j * 0.167 - 0.84, 1.45, -3.02, 0.064, 2.81, 0.058, wood)
      box(0x715034, 0.56, 0.552, -1.724, 3.125, 0.985, 0.671, wood)
      box(cedar, 0.56, 1.046, -1.72, 3.215, 0.083, 0.797, wood)
      for (let j = 0; j < 4; j++) {
        const u = j * 0.782 - 0.594
        base.pot(iron, u, 0.344, -0.879, 0.069, 0.58, 1, metal)
        base.pot(iron, u, 0.106, -0.879, 0.231, 0.062)
        base.pot(k === 1 ? 0x4b3431 : 0xb83b25, u, 0.632, -0.879, 0.216, 0.091, 0.97, wood)
        g.pot(iron, u, 1.19, -1.88, 0.065, 0.19)
        g.pot(0xbf3424, u, 1.299, -1.88, 0.067, 0.035)
        g.pot(ivory, u + 0.149, 1.155, -1.78, 0.052, 0.123)
        for (let t = 0; t < 9; t++)
          f.rod(
            cedar,
            [u - 0.174, 1.118, -1.731],
            [u - 0.191 + 0.014 * t, 1.361 + 0.04 * s.random(), -1.726 + s.random() * 0.04],
            0.006,
          )
        g.pot(0x392014, u - 0.134, 1.16, -1.713, 0.071, 0.15)
      }
      if (k === 1) {
        s.pane(0.536, 1.31, -1.33, 3.062, 0.349)
        box(iron, 0.53, 1.505, -1.54, 3.126, 0.033, 0.437)
        box(0xffdc92, 0.53, 1.47, -1.36, 3.086, 0.023, 0.021, light)
        for (let j = 0; j < 16; j++) {
          const u = j * 0.184 - 0.846
          g.box(0x245734, u, 1.098, -1.51, 0.183, 0.052, 0.312)
          for (let r = 0; r < 3; r++)
            g.oval(
              [0xe38568, 0xa5342e, 0xf6d0b3, 0xe3b150][Math.floor(j / 4)],
              u,
              1.152 + 0.036 * r,
              -1.511,
              0.079,
              0.043,
              0.136,
              0.13,
            )
        }
      } else {
        // Ticket machine, bowls on the pass, and a hanging paper lantern.
        box(0xb3b1a8, 1.958, 1.032, -0.52, 0.718, 1.94, 0.418, metal)
        for (let i = 0; i < 5; i++)
          for (let j = 0; j < 5; j++)
            g.box(
              j === 1 ? 0xffce75 : 0xf3e9d3,
              1.7 + i * 0.128,
              1.29 + j * 0.108,
              -0.291,
              0.112,
              0.087,
              0.041,
              light,
            )
        for (let j = 0; j < 3; j++) {
          g.pot(ivory, j * 0.336 - 0.677, 1.166, -1.466, 0.069, 0.135, 1.7)
          g.pot(0x57331c, j * 0.336 - 0.677, 1.236, -1.466, 0.103, 0.008)
        }
        base.oval(0xe65528, 2.532, 1.937, 0.494, 0.184, 0.341, 0.184, 0, 0, light, true)
      }
    } else if (k === 0) {
      for (let j = 0; j < 4; j++) {
        box(oak, 0.203, 0.87 + j * 0.443, -2.75, 4.129, 0.069, 0.485, wood)
        for (let i = 0; i < 17; i++) {
          const u = i * 0.233 - 1.65,
            y = 1.069 + j * 0.443
          g.pot([0x556449, 0xa48c4c, 0x445e55, 0x723925][(i >> 2) % 4], u, y, -2.609, 0.092, 0.294)
          g.pot(0xc9af70, u, y + 0.149, -2.609, 0.094, 0.038, 1, metal)
          f.box(0xf5e6c3, u, y, -2.51, 0.04, 0.153, 0.008)
        }
      }
      box(oak, 0.575, 0.54, -1.61, 3.15, 0.941, 0.652, wood)
      for (let i = 0; i < 7; i++) {
        const u = i * 0.445 - 0.773
        base.pot(0xaeb2a3, u, 0.414, -0.471, 0.209, 0.686, 1, metal)
        base.pot(0x495f3d, u, 0.763, -0.471, 0.202, 0.026)
        g.sign(ticket(i % 4), u, 0.629, -0.249, 0.221, 0.112)
        g.box(0xc1ab7d, u, 0.763, -0.456, 0.054, 0.029, 0.29, 0, 0.55)
      }
    } else {
      for (let j = 0; j < 12; j++) {
        const u = ((j - 5.5) * width) / 12
        box(j % 2 ? 0xe1c48e : 0x316046, u, 2.627, 0.546, width / 12, 0.107, 1.022, 0, 0, 0.232)
        box(j % 2 ? 0xe1c48e : 0x316046, u, 2.446, 1.038, width / 12, 0.225, 0.072)
      }
      box(0x4c4539, 0.565, 0.512, -1.782, 3.17, 0.842, 0.62, wood)
      for (let r = 0; r < 3; r++)
        for (let j = 0; j < 4; j++) {
          const u = j * 0.826 - 0.552,
            y = 0.378 + r * 0.257,
            z = -0.186 - r * 0.431
          box(0x9e794c, u, y, z, 0.788, 0.159, 0.421, wood)
          for (let q = 0; q < 10; q++) {
            const xx = u - 0.281 + 0.144 * (q % 5),
              zz = z - 0.096 + 0.165 * (q >> 2)
            g.oval(
              [0xec8a26, 0xba3a2b, 0x839856, 0xf0d17d][(j + r) % 4],
              xx,
              y + 0.133,
              zz,
              0.081,
              0.082,
              0.082,
              0,
              0,
              0,
              true,
            )
            f.box(0x3e5b2c, xx, y + 0.212, zz, 0.034, 0.008, 0.012)
          }
          g.sign(ticket(j), u, y, z + 0.217, 0.193, 0.103)
        }
    }
    for (let j = 0; j < 4; j++) {
      const u = j * 1.01 - 1.54
      base.rod(iron, [u, 2.88, -1.78], [u, 2.33, -1.78], 0.012)
      base.pot(iron, u, 2.29, -1.78, 0.164, 0.153, 0.33)
      base.pot(0xffdeb0, u, 2.211, -1.78, 0.149, 0.03, 1, light)
    }
    s.finish(key, ink, camera)
  }
}
