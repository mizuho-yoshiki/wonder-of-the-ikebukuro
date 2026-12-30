import { type Store, metal, satin, light, wrapper, vinyl } from './mesh.ts'
import { fillShelf, packedRow, footShade } from './fixtures.ts'
import { promotion } from './packaging.ts'
import { breakfast, cupNoodles } from './marketFood.ts'
import { prints } from './metroSigns.ts'
import { checkout } from './marketCounter.ts'

const white = 0xf2ede4,
  grey = 0x7c7d7b,
  blue = 0x34424e
const snacks = [
  [21, 22, 13, 15],
  [16, 17, 20, 19],
  [12, 13, 14, 15],
  [23, 18, 19, 20],
]
const chilled = [
  [11, 6, 11, 7],
  [9, 9, 8, 8],
  [7, 10, 7, 11],
  [6, 6, 11, 8],
  [8, 9, 10, 7],
]

// Refrigeration belongs at the perimeter, across the rearmost aisle.
function drinks(s: Store, x: number, z: number, id: number) {
  const { base: b, goods: g, small: f } = s
  const w = 1.528
  b.box(0x353a40, x, 1.114, z - 0.206, w, 2.074, 0.126)
  b.box(blue, x, 0.177, z, w, 0.217, 0.448)
  b.box(white, x, 2.105, z, w, 0.297, 0.52, metal)
  b.box(0xf3fbff, x, 2.038, z + 0.261, w - 0.033, 0.101, 0.017, light)
  s.casePane(x, 1.122, z + 0.23, w, 1.672)
  for (const side of [-1, 1]) {
    const a = x + side * 0.071
    g.box(0x34393b, a, 1.232, z + 0.29, 0.025, 0.474, 0.026, metal)
    for (const y of [1.014, 1.455]) f.box(grey, a, y, z + 0.261, 0.028, 0.025, 0.065, metal)
    b.box(0xdef6ff, x + side * (w * 0.5 - 0.035), 1.127, z + 0.184, 0.026, 1.615, 0.057, light)
  }
  for (const side of [-1, 0, 1])
    b.box(grey, x + side * (w * 0.5 - 0.015), 1.127, z + 0.242, 0.031, 1.692, 0.031, metal)
  for (let j = 0; j < 5; j++) {
    const row = chilled[(j + id) % 5]
    fillShelf(s, {
      x,
      top: 0.319 + j * 0.322,
      front: z + 0.17,
      width: w - 0.056,
      count: s.world.mobile ? 11 : 14,
      depth: 0.32,
      seed: 53 + id * 5 + j,
      labels: row,
      compact: true,
    })
  }
}

function gondola(s: Store, x: number, side: number) {
  const { base: b, goods: g, small: f } = s
  // 1.8 m of free floor in front of the two endcaps, with a through
  // aisle down the axis of the entrance and a cross aisle behind them.
  b.box(grey, x, 0.131, -3.952, 0.815, 0.125, 3.961)
  b.box(0xaaa69e, x, 0.978, -4.16, 0.068, 1.548, 3.591, metal)
  for (const sign of [-1, 1])
    s.fixture(x, -4.16, (sign * Math.PI) / 2, () => {
      for (let j = 0; j < 6; j++) {
        const y = 0.23 + j * 0.261
        packedRow(s, {
          x: 0,
          top: y,
          front: 0.429,
          width: 3.56,
          depth: 0.398,
          height: 0.19,
          pitch: j % 2 ? 0.116 : 0.142,
          labels: snacks[(j + side + sign + 4) % 4],
          seed: 47 + side * 8 + j,
        })
      }
      for (let j = -2; j <= 2; j++) b.box(white, 0.889 * j, 0.98, 0.081, 0.035, 1.536, 0.113, metal)
    })
  b.box(white, x, 0.971, -2.326, 0.902, 1.564, 0.056)
  b.box(white, x, 0.979, -5.951, 0.906, 1.563, 0.033)
  b.box(white, x, 1.752, -3.958, 0.903, 0.036, 3.997)
  for (let j = 0; j < 6; j++) {
    const labels = snacks[(j + side) % 4]
    const top = 0.234 + j * 0.266
    if (!side && j >= 3) {
      cupNoodles(s, x, top, j - 3)
      continue
    }
    // A proper shelf-end display, only ninety cm wide.
    fillShelf(s, {
      x,
      top,
      front: -1.966,
      width: 0.891,
      depth: 0.333,
      count: 6,
      labels,
      seed: 78 + j + side * 37,
      strip: false,
    })
  }
  for (const sign of [-1, 1]) {
    g.box(0xb1aaa0, x + 0.448 * sign, 0.974, -2.152, 0.015, 1.572, 0.378, metal)
    for (let k = 0; k < 9; k++) f.box(blue, x + 0.459 * sign, 1.6 - k * 0.152, -2.245, 0.01, 0.046, 0.013)
  }
  // The endcap cards are attached to the price channels, not to air.
  g.sign(
    side ? promotion.points : promotion.noodles,
    x + (side ? -0.238 : 0.241),
    1.3,
    -1.913,
    0.229,
    0.127,
    0,
    0,
    wrapper,
  )
  g.box(grey, x, 1.767, -2.049, 0.42, 0.061, 0.055, metal)
  g.sign(side ? promotion.arrival : promotion.special, x, 1.852, -2.015, 0.343, 0.2, 0, 0, wrapper)
}

// The familiar lit ready-meal well on the right, facing the customer.
// Printed bags of snacks go on the dry run, never in the chiller.
function readyMeals(s: Store) {
  const { base: b, goods: g } = s
  b.box(0xced3ce, 0, 1.152, 0, 3.983, 2.162, 0.281)
  b.box(white, 0, 0.193, 0.273, 3.983, 0.251, 0.575)
  b.box(white, 0, 2.041, 0.225, 3.983, 0.242, 0.703)
  b.box(0xf3f8ff, 0, 1.914, 0.477, 3.937, 0.027, 0.065, light)
  for (const a of [-1, 1]) {
    b.box(white, a * 1.955, 1.112, 0.243, 0.073, 1.715, 0.649)
    b.box(0xeffbff, a * 1.901, 1.102, 0.414, 0.025, 1.643, 0.082, light)
    breakfast(s, a * 0.934, 1.41, 0.55, 1.855, a < 0)
    for (let r = 0; r < 4; r++) {
      const top = 0.343 + 0.264 * r
      b.box(white, a * 0.934, top - 0.026, 0.345, 1.845, 0.052, 0.433)
      for (let k = 0; k < 8; k++) {
        const u = a * 0.934 + (k - 3.5) * 0.227
        g.box(k % 3 ? 0x282628 : 0x5c2523, u, top + 0.032, 0.429, 0.206, 0.064, 0.237, satin)
        g.box(0xf3e2bf, u, top + 0.076, 0.434, 0.191, 0.032, 0.22, satin)
        g.box(0xf9f6e6, u, top + 0.078, 0.439, 0.059, 0.041, 0.222)
      }
    }
    g.sign(a < 0 ? promotion.rice : promotion.arrival, a * 0.935, 2.038, 0.582, 0.51, 0.191, 0, 0, wrapper)
  }
}

export function marketAisles(s: Store, entry: boolean) {
  const { base: b, goods: g, small: f } = s
  const h = s.width / 2
  const offset = entry ? -h : h
  const centre = entry ? 2.294 : -0.469
  const shade = (u: number, z: number, w: number, d: number) =>
    footShade(g, 0xe3dace, [u + offset, 0.0685, z], w, d, vinyl)
  shade(centre, -3.937, 1.693, 5.307)
  shade(entry ? 2.54 : -2.54, -7.823, 5.03, 1.258)
  if (entry) {
    shade(4.64, -3.42, 1.633, 5.085)
    shade(2.37, -0.737, 1.016, 0.813)
  } else {
    shade(-3.368, -3.213, 1.707, 6.218)
    shade(-1.448, -0.367, 1.913, 0.729)
  }
  gondola(s, centre + offset, entry ? 1 : 0)
  for (let i = 0; i < 3; i++)
    drinks(s, offset + (entry ? 1 : -1) * (0.779 + i * 1.547), -7.893, i + Number(entry) * 3)
  if (!entry) {
    s.fixture(offset - 3.368, -3.213, Math.PI / 2, () => checkout(s))
    // Indoor waste sorting below the tobacco / liquor sign. Only the rear
    // housing is visible through the window. Openings face the customers.
    s.fixture(offset - 1.448, -0.366, Math.PI, () => {
      for (const side of [-1, 0, 1]) {
        const u = side * 0.454
        b.box(0xc1c0b8, u, 0.557, 0, 0.448, 0.977, 0.502, metal)
        b.box(white, u, 0.998, 0.043, 0.451, 0.272, 0.537)
        g.box(blue, u, 1.025, 0.314, 0.283, 0.154, 0.014)
        g.sign(prints.bin, u, 0.765, 0.255, 0.276, 0.22)
        g.box(grey, u, 0.14, -0.254, 0.442, 0.091, 0.019, metal)
        g.box(0x84817a, u, 0.856, -0.257, 0.443, 0.016, 0.013)
        g.box(0x928e84, u, 0.934, -0.257, 0.099, 0.042, 0.014, metal)
        for (const edge of [-1, 1])
          f.box(0x857e74, u + edge * 0.19, 0.614, -0.254, 0.012, 0.436, 0.007, metal)
        if (side < 0) g.sign(prints.bin, u, 0.594, -0.26, 0.274, 0.223, Math.PI)
      }
    })
    return
  }
  s.fixture(offset + 4.768, -3.406, -Math.PI / 2, () => readyMeals(s))
  // Nested plastic baskets kept outside the door swing and centreline.
  const x = offset + 2.37
  b.box(0x243233, x, 0.158, -0.737, 0.628, 0.181, 0.49)
  for (let j = 0; j < 11; j++) {
    const y = 0.315 + j * 0.042
    b.box(0x435e53, x, y, -0.737, 0.549, 0.135, 0.397)
    g.box(0x717e72, x, y + 0.069, -0.737, 0.578, 0.025, 0.421, satin)
    f.box(0x333e3a, x, y + 0.08, -0.517, 0.481, 0.014, 0.017)
  }
  g.box(0x172823, x, 0.801, -0.737, 0.511, 0.011, 0.366)
}
