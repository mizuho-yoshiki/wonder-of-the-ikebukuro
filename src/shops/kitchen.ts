import { type Store, metal, wood, stainless, light, enamel, menuInk } from './mesh.ts'
import { hood, stockBench, stool, donburi, paperSlips, placard } from './serviceware.ts'
import { condiments } from './dining.ts'
import { prototypeMesh as part, footShade } from './fixtures.ts'
import { plates } from './crockery.ts'
import { dish } from './diningArt.ts'
const iron = 0x30292b,
  steel = 0xc7c8c4,
  cherry = 0xb42b1f,
  elm = 0xd7a260,
  teak = 0x763d25,
  ivory = 0xf4e9d5
// Kitchen stock is separate from diners' tables. The half-open grill
// has actual hinges, drain, burner controls and an insulated lid grip.
export function teppan(s: Store, x: number, y: number, z: number, n = 6, open = true) {
  const { goods: g, small: f } = s,
    w = 0.094 * n + 0.177
  g.box(0x9e9b98, x, y + 0.116, z, w, 0.232, 0.472, stainless)
  g.box(iron, x, y + 0.227, z, w - 0.034, 0.021, 0.427, metal)
  for (const side of [-1, 1]) {
    g.rod(
      iron,
      [x + 0.144 * side, y + 0.11, z + 0.205],
      [x + 0.144 * side, y + 0.11, z + 0.281],
      0.038,
      metal,
      8,
    )
    f.box(cherry, x + 0.144 * side, y + 0.127, z + 0.284, 0.008, 0.031, 0.011)
    g.rod(
      steel,
      [x + side * (w / 2 - 0.079), y + 0.237, z - 0.213],
      [x + side * (w / 2 - 0.022), y + 0.237, z - 0.213],
      0.021,
      metal,
    )
  }
  if (open)
    for (let j = 0; j < n; j++) {
      const u = x + (j - (n - 1) * 0.5) * 0.09
      const theta = Math.PI / 2 + 0.114 * Math.sin(j * 7)
      const v = z + 0.012 * Math.cos(j * 4)
      g.add(part('Gyoza'), j % 2 === 0 ? 0xf1c97f : 0xecc17b, [u, y + 0.238, v], [1.52, 1.48, 1.43], 0, [
        0,
        theta,
        0,
      ])
      f.box(0xc88d47, u, y + 0.241, v, 0.049, 0.009, 0.12, 0, theta - Math.PI * 0.5)
    }
  if (open) {
    g.box(steel, x, y + 0.44, z - 0.177, w - 0.041, 0.413, 0.028, stainless, 0, 0.159)
    f.box(0x726854, x, y + 0.438, z - 0.158, w - 0.091, 0.358, 0.022, metal, 0, 0.159)
    for (const side of [-1, 1])
      f.box(steel, x + 0.074 * side, y + 0.603, z - 0.218, 0.023, 0.022, 0.122, metal)
    g.box(iron, x, y + 0.603, z - 0.268, 0.205, 0.027, 0.024, metal)
  } else {
    g.box(steel, x, y + 0.25, z, w - 0.041, 0.035, 0.416, stainless)
    g.box(iron, x, y + 0.288, z + 0.104, 0.165, 0.042, 0.024)
  }
}
export function bamboo(s: Store, x: number, y: number, z: number, count: number) {
  const { goods: g, small: d } = s
  for (let j = 0; j < count; j++) {
    const h = y + 0.118 * j
    g.pot(j % 2 ? 0xc48c49 : 0xe0ae68, x, h + 0.058, z, 0.179, 0.116, 1, wood, 14)
    g.pot(teak, x, h + 0.018, z, 0.181, 0.009, 1, wood, 14)
    d.box(teak, x + 0.049 * Math.cos(j), h + 0.061, z + 0.179, 0.012, 0.046, 0.009)
  }
  const top = y + count * 0.118
  g.pot(elm, x, top + 0.018, z, 0.186, 0.037, 0.932, wood, 14)
  for (let j = -3; j <= 3; j++) d.box(0x996234, x + j * 0.04, top + 0.038, z, 0.011, 0.004, 0.233, wood)
  d.box(teak, x, top + 0.053, z, 0.117, 0.023, 0.02, wood)
}
function table(s: Store, x: number, z: number) {
  const { base: b, goods: g } = s
  b.box(elm, x, 0.779, z, 1.17, 0.065, 0.676, wood)
  g.box(0xac733a, x, 0.702, z, 0.91, 0.085, 0.53, wood)
  for (const sign of [-1, 1]) {
    b.box(iron, x + 0.386 * sign, 0.402, z, 0.108, 0.687, 0.112, metal)
    b.box(iron, x + 0.386 * sign, 0.101, z, 0.173, 0.068, 0.593, metal)
    b.box(cherry, x, 0.512, z + 0.538 * sign, 1.064, 0.097, 0.293, enamel)
    for (const u of [-1, 1]) {
      b.box(iron, x + 0.401 * u, 0.269, z + 0.544 * sign, 0.053, 0.394, 0.204, metal)
      g.box(iron, x + 0.401 * u, 0.09, z + 0.544 * sign, 0.065, 0.046, 0.282, metal)
    }
  }
  condiments(s, x + 0.348, 0.812, z, elm)
  footShade(g, iron, [x, 0.0665, z], 1.885, 1.63)
}
export function dumplingShop(s: Store) {
  const { base: b, goods: g } = s
  // A clear metre in front of the sliding door at x=.54 separates a
  // counter with four stools from two tables with low red benches.
  b.box(teak, -1.458, 0.561, -2.106, 2.927, 0.998, 0.568, wood)
  b.box(elm, -1.459, 1.077, -2.127, 3.031, 0.107, 0.721, wood)
  b.box(0xffc875, -1.462, 1.003, -1.798, 2.847, 0.021, 0.066, light)
  for (let j = 0; j < 4; j++) stool(s, -2.602 + j * 0.766, -1.388, cherry, 0.067, 0.705)
  for (const u of [-2.394, -0.914]) condiments(s, u, 1.131, -2.289, elm)
  for (const z of [-0.926, -2.413]) table(s, 2.076, z)
  stockBench(s, -0.924, 0.972, -3.582, 3.922, 0.625, 0.067)
  hood(s, -1.359, -3.908, 2.283, 2.012, 2.782)
  teppan(s, -1.921, 0.973, -3.584, 6, false)
  teppan(s, -1.044, 0.973, -3.58, 7)
  bamboo(s, -0.327, 0.973, -3.633, 3)
  bamboo(s, 0.126, 0.973, -3.644, 2)
  plates(s, 0.671, 0.973, -3.597, 6, ivory)
  // A glazed prep case on one end of the pass shows the pleated margin.
  const px = -1.75,
    pz = -2.115
  g.box(teak, px, 1.153, pz, 0.769, 0.044, 0.355, wood)
  for (const side of [-1, 1]) {
    g.box(steel, px + 0.379 * side, 1.278, pz, 0.018, 0.214, 0.356, metal)
    for (let i = 0; i < (side < 0 ? 5 : 4); i++) {
      const x = px + (i - 2) * 0.136,
        z = pz + side * 0.078
      g.add(part('Gyoza'), ivory, [x, 1.175, z], [1.09, 1.12, 1.11], 0, [
        0,
        0.24 + 0.103 * Math.sin(i),
        0,
      ])
      footShade(s.small, teak, [x, 1.175, z], 0.154, 0.086, wood)
    }
  }
  s.casePane(px, 1.279, pz + 0.176, 0.761, 0.217)
  g.box(0xffe4ba, px, 1.375, pz + 0.144, 0.738, 0.018, 0.04, light)
  b.box(steel, px, 1.397, pz, 0.781, 0.027, 0.379, metal)
  for (const x of [-2.402, -0.744, 2.031]) {
    b.pot(iron, x, 2.453, -1.612, 0.012, 0.694)
    b.pot(cherry, x, 2.11, -1.612, 0.172, 0.193, 0.374, enamel)
    b.pot(0xffdd96, x, 2.012, -1.612, 0.156, 0.014, 1, light)
  }
  b.box(0x765036, 1.589, 1.172, -3.858, 2.735, 2.013, 0.091, wood)
  paperSlips(s, 'gyoza', 1.517, 2.187, -3.742, 0.325, 0.969)
  placard(s, 'gyoza', 2.555, 1.697, -3.69, 0.598)
  for (const side of [-1, 1])
    s.fixture(2.981 * side, -1.875, (-side * Math.PI) / 2, () => {
      paperSlips(s, 'gyoza', -0.746, 2.166, 0.038, 0.226, 0.846)
      placard(s, 'gyoza', 0.562, 1.643, 0.037, 0.722)
    })
}

function onigiri(s: Store, x: number, y: number, z: number, j: number, i: number) {
  const { goods: g, small: d } = s,
    h = 1.16 + 0.045 * (i % 3)
  s.fixture(x, z, 0.168 * Math.sin(i + j * 4), () => {
    g.add(part('Omusubi'), i === 3 ? 0xffe9cc : 0xfff8e6, [0, y, 0], [1.215, h, 1.32], 0)
    const wrap = j === 2 ? 0x343923 : 0x172c23
    // Front and back of a narrow nori strip, dark seaweed folding under the rice ball.
    for (const side of [-1, 1]) {
      g.box(wrap, 0, y + 0.037, side * 0.035, 0.068, 0.071, 0.006, 0, 0, -0.032 * side)
      if (side > 0) d.box(0x485032, -0.025, y + 0.039, 0.039, 0.002, 0.057, 0.002)
    }
    const tone = [0xf0803d, 0xb5271e, 0x765124, 0xeb705a][j]
    for (let k = -1; k <= 1; k++)
      d.oval(tone, 0.01 * k, y + h * 0.095 + 0.006 * Math.cos(k), 0, 0.013, 0.009, 0.014, k)
    d.box(tone, 0, y + h * 0.075, 0.028, 0.022, 0.011, 0.013, 0, 0.13)
    for (let k = 0; k < 9; k++) {
      const z = 0.031 + 0.002 * Math.sin(i + k)
      d.box(
        k % 2 ? 0xe5dcc5 : 0xfbf7e5,
        0.04 * (k % 2 ? 1 : -1),
        y + 0.018 + 0.003 * k,
        z - 0.006,
        0.006,
        0.002,
        0.003,
        0,
        0.23 * k,
      )
    }
    footShade(d, 0x453222, [0, y, 0], 0.172, 0.091, wood)
  })
}
export function riceCase(s: Store) {
  const { base: b, goods: g, small: d } = s
  // Keep the sill below the shutter and even the price holders behind it.
  b.box(teak, -0.784, 0.551, -0.313, 2.504, 0.833, 0.547, wood)
  b.box(elm, -0.784, 0.957, -0.306, 2.553, 0.095, 0.766, wood)
  b.box(teak, -0.784, 1.492, -0.284, 2.535, 0.062, 0.686, wood)
  b.box(0xfff4d6, -0.784, 1.452, -0.023, 2.411, 0.018, 0.042, light)
  s.casePane(-0.782, 1.236, 0.056, 2.479, 0.467)
  for (const x of [-2.011, -1.387, -0.779, -0.163, 0.445])
    b.box(teak, x, 1.235, 0.043, 0.026, 0.466, 0.034, wood)
  for (let j = 0; j < 4; j++) {
    const x = -1.703 + j * 0.614
    for (let r = 0; r < 2; r++) {
      const y = 1.039 + 0.161 * r,
        z = -0.147 - 0.28 * r
      b.box(teak, x, y - 0.02, z, 0.56, 0.039, 0.237, wood)
      if (r) b.box(0x523422, x, 1.091, z, 0.539, 0.173, 0.214, wood)
      g.box(0x453222, x, y + 0.001, z, 0.536, 0.003, 0.214, wood)
      for (const side of [-1, 1]) {
        g.box(elm, x + side * 0.27, y + 0.014, z, 0.013, 0.027, 0.235, wood)
        g.box(elm, x, y + 0.014, z + 0.113 * side, 0.554, 0.027, 0.013, wood)
      }
      for (let i = 0; i < 4; i++) {
        if ((j === 2 && i === 2 && r === 1) || (j === 0 && r === 0 && i === 0)) continue
        onigiri(s, x + (i - 1.5) * 0.13, y + 0.003, z + 0.031 * Math.cos(i * 4), j, i + 4 * r)
      }
    }
    g.box(0x8b6b45, x, 1.081, 0.083, 0.297, 0.083, 0.018, metal)
    g.sign(dish('rice', j), x, 1.083, 0.094, 0.284, 0.051, 0, 0, menuInk)
    for (const side of [-1, 1]) d.box(brass, x + 0.118 * side, 1.031, 0.082, 0.006, 0.066, 0.01, metal)
  }
  b.box(teak, -0.787, 0.526, 0.036, 2.55, 0.789, 0.099, wood)
  for (let i = 0; i < 28; i++)
    g.box(i % 2 ? 0x8f522c : 0xa86637, -1.993 + i * 0.089, 0.533, 0.098, 0.078, 0.688, 0.021, wood)
  // White rice cookers, a condiment station and paper packaging.
  for (const x of [-1.524, -0.954]) {
    g.pot(iron, x, 1.071, -2.701, 0.195, 0.069, 1)
    g.pot(ivory, x, 1.242, -2.701, 0.227, 0.298, 0.962, enamel)
    g.pot(steel, x, 1.397, -2.701, 0.235, 0.032, 1, metal)
    g.pot(ivory, x, 1.427, -2.701, 0.234, 0.038, 0.867, enamel)
    g.box(iron, x, 1.471, -2.701, 0.17, 0.041, 0.041)
    d.box(iron, x, 1.271, -2.479, 0.189, 0.074, 0.022)
    d.box(0x724829, x, 1.276, -2.462, 0.106, 0.038, 0.014)
  }
  g.box(steel, 0.029, 1.052, -2.697, 1.067, 0.032, 0.529, metal)
  for (let i = 0; i < 6; i++) {
    const x = -0.288 + 0.165 * i
    g.pot(ivory, x, 1.121, -2.702, 0.077, 0.111, 1, enamel)
    g.pot([0xb84e1d, 0xab302c, 0x503818, 0xe0835f, 0xe3cb7f, 0x505b37][i], x, 1.18, -2.702, 0.067, 0.009)
  }
  paperSlips(s, 'rice', -0.836, 2.415, -3.154, 0.281, 0.822)
  placard(s, 'rice', 1.241, 1.988, -3.15, 0.636)
  donburi(g, 0.781, 1.036, -2.752, 2)
}
const brass = 0xb38457
