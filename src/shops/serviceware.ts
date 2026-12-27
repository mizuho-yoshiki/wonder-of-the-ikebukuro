import {
  stainless,
  type Batch,
  type Store,
  enamel,
  wood,
  metal,
  light,
  menuInk,
  menuCloth,
  linen,
} from './mesh.ts'
import { prototypeMesh as part } from './fixtures.ts'
import { type Curtain, type Menu, drape, wallMenu, slip } from './diningArt.ts'
import type { Label } from './signs.ts'
import { frame } from './windows.ts'

const steel = 0xb7bab9,
  iron = 0x262326,
  cedar = 0xc89052,
  white = 0xf3edd9
// The front of a shutter's central stiffener is at z=.444; even the
// folds on its inside have to clear it when the shop closes.
export function noren(
  s: Store,
  key: Curtain | Label[],
  x: number,
  top: number,
  width: number,
  height: number,
  z = 0.538,
  ceiling = 2.68,
) {
  const b = s.base,
    custom = typeof key === 'string',
    labels = custom ? drape(key) : key
  const pitch = width / labels.length
  for (const side of [-1, 1]) {
    const u = x + (width / 2 + 0.073) * side
    b.rod(iron, [u, top, z], [u, ceiling, z], 0.014, metal)
    s.goods.pot(iron, u, ceiling - 0.022, z, 0.039, 0.043, 1, metal)
    s.goods.rod(cedar, [u, top, z], [u + side * 0.069, top, z], 0.028, wood)
  }
  b.rod(0x815136, [x - width / 2 - 0.111, top, z], [x + width / 2 + 0.111, top, z], 0.023, wood, 10)
  labels.forEach((label, i) => {
    const u = x + pitch * (i + 0.5 - labels.length * 0.5)
    const h = height + 0.014 * Math.cos(i * 17 + x)
    const turn = 0.035 * Math.sin(i * 74)
    b.add(
      part('Noren'),
      0xffffff,
      [u, top - h - 0.017, z + 0.006],
      [(pitch - 0.012) / 0.48, h / 0.6394, 0.91],
      custom ? menuCloth : linen,
      [0, turn, 0],
      label,
    )
    for (const side of [-1, 1]) {
      const p = u + pitch * 0.331 * side
      s.goods.box(0xc3ac7a, p, top - 0.013, z, 0.041, 0.083, 0.044, wood)
      s.small.box(0x514a39, p, top - 0.015, z + 0.023, 0.032, 0.008, 0.004)
    }
  })
}

export function placard(
  s: Store,
  key: Menu,
  x: number,
  y: number,
  z: number,
  width: number,
  oak = 0x492916,
) {
  const h = width * 1.195
  s.base.box(oak, x, y, z, width + 0.048, h + 0.048, 0.04, wood)
  s.base.sign(wallMenu(key), x, y, z + 0.021, width, h, 0, 0, menuInk)
  frame(s.goods, x, y, z + 0.021, width + 0.046, h + 0.046, 0.022, oak)
  for (const sign of [-1, 1])
    s.small.pot(steel, x + sign * width * 0.38, y + h * 0.5 + 0.02, z, 0.013, 0.043, 1, metal)
}
export function paperSlips(
  s: Store,
  key: Menu,
  x: number,
  top: number,
  z: number,
  pitch = 0.155,
  h = 0.527,
  board = true,
) {
  const { base: b, goods: g } = s
  if (board) b.box(0x794525, x, top, z - 0.029, pitch * 4 + 0.08, 0.079, 0.055, wood)
  for (let i = 0; i < 4; i++) {
    const u = x + (i - 1.5) * pitch
    const y = top - (h * 0.5 - 0.002) + 0.01 * Math.sin(47 * i)
    g.box(white, u, y, z + 0.003, pitch * 0.893, h + 0.02, 0.01)
    g.sign(slip(key, i), u, y, z + 0.01, pitch * 0.888, h, 0, 0, menuInk)
    s.small.rod(0xa64c2d, [u, top - 0.009, z], [u, top - 0.009, z + 0.017], 0.009, metal)
  }
}

// Fixtures are aligned to the lower edge of the overhead hood and to
// the back wall. Nobody has to cook through the back of the counter.
export function hood(
  s: Store,
  x: number,
  wall: number,
  width: number,
  y = 2.029,
  top = 2.794,
  island = false,
) {
  const { base: b, goods: g, small: d } = s
  b.box(0x96928d, x, (y + top + 0.2) * 0.5, wall + 0.132, width * 0.711, top - y - 0.19, 0.233, metal)
  if (!island) b.box(0x4c5050, x, y - 0.536, wall + 0.022, width, 1.281, 0.04, metal)
  b.box(steel, x, y + 0.137, wall + 0.405, width, 0.271, 0.78, stainless)
  b.box(0x6d6d66, x, y + 0.352, wall + 0.311, width - 0.03, 0.22, 0.64, metal, 0, 0.236)
  b.box(0x797a79, x, y + 0.012, wall + 0.802, width + 0.012, 0.061, 0.037, metal)
  g.box(iron, x, y - 0.012, wall + 0.37, width - 0.128, 0.021, 0.575)
  g.box(0xffe6b6, x, y - 0.018, wall + 0.698, width - 0.226, 0.026, 0.059, light)
  const count = Math.floor(width / 0.099)
  for (let j = 0; j < count; j++)
    d.box(steel, x + (j - count * 0.5 + 0.5) * 0.09, y - 0.025, wall + 0.353, 0.026, 0.027, 0.469, metal)
  for (const i of [-1, 1])
    g.box(iron, x + width * 0.384 * i, y + 0.192, wall + 0.801, 0.11, 0.019, 0.026, metal)
}

export function burner(s: Store, x: number, y: number, z: number, r: number, closed: boolean) {
  const { goods: g, small: d } = s
  const h = 1.71 * r
  g.pot(iron, x, y + 0.022, z, r + 0.043, 0.045, 1, metal)
  g.pot(steel, x, y + 0.044 + h / 2, z, r * 0.93, h, 1.071, stainless, 16)
  g.pot(0xd5d2c9, x, y + 0.044 + h, z, r + 0.009, 0.016, 1, stainless, 16)
  for (const a of [-1, 1]) {
    g.box(iron, x + r * a, y + 0.74 * h, z, 0.079, 0.039, 0.085, metal)
    d.box(0x4b4137, x + (r + 0.041) * a, y + 0.74 * h, z, 0.025, 0.044, 0.11)
  }
  const rim = y + h + 0.053
  if (closed) {
    g.pot(0xb1ac9f, x, rim + 0.023, z, r, 0.046, 0.42, stainless, 16)
    d.box(iron, x, rim + 0.065, z, 0.081, 0.038, 0.036)
  } else {
    g.pot(0x77513b, x, rim + 0.001, z, r - 0.012, 0.002, 1, enamel)
    d.rod(steel, [x, rim, z], [x - 0.08, rim + 0.171, z + 0.132], 0.009, metal)
    d.rod(iron, [x - 0.08, rim + 0.171, z + 0.132], [x - 0.12, rim + 0.25, z + 0.191], 0.015)
  }
}

export function stockBench(
  s: Store,
  x: number,
  top: number,
  z: number,
  w: number,
  depth = 0.63,
  bottom = 0.089,
) {
  const { base: b, goods: g } = s,
    h = top - bottom,
    d = z + depth * 0.5
  b.box(0x878580, x, top - h / 2, z, w, h, depth, metal)
  b.box(steel, x, top - 0.019, z, w + 0.015, 0.038, depth + 0.024, stainless)
  const n = Math.round(w / 0.49)
  for (let j = 0; j < n; j++) {
    const u = x + w * ((j + 0.5) / n - 0.5)
    g.box(0x373335, u, top - 0.133, d + 0.016, w / n - 0.007, 0.162, 0.062)
    g.box(0xafada7, u, top - 0.125, d + 0.049, w / n - 0.014, 0.139, 0.018, metal)
    g.box(0x8a8986, u, (top + bottom) * 0.5 - 0.083, d + 0.016, w / n - 0.026, h - 0.27, 0.042, metal)
    for (const side of [-1, 1])
      g.rod(
        iron,
        [u + 0.087 * side, top - 0.128, d + 0.054],
        [u + 0.087 * side, top - 0.128, d + 0.081],
        0.025,
        metal,
        8,
      )
    g.box(steel, u, top - 0.29, d + 0.048, 0.17, 0.022, 0.032, metal)
  }
}

export function donburi(b: Batch, x: number, y: number, z: number, n: number, blue = false) {
  for (let i = 0; i < n; i++) {
    const h = y + 0.038 * i
    b.pot(blue ? 0x30496d : 0xf5edd6, x, h + 0.046, z, 0.063, 0.087, 1.786, enamel)
    b.pot(blue ? 0xead8b9 : 0x913323, x, h + 0.085, z, 0.112, 0.009, 1, enamel)
  }
  b.pot(0xc2afa1, x, y + (n - 1) * 0.038 + 0.089, z, 0.096, 0.002, 1, enamel)
}
export function stool(s: Store, x: number, z: number, tint: number, ground = 0.086, seat = 0.684) {
  const g = s.goods
  s.base.pot(iron, x, ground + 0.021, z, 0.197, 0.042, 0.822, metal)
  s.base.pot(steel, x, (ground + seat) / 2, z, 0.037, seat - ground, 1, metal)
  g.pot(blackVinyl, x, seat - 0.039, z, 0.178, 0.054, 1.109)
  s.base.pot(tint, x, seat + 0.012, z, 0.207, 0.081, 0.951, enamel, 14)
  g.pot(0x785b41, x, ground + 0.21, z, 0.121, 0.026, 1, metal)
}
const blackVinyl = 0x322227
