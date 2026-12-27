import * as T from 'three'
import type { World } from './world.ts'
import {
  terraceAt,
  terraceYaw,
  parasolX,
  parasols,
  shadeWidth,
  counterX,
  counters,
  crates,
} from './cafeDeck.ts'
import { type Store, metal, wood, light, fabric } from './shops/mesh.ts'
import { showWindow, windowAt } from './shops/windows.ts'
import { facilities, parkArt, visitorMap, leaflet, deskSign, valance } from './shops/parkArt.ts'
import { paperStack } from './shops/crockery.ts'
import { ringBar } from './shops/ringBar.ts'
import { ringWall, salon } from './shops/ringSalon.ts'
import { DeckShade } from './shops/deckShade.ts'

const iron = 0x2a2929,
  stainless = 0xb9b6ad,
  walnut = 0x795136
// The park-facing curtain wall uses a 19 m radius. The shop axes are
// tangent to that arc. x runs towards the theatre-side end, z to the deck.
function shade(s: Store, x: number) {
  const z = 19 - parasolX
  const { base: b, goods: g } = s
  b.pot(iron, x, 1.265, z, 0.029, 2.357)
  const cloth = (tone: number, half: number, h: number, y: number, top: number) => {
    const radius = half * Math.SQRT2
    const geo = new T.CylinderGeometry(top, 1, 1, 4)
    b.add(geo, tone, [x, y, z], [radius, h, radius], fabric, [0, Math.PI / 4, 0])
  }
  cloth(0xfff8ed, shadeWidth, 0.183, 2.311, 0.201)
  cloth(0xfdf6eb, shadeWidth, 0.127, 2.157, 1)
  for (const side of [-1, 1]) {
    const rim = side * (shadeWidth + 0.004)
    b.sign(valance, x, 2.158, z + rim, 1.062, 0.113, side > 0 ? 0 : Math.PI)
    // Adjacent parasols touch along their side hems.
    if (x * side > 0) b.sign(valance, x + rim, 2.158, z, 1.062, 0.113, (side * Math.PI) / 2)
    g.box(0xcfc4aa, x, 2.101, z + side * shadeWidth, 2.5, 0.009, 0.008, fabric)
  }
  cloth(0xf2eada, 0.32, 0.069, 2.428, 0.949)
  b.pot(iron, x, 2.465, z, 0.034, 0.039)
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * i) / 4,
      dx = Math.round(Math.sin(a)),
      dz = Math.round(Math.cos(a))
    g.rod(0x655744, [x, 1.932, z], [x + 0.731 * dx, 2.276, z + 0.731 * dz], 0.012)
    g.rod(0x74664d, [x, 2.305, z], [x + 1.24 * dx, 2.19, z + 1.24 * dz], 0.012)
    if (i % 2) {
      const u = x + 0.762 * dx,
        v = z + 0.762 * dz
      b.pot(iron, u, 2.203, v, 0.024, 0.123)
      b.oval(0xffe2a6, u, 2.127, v, 0.039, 0.054, 0.039, 0, 0, light, true)
    }
  }
}

function table(s: Store, ao: DeckShade, x: number, z: number) {
  const { base: b, goods: g } = s
  // The inside row is against the glass. Only the outer tables have a
  // collar for the umbrella pole and a timber top.
  const underShade = z === 19 - parasolX
  b.box(underShade ? 0x9e7347 : 0x47433a, x, 0.815, z, 0.701, 0.051, 0.699, underShade ? wood : metal)
  if (underShade) g.pot(iron, x, 0.844, z, 0.051, 0.011, 1, metal)
  g.box(iron, x, 0.789, z, 0.692, 0.021, 0.691, metal)
  b.box(iron, x, 0.427, z, 0.073, 0.736, 0.073, metal)
  b.box(iron, x, 0.089, z, 0.428, 0.042, 0.422, metal)
  ao.add(x, z, 1.046, 0.835, 0.34)
  ao.add(x, z, 0.417, 0.406, 0.68)
  for (const d of [-1, 1]) {
    const pos = x + d * 0.685
    const angle = (d * Math.PI) / 2 + 0.12 * Math.sin(31 * pos + z)
    ao.add(pos, z, 0.439, 0.44, 0.38)
    s.fixture(pos, z, angle, () => {
      for (const u of [-0.21, 0.21]) {
        g.rod(iron, [u, 0.068, -0.21], [u, 0.539, -0.166], 0.017)
        g.rod(iron, [u, 0.068, 0.21], [u, 0.539, 0.171], 0.017)
        g.rod(iron, [u, 0.528, 0.171], [u, 0.932, 0.23], 0.018)
        for (const v of [-0.21, 0.21])
          ao.add(
            pos + u * Math.cos(angle) + v * Math.sin(angle),
            z - u * Math.sin(angle) + v * Math.cos(angle),
            0.09,
            0.093,
            0.73,
          )
      }
      b.box(iron, 0, 0.509, 0, 0.428, 0.041, 0.357)
      b.box(iron, 0, 0.767, 0.212, 0.44, 0.168, 0.023, fabric, 0, 0.14)
      for (let k = -2; k <= 2; k++) g.box(0x9b8159, 0, 0.544, k * 0.075, 0.429, 0.034, 0.064, wood)
      for (let j = 0; j < 3; j++)
        g.box(0x967957, 0, 0.714 + j * 0.061, 0.223 + j * 0.01, 0.423, 0.043, 0.021, wood)
    })
  }
}
function terrace(s: Store, ao: DeckShade) {
  const { base: b, goods: g, small: f } = s
  for (const x of parasols) {
    shade(s, x)
    table(s, ao, x, 19 - parasolX)
    ao.add(x, 19 - parasolX, 1.477, 1.246, 0.21)
    if (x) table(s, ao, x, 2)
  }
  for (const [mid, width] of counters) {
    const z = 19 - counterX
    b.box(0x94705b, mid, 0.987, z, width, 0.111, 0.34, wood)
    for (const d of [-1, 1]) {
      const x = mid + d * (0.5 * width - 0.112)
      for (const v of [-1, 1]) {
        b.rod(iron, [x, 0.059, z + v * 0.193], [x, 0.932, z - v * 0.104], 0.019)
        ao.add(x, z + v * 0.193, 0.111, 0.116, 0.68)
        g.pot(iron, x, 0.077, z + v * 0.193, 0.027, 0.036)
      }
      g.rod(iron, [x, 0.29, z - 0.155], [x, 0.29, z + 0.155], 0.018)
    }
  }
  for (const x of crates) {
    const z = 19 - counterX
    ao.add(x, z, 0.717, 0.451, 0.52)
    b.box(0x403026, x, 0.358, z, 0.902, 0.38, 0.584)
    for (let j = 0; j < 4; j++)
      b.box(j % 2 ? 0x8e7667 : 0x9d836e, x, 0.18 + j * 0.105, z, 0.922, 0.096, 0.612, wood)
    for (const d of [-1, 1])
      for (const v of [-1, 1]) {
        const u = x + 0.383 * d,
          h = z + v * 0.257
        g.rod(iron, [u - 0.022, 0.115, h], [u + 0.022, 0.115, h], 0.049)
        g.pot(stainless, u, 0.164, h, 0.017, 0.051, 1, metal)
        for (let j = 0; j < 4; j++)
          f.rod(iron, [u, 0.18 + j * 0.105, h], [u, 0.18 + j * 0.105, z + v * 0.312], 0.008, metal)
      }
    // Broad vertical sprays are in the park's seasonal foliage batch.
    // The stems and soil stay with the planter as the player moves away.
    for (let j = 0; j < 7; j++) {
      const u = x + 0.115 * (j - 3)
      b.rod(
        walnut,
        [u, 0.517, z],
        [u + 0.14 * Math.sin(j), 0.99 + 0.213 * Math.cos(3 * j + x), z + 0.16 * Math.cos(j)],
        0.015,
      )
    }
  }
}

function notices(s: Store) {
  const b = s.base
  const angle = 0.251 - terraceYaw
  s.fixture(-24.03 * Math.sin(angle), 19 - 24.03 * Math.cos(angle), -Math.PI / 2 + angle, () => {
    b.sign(facilities, 0, 2.121, 0.055, 1.126, 0.328)
    b.box(iron, 0, 0.547, 0.076, 0.768, 1.074, 0.12)
    b.sign(visitorMap, 0, 0.835, 0.139, 0.716, 0.413)
    // At the cone side of the north window, aligned to the 20.03
    // and 21.06 m mullions. Keep the toilet sign further along the wall.
    const c = 24.03 - 20.545
    b.box(iron, c, 2.281, -0.132, 1.002, 0.245, 0.042)
    b.sign(deskSign(3), c, 2.281, -0.107, 0.951, 0.194)
    b.sign(deskSign(3), c, 2.281, -0.159, 0.947, 0.194, Math.PI)
    for (const u of [-0.377, 0.377]) b.box(iron, c + u, 2.443, -0.13, 0.021, 0.162, 0.028)
    b.box(0x4c2a1b, c - 0.472, 0.649, -0.317, 2.041, 0.847, 0.383, wood)
    for (let i = 0; i < 36; i++)
      s.goods.box(
        i % 3 ? 0x995333 : 0xad6a47,
        c - 1.444 + i * 0.0556,
        0.65,
        -0.118,
        0.046,
        0.792,
        0.026,
        wood,
      )
    b.box(0xc09668, c - 0.482, 1.081, -0.056, 2.082, 0.059, 0.472, wood)
    b.box(0xc8beb4, c, 1.108, 0.028, 1.122, 0.037, 0.331, metal)
    b.box(iron, c - 0.176, 1.322, -0.123, 0.223, 0.389, 0.067)
    b.sign(leaflet(3), c - 0.176, 1.322, -0.087, 0.206, 0.361)
    paperStack(s, c + 0.306, 1.127, 0.03, 9)
    paperStack(s, c + 0.167, 1.127, 0.013, 11, 0xe6b573)
    s.goods.pot(0xd9b370, c - 0.375, 1.252, 0.063, 0.045, 0.25, 0.726, wood)
    for (let k = 0; k < 6; k++) s.small.pot(0xfedba6, c - 0.375, 1.329 + k * 0.009, 0.063, 0.051, 0.006)
    // Half-lapped black sliding window frames and a low pull.
    for (const r of [-1, 1]) {
      const u = c + r * 0.926
      for (const side of [-1, 1])
        b.box(iron, u + 0.414 * side, 1.819, -0.073, 0.042, 1.449, 0.039, metal)
      for (const y of [1.135, 2.472]) b.box(iron, u, y, -0.073, 0.852, 0.044, 0.041, metal)
      s.goods.box(iron, u - r * 0.349, 1.492, -0.042, 0.017, 0.156, 0.024, metal)
    }
  })
  for (const [i, a] of [-0.021, 0.326, 0.353].entries()) {
    const theta = a + terraceYaw
    const n = i ? 0.265 : 0.371
    s.fixture(18.945 * Math.sin(theta), 19 - 18.945 * Math.cos(theta), -theta, () => {
      b.box(0xede6ce, 0, 1.897, -0.013, n, n * 1.44, 0.008)
      b.sign(leaflet(i + 4), 0, 1.897, 0, n, n * 1.44)
    })
  }
}

export function furnishCafe(w: World) {
  const s = windowAt(w, terraceAt(19, 0), terraceYaw - Math.PI / 2, 14.41)
  const ao = new DeckShade()
  terrace(s, ao)
  const shadow = ao.place(w.scene, terraceAt(19, 0), terraceYaw - Math.PI / 2, 0.066)
  ringWall(s)
  salon(s)
  ringBar(s)
  notices(s)
  const { g } = showWindow(
    s,
    'cafe',
    parkArt(w),
    () => w.business.light('cafe'),
    'Global Ring Café',
  )
  return [g, shadow]
}
