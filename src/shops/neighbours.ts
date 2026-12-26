import * as T from 'three'
import { Store, materials, wood, tile, light, metal, type Batch } from './mesh.ts'
import { heading, lettering, flag, offer, closed, storefront, carton } from './lettering.ts'
import type { World } from '../world'
import type { Point } from '../bounds.ts'
import { elevation } from '../pavement.ts'
import { northShops } from './north.ts'
import { northSites } from './northSites.ts'
import { southShops } from './south.ts'
import { southSites } from './southSites.ts'

// Specific PLATEAU edges. The other sides of these lots are kept blank.
const sites: [string, number, number][] = [
  ['151d0830', 58.21, 0],
  ['70c2e3ce', 51.51, 0],
  ['7b6fd683', 61.37, 0],
  ['eb003c86', 40.94, 1],
  ['ef883f98', -20.81, 3],
  ['e809d906', 49.42, 0],
  ...[...northSites, ...southSites].map(({ edge }) => edge),
]
export function shopPlan(id: string, x: number, bay: number) {
  return sites.findIndex(([lot, a, j]) => id === lot && a === x && j === bay)
}
const ink = 0x282324,
  brass = 0xd9b977,
  cream = 0xe8deca,
  oak = 0x835838,
  aluminium = 0xb4bdbc
export function streetside(w: World, camera: T.Camera) {
  const palette = materials(w, lettering(w))
  const north = northShops(w, camera)
  const south = southShops(w, camera)
  return (i: number, a: Point, b: Point) => {
    const atSouth = i - storefront.length - northSites.length
    if (atSouth >= 0) return south(atSouth, a, b)
    if (i >= storefront.length) return north(i - storefront.length, a, b)
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2,
      width = Math.hypot(b[0] - a[0], b[1] - a[1])
    const s = new Store(
      w,
      new T.Vector3(x, elevation(x, z), z),
      -Math.atan2(b[1] - a[1], b[0] - a[0]),
      width,
      80 + i * 822,
    )
    const B = s.base,
      G = s.goods,
      F = s.small,
      box = B.box.bind(B),
      h = width / 2
    const color = [0x38211a, 0xa62921, 0x1a403b, 0x73523a, 0x238474, 0xe89b34][i]
    const frame = [0x4b3021, 0x712520, 0x1b3635, 0x665140, 0x939c9f, 0x4b3026][i]
    const food = i === 0 || i === 1 || i === 5,
      drug = i === 4
    const wall = i === 0 ? 0x9c805a : i === 1 ? 0xf7eee2 : i === 3 ? 0xded3c1 : 0xf3eee6
    const dark = i === 0 || i === 3
    box(wall, 0, 1.53, -3.37, width, 3.28, 0.14, dark ? wood : tile)
    box(dark ? 0x5a4331 : 0xbfb5a4, 0, -0.025, -1.61, width, 0.187, 3.55, dark ? wood : tile)
    box(dark ? 0x432e25 : cream, 0, 2.82, -1.57, width, 0.185, 3.6)
    box(frame, 0, 0.05, 0.05, width, 0.104, 0.4)
    box(frame, 0, 2.727, 0.05, width, 0.188, 0.26)
    // A sliding entrance at left and a deep display on the right.
    const door = -1.14,
      span = 1.26,
      left = door + span / 2 + 0.07,
      right = h - 0.14
    const glass = (l: number, r: number) => {
      if (r - l < 0.05) return
      const mid = (l + r) / 2,
        y = food ? 0.59 : 0.29
      box(frame, mid, y * 0.5, 0.076, r - l, y, 0.14, wood)
      box(dark ? oak : cream, mid, y, 0.104, r - l, 0.046, 0.19, metal)
      s.pane(mid, 1.335 + y * 0.5, 0.066, r - l, 2.67 - y)
      const panes = Math.ceil((r - l) / (dark ? 1.09 : 1.67))
      for (let k = 1; k < panes; k++)
        box(frame, l + ((r - l) * k) / panes, 1.37, 0.09, 0.047, 2.68, 0.075, metal)
      if (dark)
        for (let k = l + 0.046; k < r; k += 0.094)
          box(oak, k, 2.475, 0.144, 0.028, 0.381, 0.039, wood)
      if (drug)
        for (const [v, t] of [
          [0.974, 0x1b926b],
          [0.858, 0x8fcf72],
        ])
          box(t, mid, v, 0.081, r - l, 0.069, 0.012)
    }
    glass(-h + 0.134, door - span / 2 - 0.07)
    glass(left, right)
    for (const sign of [-1, 1]) {
      box(wall, sign * (h - 0.047), 1.52, -1.64, 0.096, 3.18, 3.44, dark ? wood : tile)
      box(frame, sign * (h - 0.072), 1.44, 0.078, 0.145, 2.88, 0.22, metal)
      box(frame, door + sign * 0.66, 1.4, 0.04, 0.07, 2.776, 0.16)
      const stop = s.leaf(sign * 0.604),
        u = door + sign * 0.315
      s.pane(u, 1.35, -0.056, 0.623, 2.55)
      box(frame, u, 0.216, -0.016, 0.623, 0.246, 0.068)
      box(frame, door + sign * 0.022, 1.35, -0.019, 0.042, 2.615, 0.066)
      box(brass, door + sign * 0.082, 1.17, 0.03, 0.025, 0.456, 0.028, metal)
      stop()
    }
    box(frame, door, 2.331, 0.085, 1.31, 0.082, 0.1)
    box(color, 0, 3.29, 0.124, width, 1.07, 0.407)
    B.sign(heading(i), 0, 3.293, 0.337, Math.min(width - 0.131, 5.51), 0.813)
    box(frame, 0, 3.79, 0.153, width, 0.074, 0.54, metal)
    box(frame, 0, 2.811, 0.183, width, 0.062, 0.54)
    // Bracket, a small vertical blade, and a light tucked under the awning.
    const blade = h - 0.287
    for (const y of [2.94, 3.67]) box(ink, blade, y, 0.73, 0.069, 0.061, 0.91, metal)
    box(color, blade, 3.29, 1.09, 0.472, 0.902, 0.147)
    B.sign(flag(i), blade, 3.29, 1.171, 0.444, 0.875)
    const c = food ? 0.81 : drug ? 0.59 : 1.01
    box(i === 3 ? 0xbda078 : color, 0, 2.716, c * 0.5 + 0.18, width, 0.13, c, 0, drug ? 0 : 0.21)
    box(drug ? 0x87c658 : color, 0, 2.512, c + 0.15, width, 0.236, 0.062)
    box(drug ? 0xddeeff : 0xffdda0, 0, 2.512, c * 0.56, width - 0.34, 0.042, 0.123, light)
    if (i === 2) {
      for (let u = -h + 0.12; u < h; u += 0.236)
        box(0xede0bd, u, 2.505, c + 0.188, 0.08, 0.224, 0.014)
    }
    if (food) {
      B.rod(ink, [door - 0.83, 2.348, 0.37], [door + 0.83, 2.348, 0.37], 0.024)
      for (let j = 0; j < 5; j++) {
        const t = door - 0.628 + j * 0.315
        box(i === 0 ? 0x243c4e : i === 1 ? 0xb52418 : 0xf3c551, t, 2.077, 0.37, 0.305, 0.555, 0.025)
        box(cream, t, 1.877, 0.39, 0.296, 0.027, 0.012)
      }
      B.sign(flag(i), door, 2.077, 0.398, 0.25, 0.459)
    }
    const display = (left + right) / 2,
      spanX = right - left - 0.15
    B.sign(offer(i), display, food ? 0.35 : 0.61, 0.188, 1.502, 0.422)
    box(frame, display, food ? 0.35 : 0.61, 0.159, 1.542, 0.458, 0.048, wood)
    // Keep shelves away from both the door path and the staff corridor.
    for (let k = 0; k < 3; k++) {
      const px = (k - 1) * width * 0.27
      box(aluminium, px, 2.715, -1.44, 0.743, 0.065, 0.25, metal)
      box(drug ? 0xdfffff : 0xffe0a1, px, 2.665, -1.44, 0.701, 0.047, 0.19, light)
    }
    box(oak, display, 0.54, -1.679, spanX, 0.962, 0.499, wood)
    box(
      dark ? 0xc18948 : cream,
      display,
      1.048,
      -1.67,
      spanX + 0.051,
      0.09,
      0.621,
      food ? wood : metal,
    )
    if (food) kitchen(s, i, display, spanX)
    if (i === 2) pastry(s, display, spanX)
    if (i === 3 || i === 4) shelving(s, i, display, spanX)
    const register = left + 0.343
    box(ink, register, 1.148, -1.744, 0.36, 0.111, 0.264)
    G.box(0x40474a, register, 1.343, -1.739, 0.312, 0.239, 0.054, metal, 0, -0.16)
    F.box(0x748886, register, 1.34, -1.703, 0.269, 0.191, 0.017, 0, 0, -0.16)
    s.finish(storefront[i][0], palette, camera, closed(i))
  }
}

function kitchen(s: Store, i: number, x: number, width: number) {
  const b = s.base,
    g = s.goods,
    f = s.small,
    h = s.width / 2
  const red = i === 1 ? 0xab2016 : i === 5 ? 0xd38d26 : 0x813522
  // Open kitchen: extractor, stove, stacked bowls and ladles.
  b.box(0x777d7c, 0, 2.404, -2.987, s.width - 0.28, 0.49, 0.599, metal, 0, -0.16)
  b.box(ink, 0, 2.18, -2.75, s.width - 0.346, 0.106, 0.237)
  b.box(aluminium, 0, 0.565, -3.048, s.width - 0.18, 0.938, 0.45, metal)
  for (let k = 0; k < 3; k++) {
    const u = -h + 0.75 + k * 0.782
    g.pot(0x8e9294, u, 1.216, -2.99, 0.22, 0.361, 1.05, metal)
    g.pot(0x48484a, u, 1.404, -2.99, 0.216, 0.027, 1, metal)
    f.rod(ink, [u, 1.31, -3], [u + 0.23, 1.69, -3], 0.019)
  }
  for (let j = 0; j < Math.floor(width / 0.65); j++) {
    const u = x - width / 2 + 0.36 + j * 0.65
    b.pot(red, u, 0.593, -0.957, 0.239, 0.101)
    g.pot(ink, u, 0.333, -0.957, 0.063, 0.505, 1, metal)
    g.pot(ink, u, 0.101, -0.957, 0.216, 0.04, 1, metal)
    if (j === 0) continue
    g.pot(cream, u, 1.128, -1.655, 0.095, 0.076, 1.34)
    f.pot(red, u, 1.17, -1.655, 0.106, 0.015)
    for (let k = 0; k < 3; k++)
      f.pot([0x984528, 0x492b1e, 0xd8d2b5][k], u - 0.17 + k * 0.077, 1.16, -1.524, 0.031, 0.151)
  }
  for (let j = 0; j < 5; j++) {
    const u = h - 0.385 - j * 0.246
    b.box(cream, u, 1.77, -3.191, 0.209, 0.61, 0.028)
    f.sign(flag(i), u, 1.77, -3.169, 0.183, 0.579)
  }
  if (i === 0) {
    // Red ribbed paper lantern.
    b.rod(ink, [h - 0.54, 2.52, 0.676], [h - 0.54, 2.17, 0.676], 0.016)
    for (let j = 0; j < 13; j++) {
      const r = 0.198 * Math.sqrt(1 - ((j - 6) / 7.7) ** 2)
      b.pot(
        j === 0 || j === 12 ? ink : 0xf2451d,
        h - 0.54,
        1.921 + 0.043 * (j - 6),
        0.676,
        r,
        0.044,
        1,
        j % 3 === 1 ? light : 0,
      )
    }
    g.sign(flag(i), h - 0.54, 1.931, 0.883, 0.158, 0.331)
  } else {
    const q = i === 1 ? 0x9f2421 : 0xb87b28
    b.box(q, x, 0.875, -0.468, width, 0.626, 0.34)
    b.box(cream, x, 1.208, -0.468, width, 0.052, 0.395, metal)
    for (let k = 0; k < Math.floor(width / 0.47); k++) {
      const u = x - width * 0.5 + 0.25 + k * 0.47
      g.pot(cream, u, 1.276, -0.463, 0.118, 0.095, 1.48)
      g.pot(i === 1 ? 0xa36726 : 0x974614, u, 1.323, -0.463, 0.149, 0.028)
      for (let j = 0; j < 6; j++)
        f.oval(
          j % 2 ? 0xffe4a1 : 0x71834b,
          u + 0.072 * Math.sin(j * 2),
          1.351,
          -0.462 + 0.073 * Math.cos(j * 2),
          0.037,
          0.025,
          0.037,
        )
    }
  }
}
function pastry(s: Store, x: number, width: number) {
  const b = s.base,
    g = s.goods,
    f = s.small
  b.box(0x314443, x, 0.389, -0.652, width, 0.609, 0.733)
  b.box(0x382d27, x, 1.486, -0.654, width, 0.079, 0.745)
  s.casePane(x, 1.101, -0.278, width, 0.817)
  for (let j = 0; j < 3; j++) {
    const y = 0.714 + j * 0.258
    b.box(cream, x, y, -0.651, width, 0.033, 0.753, metal)
    b.box(0xffedcc, x, y + 0.226, -0.352, width, 0.018, 0.019, light)
    for (let k = 0; k < Math.floor(width / 0.436); k++) {
      const u = x - width * 0.5 + 0.229 + k * 0.436
      const color = [0xf6deb1, 0x784730, 0xe5b25e, 0xf7ebe0][(j + k) % 4]
      g.pot(cream, u, y + 0.035, -0.628, 0.173, 0.024)
      g.pot(color, u, y + 0.098, -0.628, 0.148, 0.108)
      f.pot(j === 1 ? 0x854729 : 0xfff1d4, u, y + 0.163, -0.628, 0.15, 0.026)
      for (let n = 0; n < 6; n++)
        f.oval(
          n % 2 ? 0xb62b2c : 0xfff6df,
          u + 0.101 * Math.cos(n * 1.047),
          y + 0.189,
          -0.628 + 0.101 * Math.sin(n * 1.047),
          0.026,
          0.034,
          0.026,
        )
      f.box(cream, u + 0.06, y + 0.058, -0.337, 0.139, 0.079, 0.008)
    }
  }
  for (let j = 0; j < 4; j++) {
    b.box(oak, x, 0.894 + j * 0.416, -3.125, width, 0.069, 0.343, wood)
    for (let k = 0; k < Math.floor(width / 0.466); k++) {
      const u = x - width * 0.5 + 0.238 + k * 0.466
      g.box(j % 2 ? 0xdee1c4 : 0xe6b6a4, u, 1.033 + j * 0.416, -3.128, 0.411, 0.215, 0.257)
      f.box(brass, u, 1.033 + j * 0.416, -2.995, 0.04, 0.211, 0.014)
    }
  }
}

function shelving(s: Store, i: number, x: number, width: number) {
  const b = s.base,
    g = s.goods,
    f = s.small
  function stock(m: Batch, u: number, y: number, z: number, n: number) {
    if (i === 4) {
      m.box([0xf7f1d9, 0xcedee7, 0xefc4a1, 0xf6f7ea][n % 4], u, y + 0.112, z, 0.158, 0.209, 0.126)
      f.sign(carton(n % 4), u, y + 0.116, z + 0.066, 0.15, 0.189)
    } else {
      const glaze = [0x305461, 0xe4dcca, 0x6d7060, 0x935d42, 0x383743][n % 5]
      if (n % 3 === 0) {
        m.pot(glaze, u, y + 0.129, z, 0.114, 0.248, 0.79)
        f.pot(glaze, u, y + 0.274, z, 0.058, 0.049)
      } else {
        m.pot(glaze, u, y + 0.086, z, 0.075, 0.147, 1.86)
        f.pot(0x292729, u, y + 0.156, z, 0.125, 0.009)
      }
    }
  }
  for (const [depth, max] of [
    [-3.061, 5],
    [-0.634, 4],
  ]) {
    const cnt = Math.floor(width / (i === 4 ? 0.202 : 0.388))
    for (let j = 0; j < max; j++) {
      const y = 0.44 + j * (i === 4 ? 0.334 : 0.393)
      b.box(i === 4 ? cream : oak, x, y, depth, width, 0.052, 0.428, wood)
      for (let k = 0; k < cnt; k++)
        stock(g, x + ((k + 0.5) / cnt - 0.5) * width, y + 0.021, depth, k + j)
    }
    for (const u of [-1, 0, 1])
      b.box(
        i === 4 ? aluminium : oak,
        x + (width - 0.057) * 0.5 * u,
        1.254,
        depth,
        0.054,
        2.337,
        0.438,
        wood,
      )
  }
}
