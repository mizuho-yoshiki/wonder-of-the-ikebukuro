import { Store, light, wood, metal, tile } from './mesh.ts'
import { dumplingShop, riceCase } from './kitchen.ts'
import { brace, overlap, lattice, panel, sash } from './joinery.ts'
import { noren, paperSlips } from './serviceware.ts'
import { register } from './marketSigns.ts'
import { board, card, fascia, poster } from './signs.ts'
const black = 0x282523,
  oak = 0xc18a56,
  teak = 0x6f3b25,
  cream = 0xffebca,
  steel = 0xafb6b5,
  red = 0xa22818,
  green = 0x214438

// Exterior, sidewalk objects and the shared shell, in metres along the surveyed edge.
export function market(s: Store, id: number) {
  const b = s.base,
    h = s.width / 2,
    c = [red, teak, green][id],
    roof = [0x962015, 0x244238, 0xe4c693][id]
  const depth = [3.97, 3.28, 3.61][id]
  const door = [0.54, 1.18, -0.38][id]
  b.box(black, 0, -0.027, -depth * 0.5 + 0.082, s.width, 0.187, depth + 0.317, tile)
  b.box(id === 1 ? oak : cream, 0, 1.48, -depth, s.width, 3, 0.121, id === 1 ? wood : tile)
  b.box(0x56453b, 0, 2.89, -depth * 0.5, s.width, 0.21, depth + 0.48, wood)
  b.box(c, 0, 3.309, 0.103, s.width, 1.073, 0.416)
  b.sign(fascia(id), 0, 3.318, 0.318, s.width - 0.086, 0.828)
  b.box(black, 0, 3.8, 0.168, s.width, 0.082, 0.526, metal)
  b.box(roof, 0, 2.732, 0.61, s.width, 0.085, 1.17, 0, 0, 0.236)
  b.box(roof, 0, 2.513, 1.17, s.width, 0.186, 0.048)
  b.box(cream, 0, 2.438, 1.198, s.width, 0.018, 0.012)
  for (let j = 0; j < 6; j++) {
    const x = (j / 5 - 0.5) * (s.width - 0.61)
    b.pot(black, x, 2.661, 0.595, 0.092, 0.075, 1, metal)
    b.pot(0xffe6a8, x, 2.622, 0.595, 0.071, 0.009, 1, light)
    if (id === 2)
      for (let k = 0; k < 2; k++) {
        const d = s.width / 12
        b.box(green, -h + d * (j * 2 + k + 0.5), 2.508, 1.193, d * 0.48, 0.171, 0.009)
        b.box(green, -h + d * (j * 2 + k + 0.5), 2.777, 0.598, d * 0.48, 0.011, 1.175, 0, 0, 0.236)
      }
  }
  for (const side of [-1, 1]) {
    const left = side === -1 ? -h + 0.12 : door + 0.71,
      right = side === -1 ? door - 0.71 : h - 0.12
    const w = right - left,
      x = (left + right) / 2
    b.box(id === 0 ? 0xe5bc96 : 0xe9dbbe, side * (h - 0.051), 1.41, -depth / 2, 0.11, 2.88, depth, wood)
    for (const u of [side * (h - 0.074), door + 0.69 * side])
      b.box(c, u, 1.404, 0.041, 0.128, 2.84, 0.158, wood)
    b.box(c, x, 0.237, 0.034, w, 0.413, 0.157, wood)
    b.box(oak, x, 0.452, 0.043, w, 0.045, 0.142, wood)
    if (id === 0) {
      // A bright glass strip over the cook line. Milk glass to the
      // right shields the diners seated directly against the street.
      panel(s, [left, right, 0.474, 0.881], 0xcfb296, tile)
      const split = side < 0 ? -1.994 : 2.015
      for (const [a, d] of [
        [left, split],
        [split, right],
      ]) {
        const bottom = side < 0 ? 1.167 : 1.873
        sash(s, [a, d, 0.881, bottom], red, 0xffe9c3)
        sash(s, [a, d, bottom, 2.624], red)
      }
      if (side < 0) paperSlips(s, 'gyoza', -2.482, 2.256, 0.116, 0.179, 0.672)
      else {
        lattice(s, [left, right, 2.247, 2.602], red, 0.184, 0.024)
        panel(s, [left, right, 2.221, 2.254], red, wood, 0.09)
      }
    } else if (id === 1) {
      if (side > 0) panel(s, [left, right, 0.473, 2.623], teak)
      else {
        panel(s, [left, right, 2.269, 2.623], teak)
        lattice(s, [left, right, 2.269, 2.62], oak, 0.116, 0.034, 0.112)
        panel(s, [left, left + 0.16, 0.475, 2.269], teak)
      }
    } else {
      s.pane(x, 1.581, 0.038, w, 2.23)
      for (let u = left + 1.13; u < right - 0.11; u += 1.13)
        b.box(c, u, 1.573, 0.094, 0.034, 2.25, 0.056)
    }
    if (id !== 1) {
      const finish = s.leaf(0.625 * side)
      const u = door + 0.315 * side
      s.fixture(0, -0.163, 0, () => {
        b.box(c, u, 0.27, 0.021, 0.63, 0.425, 0.092, wood)
        if (id === 0) {
          sash(s, [u - 0.315, u + 0.315, 0.482, 1.239], red, 0xf8d6a8, 0.034)
          overlap(s, door, 0.63, 2.619, 0.017, red, 0.157, side)
          sash(s, [u - 0.315, u + 0.315, 1.239, 2.619], red, 0, 0.034)
        } else s.pane(u, 1.545, -0.013, 0.63, 2.14)
        b.box(c, door + side * 0.022, 1.41, 0.024, 0.04, 2.636, 0.083)
        b.box(0xedbf72, door + side * 0.102, 1.158, 0.084, 0.025, 0.48, 0.037, metal)
      })
      finish()
    }
    brace(s, black, side * (h - 0.166), 2.737, 2.583)
  }
  if (id === 1) {
    // This narrow shop has only 11 cm of fixed wall to the right.
    // A single panel slides in front of the hatch. Its notice travels
    // with it, inside the closed shutter (z=0.245).
    const finish = s.leaf(-1.221)
    s.pane(door, 1.825, 0.139, 1.21, 1.342)
    panel(s, [door - 0.593, door + 0.593, 0.206, 1.16], teak, wood, 0.143, 0.016)
    lattice(s, [door - 0.552, door + 0.552, 0.222, 1.127], oak, 0.081, 0.023, 0.155)
    panel(s, [door - 0.593, door + 0.593, 1.123, 1.165], teak, wood, 0.158, 0.025)
    for (const side of [-1, 1]) {
      b.box(teak, door + side * 0.607, 1.324, 0.14, 0.053, 2.446, 0.022, wood)
      b.box(teak, door, 1.337 + side * 1.151, 0.14, 1.177, 0.069, 0.022, wood)
    }
    b.box(teak, door, 0.14, 0.14, 1.195, 0.15, 0.022, wood)
    b.box(0xe1b26e, door + 0.496, 1.169, 0.154, 0.031, 0.39, 0.015, metal)
    b.sign(poster(3), door + 0.198, 1.564, 0.145, 0.349, 0.488)
    finish()
  }
  b.box(c, 0, 2.695, 0.02, s.width, 0.16, 0.203, wood)
  b.box(c, door, 2.32, 0.06, 1.407, 0.076, 0.102, wood)
  if (id === 0) noren(s, 'gyoza', door, 2.411, 1.841, 0.5, 0.573, 2.69)
  if (id === 1) noren(s, 'rice', -0.72, 2.386, 1.63, 0.483, 0.581, 2.69)
  const px = -h + 0.459
  b.box(black, px, 0.637, 0.788, 0.685, 1.147, 0.072, wood, -0.09)
  b.sign(board(id), px - 0.004, 0.641, 0.831, 0.625, 1.058, -0.09)
  for (const k of [-1, 1]) {
    b.box(teak, px + 0.321 * k, 0.634, 0.77, 0.044, 1.238, 0.091, wood)
    b.box(teak, px + 0.289 * k, 0.598, 0.623, 0.044, 1.214, 0.054, wood, 0, 0.22)
  }
  s.obstacle(px, 0.61, 0.774, 0.761)
  if (id === 0) dumplings(s)
  else if (id === 1) rice(s)
  else flowers(s)
}
function dumplings(s: Store) {
  const b = s.base
  for (let j = 0; j < 4; j++) {
    const x = [-2.63, -1.95, 1.93, 2.626][j]
    b.rod(black, [x, 2.76, 0.742], [x, 2.43, 0.742], 0.011)
    b.pot(black, x, 2.179, 0.742, 0.107, 0.59, 1)
    for (let k = -5; k <= 5; k++)
      b.pot(
        j % 2 ? 0xe6481b : 0xffcf7a,
        x,
        2.179 + 0.047 * k,
        0.742,
        0.204 - 0.003 * k * k,
        0.045,
        1,
        light,
        12,
      )
    b.sign(poster(0), x, 2.178, 0.95, 0.224, 0.371)
  }
  dumplingShop(s)
  b.sign(poster(1), -1.605, 1.575, 0.062, 0.422, 0.624)
  b.sign(poster(2), 2.427, 1.415, 0.068, 0.372, 0.599)
}
function rice(s: Store) {
  const b = s.base,
    g = s.goods
  riceCase(s)
  b.box(oak, 0, 0.519, -2.77, 4.038, 0.926, 0.759, wood)
  b.box(cream, 0, 0.994, -2.77, 4.084, 0.082, 0.8)
  // Reserve the end of the worktop for lidded seaweed tins.
  for (let j = 0; j < 4; j++)
    g.box(oak, 1.482, 1.058 + j * 0.048, -3.033, 0.694, 0.041, 0.208, wood, 0.014 * j)
  for (let j = 0; j < 3; j++) {
    const x = -1.48 + j * 1.32
    b.pot(black, x, 2.593, -1.194, 0.011, 0.431)
    b.pot(0xffdaa1, x, 2.329, -1.194, 0.157, 0.25, 0.58, light)
  }
  b.sign(poster(4), -0.141, 0.588, 0.113, 0.481, 0.644)
  b.box(black, 0.089, 1.685, -0.111, 0.337, 0.225, 0.178)
  g.box(steel, 0.09, 1.56, -0.119, 0.068, 0.094, 0.066, metal)
  g.box(0x304239, 0.083, 1.702, -0.007, 0.299, 0.12, 0.049)
  s.small.sign(register, 0.083, 1.702, 0.018, 0.295, 0.117)
  s.small.box(0xa6d758, 0.211, 1.603, -0.021, 0.014, 0.008, 0.006, light)
  s.obstacle(-0.784, -0.181, 2.58, 0.604)
}
function flowers(s: Store) {
  const b = s.base,
    g = s.goods,
    f = s.small
  const palette = [0xe58a9b, 0xfaf0ce, 0xeeb54c, 0xba3445, 0xa794d1, 0xffbb83]
  function bouquet(x: number, y: number, z: number, k: number, small = false) {
    const base = small ? 0.224 : 0.359
    b.pot(k % 2 ? 0x687766 : 0xaba69c, x, y + base / 2, z, 0.119, base, 1.44, metal)
    g.pot(0x424d36, x, y + base, z, 0.174, 0.024)
    const n = small ? 5 : 11
    for (let j = 0; j < n; j++) {
      const a = 2.4 * j,
        r = Math.sqrt(j / n) * 0.309
      const xx = x + Math.cos(a) * r,
        zz = z + Math.sin(a) * r,
        h = y + base + 0.508 - (0.22 * j) / n - (small ? 0.153 : 0) + s.random() * 0.083
      const color = palette[(k + (j % 5 === 0 ? 1 : 0)) % palette.length]
      g.rod(0x476231, [x + (xx - x) * 0.21, y + base, z + (zz - z) * 0.21], [xx, h, zz], 0.008)
      g.oval(j % 2 ? 0x618142 : 0x2f602f, xx, h - 0.116, zz, 0.066, 0.149, 0.033, Math.sin(a) * 1.03, a)
      g.oval(color, xx, h, zz, 0.076, 0.07, 0.077)
      if (!small)
        for (let petal = 0; petal < (s.world.mobile ? 3 : 5); petal++) {
          const u = (petal * 2 * Math.PI) / (s.world.mobile ? 3 : 5)
          f.oval(
            color,
            xx + Math.cos(u) * 0.059,
            h + 0.016 + 0.041 * Math.sin(u),
            zz + 0.038,
            0.042,
            0.055,
            0.036,
            u,
          )
        }
      f.oval(0xffcc67, xx, h + 0.034, zz + 0.083, 0.022, 0.024, 0.017)
    }
  }
  for (let j = 0; j < 4; j++) {
    const x = -2.71 + j * 1.8
    b.box(teak, x, 1.308, -3.382, 0.086, 2.51, 0.107, wood)
    for (let k = 0; k < 3; k++) {
      const y = 0.36 + 0.738 * k
      b.box(oak, x, y, -3.192, 1.73, 0.067, 0.663, wood)
      for (let n = -1; n <= 1; n++) bouquet(x + n * 0.537, y + 0.034, -3.191, j + k + n + 3, true)
    }
    b.rod(black, [x, 2.824, -1.228], [x, 2.256, -1.228], 0.011)
    b.pot(cream, x, 2.192, -1.228, 0.129, 0.161, 0.38, light)
  }
  for (const x of [-2.326, 1.947]) {
    b.box(teak, x, 0.479, -0.743, 2.213, 0.889, 0.689, wood)
    b.box(oak, x, 0.949, -0.743, 2.324, 0.08, 0.718, wood)
    for (let j = -1; j <= 1; j++) bouquet(x + j * 0.721, 0.991, -0.782, Math.abs(j + Math.round(x)))
  }
  for (const x of [-2.352, -1.65, 0.807, 1.538, 2.266, 2.995]) {
    const h = x > 1.1 && x < 2.6 ? 0.454 : 0.237
    b.box(teak, x, h / 2, 0.519, 0.67, h, 0.568, wood)
    for (let j = 0; j < 3; j++)
      b.box(oak, x, 0.055 + j * (h - 0.08) * 0.5, 0.818, 0.629, 0.038, 0.033, wood)
    bouquet(x, h, 0.523, Math.floor(x * 5 + 37))
    s.obstacle(x, 0.55, 0.704, 0.751)
    if (x > 0) g.sign(card(x > 2 ? 5 : 6), x, h + 0.19, 0.724, 0.224, 0.114)
  }
  b.sign(poster(5), -1.454, 1.806, 0.129, 0.489, 0.717)
  b.sign(poster(6), 2.109, 1.696, 0.129, 0.483, 0.69)
  b.sign(poster(7), -0.072, 1.455, 0.088, 0.272, 0.379)
}
