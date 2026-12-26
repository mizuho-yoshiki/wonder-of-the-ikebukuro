import * as T from 'three'
import { pubTable, pubCounter, noodleBar } from './dining.ts'
import { Store, light, metal, wood, satin, lanternPaper } from './mesh.ts'
import { bottledStock, fillShelf, footShade } from './fixtures.ts'
import { poster, card, strip } from './signs.ts'
const black = 0x282324,
  iron = 0x534d4b,
  silver = 0xb7babc,
  oak = 0x995b32,
  dark = 0x59301d,
  cedar = 0xe5ae66,
  cream = 0xf9f2db,
  red = 0xb42113
// One rounded paper profile for both restaurants, with a curved printed
// area that follows the same ribs when seen from the side or below.
const shoulder = [0.58, 0.733, 0.878, 0.944, 0.979, 1]
const lanternShape = new T.LatheGeometry(
  [
    ...shoulder.map((d, i) => new T.Vector2(d, -1.336 + i * 0.096)),
    ...shoulder.map((_, i) => new T.Vector2(shoulder[5 - i], 0.856 + i * 0.096)),
  ],
  32,
)
const lettering = new T.LatheGeometry(
  [new T.Vector2(1.004, -0.855), new T.Vector2(1.004, 0.855)],
  8,
  -Math.PI / 4,
  Math.PI / 2,
)
export function lantern(s: Store, x: number, y: number, z: number, r: number, letter: boolean) {
  const b = s.base
  const pigment = letter ? 0xbf2114 : 0xb82017
  b.rod(black, [x, y + r * 1.4, z], [x, 2.836, z], 0.012)
  b.add(lanternShape, pigment, [x, y, z], [r, r, r], lanternPaper)
  b.add(
    lettering,
    0xffffff,
    [x, y, z],
    [r + 0.001, r, r + 0.001],
    lanternPaper,
    [0, 0, 0],
    poster(letter ? 0 : 6),
  )
  for (const side of [-1, 1]) {
    b.pot(black, x, y + r * side * 1.408, z, r * 0.63, r * 0.188, 1, metal, 18)
    s.goods.pot(0x935533, x, y + r * side * 1.361, z, r * 0.636, 0.009, 1, metal, 18)
  }
  b.pot(0xffbc60, x, y - r * 1.501, z, r * 0.461, 0.005, 1, light, 16)
}
function bulb(s: Store, x: number, z: number, y: number) {
  const b = s.base
  b.pot(black, x, (y + 2.78) / 2, z, 0.011, 2.78 - y)
  b.pot(0x352824, x, y + 0.09, z, 0.156, 0.18, 0.27, metal)
  b.pot(0xffdc8c, x, y, z, 0.142, 0.017, 1, light)
  s.goods.oval(cream, x, y - 0.021, z, 0.055, 0.063, 0.055, 0, 0, light, true)
}
function bottles(s: Store, left: number, z: number, y: number, count: number) {
  for (let j = 0; j < count; j++) {
    const item = (j + Math.floor(s.random() * 6)) % 6
    const counter = y < 1.2 && count < 3
    const scale = counter ? 0.66 : 0.82 + s.random() * 0.27
    const dx = j * 0.158 + (s.random() - 0.5) * 0.021
    const dz = (s.random() - 0.5) * (y < 1 ? 0.024 : 0.055)
    const foot: [number, number, number] = [left + dx, y, z + dz]
    const crate = y < 1
    footShade(
      s.small,
      crate ? 0x611819 : counter ? cedar : dark,
      foot,
      0.134,
      0.144,
      crate ? 0 : wood,
    )
    bottledStock(s, item, foot, scale, (s.random() - 0.5) * 0.72, z < -3 || s.world.mobile)
  }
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
      bottles(s, -0.752 + j * 2.24, -3.855, h + 0.0385, 10)
    }
  }
  b.box(dark, 0, 0.59, -2.486, 6.278, 1.05, 0.619, wood)
  b.box(cedar, 0, 1.137, -2.491, 6.534, 0.106, 0.803, wood)
  for (let j = -3; j < 4; j++) {
    const x = j * 0.86
    b.pot(black, x, 0.418, -1.768, 0.076, 0.699)
    b.pot(red, x, 0.777, -1.768, 0.209, 0.111)
    if (j % 2 === 0) bulb(s, x, -2.393, 2.012)
    pubCounter(s, x, 1.19, -2.38, j)
    b.pot(0x453330, x, 0.713, -1.768, 0.194, 0.028, 1, metal)
    g.pot(0xc64622, x, 0.831, -1.768, 0.187, 0.019, 0.968, satin)
    g.pot(iron, x, 0.105, -1.768, 0.194, 0.072, 0.74, metal)
    if (j % 3 === 0) bottles(s, x - 0.127, -2.622, 1.19, 2)
  }
  for (const x of [-2.25, 2.261]) {
    b.box(oak, x, 0.817, -0.953, 1.51, 0.084, 0.749, wood)
    pubTable(s, x, 0.859, -0.953)
    for (let j = 0; j < 2; j++) {
      const xx = x - 0.413 + 0.795 * j
      b.box(dark, xx, 0.45, -0.953, 0.128, 0.712, 0.418, wood)
      b.pot(iron, xx, 0.312, -0.379, 0.055, 0.466)
      b.pot(0xa42b19, xx, 0.577, -0.379, 0.19, 0.083)
      g.pot(iron, xx, 0.105, -0.379, 0.16, 0.071, 0.766, metal)
      g.pot(0xc43b20, xx, 0.617, -0.379, 0.182, 0.013, 0.96, satin)
      g.pot(0x402d20, xx, 0.54, -0.379, 0.166, 0.037, 1, metal)
    }
    bulb(s, x, -0.732, 2.098)
  }
  // Darker lower panelling, small handwritten slips and brass hooks on the
  // side wall. Leave the centre of the sightline behind the window clear.
  for (const side of [-1, 1]) {
    const x = side * (s.width * 0.5 - 0.106)
    for (const h of [0.19, 0.75, 2.342]) b.box(dark, x, h, -2.141, 0.083, 0.109, 4.021, wood)
    for (let j = 0; j < 16; j++)
      g.box(j % 2 ? 0x73452d : 0x72432b, x, 0.47, -0.245 - 0.249 * j, 0.037, 0.477, 0.232, wood)
    const yaw = (-side * Math.PI) / 2
    for (let k = 0; k < 6; k++) {
      const z = -1.041 - 0.27 * k,
        y = 1.678 + 0.016 * (k % 3)
      const support = x - 0.042 * side
      g.box(0xe5c48d, support, y, z, 0.056, 0.707, 0.228, wood)
      g.sign(strip((k + (side < 0 ? 2 : 5)) % 8), support - 0.029 * side, y, z, 0.195, 0.619, yaw)
      f.rod(
        0xc0935b,
        [support - 0.019 * side, y + 0.328, z],
        [support - 0.037 * side, y + 0.328, z],
        0.014,
        metal,
      )
    }
    for (const z of [-0.327, -0.638]) {
      g.rod(0xb68861, [x, 1.725, z], [x - 0.098 * side, 1.725, z], 0.014, metal)
      g.rod(0xb68861, [x - 0.097 * side, 1.725, z], [x - 0.108 * side, 1.788, z], 0.017, metal)
    }
  }
  b.rod(0xb68648, [-3.003, 0.324, -2.043], [3.003, 0.324, -2.043], 0.031, metal)
  for (let k = -3; k <= 3; k++)
    g.rod(0x8d633d, [k * 0.86, 0.319, -2.208], [k * 0.86, 0.319, -2.043], 0.024, metal)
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
    for (let j = 0; j <= 5; j++)
      g.box(red, x - 0.4 + j * 0.16, h + 0.144, z + 0.273, 0.034, 0.26, 0.025)
    f.sign(card(6), x, h + 0.145, z + 0.295, 0.248, 0.094)
  }
  b.box(0x611819, 2.663, 0.703, 0.41, 0.788, 0.044, 0.495)
  for (let j = 0; j < 6; j++)
    g.box(red, 2.663 + (j - 2.5) * 0.158, 0.742, 0.41, 0.012, 0.069, 0.508)
  for (const z of [0.171, 0.329, 0.487, 0.645])
    g.box(0x832619, 2.663, 0.748, z, 0.804, 0.054, 0.014)
  bottles(s, 2.347, 0.408, 0.725, 5)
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
    for (let d = -1; d < 2; d += 2)
      g.box(iron, x + d * 0.307, 1.652, -3.61, 0.13, 0.046, 0.11, metal)
  }
  b.box(red, -0.393, 0.574, -1.65, 3.665, 1.003, 0.651)
  b.box(cedar, -0.392, 1.075, -1.65, 3.684, 0.106, 0.791, wood)
  b.box(red, -0.399, 1.162, -1.986, 3.682, 0.103, 0.098)
  b.box(cedar, -1.98, 1.052, -0.848, 0.477, 0.11, 1.598, wood)
  for (let j = 0; j < 5; j++) {
    const x = -1.61 + j * 0.669
    stool(s, x, -0.889)
    noodleBar(s, x, 1.128, -1.616, j)
    if (j % 2 === 0) {
      bulb(s, x, -1.66, 2.185)
      g.pot(black, x - 0.205, 1.2285, -1.86, 0.049, 0.201)
      for (let n = 0; n < 6; n++)
        f.rod(
          cedar,
          [x - 0.21, 1.3, -1.853],
          [x - 0.245 + n * 0.015, 1.446 + s.random() * 0.048, -1.855],
          0.005,
        )
      g.pot(red, x - 0.125, 1.172, -1.843, 0.029, 0.088)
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
export function mart(s: Store) {
  const b = s.base,
    g = s.goods,
    f = s.small
  const turquoise = 0x047975
  // Parallel strip lights pick out the aisles. The rear wall is a row of chilled cabinets.
  for (let j = -2; j <= 2; j++) {
    const x = j * 1.429
    b.box(silver, x, 2.706, -2.151, 0.228, 0.1, 3.983, metal)
    for (let k = 0; k < 3; k++)
      b.box(0xf3ffff, x, 2.646, -0.82 - k * 1.303, 0.174, 0.034, 1.202, light)
    b.box(0x8299a4, x, 1.285, -3.981, 1.396, 2.422, 0.292, metal)
    b.box(0xe6ffff, x, 2.341, -3.717, 1.39, 0.247, 0.204, light)
    b.box(turquoise, x, 2.382, -3.606, 1.361, 0.075, 0.028)
    b.box(0xfeaa24, x, 2.29, -3.606, 1.361, 0.046, 0.027)
    for (let a = 0; a < 2; a++) {
      const center = x + (a - 0.5) * 0.689
      s.casePane(center, 1.25, -3.282, 0.646, 1.928)
      b.box(cream, center - 0.319, 1.261, -3.334, 0.028, 1.924, 0.051, light)
      b.box(silver, center + 0.289, 1.183, -3.238, 0.028, 0.606, 0.052, metal)
    }
    for (let r = 0; r < 5; r++) {
      const y = 0.341 + r * 0.367
      const labels = [6, 8, 11, 9, 7, 10]
      const seed = (j + 2) * 19 + r
      fillShelf(s, {
        x,
        top: y + 0.018,
        front: -3.39,
        width: 1.365,
        count: s.world.mobile ? 8 : 10,
        seed,
        depth: 0.432,
        compact: true,
        labels: labels.map((_, i) => labels[(i + seed) % 6]),
      })
    }
  }
  function shelves(x: number, z: number, n: number, h: number) {
    b.box(0xc7c6bd, x, h / 2, z, n, 0.9 * h, 0.416)
    b.box(0x4f5152, x, 0.143, z + 0.15, n, 0.146, 0.313)
    for (let j = 0; j < 4; j++) {
      const y = 0.242 + (j * (h - 0.18)) / 4
      const assortment = [
        [22, 13, 21, 14],
        [12, 15, 12, 14],
        [18, 23, 16, 19],
        [17, 19, 20, 16],
      ][j]
      const seed = Math.round(n * 20 + j)
      fillShelf(s, {
        x,
        top: y + 0.022,
        front: z + 0.488,
        width: n,
        count: Math.floor(n / (s.world.mobile ? 0.194 : 0.158)),
        seed,
        depth: 0.277,
        labels: assortment.map((_, i) => assortment[(i + seed) % 4]),
      })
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
  s.casePane(-2.864, 1.339, -2.052, 0.773, 0.616)
  for (let i = 0; i < 9; i++) {
    b.box(turquoise, 0.819, 0.216 + i * 0.064, -0.397, 0.409, 0.14, 0.461)
    g.box(0x58ac99, 0.819, 0.278 + i * 0.064, -0.397, 0.433, 0.031, 0.474)
  }
  // Umbrellas stay in a stand under the eaves.
  const x = -3.193
  b.box(iron, x, 0.151, 0.482, 0.711, 0.217, 0.474)
  for (const side of [-1, 1])
    b.box(silver, x + 0.325 * side, 0.454, 0.476, 0.042, 0.699, 0.396, metal)
  b.box(silver, x, 0.746, 0.491, 0.714, 0.097, 0.436, metal)
  s.obstacle(x, 0.449, 0.764, 0.683)
  umbrella(s, x - 0.235, 0.542)
  s.rainCount = g.indexCount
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
