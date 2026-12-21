import { Store, light, metal, wood } from './mesh.ts'
import { poster, card, product, strip } from './signs.ts'
const black = 0x282324,
  iron = 0x534d4b,
  silver = 0xb7babc,
  oak = 0x995b32,
  dark = 0x59301d,
  cedar = 0xe5ae66,
  cream = 0xf9f2db,
  red = 0xb42113
const colors = [0x5d331c, 0x233e2f, 0x9b6535, 0x293635, 0x937346, 0x411816]
export function lantern(s: Store, x: number, y: number, z: number, r: number, letter: boolean) {
  const b = s.base,
    f = s.small
  b.rod(black, [x, y + r, z], [x, 2.836, z], 0.012)
  const mat = letter ? 0xe33c12 : 0xffba58
  b.pot(mat, x, y, z, r, r * 1.84, 1, light, 16)
  for (const sign of [-1, 1]) {
    b.pot(
      mat,
      x,
      y + r * sign * 1.125,
      z,
      r * (sign === 1 ? 1 : 0.67),
      r * 0.41,
      sign === 1 ? 0.67 : 1,
      light,
      16,
    )
    b.pot(black, x, y + r * sign * 1.405, z, r * 0.632, r * 0.177, 1, metal, 14)
  }
  for (let i = -6; i < 7; i++) f.pot(0x752419, x, y + r * i * 0.148, z, r + 0.002, 0.005, 1, 0, 14)
  b.sign(letter ? poster(0) : poster(6), x, y, z + r + 0.007, r * 1.19, r * 1.79)
}
function bulb(s: Store, x: number, z: number, y: number) {
  const b = s.base
  b.pot(black, x, (y + 2.78) / 2, z, 0.011, 2.78 - y)
  b.pot(0x352824, x, y + 0.09, z, 0.156, 0.18, 0.27, metal)
  b.pot(0xffdc8c, x, y, z, 0.142, 0.017, 1, light)
  s.goods.oval(cream, x, y - 0.021, z, 0.055, 0.063, 0.055, 0, 0, light, true)
}
function bottles(s: Store, left: number, z: number, y: number, count: number) {
  const b = s.goods,
    f = s.small
  for (let j = 0; j < count; j++) {
    const h = 0.207 + s.random() * 0.084,
      x = left + j * 0.158
    const tone = colors[(j + Math.floor(s.random() * 4)) % 6]
    b.pot(tone, x, y + h / 2, z, 0.051, h, 1, 0, 7)
    b.pot(tone, x, y + h + 0.025, z, 0.051, 0.05, 0.398, 0, 7)
    b.pot(tone, x, y + h + 0.087, z, 0.021, 0.078, 1, 0, 7)
    f.pot(j % 2 ? 0xffba55 : red, x, y + h + 0.128, z, 0.023, 0.031, 1, metal, 7)
    b.box([cream, red, cedar, 0x9bb4b4][j % 4], x, y + 0.117, z + 0.05, 0.082, 0.126, 0.007)
    f.box(black, x, y + 0.125, z + 0.055, 0.015, 0.077, 0.005)
  }
}
function setting(s: Store, x: number, y: number, z: number, noodles: boolean) {
  const g = s.goods,
    f = s.small
  const r = noodles ? 0.088 : 0.055
  g.pot(cream, x, y + r * 0.563, z, r, 1.1 * r, 1.54)
  g.pot(noodles ? 0x904714 : 0xe7bd76, x, y + r * 1.094, z, r * 1.36, 0.008)
  f.pot(red, x, y + r * 0.859, z, r * 1.438, 0.006)
  if (noodles) {
    f.oval(cream, x - 0.052, y + 0.121, z, 0.041, 0.024, 0.035)
    f.oval(0xe4a22e, x - 0.052, y + 0.14, z, 0.019, 0.009, 0.021)
    for (let i = 0; i < 5; i++)
      f.oval(0x609039, x + 0.051 + i * 0.009, y + 0.108, z + i * 0.01, 0.014, 0.015, 0.017)
    f.box(0x273428, x + 0.043, y + 0.155, z - 0.085, 0.075, 0.119, 0.008, 0, 0, -0.4, 0.32)
  } else {
    g.pot(0xe2a32e, x + 0.165, y + 0.104, z - 0.062, 0.043, 0.204, 1.13)
    g.pot(cream, x + 0.165, y + 0.211, z - 0.062, 0.049, 0.03)
    f.rod(cream, [x + 0.2, y + 0.058, z - 0.062], [x + 0.241, y + 0.086, z - 0.062], 0.009)
    f.rod(cream, [x + 0.241, y + 0.086, z - 0.062], [x + 0.212, y + 0.174, z - 0.062], 0.009)
  }
  for (let j = 0; j < 2; j++)
    f.rod(
      dark,
      [x - 0.103, y + 0.013, z + 0.162 + j * 0.018],
      [x + 0.113, y + 0.013, z + 0.156 + j * 0.02],
      0.005,
    )
}
export function tavern(s: Store) {
  const b = s.base,
    g = s.goods,
    f = s.small
  for (let j = -3; j <= 3; j++) {
    b.box(dark, j * 1.02, 2.643, -2.08, 0.15, 0.174, 4.13, wood)
    b.box(oak, j * 1.02, 1.372, -4.14, 0.102, 2.747, 0.134, wood)
  }
  for (const h of [1.122, 1.635, 2.147]) {
    b.box(dark, 0, h, -3.922, 6.96, 0.077, 0.446, wood)
    b.box(0xffb457, 0, h - 0.054, -3.734, 6.704, 0.026, 0.033, light)
    for (let j = -1; j <= 1; j++) {
      bottles(s, -0.752 + j * 2.24, -3.913, h + 0.04, 10)
    }
  }
  b.box(dark, 0, 0.59, -2.486, 6.278, 1.05, 0.619, wood)
  b.box(cedar, 0, 1.137, -2.491, 6.534, 0.106, 0.803, wood)
  for (let j = -3; j < 4; j++) {
    const x = j * 0.86
    b.pot(black, x, 0.418, -1.768, 0.076, 0.699)
    b.pot(red, x, 0.777, -1.768, 0.209, 0.111)
    if (j % 2 === 0) bulb(s, x, -2.393, 2.012)
    else setting(s, x, 1.194, -2.38, false)
    if (j % 3 === 0) bottles(s, x - 0.127, -2.622, 1.194, 2)
  }
  for (const x of [-2.25, 2.261]) {
    b.box(oak, x, 0.817, -0.953, 1.51, 0.084, 0.749, wood)
    for (let j = 0; j < 2; j++) {
      const xx = x - 0.413 + 0.795 * j
      b.box(dark, xx, 0.45, -0.953, 0.128, 0.712, 0.418, wood)
      b.pot(iron, xx, 0.312, -0.379, 0.055, 0.466)
      b.pot(0xa42b19, xx, 0.577, -0.379, 0.19, 0.083)
      setting(s, xx, 0.862, -0.935, false)
    }
    bulb(s, x, -0.732, 2.098)
  }
  for (let j = 0; j < 17; j++) {
    const x = (j - 8) * 0.401
    b.box(cedar, x, 2.359, -3.19, 0.335, 0.587, 0.048, wood)
    g.sign(strip(j % 8), x, 2.362, -3.155, 0.211, 0.519)
  }
  b.sign(poster(2), -1.369, 1.382, 0.08, 0.393, 0.559)
  b.sign(poster(1), 1.391, 1.46, 0.08, 0.322, 0.518)
  // Slatted crate stack and five sake bottles below the window.
  for (let k = 0; k < 2; k++) {
    const x = 2.663,
      z = 0.406,
      h = 0.102 + k * 0.318
    b.box(0x752214, x, h + 0.13, z, 0.827, 0.25, 0.535)
    for (let j = 0; j < 2; j++) b.box(red, x, h + 0.047 + j * 0.204, z, 0.87, 0.077, 0.547)
    for (let j = 0; j <= 5; j++) g.box(red, x - 0.4 + j * 0.16, h + 0.144, z + 0.273, 0.034, 0.26, 0.025)
    f.sign(card(6), x, h + 0.145, z + 0.295, 0.248, 0.094)
  }
  bottles(s, 2.364, 0.435, 0.731, 5)
  s.obstacle(2.663, 0.406, 0.899, 0.62)
}
function stool(s: Store, x: number, z: number) {
  const b = s.base
  b.pot(iron, x, 0.116, z, 0.198, 0.079, 0.613, metal)
  b.pot(silver, x, 0.41, z, 0.049, 0.562, 1, metal)
  b.pot(black, x, 0.684, z, 0.212, 0.066)
  b.pot(0xd03217, x, 0.748, z, 0.225, 0.088)
  b.rod(silver, [x - 0.14, 0.28, z + 0.138], [x + 0.14, 0.28, z + 0.138], 0.016, metal)
}
export function ramen(s: Store) {
  const b = s.base,
    g = s.goods,
    f = s.small
  b.box(silver, 0, 0.688, -3.711, 4.58, 1.228, 0.862, metal)
  b.box(silver, 0, 1.987, -4.065, 4.58, 1.422, 0.198, metal)
  b.box(0x686468, -0.121, 2.471, -3.676, 3.408, 0.412, 1.03, metal)
  b.box(0xfff8c9, -0.121, 2.239, -3.486, 3.193, 0.048, 0.177, light)
  for (let j = 0; j < 3; j++) {
    const x = -1.021 + j * 0.667
    b.pot(silver, x, 1.53, -3.609, 0.268, 0.46, 1.076, metal)
    b.pot(black, x, 1.763, -3.609, 0.285, 0.016)
    for (let d = -1; d < 2; d += 2) g.box(iron, x + d * 0.307, 1.652, -3.61, 0.13, 0.046, 0.11, metal)
  }
  b.box(red, -0.393, 0.574, -1.65, 3.665, 1.003, 0.651)
  b.box(cedar, -0.392, 1.075, -1.65, 3.684, 0.106, 0.791, wood)
  b.box(red, -0.399, 1.162, -1.986, 3.682, 0.103, 0.098)
  b.box(cedar, -1.98, 1.052, -0.848, 0.477, 0.11, 1.598, wood)
  for (let j = 0; j < 5; j++) {
    const x = -1.61 + j * 0.669
    stool(s, x, -0.889)
    setting(s, x, 1.132, -1.616, true)
    if (j % 2 === 0) {
      bulb(s, x, -1.66, 2.185)
      g.pot(black, x - 0.205, 1.232, -1.86, 0.049, 0.201)
      for (let n = 0; n < 6; n++)
        f.rod(
          cedar,
          [x - 0.21, 1.3, -1.853],
          [x - 0.245 + n * 0.015, 1.446 + s.random() * 0.048, -1.855],
          0.005,
        )
      g.pot(red, x - 0.125, 1.176, -1.843, 0.029, 0.088)
    }
  }
  b.rod(iron, [-0.698, 2.015, -2.525], [-0.211, 2.015, -2.525], 0.019)
  for (const x of [-0.66, -0.25]) b.rod(iron, [x, 2.015, -2.525], [x, 2.76, -2.525], 0.009)
  b.sign(poster(7), -0.454, 1.677, -2.526, 0.49, 0.677)
  b.sign(poster(6), 1.95, 1.528, 0.059, 0.382, 0.592)
  // Illustrated ticket machine with recessed change and ticket slots.
  const x = -0.728
  b.box(0xdedace, x, 1.013, 0.429, 0.738, 1.882, 0.476, metal)
  b.box(iron, x, 0.169, 0.423, 0.772, 0.208, 0.532)
  b.box(0x241c1c, x, 1.488, 0.678, 0.695, 0.797, 0.037)
  b.box(0xfff3d0, x, 1.973, 0.42, 0.773, 0.107, 0.541, light)
  for (let j = 0; j < 5; j++)
    for (let k = 0; k < 4; k++) {
      const u = x - 0.238 + k * 0.159,
        y = 1.798 - 0.148 * j
      g.box(j === 0 ? 0xe5933a : 0xece6cb, u, y, 0.705, 0.148, 0.113, 0.03)
      f.sign(card((k + j) % 4), u, y, 0.723, 0.137, 0.088)
      g.box(j === 0 ? 0xe7ab30 : 0x6fcf89, u, y - 0.057, 0.726, 0.077, 0.012, 0.015, light)
    }
  b.box(black, x + 0.156, 0.943, 0.695, 0.276, 0.118, 0.055)
  b.box(iron, x, 0.574, 0.696, 0.493, 0.121, 0.044)
  b.box(black, x, 0.59, 0.72, 0.417, 0.083, 0.017)
  g.box(red, x - 0.183, 0.957, 0.719, 0.155, 0.038, 0.031)
  g.box(silver, x, 0.503, 0.764, 0.545, 0.039, 0.189, metal)
  s.obstacle(x, 0.412, 0.774, 0.625)
}
const pack = [0xcb3a2a, 0xedc256, 0x324974, 0xedede2, 0x6bac48, 0xee833d, 0x478fa8, 0xedaaa4]
export function mart(s: Store) {
  const b = s.base,
    g = s.goods,
    f = s.small
  const turquoise = 0x047975
  // Parallel strip lights pick out the aisles. The rear wall is a row of chilled cabinets.
  for (let j = -2; j <= 2; j++) {
    const x = j * 1.429
    b.box(silver, x, 2.706, -2.151, 0.228, 0.1, 3.983, metal)
    for (let k = 0; k < 3; k++) b.box(0xf3ffff, x, 2.646, -0.82 - k * 1.303, 0.174, 0.034, 1.202, light)
    b.box(0x8299a4, x, 1.285, -3.981, 1.396, 2.422, 0.292, metal)
    b.box(0xe6ffff, x, 2.341, -3.717, 1.39, 0.247, 0.204, light)
    b.box(turquoise, x, 2.382, -3.606, 1.361, 0.075, 0.028)
    b.box(0xfeaa24, x, 2.29, -3.606, 1.361, 0.046, 0.027)
    for (let a = 0; a < 2; a++) {
      const center = x + (a - 0.5) * 0.689
      s.pane(center, 1.25, -3.282, 0.646, 1.928)
      b.box(cream, center - 0.319, 1.261, -3.334, 0.028, 1.924, 0.051, light)
      b.box(silver, center + 0.289, 1.183, -3.238, 0.028, 0.606, 0.052, metal)
    }
    for (let r = 0; r < 5; r++) {
      const y = 0.341 + r * 0.367
      b.box(cream, x, y, -3.605, 1.365, 0.035, 0.434)
      for (let k = 0; k < 8; k++) {
        const u = x + (k - 3.5) * 0.158,
          c = pack[(j + 3 + r * 3 + (k >> 1)) % 8],
          h = 0.19 + 0.016 * ((k + r) % 3)
        g.pot(c, u, y + 0.019 + h * 0.5, -3.512, 0.062, h, 1, 0, 6)
        f.pot(c, u, y + 0.036 + h, -3.512, 0.062, 0.045, 0.46, 0, 6)
        f.pot(cream, u, y + 0.07 + h, -3.512, 0.027, 0.026, 1, 0, 6)
        f.box(cream, u, y + 0.117, -3.452, 0.051, 0.075, 0.004)
      }
    }
  }
  function shelves(x: number, z: number, n: number, h: number) {
    b.box(0xc7c6bd, x, h / 2, z, n, 0.9 * h, 0.416)
    b.box(0x4f5152, x, 0.143, z + 0.15, n, 0.146, 0.313)
    for (let j = 0; j < 4; j++) {
      const y = 0.242 + (j * (h - 0.18)) / 4
      b.box(cream, x, y, z + 0.239, n, 0.044, 0.502)
      b.box(j === 3 ? 0xfbba51 : 0x7c8a8e, x, y - 0.024, z + 0.497, n, 0.035, 0.019)
      const count = Math.floor(n / 0.158)
      for (let k = 0; k < count; k++) {
        const px = x + n * ((k + 0.5) / count - 0.5),
          item = (Math.floor(k / 2) + j * 3 + count) % 8,
          tone = pack[item]
        const size = ((0.72 + s.random() * 0.2) * (h - 0.18)) / 4
        g.box(tone, px, y + size / 2 + 0.023, z + 0.37, n / count - 0.014, size, 0.152, 0, 0, -0.055)
        f.sign(
          product(item),
          px,
          y + 0.029 + size * 0.5,
          z + 0.45,
          n / count - 0.021,
          size - 0.016,
          0,
          -0.055,
        )
        f.box(cream, px, y - 0.018, z + 0.509, 0.076, 0.031, 0.006)
      }
    }
    b.box(turquoise, x, h + 0.106, z, n, 0.124, 0.184)
  }
  shelves(-2.337, -1.072, 2.184, 1.368)
  shelves(1.994, -1.049, 2.571, 1.421)
  shelves(0.627, -2.674, 2.948, 1.648)
  for (const x of [-2.98, 1.556, 2.679]) {
    g.sign(card(4), x, 1.072, -0.55, 0.238, 0.143)
  }
  // Checkout, small hot-food case and baskets just inside the automatic doors.
  b.box(cream, -2.48, 0.516, -2.377, 1.879, 0.886, 0.668)
  b.box(turquoise, -2.48, 0.963, -2.366, 1.982, 0.105, 0.729)
  b.box(black, -2.077, 1.203, -2.302, 0.063, 0.403, 0.068)
  b.box(iron, -2.077, 1.456, -2.302, 0.492, 0.33, 0.082, metal)
  b.box(0x7dd9dc, -2.077, 1.465, -2.258, 0.414, 0.274, 0.014, light)
  b.box(0xffde84, -2.864, 1.666, -2.302, 0.781, 0.076, 0.472, light)
  for (let i = 0; i < 3; i++) {
    g.box(silver, -2.864, 1.143 + i * 0.172, -2.302, 0.757, 0.025, 0.451)
    for (let j = 0; j < 5; j++)
      g.oval(0xc87c2c, -3.144 + 0.144 * j, 1.21 + i * 0.172, -2.243, 0.066, 0.053, 0.097)
  }
  s.pane(-2.864, 1.339, -2.052, 0.773, 0.616)
  for (let i = 0; i < 9; i++) {
    b.box(turquoise, 0.819, 0.216 + i * 0.064, -0.397, 0.409, 0.14, 0.461)
    g.box(0x58ac99, 0.819, 0.278 + i * 0.064, -0.397, 0.433, 0.031, 0.474)
  }
  // Umbrellas stay in a stand under the eaves.
  const x = -3.193
  b.box(iron, x, 0.151, 0.482, 0.711, 0.217, 0.474)
  for (const side of [-1, 1]) b.box(silver, x + 0.325 * side, 0.454, 0.476, 0.042, 0.699, 0.396, metal)
  b.box(silver, x, 0.746, 0.491, 0.714, 0.097, 0.436, metal)
  s.obstacle(x, 0.449, 0.764, 0.683)
  umbrella(s, x - 0.235, 0.542)
  s.rainCount = g.indices.length
  for (let i = 1; i < 3; i++) umbrella(s, x - 0.235 + 0.228 * i, 0.542)
}
function umbrella(s: Store, x: number, z: number) {
  const g = s.goods
  g.pot(0xc9d8e2, x, 0.726, z, 0.032, 0.829, 2.29, metal, 7)
  g.rod(black, [x, 1.134, z], [x, 1.317, z], 0.015)
  for (let k = 0; k < 6; k++) {
    const p = (j: number): [number, number, number] => [
      x + 0.055 - 0.055 * Math.cos((Math.PI * j) / 6),
      1.317 + 0.055 * Math.sin((Math.PI * j) / 6),
      z,
    ]
    g.rod(black, p(k), p(k + 1), 0.014)
  }
}
