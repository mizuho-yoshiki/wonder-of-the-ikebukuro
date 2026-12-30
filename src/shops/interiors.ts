import { hood, stockBench, donburi, burner } from './serviceware.ts'
import { baskets } from './laneCounters.ts'
import * as T from 'three'
import { coffeeMachine } from './marketFood.ts'
import { pubTable, pubCounter, noodleBar, lastGuest } from './dining.ts'
import { Store, light, backlit, stainless, metal, wood, satin, lanternPaper, tile } from './mesh.ts'
import { bottledStock, fillShelf, footShade, packedRow } from './fixtures.ts'
import { poster, card, strip, payPad, extraKey } from './signs.ts'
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
    const scale = 0.82 + s.random() * 0.27
    const dx = j * 0.158 + (s.random() - 0.5) * 0.021
    const dz = (s.random() - 0.5) * (y < 1 ? 0.024 : 0.055)
    const foot: [number, number, number] = [left + dx, y, z + dz]
    const crate = y < 1
    footShade(s.small, crate ? 0x611819 : dark, foot, 0.134, 0.144, crate ? 0 : wood)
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
  // Two bottle cabinets frame the kitchen. Back-of-house fits behind
  // the existing staff route at z = -3.236.
  for (const side of [-1, 1]) {
    const centre = side * 2.392
    b.box(0x311d18, centre, 1.452, -4.064, 2.235, 2.546, 0.111, wood)
    b.box(dark, centre, 0.583, -3.905, 2.24, 1.098, 0.415, wood)
    for (const h of [1.122, 1.635, 2.147]) {
      b.box(dark, centre, h, -3.889, 2.286, 0.068, 0.418, wood)
      b.box(0xffb457, centre, h - 0.046, -3.709, 2.205, 0.022, 0.033, light)
      const split = h === 1.635 ? 4 : 6
      bottles(s, centre - 0.963, -3.853, h + 0.034, split)
      bottles(s, centre + 0.257, -3.824, h + 0.034, 5)
      g.rod(
        0xa17c4e,
        [centre - 1.104, h + 0.104, -3.689],
        [centre + 1.104, h + 0.104, -3.689],
        0.011,
        metal,
      )
      for (const dir of [-1, 1])
        g.box(oak, centre + dir * 1.118, h - 0.2, -3.871, 0.053, 0.523, 0.413, wood)
    }
  }
  // Brushed hood with grease filters, dark grill bars and a row of order slips.
  b.box(0x8d9391, 0, 1.126, -4.066, 2.547, 2.243, 0.14, metal)
  b.box(0x6e6b65, 0, 2.394, -3.845, 2.554, 0.487, 0.769, stainless)
  b.box(silver, 0, 2.152, -3.477, 2.574, 0.114, 0.13, stainless)
  for (let j = 0; j < 22; j++)
    g.box(iron, -1.16 + j * 0.111, 2.288, -3.454, 0.08, 0.127, 0.061, metal, 0, 0, 0.19)
  b.box(0xffde8b, 0, 2.08, -3.644, 2.309, 0.022, 0.062, light)
  b.box(0x948d84, 0, 0.579, -3.835, 2.52, 1.013, 0.546, metal)
  g.box(iron, 0, 1.157, -3.824, 1.678, 0.172, 0.464, metal)
  g.box(black, 0, 1.242, -3.824, 1.59, 0.019, 0.412)
  for (let j = 0; j < 26; j++) f.box(0x969082, -0.76 + j * 0.061, 1.258, -3.824, 0.013, 0.014, 0.408, metal)
  for (let j = 0; j < 5; j++) {
    const u = -0.656 + j * 0.328
    g.rod(black, [u, 1.158, -3.575], [u, 1.158, -3.61], 0.043, metal, 9)
    f.box(cream, u, 1.176, -3.573, 0.008, 0.027, 0.009)
  }
  g.box(black, 0, 1.955, -3.954, 2.29, 0.038, 0.085)
  for (let j = 0; j < 7; j++) {
    const u = -0.956 + j * 0.16 + (j > 3 ? 0.3 : 0),
      h = 0.191 + 0.058 * Math.sin(j * 4)
    g.box(
      j === 4 ? 0xffb987 : cream,
      u,
      1.939 - h / 2,
      -3.908,
      0.144,
      h,
      0.003,
      0,
      0,
      0,
      0.025 * Math.cos(j),
    )
    for (let n = 0; n < 3; n++)
      f.box(0x56433b, u, 1.906 - 0.023 * n, -3.905, 0.058 + 0.009 * ((j + n) % 4), 0.006, 0.002)
  }
  // A utensil rail, tongs and a single ladle beside the order slips.
  // Nothing is laid out for an absent diner.
  g.rod(silver, [-1.199, 1.636, -3.913], [-0.358, 1.636, -3.913], 0.014, metal, 10)
  for (const x of [-1.159, -0.41]) g.rod(iron, [x, 1.636, -3.986], [x, 1.636, -3.905], 0.013, metal, 8)
  for (let j = 0; j < 4; j++) {
    const x = -1.064 + j * 0.19
    g.rod(iron, [x, 1.66, -3.933], [x, 1.592, -3.881], 0.009, metal, 8)
    if (j === 3) {
      g.rod(0x81523a, [x, 1.602, -3.881], [x + 0.024, 1.428, -3.879], 0.014, wood, 7)
      g.rod(silver, [x + 0.024, 1.428, -3.879], [x + 0.037, 1.33, -3.869], 0.008, metal, 6)
      g.oval(silver, x + 0.039, 1.332, -3.853, 0.054, 0.046, 0.03)
    } else {
      for (const side of [-1, 1]) {
        const u = x + side * 0.031
        g.rod(silver, [x, 1.592, -3.882], [u, 1.379, -3.871], 0.01, metal, 6)
        g.box(iron, u, 1.353, -3.871, 0.024, 0.071, 0.035, metal, 0, 0, side * 0.11)
      }
    }
  }
  for (let k = 0; k < 3; k++) {
    const x = 0.91 + 0.143 * k
    g.pot(iron, x, 1.181, -3.812, 0.065, 0.191, 0.917, stainless, 12)
    g.pot(0x412c25, x, 1.279, -3.812, 0.064, 0.008, 1, 0, 9)
    for (let j = 0; j < 5; j++) {
      const u = x + 0.017 * (j - 2)
      f.rod(
        k === 0 ? iron : 0xd89a54,
        [u, 1.277, -3.821],
        [u + 0.012 * (j - 2), 1.426 + 0.015 * Math.sin(j + k), -3.806],
        0.006,
        k === 0 ? metal : wood,
        5,
      )
    }
  }
  // The gap in the bar aligns with the sliding door and the employee's walk.
  for (const [left, right] of [
    [-3.246, -0.107],
    [0.767, 3.246],
  ]) {
    const width = right - left,
      x = 0.5 * (left + right)
    b.box(dark, x, 0.59, -2.486, width - 0.138, 1.05, 0.619, wood)
    for (let j = left + 0.111; j < right - 0.084; j += 0.095)
      b.box(0x713923, j, 0.578, -2.168, 0.062, 0.943, 0.031, wood)
    b.box(cedar, x, 1.137, -2.491, width, 0.106, 0.803, wood)
    b.rod(0xb68648, [left + 0.09, 0.324, -2.043], [right - 0.09, 0.324, -2.043], 0.031, metal)
  }
  for (const [j, x] of [-2.7, -1.703, -0.691, 1.24, 2.06, 2.878].entries()) {
    g.rod(0x8d633d, [x, 0.319, -2.208], [x, 0.319, -2.043], 0.024, metal)
    footShade(f, 0x634e43, [x, 0.069, -1.891], 0.807, 0.731, tile)
    b.pot(black, x, 0.418, -1.891, 0.076, 0.699)
    b.pot(j % 3 === 0 ? 0xa41915 : red, x, 0.777, -1.891, 0.194, 0.111, 1, satin, 16)
    if (j !== 1 && j !== 4) bulb(s, x, -2.393, 2.012)
    pubCounter(s, x, 1.19, -2.38, j - 2)
    b.pot(0x453330, x, 0.713, -1.891, 0.194, 0.028, 1, metal)
    g.pot(0xc64622, x, 0.831, -1.891, 0.187, 0.019, 0.968, satin)
    g.pot(iron, x, 0.105, -1.891, 0.194, 0.072, 0.74, metal)
  }
  const windowTable = 2.261,
    tabletop = 0.859,
    tableZ = -0.792
  for (const x of [-2.25, windowTable]) {
    b.box(oak, x, tabletop - 0.042, tableZ, 1.51, 0.084, 0.47, wood)
    footShade(g, 0x634e43, [x, 0.069, tableZ], 2.163, 1.428, tile)
    pubTable(s, x, tabletop, tableZ)
    for (let j = 0; j < 2; j++) {
      const xx = x - 0.413 + 0.795 * j
      b.box(dark, x - 0.69 + j * 1.38, 0.424, tableZ, 0.079, 0.712, 0.376, wood)
      b.pot(iron, xx, 0.312, -0.364, 0.055, 0.466)
      b.pot(0xa42b19, xx, 0.577, -0.364, 0.19, 0.083, 1, satin, 16)
      g.pot(iron, xx, 0.105, -0.364, 0.16, 0.071, 0.766, metal)
      g.pot(0xc43b20, xx, 0.617, -0.364, 0.182, 0.013, 0.96, satin)
      g.pot(0x402d20, xx, 0.54, -0.364, 0.166, 0.037, 1, metal)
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
    // A slim wooden coat hanger viewed edge-on from the entryway.
    const hook = x - side * 0.079
    g.rod(iron, [hook, 1.749, -0.654], [hook, 1.736, -0.597], 0.007, metal, 7)
    g.rod(iron, [hook, 1.736, -0.597], [hook, 1.621, -0.613], 0.007, metal, 7)
    for (const end of [-1, 1])
      g.rod(0xbc803f, [hook, 1.628, -0.612], [hook, 1.545, -0.612 + end * 0.219], 0.019, wood, 8)
    f.rod(0xb87737, [hook, 1.545, -0.832], [hook, 1.545, -0.394], 0.009, wood, 7)
    for (const z of [-0.327, -0.638]) {
      g.rod(0xb68861, [x, 1.725, z], [x - 0.098 * side, 1.725, z], 0.014, metal)
      g.rod(0xb68861, [x - 0.097 * side, 1.725, z], [x - 0.108 * side, 1.788, z], 0.017, metal)
    }
  }

  b.box(dark, 0, 2.59, -3.206, 6.84, 0.124, 0.113, wood)
  for (let j = 0; j < 17; j++) {
    if (j >= 6 && j <= 10) continue
    const x = (j - 8) * 0.4,
      y = 2.34 + 0.022 * Math.sin(j * 1.72)
    const card = j === 2 || j === 14 ? 0xffdeb6 : 0xf8dfb5
    b.box(card, x, y, -3.12, 0.286, 0.542, 0.024)
    g.sign(strip((j + 1) % 8), x, y, -3.106, 0.219, 0.496)
    g.box(0xa76b36, x, y + 0.252, -3.093, 0.047, 0.051, 0.024, metal)
  }
  b.sign(poster(2), -1.369, 1.382, 0.07, 0.393, 0.559)
  b.sign(poster(1), 1.391, 1.46, 0.08, 0.322, 0.518)
  // Both crate rims must stand clear of the descending shutter.
  const crateZ = 0.745
  for (let k = 0; k < 2; k++) {
    const x = 2.663,
      z = crateZ,
      h = 0.102 + k * 0.318
    b.box(0x752214, x, h + 0.13, z, 0.827, 0.25, 0.535)
    for (let j = 0; j < 2; j++) b.box(red, x, h + 0.047 + j * 0.204, z, 0.87, 0.077, 0.547)
    for (let j = 0; j <= 5; j++) g.box(red, x - 0.4 + j * 0.16, h + 0.144, z + 0.273, 0.034, 0.26, 0.025)
    f.sign(card(6), x, h + 0.145, z + 0.295, 0.248, 0.094)
  }
  b.box(0x611819, 2.663, 0.703, crateZ, 0.788, 0.044, 0.495)
  for (let j = 0; j < 6; j++) g.box(red, 2.663 + (j - 2.5) * 0.158, 0.742, crateZ, 0.012, 0.069, 0.508)
  for (const z of [-0.237, -0.079, 0.079, 0.237])
    g.box(0x832619, 2.663, 0.748, crateZ + z, 0.804, 0.054, 0.014)
  bottles(s, 2.347, crateZ, 0.725, 5)
  s.obstacle(2.663, crateZ, 0.899, 0.62)
  lastGuest(s, windowTable - 0.413, tabletop, tableZ - 0.032)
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
  // Behind the L-shaped counter the narrow aisle opens by the right wall.
  stockBench(s, 0, 0.957, -3.811, 4.249, 0.758, 0.069)
  hood(s, -0.232, -4.233, 2.713, 2.054, 2.745)
  burner(s, -1.201, 0.957, -3.706, 0.255, true)
  burner(s, -0.521, 0.957, -3.746, 0.229, false)
  baskets(s, 0.376, 0.957, -3.792)
  for (let j = 0; j < 3; j++) {
    const u = 1.364 + j * 0.286
    donburi(g, u, 0.957, -3.66, 6 - j, j === 2)
    donburi(g, u, 1.598, -4.014, 3 + j, j === 0)
  }
  b.box(iron, 1.628, 1.567, -4.019, 0.962, 0.059, 0.439, stainless)
  for (const x of [1.218, 2.026]) {
    g.box(iron, x, 1.408, -4.205, 0.031, 0.295, 0.058, metal)
    g.rod(silver, [x, 1.311, -4.204], [x, 1.548, -3.871], 0.013, metal)
  }
  g.box(cream, -1.887, 1.752, -4.212, 0.493, 0.692, 0.026)
  g.sign(poster(7), -1.887, 1.752, -4.195, 0.484, 0.681)
  for (let j = 0; j < 4; j++) {
    const x = 1.225 + j * 0.248
    g.box(0xd9a976, x, 2.313, -4.192, 0.228, 0.377, 0.048, wood)
    g.sign(card([0, 3, 1, 2][j]), x, 2.342, -4.166, 0.214, 0.214)
    f.box(red, x, 2.202, -4.163, 0.105, 0.016, 0.004)
  }
  b.box(red, -0.393, 0.574, -1.65, 3.665, 1.003, 0.651)
  b.box(cedar, -0.392, 1.075, -1.65, 3.684, 0.106, 0.791, wood)
  b.box(red, -0.399, 1.162, -1.986, 3.682, 0.103, 0.098)
  b.box(cedar, -2.011, 1.052, -0.657, 0.397, 0.11, 1.214, wood)
  for (let j = 0; j < 5; j++) {
    const x = -1.509 + j * 0.645
    stool(s, x, -1.036)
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
  b.sign(poster(6), 1.95, 1.528, 0.063, 0.382, 0.592)
  // Illustrated ticket machine with recessed change and ticket slots.
  const x = -0.856
  s.fixture(0, 0.328, 0, () => {
    // Return the enamel casing around two openings. Keep the wells and
    // their side walls at the base tier, even before the fine controls load.
    const enamel = 0xdedace
    b.box(enamel, x, 1.509, 0.429, 0.738, 0.89, 0.476, metal)
    b.box(enamel, x, 0.238, 0.429, 0.738, 0.332, 0.476, metal)
    b.box(enamel, x, 0.734, 0.335, 0.738, 0.66, 0.288, metal)
    b.box(enamel, x, 0.743, 0.573, 0.656, 0.046, 0.188, metal)
    for (const side of [-1, 1]) {
      b.box(enamel, x + side * 0.3485, 0.734, 0.573, 0.041, 0.66, 0.188, metal)
      b.box(enamel, x + side * 0.296, 0.562, 0.573, 0.064, 0.316, 0.188, metal)
    }
    b.box(iron, x, 0.169, 0.423, 0.772, 0.208, 0.532)
    b.box(0x241c1c, x, 1.488, 0.678, 0.695, 0.797, 0.037)
    b.box(0xfff3d0, x, 1.973, 0.42, 0.773, 0.107, 0.541, light)
    for (let j = 0; j < 5; j++)
      for (let k = 0; k < 4; k++) {
        const u = x - 0.238 + k * 0.159,
          y = 1.798 - 0.148 * j
        g.box(j === 0 ? 0xe5933a : 0xece6cb, u, y, 0.705, 0.148, 0.113, 0.03)
        f.sign(j === 0 ? card([0, 3, 1, 2][k]) : extraKey((j - 1) * 4 + k), u, y, 0.723, 0.137, 0.088)
        g.box(j === 0 ? 0xe7ab30 : 0x6fcf89, u, y - 0.057, 0.726, 0.077, 0.012, 0.015, light)
      }
    // Coin return, vertical coin bezel and hooded note reader.
    const steel = 0xc2c7c8,
      graphite = 0x454644
    b.box(graphite, x, 0.915, 0.542, 0.656, 0.298, 0.126, metal)
    g.box(steel, x - 0.156, 0.915, 0.612, 0.29, 0.216, 0.014, stainless)
    for (const [offset, radius] of [
      [-0.231, 0.052],
      [-0.09, 0.073],
    ]) {
      const p = x + offset
      g.rod(black, [p, 0.915, 0.618], [p, 0.915, 0.638], radius, metal, 16)
      g.rod(offset < -0.1 ? red : 0xe1e1d8, [p, 0.915, 0.638], [p, 0.915, 0.667], radius - 0.01, metal, 16)
    }
    g.box(black, x - 0.09, 0.915, 0.669, 0.015, 0.091, 0.005)
    f.box(cream, x - 0.231, 0.915, 0.67, 0.039, 0.006, 0.006)
    b.box(0x131619, x + 0.154, 0.919, 0.612, 0.263, 0.146, 0.014)
    b.box(iron, x + 0.154, 0.972, 0.66, 0.263, 0.04, 0.082, metal)
    b.box(steel, x + 0.154, 0.863, 0.677, 0.263, 0.034, 0.116, stainless)
    for (const side of [-1, 1]) g.box(graphite, x + 0.154 + side * 0.123, 0.916, 0.658, 0.017, 0.072, 0.078)
    g.box(0x69dc94, x + 0.154, 0.97, 0.703, 0.149, 0.011, 0.006, light)
    // A high back and a low front lip catch the ticket and loose change.
    b.box(0x171716, x, 0.562, 0.495, 0.528, 0.316, 0.032)
    b.box(graphite, x, 0.689, 0.595, 0.528, 0.062, 0.168, metal)
    b.box(iron, x, 0.431, 0.675, 0.528, 0.054, 0.328, metal)
    for (const side of [-1, 1]) {
      b.box(iron, x + side * 0.253, 0.558, 0.595, 0.022, 0.2, 0.168, metal)
      b.box(steel, x + side * 0.253, 0.485, 0.752, 0.022, 0.117, 0.169, stainless)
    }
    b.box(steel, x, 0.446, 0.837, 0.528, 0.084, 0.024, stainless)
    g.box(steel, x + 0.046, 0.515, 0.665, 0.018, 0.114, 0.308, stainless)
    f.box(silver, x, 0.671, 0.681, 0.504, 0.009, 0.005, metal)
    for (let j = 0; j < 3; j++) f.box(iron, x + 0.189, 0.301 + j * 0.027, 0.669, 0.21, 0.011, 0.006)
  })
  s.obstacle(x, 0.803, 0.807, 0.752)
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
    for (let k = 0; k < 3; k++) b.box(0xf3ffff, x, 2.646, -0.82 - k * 1.303, 0.174, 0.034, 1.202, light)
    // Leave the rear of the counter for staff and the microwave.
    if (j < 0) continue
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
  // Smaller, fictional corner mart. One short double-sided island faces
  // the aisle rather than forming a second shop window along the glass.
  const run = 1.256,
    centre = -1.587
  b.box(0x798589, 1.442, 0.155, centre, 0.784, 0.171, run)
  b.box(cream, 1.442, 0.85, centre, 0.069, 1.407, run)
  for (const side of [-1, 1])
    s.fixture(1.442, centre, (side * Math.PI) / 2, () => {
      for (let j = 0; j < 5; j++) {
        fillShelf(s, {
          x: 0,
          top: 0.263 + 0.264 * j,
          front: 0.386,
          width: run,
          depth: 0.352,
          count: 8,
          seed: 29 + j,
          strip: false,
          labels: j % 2 ? [22, 13, 21, 15] : [18, 23, 16, 19],
        })
      }
    })
  for (const end of [-1, 1])
    b.box(0xe8e4d9, 1.442, 0.863, centre + end * (run / 2 + 0.012), 0.815, 1.443, 0.023, metal)
  // Stop before the arc of the final cooler door. Keep a full-height
  // back against the wall and land both front and rear uprights on feet.
  const sideWidth = 2.088
  s.fixture(3.524, -1.514, -Math.PI / 2, () => {
    b.box(0xe4e3db, 0, 1.018, -0.037, sideWidth + 0.038, 1.892, 0.077, metal)
    b.box(0x747875, 0, 0.172, 0.168, sideWidth + 0.066, 0.191, 0.347, metal)
    for (const side of [-1, 1]) {
      const x = side * (sideWidth * 0.5 + 0.012)
      b.box(cream, x, 1.108, 0.183, 0.024, 1.72, 0.369, metal)
      for (const z of [0.009, 0.35]) b.box(silver, x, 0.999, z, 0.03, 1.85, 0.026, metal)
    }
    b.box(0xb7b1a6, 0, 1.942, 0.187, sideWidth + 0.05, 0.039, 0.371, metal)
    g.box(turquoise, 0, 1.941, 0.377, sideWidth + 0.054, 0.026, 0.014, satin)

    for (let j = 0; j < 6; j++)
      packedRow(s, {
        x: 0,
        top: 0.311 + 0.271 * j,
        front: 0.374,
        width: sideWidth,
        depth: 0.373,
        pitch: 0.105,
        height: 0.196,
        labels: [17, 19, 20, 16],
        seed: 7 + j,
      })
  })
  // Checkout, small hot-food case and baskets just inside the automatic doors.
  b.box(cream, -2.155, 0.516, -2.09, 2.514, 0.886, 0.668)
  b.box(turquoise, -2.155, 0.963, -2.09, 2.601, 0.105, 0.729)
  b.box(black, -1.401, 1.203, -2.065, 0.063, 0.403, 0.068)
  b.box(iron, -1.401, 1.456, -2.065, 0.492, 0.33, 0.082, metal)
  b.sign(payPad, -1.401, 1.459, -2.022, 0.438, 0.282, 0, 0, backlit)
  b.box(iron, -1.437, 1.1305, -2.024, 0.395, 0.23, 0.284, metal)
  g.box(black, -1.461, 1.169, -1.865, 0.282, 0.037, 0.045)
  f.box(0x42d989, -1.461, 1.177, -1.84, 0.205, 0.006, 0.006, light)
  g.box(cream, -1.104, 1.066, -2.018, 0.192, 0.101, 0.268, satin)
  f.box(0x551819, -1.104, 1.119, -2.018, 0.134, 0.008, 0.196)
  f.box(0xe82311, -1.104, 1.124, -2.049, 0.122, 0.005, 0.006, light)

  for (let j = 0; j < 3; j++) {
    g.box(0xd7d1bd, -2.155 + 0.81 * (j - 1), 0.537, -1.749, 0.79, 0.785, 0.022)
    g.box(silver, -2.155 + 0.81 * (j - 1), 0.875, -1.733, 0.721, 0.042, 0.019, metal)
    f.box(iron, -2.155 + 0.81 * (j - 1), 0.878, -1.721, 0.292, 0.017, 0.015)
  }
  g.sign(poster(3), -2.965, 0.527, -1.736, 0.374, 0.517)
  coffeeMachine(s, -3.024, 1.0155, -2.131)
  // Food remains in the staffed hot case. Stagger batches and leave gaps.
  b.box(0x655551, -2.285, 1.048, -2.059, 0.781, 0.064, 0.473, metal)
  b.box(red, -2.285, 1.682, -2.059, 0.781, 0.081, 0.479, satin)
  g.box(0xffde84, -2.285, 1.627, -2.059, 0.717, 0.031, 0.396, light)
  for (const side of [-1, 1]) {
    for (const z of [-2.271, -1.85])
      b.box(silver, -2.285 + side * 0.371, 1.344, z, 0.031, 0.557, 0.036, metal)
    s.casePane(-2.285 + side * 0.371, 1.346, -2.059, 0.403, 0.548, (side * Math.PI) / 2)
  }
  for (let i = 0; i < 3; i++) {
    const y = 1.114 + i * 0.17
    g.box(silver, -2.285, y, -2.059, 0.732, 0.02, 0.431, metal)
    g.box(black, -2.285, y - 0.015, -1.838, 0.716, 0.045, 0.023)
    for (let j = 0; j < 5; j++) {
      if (j === 4 - i || (i === 0 && j === 2)) continue
      const u = -2.548 + 0.13 * j,
        v = -2.038 + 0.038 * Math.sin(i + 2 * j)
      const shade = [0x9c4116, 0xc7792a, 0xe4a448][i]
      const a = 0.29 * Math.cos(i * 4 + j)
      g.oval(shade, u, y + 0.05, v, 0.049, 0.041, 0.105, a, 0, satin, !g.mobile)
      f.oval(0xefb558, u + 0.006, y + 0.076, v, 0.026, 0.019, 0.072, a, 0, satin, true)
      if (i === 1) f.rod(0xead4a0, [u, y + 0.051, v], [u - 0.028, y + 0.051, v - 0.181], 0.003)
    }
    for (const j of [-1, 1])
      f.sign(card(j < 0 ? 6 : 4), -2.285 + j * 0.164, y - 0.014, -1.824, 0.087, 0.042)
  }
  s.casePane(-2.285, 1.355, -1.821, 0.736, 0.561)
  // Store fixtures precede the weather-dependent umbrella range.
  s.fit('mart')
  // Umbrellas stay in a stand under the eaves.
  const x = -3.193
  b.box(iron, x, 0.151, 0.482, 0.711, 0.217, 0.474)
  for (const side of [-1, 1]) b.box(silver, x + 0.325 * side, 0.454, 0.476, 0.042, 0.699, 0.396, metal)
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
