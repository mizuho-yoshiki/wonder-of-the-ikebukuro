import { SphereGeometry } from 'three'
import {
  type Store,
  metal,
  brick,
  wood,
  tile,
  light,
  enamel,
  satin,
  stainless,
  lanternPaper,
  menuInk,
} from './mesh.ts'
import { bottle, prototypeMesh as part, footShade } from './fixtures.ts'
import { burner, donburi, stockBench, hood, stool, paperSlips, placard, noren } from './serviceware.ts'
import { boards, lattice, panel, reveal, sash } from './joinery.ts'
import { dish } from './diningArt.ts'
import { condiments } from './dining.ts'
import { cups, plates } from './crockery.ts'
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

// Size the spice window in metres from the right-hand pier, keeping
// the shelf, bottles and louvres together on the same centreline.
function spiceWindow(s: Store) {
  const centre = s.width / 2 - 0.14 - 1.028
  return { centre, left: centre - 0.716, right: centre + 0.716 }
}

// Customer side. The clear break between the till and the left-hand
// doorway continues into a single working lane behind the counter.
export function kitchen(s: Store, i: number, x: number, width: number, door: number) {
  const { base: b, goods: g, small: d } = s
  const skewers = i === 0,
    wok = i === 1,
    key = skewers ? 'skewers' : wok ? 'wok' : 'curry'
  const start = x - width * 0.5,
    end = x + width * 0.5
  const shade = skewers ? 0x8d4f27 : wok ? 0xae271d : 0xe3b77f
  const trimmed = key === 'curry' ? 1.37 : 0
  const run = width - trimmed
  if (skewers || wok)
    noren(
      s,
      key === 'skewers' ? 'skewers' : 'wok',
      door,
      2.412,
      skewers ? 1.69 : 1.805,
      skewers ? 0.562 : 0.46,
      0.639,
      2.674,
    )
  // Curved metal lip and narrow toe space above the black skirting.
  b.box(shade, x, 1.077, -1.659, width + 0.081, 0.038, 0.699, skewers ? wood : enamel)
  b.box(
    skewers ? brown : wok ? 0x671d19 : 0x532b1d,
    x,
    0.586,
    -1.398,
    width,
    0.87,
    0.057,
    skewers ? wood : tile,
  )
  g.box(steel, x, 1.052, -1.309, width + 0.084, 0.019, 0.017, metal)
  g.box(iron, x, 0.169, -1.346, width + 0.025, 0.177, 0.061)
  if (skewers)
    for (let k = 0; k < 17; k++)
      g.box(
        0x693c24,
        start + 0.068 + (k * (width - 0.136)) / 16,
        0.619,
        -1.354,
        0.099,
        0.76,
        0.026,
        wood,
      )
  const count = Math.max(2, Math.floor((run - 0.41) / 0.6))
  for (let j = 0; j < count; j++) {
    const u = start + 0.493 + ((run - 0.493) * (j + 0.5)) / count
    stool(s, u, -0.91, skewers ? 0x51382e : wok ? red : 0xa15e23, 0.069, 0.694)
  }
  for (const p of [start + 0.68, start + run - 0.251]) condiments(s, p, 1.096, -1.849, 0x925632)
  footShade(g, 0x4a392c, [x, 0.071, -1.53], width, 0.887, wood)
  // Additional orders and a lit task light are at the back. Leave
  // z=-2.42 clear across the full length of the approach to the door.
  if (skewers) {
    paperLight(s, 1.552, 2.193, 0.701, 0.193, 0)
    pinSpots(s, 0.439, -1.511, 2, 0x37302a)
    stockBench(s, 0.336, 0.931, -2.998, 3.171, 0.552, 0.069)
    hood(s, 0.784, back, 2.099, 2.024, 2.764)
    grill(s, 0.539, 0.931, -2.961, 7)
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
  } else if (wok) {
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
      for (const side of [-1, 1])
        g.box(brass, u + side * 0.227, 2.506, -2.014, 0.021, 0.103, 0.047, metal)
    }
    for (const k of [-1, 1]) {
      const u = k < 0 ? 0.387 : 1.808
      g.pot(red, u, 1.131, -1.528, 0.052, 0.069, 1.08, enamel)
      d.pot(iron, u, 1.171, -1.528, 0.059, 0.011, 1, enamel)
      d.box(cream, u, 1.19, -1.521, 0.021, 0.026, 0.038)
    }
  } else {
    // Spice kitchen. A two-level food sample cabinet sits beside the
    // doorway. The dishes stay inside its glazing, away from the seats.
    const u = -s.width / 2 + 0.898,
      { centre } = spiceWindow(s)
    currySamples(s, u)
    // A single display shelf inside the small return window. Keep these
    // jars close enough to be seen obliquely from the neighbouring lane.
    b.box(brown, centre, 1.157, -0.076, 1.406, 0.052, 0.264, wood)
    b.box(brass, centre, 1.186, -0.021, 1.375, 0.013, 0.017, metal)
    for (const side of [-1, 1])
      g.box(iron, centre + side * 0.58, 1.107, -0.067, 0.028, 0.049, 0.172, metal)
    const spices = [0x922d14, 0xbd7814, 0xb7a038, 0x573529, 0x7c9029, 0xbe4b17]
    for (const [j, c] of spices.entries()) {
      const x = centre - 0.507 + j * 0.195 + (j < 2 ? 0 : 0.065),
        z = -0.102 + 0.014 * Math.sin(j * 1.8)
      const height = [0.222, 0.166, 0.244, 0.239, 0.181, 0.223][j],
        top = 1.183 + height
      g.pot(c, x, top - height * 0.5, z, 0.067, height, 1, enamel, 12)
      g.pot(brass, x, top + 0.012, z, 0.069, 0.024, 1, metal, 12)
      g.pot(0x502d1b, x, top + 0.034, z, 0.043, 0.019, 0.84, wood, 10)
      g.box(cream, x, 1.28, z + 0.066, 0.078, 0.049, 0.006)
      d.box(c, x, 1.281, z + 0.07, 0.049, 0.008, 0.002)
    }
    b.box(0x60391c, 0, 2.399, 0.961, s.width - 0.05, 0.034, 0.07, wood)
    for (let j = 0; j < 22; j++) {
      const a = -s.width / 2 + ((j + 0.5) * s.width) / 22
      if (j % 2 === 0) b.box(0xffedbe, a, 2.517, 0.996, s.width / 22, 0.218, 0.021)
    }
    stockBench(s, 0.676, 0.95, -2.994, 5.258, 0.564, 0.069)
    hood(s, 0.326, back, 2.938, 2.154, 2.746)
    for (const [a, r] of [
      [-0.692, 0.177],
      [-0.018, 0.215],
      [0.669, 0.189],
      [1.288, 0.249],
    ])
      burner(s, a, 0.95, -2.952, r, a > 0)
    for (const y of [1.535, 1.919]) {
      g.box(brown, 2.526, y, -3.153, 1.348, 0.042, 0.283, wood)
      g.box(0xffce73, 2.526, y - 0.032, -3.048, 1.317, 0.021, 0.039, light)
      for (let j = 0; j < 8; j++) {
        const a = 1.984 + j * 0.151,
          h = y + 0.021
        const depth = 0.085 + 0.053 * s.random()
        g.pot(
          [0xa5461d, 0xc59229, 0x6d3525, 0x949340][(j + Math.floor(y * 17)) % 4],
          a,
          h + depth / 2,
          -3.144,
          0.057,
          depth,
          1,
          satin,
        )
        g.pot(steel, a, h + depth + 0.016, -3.144, 0.059, 0.032, 1, stainless)
        d.box(cream, a, h + 0.047, -3.086, 0.056, 0.036, 0.003)
      }
    }
    for (let i = 0; i < 4; i++) plates(s, 2.074 + i * 0.287, 0.951, -2.948, 7 - i, cream)
    for (let i = 0; i < 4; i++) cups(g, 1.999 + i * 0.173, 1.096, -1.869, 1 + i, 0xe4dbca)
    placard(s, key, -2.524, 1.624, -3.243, 0.983)
    pinSpots(s, 0.457, -1.379, 4, 0x884927)
    // The far end of the counter has a return instead of a blocked stool.
    const p = end - 0.279
    b.box(0x532b1d, p, 0.533, -0.832, 0.481, 0.932, 0.989, wood)
    b.box(shade, p, 1.055, -0.809, 0.539, 0.082, 0.993, wood)
    stool(s, p - 0.724, -0.713, 0xa15e23, 0.069, 0.694)
    g.pot(0x804122, p, 1.218, -0.542, 0.106, 0.245, 0.86, enamel)
    d.pot(cream, p, 1.345, -0.542, 0.086, 0.015, 1, enamel)
    g.pot(0x53231a, p, 1.379, -0.542, 0.024, 0.052, 1, enamel)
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
function currySamples(s: Store, x: number) {
  const { base: b, goods: g, small: d } = s,
    z = -0.414
  b.box(brown, x, 0.298, z, 1.26, 0.46, 0.531, wood)
  b.box(0x683521, x, 1.227, z - 0.256, 1.251, 1.462, 0.045, wood)
  for (const a of [-1, 1]) b.box(0x803516, x + 0.604 * a, 1.215, z, 0.048, 1.446, 0.518, wood)
  b.box(brass, x, 1.938, z, 1.261, 0.083, 0.566, metal)
  g.box(brass, x, 1.968, z, 1.181, 0.031, 0.48, metal)
  s.casePane(x, 1.197, z + 0.224, 1.164, 1.392)
  for (let j = 0; j < 2; j++) {
    const y = 0.568 + j * 0.648
    b.box(cream, x, y, z, 1.145, 0.049, 0.486, enamel)
    g.box(0xffd681, x, y + (j ? 0.625 : 0.612), z + 0.196, 1.108, 0.019, 0.052, light)
    for (const side of [-1, 1]) {
      const u = x + side * 0.279,
        id = j * 2 + (side > 0 ? 1 : 0)
      if (id === 3) {
        g.pot(cream, u, y + 0.18, z, 0.097, 0.313, 1.12, enamel, 16)
        d.pot(0xf2c677, u, y + 0.33, z, 0.091, 0.016, 1, enamel)
        g.oval(0x77a441, u - 0.026, y + 0.349, z + 0.015, 0.027, 0.008, 0.043, 0.3, 0.72)
        d.rod(0x90251c, [u, y + 0.309, z], [u + 0.068, y + 0.443, z], 0.008)
      } else {
        modelDish(s, u, y + 0.025, z - 0.017, id)
      }
      g.box(iron, u, y + 0.049, z + 0.195, 0.417, 0.119, 0.026, wood)
      g.sign(dish('curry', id), u, y + 0.052, z + 0.21, 0.401, 0.078, 0, 0, menuInk)
    }
  }
}

// The top shelf is at eye level. The samples rest on angled brass
// cradles with the fronts tilted toward the glazing and the price strip.
const sample = new SphereGeometry(1, 10, 6)
function modelDish(s: Store, x: number, base: number, z: number, id: number) {
  const { goods: g, small: d } = s
  const tilt = id === 2 ? 0.49 : 0.29,
    c = Math.cos(tilt),
    sn = Math.sin(tilt)
  const plateY = base + 0.131
  const onPlate = (u: number, y: number, v: number): [number, number, number] => [
    x + u,
    plateY + y * c - v * sn,
    z + y * sn + v * c,
  ]
  for (const side of [-1, 1]) {
    const a = side * 0.069
    g.rod(brass, [x + a, base, z - 0.128], onPlate(a, 0.002, -0.114), 0.011, metal, 7)
    g.rod(brass, [x + a, base, z + 0.129], onPlate(a, 0.002, 0.114), 0.011, metal, 7)
    g.rod(brass, onPlate(a, -0.004, -0.126), onPlate(a, -0.004, 0.128), 0.011, metal, 7)
  }
  g.add(part('Sideplate'), cream, onPlate(0, 0, 0), [1.788, 1.574, 1.788], enamel, [tilt, 0, 0])
  const form = (
    tint: number,
    u: number,
    h: number,
    v: number,
    w: number,
    a: number,
    b: number,
    yaw = 0,
  ) => {
    g.add(sample, tint, onPlate(u, h, v), [w, a, b], 0, [tilt, yaw, 0])
  }
  form(id === 1 ? 0x7c3019 : 0xaa5117, 0.049, 0.036, 0.002, 0.124, 0.032, 0.149)
  form(0xfff5dc, -0.068, 0.057, 0, 0.079, 0.055, 0.12, 0.022)
  // Pickles, parsley, and a different topping for each sample.
  for (let k = 0; k < 5; k++) {
    d.oval(
      0x5d7e27,
      ...onPlate(-0.061 + 0.019 * Math.sin(k * 2.41), 0.111, 0.04 * Math.cos(k * 1.04)),
      0.007,
      0.005,
      0.006,
    )
    d.oval(
      0xd83818,
      ...onPlate(-0.016 + 0.014 * Math.sin(k * 2.41), 0.056, 0.106 + 0.007 * k),
      0.016,
      0.011,
      0.011,
    )
  }
  if (id === 2) {
    for (let k = 0; k < 3; k++)
      form(0xffbd3a, 0.043, 0.069, 0.061 * (k - 1), 0.083, 0.014, 0.058, k * 0.594)
  } else if (id === 1) {
    for (let k = 0; k < 5; k++) {
      const v = (k - 2) * 0.047,
        w = 0.091 - 0.008 * (k - 2) ** 2
      form(0xc57624, 0.019, 0.09, v, w, 0.029, 0.023, 0.12)
      d.oval(0xfaaf57, ...onPlate(0.043, 0.117, v), w * 0.47, 0.004, 0.008)
    }
  } else {
    for (let k = 0; k < 4; k++)
      form(
        k % 2 ? 0xef8726 : 0x77381c,
        0.036 + 0.057 * (k % 2),
        0.067,
        0.049 * (k - 1.6),
        0.025,
        0.016,
        0.027,
      )
  }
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
  } else if (i === 1) {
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
  } else if (side === 'entry') {
    // The samples are separately glazed. Keep the cabined dishes lit
    // but close the wall immediately above the cabinet.
    sash(s, [l, r, 0.611, 1.984], brown)
    panel(s, [l, r, 1.984, 2.637], 0x9f5039, brick)
  } else {
    const { left, right } = spiceWindow(s)
    reveal(s, bay, [left, right, 1.102, 2.082], 0x9c4936, brick, 0x40251c)
    // A pair of narrow louvred shutters beside the spice window.
    for (const x of [left - 0.186, right + 0.155]) {
      panel(s, [x - 0.137, x + 0.137, 1.102, 2.082], iron)
      for (let j = 0; j < 13; j++)
        s.base.box(0x5d3725, x, 1.161 + j * 0.071, 0.102, 0.231, 0.058, 0.028, wood, 0, 0.418)
    }
    panel(s, [left, right, 1.892, 1.923], brown, wood, 0.1)
    placard(s, 'curry', 0.424, 1.524, 0.102, 0.874, brown)
    for (const x of [0.09, 0.758]) s.goods.box(brass, x, 2.165, 0.104, 0.027, 0.205, 0.031, metal)
    s.base.box(iron, 0.424, 2.24, 0.115, 0.968, 0.062, 0.071, metal)
    s.base.box(0xffce89, 0.424, 2.204, 0.134, 0.894, 0.012, 0.025, light)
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
  } else if (i === 1) {
    sash(s, [l, r, 1.007, 1.309], frame, 0xffddb7, -0.069)
    sash(s, [l, r, 1.309, 2.632], frame, 0, -0.069)
  } else {
    sash(s, [l, r, 1.007, 2.033], frame, 0, -0.069, 0.077)
    panel(s, [l, r, 2.033, 2.632], frame, wood, -0.072, 0.038)
    panel(s, [l + 0.067, r - 0.067, 1.746, 1.78], frame, wood, -0.061, 0.045)
  }
  const pull = x - side * 0.234
  s.base.box(brass, pull, 1.18, -0.054, 0.026, 0.43, 0.018, metal)
  for (const y of [0.994, 1.365]) s.base.box(brass, pull, y, -0.074, 0.031, 0.021, 0.044, metal)
}
