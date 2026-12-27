import { OctahedronGeometry, PlaneGeometry } from 'three'
import { type Store, metal, wood, brick, tile, enamel, light, satin, fabric, print } from './mesh.ts'
import { bottle, prototypeMesh as part, footShade } from './fixtures.ts'
import { glazing, spots, frame, bow, runner } from './windows.ts'
import { label, breakfast, menu, feature, sweets, soySeal, dessertSeal, order } from './esolaArt.ts'

const iron = 0x292726,
  cream = 0xfff5df,
  steel = 0xb7bab7,
  oak = 0x875537,
  floor = 0.089

function chair(s: Store, x: number, z: number, yaw: number) {
  const { goods: g, small: f } = s
  s.fixture(x, z, yaw, () => {
    g.add(part('Seat'), steel, [0, floor + 0.409, 0], [1, 1, 1], metal)
    g.add(part('Crest'), steel, [0, floor + 0.776, -0.17], [0.947, 1, 1], metal)
    for (const d of [-1, 1]) {
      for (const a of [-1, 1])
        g.rod(
          steel,
          [d * 0.165, floor, a * 0.17],
          [d * 0.132, floor + 0.436, a * 0.127],
          0.014,
          metal,
          7,
        )
      g.rod(steel, [d * 0.136, floor + 0.423, -0.125], [d * 0.174, floor + 0.8, -0.161], 0.015, metal, 7)
      f.rod(steel, [d * 0.144, floor + 0.19, -0.149], [d * 0.144, floor + 0.19, 0.149], 0.011, metal)
      f.rod(steel, [-0.144, floor + 0.199, d * 0.149], [0.144, floor + 0.199, d * 0.149], 0.011, metal)
      f.rod(
        steel,
        [d * 0.049, floor + 0.433, -0.154],
        [d * 0.059, floor + 0.815, -0.219],
        0.013,
        metal,
        6,
      )
    }
    footShade(f, 0xbd966c, [0, floor, 0], 0.54, 0.514, wood)
  })
}

function table(s: Store, x: number, z: number, i: number) {
  const { base: b, goods: g, small: f } = s
  b.box(0xfff6e9, x, floor + 0.721, z, 0.654, 0.044, 0.626)
  g.box(steel, x, floor + 0.695, z, 0.65, 0.014, 0.622, metal)
  b.pot(iron, x, floor + 0.351, z, 0.039, 0.699, 1, metal)
  g.pot(iron, x, floor + 0.019, z, 0.238, 0.038, 0.816, metal, 12)
  chair(s, x - 0.514, z + 0.016, 1.547 + 0.101 * Math.cos(i * 3))
  chair(s, x + 0.539, z - 0.024, -1.613 + 0.205 * Math.sin(i * 7))
  // Empty tables, save for a menu tent and the occasional napkin holder.
  if (i === 1 || i === 3) {
    f.box(oak, x + 0.18, floor + 0.753, z + 0.24, 0.174, 0.021, 0.061, wood)
    f.box(cream, x + 0.18, floor + 0.85, z + 0.239, 0.129, 0.19, 0.012, 0, 0, 0.067)
    f.sign(menu, x + 0.18, floor + 0.85, z + 0.252, 0.118, 0.17, 0, 0.067)
  }
}

// A short refrigerated window in the reclaimed timber counter. Keep
// the gloss behind the outer pane separate from the rain on the street.
function coldCase(s: Store, x: number, z: number) {
  const { base: b, goods: g, small: f } = s
  b.box(iron, x, 0.619, z - 0.181, 1.509, 0.796, 0.399)
  for (let row = 0; row < 3; row++) {
    const y = 0.248 + row * 0.245
    b.box(0xb3baba, x, y, z + 0.128, 1.423, 0.026, 0.302, metal)
    g.box(0xfff9d7, x, y + 0.024, z + 0.272, 1.434, 0.016, 0.022, light)
    for (let j = 0; j < 13; j++) {
      if ((j + 3 * row) % 15 === 14) continue
      const u = x + (j - 6) * 0.105
      const drink = [9, 6, 7, 11, 10][(Math.floor(j / 4) + 2 * row) % 5]
      bottle(f, drink, [u, y + 0.014, z + 0.174], 0.927, 0.108 * Math.sin(j + row))
    }
  }
  frame(g, x, 0.622, z + 0.302, 1.504, 0.811, 0.036, steel)
  s.casePane(x, 0.621, z + 0.281, 1.453, 0.761)
  g.box(steel, x, 0.62, z + 0.294, 0.02, 0.745, 0.02, metal)
  g.box(iron, x, 0.149, z + 0.164, 1.514, 0.144, 0.308)
  for (let j = 0; j < 4; j++)
    f.box(0x77767b, x, 0.119 + j * 0.022, z + 0.323, 1.378, 0.006, 0.012, metal)
}

function equipment(s: Store, x: number, z: number, base: number) {
  const { base: b, goods: g, small: f } = s
  b.box(iron, x, base + 0.314, z, 0.852, 0.645, 0.487, metal)
  g.box(steel, x, base + 0.478, z + 0.235, 0.876, 0.221, 0.151, metal)
  g.box(0x211e1b, x, base + 0.226, z + 0.249, 0.781, 0.267, 0.043, satin)
  g.box(steel, x, base + 0.087, z + 0.342, 0.856, 0.066, 0.224, metal)
  for (const d of [-1, 1]) {
    const u = x + d * 0.197
    f.rod(0x3d3026, [u, base + 0.37, z + 0.301], [u, base + 0.303, z + 0.38], 0.027, metal)
    g.box(0x20272a, u, base + 0.51, z + 0.321, 0.229, 0.101, 0.032)
    for (let i = 0; i < 3; i++)
      f.box(
        i === 1 ? 0xffbf67 : 0xfff8d6,
        u - 0.063 + i * 0.063,
        base + 0.52,
        z + 0.34,
        0.035,
        0.032,
        0.009,
        light,
      )
    g.pot(0x40332a, u, base + 0.704, z, 0.098, 0.137, 1.22, satin)
    f.pot(iron, u, base + 0.783, z, 0.124, 0.026, 1, metal)
  }
}

function tray(s: Store, x: number, y: number, z: number, count: number, food = false) {
  const { goods: g, small: f } = s
  for (let i = 0; i < count; i++) {
    const u = x + 0.156 * (i - (count - 1) / 2),
      h = 0.774 + 0.141 * (i % 2)
    if (food) {
      g.add(part('Bowl'), i % 2 ? cream : iron, [u, y, z], [0.83, 0.96, 0.83], enamel)
      f.pot(0xd0b389, u, y + 0.057, z, 0.059, 0.009, 1, enamel)
      for (let j = 0; j < 8; j++)
        f.oval(
          [0xe09d49, 0x6c2f18, 0xffde8c][(i + j) % 3],
          u + 0.038 * Math.cos(j * 0.82),
          y + 0.068,
          z + 0.028 * Math.sin(j * 0.82),
          0.012,
          0.011,
          0.011,
        )
    } else {
      g.add(part('Flute'), cream, [u, y, z], [0.915, h, 0.915])
      f.pot(iron, u, y + 0.143 * h, z, 0.043, 0.017, 1, satin)
      f.sign(soySeal, u, y + 0.073 * h, z + 0.039, 0.039, 0.039)
    }
  }
}

function counter(s: Store) {
  const { base: b, goods: g, small: f } = s
  const center = -0.446,
    z = -1.902
  const span = 9.84
  // Divide both the solid core and the wood facing at the cooler jambs.
  // A continuous board here hides all the bottles even through glass.
  const aperture = 1.074,
    hw = 0.7545
  for (const [left, right] of [
    [center - span / 2, aperture - hw],
    [aperture + hw, center + span / 2],
  ]) {
    const len = right - left,
      m = (left + right) / 2
    b.box(0x46332b, m, 0.568, z, len, 0.986, 0.605, wood)
    const count = Math.round(len / 0.178)
    for (let j = 0; j < count; j++) {
      const u = left + (len * (j + 0.5)) / count
      g.box(
        [0x805d4d, 0x51382e, 0x996e54, 0x836658, 0x634a3b][(j * 31 + (j >> 2)) % 5],
        u,
        0.597,
        z + 0.309,
        len / count - 0.006,
        0.903,
        0.014,
        wood,
      )
    }
    b.box(0xffc668, m, 0.128, z + 0.288, len - 0.024, 0.035, 0.062, light)
  }
  b.box(0x965b37, center, 1.096, z, span + 0.044, 0.079, 0.709, wood)
  coldCase(s, 1.074, -1.862)
  // Slanted wooden A-frames above the display, cash terminal and straw bin.
  for (let j = 0; j < 4; j++) {
    const x = -3.75 + 0.593 * j
    g.box(0x784027, x, 1.354, -1.812, 0.562, 0.421, 0.058, wood, 0, -0.536)
    g.sign(j === 0 ? menu : feature(j + 1), x, 1.373, -1.777, 0.511, 0.384, 0, -0.536)
    f.box(oak, x, 1.159, -1.725, 0.55, 0.041, 0.279, wood)
  }
  g.box(iron, -0.62, 1.237, -1.873, 0.37, 0.212, 0.221)
  g.box(0x413935, -0.62, 1.473, -1.89, 0.527, 0.341, 0.064, metal, 0, -0.243)
  f.box(0x90817b, -0.62, 1.49, -1.85, 0.258, 0.083, 0.011, 0, 0, -0.243)
  tray(s, 2.31, 1.136, -1.698, 3)
  g.pot(0x5b3c2d, 0.14, 1.221, -1.721, 0.08, 0.173, 1, satin)
  for (let j = -4; j <= 4; j++)
    f.rod(cream, [0.141, 1.221, -1.721], [0.14 + 0.025 * j, 1.453, -1.721 + 0.029 * Math.sin(j)], 0.005)
  // Preparation bench and a brick back wall, with a full staff passage
  // between the two work surfaces.
  b.box(steel, 0, 0.514, -3.194, 11.257, 0.903, 0.542, metal)
  b.box(0x403936, 0, 0.989, -3.181, 11.296, 0.059, 0.594, metal)
  for (const x of [-2.117, 2.687]) equipment(s, x, -3.146, 1.019)
  for (let j = 0; j < 6; j++) {
    const x = -4.873 + j * 1.932
    g.box(walnut, x, 1.966, -3.231, 1.833, 0.057, 0.373, wood)
    for (let i = 0; i < 7; i++) {
      if ((i + j) % 9 === 1) continue
      const u = x + 0.208 * (i - 3)
      const y = 0.163 + 0.077 * Math.cos(i + j * 8)
      g.pot(
        [0x6b4733, 0xe0bf87, 0xb79771, 0x6a5441][(j + (i >> 1)) % 4],
        u,
        1.995 + y / 2,
        -3.183,
        0.079,
        y,
        1,
        enamel,
      )
      f.pot(0x312927, u, 2.003 + y, -3.183, 0.081, 0.02, 1, satin)
      f.box(cream, u, 1.972 + y / 2, -3.103, 0.076, 0.059, 0.006)
    }
  }
  // Dark shelf under the strip light. Cups and shallow sample bowls
  // break up the brickwork without repeating the same machine all the way.
  for (const u of [-4.871, -2.91, -0.95, 1.012, 2.97, 4.934]) {
    g.box(0x483022, u, 1.907, -3.204, 1.917, 0.062, 0.431, wood)
    f.box(0xffbd6f, u, 1.856, -3.104, 1.848, 0.035, 0.052, light)
    for (const v of [-0.84, 0.84]) g.box(iron, u + v, 1.719, -3.409, 0.036, 0.377, 0.074, metal)
  }
  for (const [i, u] of [-4.201, -3.486, 0.529, 1.51, 3.525, 4.666].entries()) {
    g.box(walnut, u, 2.511, -3.405, 0.536, 0.471, 0.045, wood)
    g.sign(feature(1 + i), u, 2.511, -3.38, 0.503, 0.43)
  }
  tray(s, -4.763, 1.019, -3.082, 4)
  tray(s, 0.612, 1.019, -3.088, 5, true)
}
const walnut = 0x624333

const poster = new PlaneGeometry()
function breakfastMenu(s: Store, x: number, y: number, z: number, w: number, h: number) {
  s.base.add(poster, 0xffffff, [x, y, z], [h, w, 1], print, [0, 0, -Math.PI / 2], breakfast)
}

export function tounyu(s: Store) {
  const { base: b, goods: g, small: f, width: w } = s
  const half = w / 2
  b.box(0x603c34, 0, 2.206, -3.522, w, 4.518, 0.138, brick)
  b.box(0xbd966c, 0, 0.006, -1.779, w, 0.166, 3.559, wood)
  b.box(0x232224, 0, 4.339, -1.777, w, 0.18, 3.586)
  // The low sill and crash rail stop either side of the two door leaves.
  // Keep the narrower return for the menu next to the south corner.
  const door = 10.245 - half,
    span = 1.713
  for (const [left, right, n] of [
    [-half, door - span / 2, 6],
    [door + span / 2, half, 1],
  ]) {
    const mid = (left + right) / 2
    glazing(s, mid, 0, right - left, 4.47, n, 0.196, steel, true)
    b.box(steel, mid, 1.049, 0.021, right - left, 0.044, 0.063, metal)
  }
  b.box(steel, door, 0.056, 0, span, 0.092, 0.136, metal)
  s.pane(door, 2.235, -0.02, span, 4.33)
  for (const i of [0, 1]) {
    const y = 2.029 - i * 0.872,
      x = half - 0.353
    g.box(steel, x, y, 0.077, 0.605, 0.875, 0.038, metal)
    if (i === 0) b.sign(menu, x, y, 0.101, 0.563, 0.828)
    else breakfastMenu(s, x, y, 0.101, 0.563, 0.828)
  }
  b.box(steel, 0, 3.64, 0.017, w, 0.061, 0.051, metal)
  for (let i = 0; i < 6; i++) table(s, -4.964 + i * 1.612, -0.508, i)
  counter(s)
  // Offset the illuminated name behind the time painted on the glass.
  b.box(0x211c1a, -0.404, 2.887, -1.684, 4.064, 0.861, 0.122)
  for (let j = 0; j < 31; j++)
    g.box(0x3c3734, -2.357 + j * 0.13, 2.877, -1.618, 0.014, 0.802, 0.017, metal)
  for (const x of [-2.091, 1.284]) g.pot(iron, x, 3.791, -1.664, 0.015, 1.035, 1, metal)
  b.sign(label(1), -0.665, 2.872, -1.592, 3.304, 0.351, 0, 0, light)
  b.sign(soySeal, 1.206, 2.88, -1.592, 0.414, 0.418, 0, 0, light)
  b.sign(label(3), -0.433, 3.212, -0.013, 3.375, 0.324)
  spots(s, 4.238, -2.659, w, 8, 0, true)
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 1.604
    g.pot(iron, x, 3.671, -0.73, 0.014, 1.193, 1, metal)
    b.pot(iron, x, 3.027, -0.73, 0.137, 0.202, 0.36, metal)
    b.oval(0xffc879, x, 2.909, -0.73, 0.067, 0.099, 0.066, 0, 0, light, true)
    f.pot(0x956546, x, 2.938, -0.73, 0.142, 0.021, 0.94, metal)
  }
  b.box(cream, door, 2.676, 0.045, span + 0.025, 0.142, 0.116, metal)
  g.box(iron, door, 1.371, 0.019, 0.036, 2.557, 0.069)
  for (const u of [door - 0.093, door + 0.093]) {
    g.box(steel, u, 1.121, 0.063, 0.037, 0.597, 0.055, metal)
    for (const y of [0.866, 1.384]) g.box(steel, u, y, 0.017, 0.039, 0.037, 0.136, metal)
  }
  runner(s, door, floor, -0.647, 1.463, 0.858)
  for (const [i, x] of [8.72 - half, 9.44 - half].entries()) {
    b.box(iron, x, 0.75, 0.48, 0.69, 1.48, 0.126)
    if (i === 0) b.sign(menu, x, 0.872, 0.556, 0.639, 1.014)
    else breakfastMenu(s, x, 0.872, 0.556, 0.639, 1.014)
    b.box(iron, x, 0.062, 0.514, 0.687, 0.124, 0.827)
    for (const d of [-1, 1]) g.pot(steel, x + 0.281 * d, 0.228, 0.48, 0.021, 0.347, 1, metal)
  }
  // Return pane at the corner shares this room. No second run of tables
  // or counters visible cutting across it when walking round to the south.
  s.fixture(half, 0, Math.PI / 2, () => {
    glazing(s, 1.924, -0.003, 3.848, 3.319, 3, 0.125, steel, true)
    b.box(steel, 1.911, 1.05, 0.023, 3.831, 0.041, 0.059, metal)
    b.sign(label(1), 1.796, 2.46, -0.077, 2.986, 0.324, 0, 0, light)
    b.sign(soySeal, 3.456, 2.457, -0.077, 0.302, 0.303)
  })
  // The return by the door is a circulation area. The last chairs
  // stop on the window side of the joint rather than crossing the mat.
}

// Thin, folded leaves share one profile. One low core covers a clump at
// distance. The margin and crown get separate, interleaved layers of leaves.
const leaflet = new OctahedronGeometry(1)
function windowBox(s: Store) {
  const green = [0x42642d, 0x496b31, 0x677d3a, 0x779143, 0x30512b, 0x446d39, 0x7d9341]
  const n = Math.round(s.width / 0.123)
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * s.width
    const h = 0.491 + 0.031 * Math.sin(i * 0.793) + s.random() * 0.044
    s.base.oval(0x293e22, x, h - 0.023, 0.212, 0.132, 0.114, 0.166)
    for (const d of [-1, 1]) {
      const z = 0.209 + d * 0.093
      const y = h + s.random() * 0.037
      s.goods.oval(green[(i + d + 5) % 5], x, y, z, 0.093, 0.089, 0.084, Math.sin(i), 0.29 * i)
      for (let k = 0; k < (s.world.mobile ? 11 : 17); k++) {
        const a = k * 2.39996 + 4.952 * i + d * 1.672
        const side = k % 2 === 0
        const spread = side ? 0.098 : 0.048
        const scale = (side ? 0.065 : 0.052) * (0.84 + 0.44 * s.random())
        const dy = (side ? -0.019 : 0.071) + 0.062 * s.random()
        const layer = k < 6 ? s.goods : s.small
        layer.add(
          leaflet,
          green[Math.floor(s.random() * green.length)],
          [x + spread * Math.cos(a), y + dy, z - spread * Math.sin(a)],
          [scale, 0.009, 0.026],
          0,
          [0.363 * Math.sin(a), a, (side ? -0.384 : 0.724) + 0.596 * (s.random() - 0.5)],
        )
      }
    }
  }
}

export function fresh(s: Store) {
  const { base: b, goods: g, small: f, width: w } = s
  const half = w / 2
  windowBox(s)
  // One service room turns the corner towards the landing of exit 3.
  b.box(0x655141, 0, 2.17, -3.21, w, 4.596, 0.13, wood)
  b.box(0x937455, 0, 0.002, -1.61, w, 0.174, 3.22, wood)
  b.box(0xe7d1bb, 0, 4.342, -1.61, w, 0.148, 3.22)
  b.box(0x9b6950, -half + 0.043, 2.183, -1.62, 0.083, 4.481, 3.269, brick)
  glazing(s, 0, 0, w, 4.531, 4, 0.358, steel, true)
  s.fixture(half, 0, Math.PI / 2, () => {
    glazing(s, 1.281, 0, 2.562, 4.38, 2, 0.087, steel)
    b.box(iron, 1.28, 4.569, 0, 2.568, 0.52, 0.154)
    b.box(iron, 1.28, 2.817, -0.12, 2.467, 0.517, 0.143)
    b.sign(label(2), 1.069, 2.817, -0.033, 1.885, 0.387, 0, 0, light)
    g.sign(dessertSeal, 2.206, 2.817, -0.03, 0.44, 0.349, 0, 0, light)
    b.box(0xc6b49e, 1.361, 0.549, -0.452, 1.946, 0.942, 0.643, tile)
    b.box(0x683d2a, 1.365, 1.052, -0.45, 1.991, 0.071, 0.682, wood)
    g.sign(sweets, 1.371, 0.566, -0.119, 0.57, 0.766)
    g.sign(order, 1.636, 2.313, -0.261, 0.89, 0.237)
    for (const a of [-1, 1])
      f.rod(iron, [1.636 + a * 0.361, 2.387, -0.265], [1.636 + a * 0.361, 2.609, -0.155], 0.007)
  })
  b.box(0x282422, -0.31, 2.826, -0.507, 3.965, 0.084, 0.095, metal)
  b.oval(0x9f2924, 1.262, 2.63, -0.513, 0.327, 0.285, 0.046, 0, 0, 0, true)
  b.sign(label(2), -0.617, 2.626, -0.445, 3.074, 0.515, 0, 0, light)
  b.sign(dessertSeal, 1.262, 2.63, -0.445, 0.66, 0.593, 0, 0, light)
  for (const x of [-1.96, 1.199]) g.pot(iron, x, 3.586, -0.513, 0.017, 1.373, 1, metal)
  b.box(0xe0ccb4, -0.57, 0.548, -0.756, 4, 0.926, 0.626, tile)
  b.box(0x653424, -0.575, 1.047, -0.754, 4.04, 0.082, 0.686, wood)
  b.box(steel, -0.199, 0.534, -2.773, 4.53, 0.927, 0.627, metal)
  b.box(0x372c25, -0.199, 1.021, -2.733, 4.528, 0.066, 0.726, metal)
  spots(s, 4.266, -1.292, 4.475, 5, 0, true)
  equipment(s, 0.462, -2.724, 1.056)
  for (const x of [-1.984, -1.488, -0.963]) {
    g.pot(0x99968b, x, 1.338, -2.742, 0.197, 0.55, 1, metal, 12)
    g.pot(iron, x, 1.63, -2.742, 0.201, 0.061, 1, satin)
    f.box(0x242328, x, 1.232, -2.53, 0.091, 0.115, 0.086, metal)
  }
  // A red-brown, open-backed service shelf next to the kitchen. The
  // photograph shows the recess in deep shade beneath the fascia.
  b.box(0x361c11, 1.637, 1.881, -3.093, 1.276, 1.679, 0.059, wood)
  for (const x of [1.021, 2.252]) b.box(0x784429, x, 1.877, -2.831, 0.052, 1.672, 0.511, wood)
  for (let j = 0; j < 5; j++) {
    const y = 1.09 + j * 0.397
    b.box(0x784028, 1.636, y, -2.84, 1.238, 0.047, 0.527, wood)
    g.box(0x9b5a31, 1.636, y, -2.565, 1.23, 0.031, 0.029, wood)
    if (j < 2) tray(s, 1.606, y + 0.024, -2.76, j === 0 ? 4 : 2, true)
  }
  for (const x of [-1.83, -1.24]) {
    g.box(walnut, x, 1.414, -0.746, 0.426, 0.664, 0.038, wood, 0, -0.202)
    g.sign(x < -1.5 ? sweets : feature(7), x, 1.422, -0.717, 0.401, 0.637, 0, -0.202)
  }
  g.box(iron, -0.402, 1.221, -0.721, 0.321, 0.268, 0.191)
  g.box(iron, -0.404, 1.39, -0.733, 0.424, 0.291, 0.054, metal, 0, -0.216)
  tray(s, 0.964, 1.089, -0.562, 4, true)
  // White rail with small spots and a terracotta pendant over the counter.
  g.rod(steel, [-2.23, 3.06, -1.63], [1.441, 3.06, -1.63], 0.036, metal)
  for (const x of [-2.112, -1.122, -0.13, 1.031]) {
    g.pot(steel, x, 3.64, -1.627, 0.018, 1.32, 1, metal)
    g.pot(0x9a5637, x, 2.862, -1.63, 0.174, 0.208, 0.416, metal)
    g.pot(0xffcf99, x, 2.742, -1.63, 0.15, 0.034, 1, light)
  }
}
