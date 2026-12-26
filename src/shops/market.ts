import { Store, light, wood, metal, tile } from './mesh.ts'
import { board, card, cloth, fascia, poster } from './signs.ts'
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
    b.box(c, x, 0.237, 0.052, w, 0.413, 0.175, wood)
    b.box(oak, x, 0.452, 0.094, w, 0.045, 0.213, wood)
    if (id !== 1 || side > 0) {
      s.pane(x, 1.581, 0.038, w, 2.23)
      for (let u = left + 1.13; u < right - 0.11; u += 1.13)
        b.box(c, u, 1.573, 0.094, 0.034, 2.25, 0.056)
    }
    const finish = s.leaf(0.625 * side)
    const u = door + 0.315 * side
    b.box(c, u, 0.27, 0.021, 0.63, 0.425, 0.092, wood)
    s.pane(u, 1.545, -0.013, 0.63, 2.14)
    b.box(c, door + side * 0.022, 1.41, 0.024, 0.04, 2.636, 0.083)
    b.box(0xedbf72, door + side * 0.102, 1.158, 0.084, 0.025, 0.48, 0.037, metal)
    finish()
    b.rod(black, [side * (h - 0.166), 2.15, 0.086], [side * (h - 0.166), 2.555, 1.13], 0.019)
  }
  b.box(c, 0, 2.695, 0.02, s.width, 0.16, 0.203, wood)
  b.box(c, door, 2.32, 0.06, 1.407, 0.076, 0.102, wood)
  if (id !== 2) {
    const n = id ? 3 : 4,
      x = id ? -0.63 : door
    b.rod(black, [x - 0.972, 2.373, 0.352], [x + 0.972, 2.373, 0.352], 0.019)
    for (let j = 0; j < n; j++) {
      const xx = x + (0.5 + j - n / 2) * 0.447
      b.box(id ? green : red, xx, 2.085, 0.35, 0.435, 0.561, 0.025)
      b.sign(cloth(id ? j + 4 : j), xx, 2.085, 0.368, 0.431, 0.544)
    }
  }
  const px = id === 1 ? h - 0.39 : -h + 0.459
  b.box(black, px, 0.637, 0.788, 0.685, 1.147, 0.072, wood, -0.09)
  b.sign(board(id), px - 0.004, 0.641, 0.831, 0.625, 1.058, -0.09)
  for (const k of [-1, 1]) {
    b.box(teak, px + 0.321 * k, 0.634, 0.77, 0.044, 1.238, 0.091, wood)
    b.box(teak, px + 0.289 * k, 0.564, 0.483, 0.044, 1.224, 0.054, wood, 0, 0.442)
  }
  s.obstacle(px, 0.61, 0.774, 0.761)
  if (id === 0) dumplings(s)
  else if (id === 1) rice(s)
  else flowers(s)
}
function dumplings(s: Store) {
  const b = s.base,
    g = s.goods,
    f = s.small
  for (let j = 0; j < 4; j++) {
    const x = [-2.63, -1.95, 1.93, 2.626][j]
    b.rod(black, [x, 2.76, 0.742], [x, 2.19, 0.742], 0.011)
    b.pot(black, x, 1.988, 0.742, 0.107, 0.59, 1)
    for (let k = -5; k <= 5; k++)
      b.pot(
        j % 2 ? 0xe6481b : 0xffcf7a,
        x,
        1.988 + 0.047 * k,
        0.742,
        0.204 - 0.003 * k * k,
        0.045,
        1,
        light,
        12,
      )
    b.sign(poster(0), x, 1.987, 0.95, 0.224, 0.371)
  }
  b.box(teak, 0, 0.573, -2.194, 5.989, 1.01, 0.589, wood)
  b.box(oak, 0, 1.116, -2.205, 6.1, 0.125, 0.902, wood)
  b.box(steel, 0, 0.641, -3.582, 6.01, 1.19, 0.653, metal)
  b.box(steel, 0.342, 2.403, -3.487, 3.504, 0.526, 0.872, metal)
  b.box(cream, 0.342, 2.12, -3.173, 3.233, 0.031, 0.073, light)
  for (const x of [-2.04, -1.55, 1.633, 2.082, 2.501]) {
    const n = 2 + Math.floor(s.random() * 4)
    for (let j = 0; j < n; j++) {
      g.pot(oak, x, 1.283 + j * 0.097, -3.47, 0.195, 0.096, 1, wood)
      g.pot(teak, x, 1.24 + j * 0.097, -3.47, 0.196, 0.012, 1, wood)
    }
    g.pot(cream, x, 1.255 + n * 0.097, -3.47, 0.2, 0.047, 1, wood)
    f.rod(teak, [x - 0.06, 1.294 + n * 0.097, -3.47], [x + 0.06, 1.294 + n * 0.097, -3.47], 0.016)
  }
  for (let j = 0; j < 7; j++) {
    const x = (j - 3) * 0.799
    b.pot(black, x, 0.408, -1.463, 0.051, 0.675)
    b.pot(black, x, 0.126, -1.463, 0.212, 0.048, 1, metal)
    b.pot(0xbd391d, x, 0.739, -1.463, 0.217, 0.093)
    if (j % 2 === 0) {
      b.pot(black, x, 2.421, -2.295, 0.013, 0.882)
      b.pot(red, x, 2.056, -2.295, 0.225, 0.246, 0.282)
      b.pot(0xffe7a2, x, 1.921, -2.295, 0.198, 0.035, 1, light)
      g.pot(black, x - 0.184, 1.255, -2.362, 0.056, 0.155)
      for (let k = 0; k < 7; k++)
        f.rod(
          oak,
          [x - 0.197, 1.27, -2.369],
          [x - 0.232 + k * 0.016, 1.48 + s.random() * 0.05, -2.341],
          0.005,
        )
      for (const off of [0, 0.11]) {
        g.pot(0x682711, x + off, 1.254, -2.346, 0.041, 0.148)
        f.pot(red, x + off, 1.341, -2.346, 0.042, 0.032, 0.63)
      }
    }
  }
  // Window tables, a shallow plate of pleated dumplings and a pair of beer glasses.
  for (const x of [-1.946, -0.691, 2.177]) {
    b.box(teak, x, 0.445, -0.591, 0.13, 0.78, 0.464, wood)
    b.box(oak, x, 0.848, -0.606, 1.06, 0.087, 0.728, wood)
    for (let k = 0; k < 2; k++) {
      const u = x + (k - 0.5) * 0.65
      b.pot(red, u, 0.549, -1.144, 0.165, 0.088)
      b.pot(black, u, 0.293, -1.144, 0.047, 0.477)
      g.pot(0xf4a832, u, 0.989, -0.537, 0.052, 0.19, 1.16)
      g.pot(cream, u, 1.101, -0.537, 0.061, 0.04)
    }
    g.pot(cream, x, 0.903, -0.555, 0.159, 0.021, 1.19)
    for (let k = -2; k < 3; k++) {
      g.oval(0xffdb98, x + k * 0.054, 0.946, -0.521, 0.034, 0.036, 0.081, 0.156, -0.24, 0, true)
      for (let a = -2; a <= 2; a++)
        f.oval(0xf6b661, x + k * 0.054 - 0.005 * a, 0.968, -0.52 + 0.021 * a, 0.022, 0.021, 0.01)
    }
  }
  b.sign(poster(1), -1.364, 1.575, 0.136, 0.422, 0.624)
  b.sign(poster(2), 2.427, 1.415, 0.136, 0.372, 0.599)
}
function rice(s: Store) {
  const b = s.base,
    g = s.goods,
    f = s.small
  b.box(teak, -0.794, 0.583, 0.046, 2.521, 0.786, 0.493, wood)
  b.box(oak, -0.794, 0.965, 0.014, 2.602, 0.098, 0.777, wood)
  b.box(teak, -0.794, 1.537, 0.032, 2.57, 0.061, 0.633, wood)
  b.box(cream, -0.794, 1.501, 0.232, 2.45, 0.02, 0.037, light)
  s.casePane(-0.794, 1.252, 0.318, 2.516, 0.502)
  for (const x of [-2, -1.187, -0.365, 0.418]) b.box(teak, x, 1.248, 0.309, 0.034, 0.501, 0.035)
  for (let j = 0; j < 4; j++) {
    const x = -1.718 + j * 0.608
    g.sign(card(j), x, 1.094, 0.349, 0.229, 0.122)
    for (let r = 0; r < 2; r++) {
      const y = 1.059 + 0.194 * r,
        z = 0.147 - 0.272 * r
      b.box(0x373c2c, x, y - 0.017, z, 0.557, 0.052, 0.227)
      for (let i = 0; i < 3; i++) {
        const xx = x + (i - 1) * 0.172
        g.pot(cream, xx, y + 0.082, z, 0.087, 0.151, 0.352, 0, 6)
        g.oval(cream, xx, y + 0.144, z, 0.039, 0.026, 0.034)
        g.box(0x19261b, xx, y + 0.057, z + 0.062, 0.083, 0.091, 0.037, 0, 0, -0.247)
        f.oval(
          [0xf98b58, 0xb83329, 0x72633a, 0xf7ae95][j],
          xx,
          y + 0.115,
          z + 0.047,
          0.019,
          0.017,
          0.018,
        )
      }
    }
  }
  b.box(oak, 0, 0.519, -2.77, 4.038, 0.926, 0.759, wood)
  b.box(cream, 0, 0.994, -2.77, 4.084, 0.082, 0.8)
  for (let j = 0; j < 3; j++) {
    const x = -1.47 + j * 0.642
    b.pot(steel, x, 1.188, -2.68, 0.249, 0.323, 0.96, metal)
    b.pot(black, x, 1.368, -2.68, 0.259, 0.055)
    g.box(cream, x, 1.407, -2.68, 0.142, 0.047, 0.047)
  }
  for (let j = 0; j < 8; j++)
    g.box(oak, 1.292, 1.058 + j * 0.048, -2.742, 0.817, 0.041, 0.475, wood, 0.02 * j)
  for (let j = 0; j < 3; j++) {
    const x = -1.48 + j * 1.32
    b.pot(black, x, 2.593, -1.194, 0.011, 0.431)
    b.pot(0xffdaa1, x, 2.329, -1.194, 0.157, 0.25, 0.58, light)
  }
  b.sign(poster(3), 1.54, 1.417, 0.112, 0.423, 0.604)
  b.sign(poster(4), -0.141, 0.588, 0.302, 0.481, 0.644)
  b.box(black, 0.089, 1.685, 0.05, 0.337, 0.225, 0.178)
  g.box(0x79a394, 0.083, 1.702, 0.154, 0.299, 0.12, 0.049, light)
  s.obstacle(-0.82, 0.141, 2.55, 0.463)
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
