import { type Store, metal, wood, tile, light, enamel, stainless, lanternPaper } from './mesh.ts'
import { bottle, footShade } from './fixtures.ts'
import { burner, donburi, stockBench, hood, stool, paperSlips, placard, noren } from './serviceware.ts'
import { boards, lattice, panel, reveal, sash } from './joinery.ts'
import { condiments } from './dining.ts'
import { plates } from './crockery.ts'
import { grill } from './laneCounters.ts'
import { teppan, bamboo } from './kitchen.ts'
import { flag } from './lettering.ts'

const iron = 0x2a2523,
  brass = 0xbe894a,
  steel = 0x9a9a96,
  brown = 0x592b1b,
  cream = 0xffefd0,
  red = 0xaa211b,
  back = -3.29
function paperLight(s: Store, x: number, y: number, z: number, r: number, index: number) {
  const { base: b, goods: g, small: f } = s
  b.rod(iron, [x, 2.621, z], [x, y + 0.241, z], 0.012, metal)
  b.oval(0xd34016, x, y, z, r, 0.286, r, 0, 0, lanternPaper, true)
  for (const sign of [-1, 1]) g.pot(iron, x, y + 0.264 * sign, z, r * 0.66, 0.054, 1, metal, 16)
  for (let j = -5; j <= 5; j++) {
    const h = j * 0.042
    f.pot(0x9a3317, x, y + h, z, r * Math.sqrt(1 - (h / 0.286) ** 2) + 0.001, 0.005, 1, 0, 20)
  }
  g.sign(flag(index), x, y, z + r + 0.003, 0.152, 0.258)
}
function pinSpots(s: Store, x: number, z: number, n: number, col: number) {
  const b = s.base
  for (let i = 0; i < n; i++) {
    const u = x + i * 0.797
    b.rod(iron, [u, 2.74, z], [u, 2.38, z], 0.012, metal)
    b.pot(iron, u, 2.372, z, 0.033, 0.074, 1, metal)
    b.pot(col, u, 2.292, z, 0.146, 0.157, 0.28, enamel, 18)
    s.goods.pot(cream, u, 2.208, z, 0.145, 0.025, 0.986, light, 18)
    s.small.pot(brass, u, 2.226, z, 0.148, 0.008, 1, metal, 18)
  }
}

// Customer side. The clear break between the till and the left-hand
// doorway continues into a single working lane behind the counter.
export function kitchen(s: Store, i: 0 | 1, x: number, width: number, door: number) {
  const { base: b, goods: g, small: d } = s
  const skewers = i === 0,
    key = skewers ? 'skewers' : 'wok'
  const start = x - width * 0.5,
    run = width
  const shade = skewers ? 0x8d4f27 : 0xae271d
  noren(s, key, door, 2.412, skewers ? 1.69 : 1.805, skewers ? 0.562 : 0.46, 0.639, 2.674)
  // Curved metal lip and narrow toe space above the black skirting.
  b.box(shade, x, 1.055, -1.617, width + 0.081, 0.082, 0.615, skewers ? wood : enamel)
  b.box(skewers ? brown : 0x671d19, x, 0.586, -1.398, width, 0.87, 0.057, skewers ? wood : tile)
  g.box(steel, x, 1.052, -1.309, width + 0.084, 0.019, 0.017, metal)
  g.box(iron, x, 0.169, -1.346, width + 0.025, 0.177, 0.061)
  if (skewers)
    for (let k = 0; k < 17; k++)
      g.box(0x693c24, start + 0.068 + (k * (width - 0.136)) / 16, 0.619, -1.354, 0.099, 0.76, 0.026, wood)
  const count = Math.max(2, Math.floor((run - 0.41) / 0.6))
  for (let j = 0; j < count; j++) {
    const u = start + 0.493 + ((run - 0.493) * (j + 0.5)) / count
    stool(s, u, -0.91, skewers ? 0x51382e : red, 0.069, 0.694)
  }
  for (const p of [start + 0.68, start + run - 0.251]) condiments(s, p, 1.096, -1.799, 0x925632)
  footShade(g, 0x4a392c, [x, 0.071, -1.53], width, 0.887, wood)
  // Additional orders and a lit task light are at the back. Leave
  // z=-2.42 clear across the full length of the approach to the door.
  if (skewers) {
    paperLight(s, 1.552, 2.193, 0.701, 0.193, 0)
    pinSpots(s, 0.439, -1.511, 2, 0x37302a)
    stockBench(s, 0.336, 0.931, -2.998, 3.171, 0.552, 0.069)
    hood(s, 0.784, back, 2.099, 2.024, 2.764)
    grill(s, 0.539, 0.931, -2.961, 7, true)
    burner(s, 1.51, 0.931, -2.98, 0.205, false)
    for (let j = 0; j < 3; j++) plates(s, -1.028 + j * 0.256, 0.931, -2.931, 5 + (j % 2), 0xf9eed1)
    b.box(brown, -1.645, 1.094, -3.083, 0.721, 2.143, 0.34, wood)
    for (const y of [0.993, 1.435, 1.898]) {
      b.box(0x9c6338, -1.645, y, -2.845, 0.752, 0.044, 0.268, wood)
      for (let j = 0; j < 5; j++)
        bottle(
          g,
          (j + ((y * 7) | 0)) % 6,
          [-1.916 + 0.137 * j, y + 0.023, -2.848],
          0.759 + 0.209 * s.random(),
          s.random() - 0.5,
          true,
        )
    }
    paperSlips(s, key, -0.777, 2.376, -3.236, 0.224, 0.792)
    s.fixture(2.044, -1.471, -Math.PI / 2, () => placard(s, key, 0, 1.664, 0, 0.762))
    for (const z of [-0.583, -2.337])
      s.fixture(-2.013, z, Math.PI / 2, () => paperSlips(s, key, 0, 2.16, 0, 0.205, 0.713))
  } else {
    stockBench(s, 0.028, 0.897, -2.984, 4.023, 0.561, 0.069)
    hood(s, 0.49, back, 2.975, 2.001, 2.731)
    teppan(s, 0.883, 0.897, -2.954, 6)
    bamboo(s, 1.677, 0.897, -2.955, 3)
    wokPan(s, -0.334, 0.897, -2.966)
    for (let k = 0; k < 3; k++) donburi(g, -1.856 + k * 0.266, 0.897, -2.961, 3 + k, k === 1)
    // Checkerboard border, a row of handwritten specials, a side menu.
    for (let k = 0; k < 14; k++)
      g.box(k % 2 ? 0xf2ac55 : 0xefe1cc, 0.517 + k * 0.189 - 1.262, 2.137, -2.489, 0.153, 0.049, 0.017)
    paperSlips(s, key, -1.562, 2.255, -3.237, 0.216, 0.753)
    s.fixture(-2.116, -1.259, Math.PI / 2, () => placard(s, key, 0, 1.517, 0, 0.815))
    s.fixture(2.078, -1.169, -Math.PI / 2, () => paperSlips(s, key, 0, 2.246, 0, 0.213, 0.711))
    b.box(red, 0, 2.584, -2.074, 4.29, 0.164, 0.134)
    for (const u of [-1.287, 0.04, 1.397]) {
      b.box(iron, u, 2.456, -1.969, 0.599, 0.037, 0.145, metal)
      b.box(0xffe0a3, u, 2.432, -1.977, 0.542, 0.024, 0.127, light)
      for (const side of [-1, 1]) g.box(brass, u + side * 0.227, 2.506, -2.014, 0.021, 0.103, 0.047, metal)
    }
    for (const k of [-1, 1]) {
      const u = k < 0 ? 0.387 : 1.808
      g.pot(red, u, 1.131, -1.528, 0.052, 0.069, 1.08, enamel)
      d.pot(iron, u, 1.171, -1.528, 0.059, 0.011, 1, enamel)
      d.box(cream, u, 1.19, -1.521, 0.021, 0.026, 0.038)
    }
  }
}
function wokPan(s: Store, x: number, y: number, z: number) {
  const { goods: g, small: d } = s
  g.pot(iron, x, y + 0.046, z, 0.239, 0.091, 0.955, metal, 16)
  g.pot(0x474748, x, y + 0.164, z, 0.087, 0.178, 2.68, metal, 18)
  g.pot(steel, x, y + 0.261, z, 0.235, 0.018, 1, stainless, 18)
  g.pot(iron, x, y + 0.272, z, 0.227, 0.007, 1, enamel, 18)
  g.rod(iron, [x - 0.172, y + 0.204, z], [x - 0.315, y + 0.306, z + 0.04], 0.028, metal)
  g.rod(0x643622, [x - 0.315, y + 0.306, z + 0.04], [x - 0.514, y + 0.371, z + 0.146], 0.031, wood)
  d.rod(steel, [x - 0.03, y + 0.278, z], [x + 0.178, y + 0.407, z + 0.191], 0.007, stainless)
  d.rod(iron, [x + 0.178, y + 0.407, z + 0.191], [x + 0.299, y + 0.48, z + 0.28], 0.013)
  d.oval(steel, x - 0.03, y + 0.278, z, 0.055, 0.018, 0.076, 0, 0.73, stainless, true)
}

// The post to the left of the twin doors is sometimes only 19 cm
// from the wall. The kitchen window is always in the other bay.
export function diningBay(s: Store, i: number, l: number, r: number, side: 'entry' | 'counter') {
  const bay = [l, r, 0.611, 2.637] as const
  if (i === 0) {
    if (side === 'entry') return boards(s, bay, brown)
    // A low opening onto the brazier, sheltered by a thin cedar return.
    const split = r - 0.696
    reveal(s, [l, split, 0.611, 2.637], [l + 0.277, split - 0.09, 1.142, 1.687], 0xe0c393, 0, iron)
    boards(s, [l, split, 0.611, 1.017], 0x77442b, 0.121, 0.102)
    panel(s, [l, split, 1.014, 1.056], brown)
    sash(s, [split, r, 0.611, 2.637], brown, 0xffcc82)
    lattice(s, [split + 0.024, r - 0.021, 0.625, 2.634], 0x744228, 0.082, 0.038)
    paperSlips(s, 'skewers', (l + split) / 2 + 0.111, 2.436, 0.12, 0.18, 0.645)
  } else {
    if (side === 'entry') return panel(s, bay, 0x96261c, tile)
    // Red lacquered rails, gold edging and a patterned privacy skirt.
    const mid = l + 0.392 * (r - l)
    for (const [a, b] of [
      [l, mid],
      [mid, r],
    ]) {
      sash(s, [a, b, 0.611, 1.312], red, 0xe2e9d4)
      sash(s, [a, b, 1.312, 2.177], red)
      sash(s, [a, b, 2.177, 2.637], red, 0xffdaad)
    }
    panel(s, [l, r, 1.205, 1.338], red, wood, 0.119)
    for (const y of [1.214, 1.318]) panel(s, [l, r, y, y + 0.009], brass, metal, 0.123, 0.005)
    for (let j = 0; j < 14; j++) {
      const u = l + ((0.5 + j) * (r - l)) / 14
      s.goods.box(brass, u, 1.27, 0.123, 0.058, 0.058, 0.006, metal, 0, 0, 0.7854)
      s.goods.box(red, u, 1.27, 0.127, 0.035, 0.035, 0.004, wood, 0, 0, 0.7854)
    }
    paperSlips(s, 'wok', 0.043, 2.209, 0.115, 0.163, 0.619)
  }
}

export function diningLeaf(s: Store, i: number, x: number, side: number, frame: number) {
  const l = x - 0.315,
    r = x + 0.315
  // The 44 mm slot between the cabinet and door lining also has to
  // accommodate the pull on the reverse stroke.
  panel(s, [l, r, 0.098, 1.007], frame, wood, -0.072, 0.034)
  panel(s, [l + 0.071, r - 0.071, 0.19, 0.91], i === 1 ? 0x9b2e21 : 0x694127, wood, -0.065, 0.007)
  if (i === 0) {
    sash(s, [l, r, 1.007, 2.632], frame, 0xffdea2, -0.069)
    lattice(s, [l + 0.037, r - 0.037, 1.014, 2.632], 0x714427, 0.107, 0.021, -0.06)
  } else {
    sash(s, [l, r, 1.007, 1.309], frame, 0xffddb7, -0.069)
    sash(s, [l, r, 1.309, 2.632], frame, 0, -0.069)
  }
  const pull = x - side * 0.234
  s.base.box(brass, pull, 1.18, -0.054, 0.026, 0.43, 0.018, metal)
  for (const y of [0.994, 1.365]) s.base.box(brass, pull, y, -0.074, 0.031, 0.021, 0.044, metal)
}
