import { type Store, type Batch, light, metal, satin, backlit } from './mesh.ts'
import { gameDoor } from '../nishiike.ts'
import { arcadeArt as art, campaign } from './prizeArt.ts'
const milk = 0xf5efe1,
  lacquer = 0xb41727,
  steel = 0xa9a7a3,
  ink = 0x2c2527,
  cobalt = 0x0759af

// A bill changer as seen on another floor at this branch. Its location
// near the staff counter on the walkable floor is an interpretation.
function changer(s: Store) {
  const { base: b, goods: g, small: f } = s
  b.box(ink, 0, 0.093, 0, 0.653, 0.173, 0.65, satin)
  b.box(milk, 0, 0.956, 0, 0.671, 1.651, 0.623, satin)
  b.box(steel, 0, 1.892, 0, 0.654, 0.244, 0.46, metal)
  b.sign(art.exchange, 0, 1.892, 0.233, 0.636, 0.227, 0, 0, backlit)
  b.sign(art.change, 0, 1.238, 0.316, 0.613, 1.019)
  g.box(cobalt, 0, 0.452, 0.314, 0.653, 0.575, 0.043, satin)
  for (const side of [-1, 1]) {
    const x = side * 0.152
    g.box(steel, x, 1.058, 0.339, 0.204, 0.297, 0.057, metal)
    g.box(ink, x, 1.077, 0.373, 0.163, 0.128, 0.015, satin)
    g.box(0x8af7a8, x, 1.098, 0.384, 0.127, 0.007, 0.002, light)
    g.box(ink, x, 0.711, 0.366, 0.241, 0.172, 0.063)
    g.box(steel, x, 0.648, 0.399, 0.251, 0.092, 0.13, metal)
    f.box(0x4a4541, x, 0.677, 0.413, 0.227, 0.043, 0.098)
    f.box(0xf6d334, x, 1.235, 0.366, 0.179, 0.045, 0.007)
    f.box(steel, x, 0.917, 0.384, 0.069, 0.031, 0.012, metal)
  }
  g.sign(art.help, 0, 0.39, 0.342, 0.477, 0.177)
}

// Build a recess and a staff-side ledge. Keep all counter equipment inside
// the same 5.54 x .98 m obstacle, with both rear turning corners clear.
function counter(s: Store) {
  const { base: b, goods: g, small: f } = s
  const x = gameDoor - 0.036
  s.fixture(gameDoor - 2.318, -8.249, 0, () => changer(s))
  b.box(lacquer, x, 0.49, -8.03, 3.69, 0.971, 0.546, satin)
  b.box(ink, x, 0.087, -8.017, 3.702, 0.163, 0.536, metal)
  b.box(milk, x, 1.007, -8.062, 3.724, 0.081, 0.628, satin)
  b.box(0xffda97, x, 0.954, -7.768, 3.585, 0.021, 0.041, light)
  b.sign(art.service, x - 0.069, 0.585, -7.752, 1.566, 0.559, 0, 0, backlit)
  // Monitor backs, till, telephone, information cards and carrier bags.
  for (const [i, u] of [-1.306, 0.837].entries()) {
    const at = x + u
    g.box(ink, at, 1.066, -8.085, 0.326, 0.039, 0.218)
    g.box(steel, at, 1.157, -8.114, 0.072, 0.215, 0.056, metal)
    g.box(ink, at, 1.351, -8.114, 0.452, 0.271, 0.072, satin, 0, -0.145)
    g.sign(i ? art.help : art.pay, at, 1.35, -8.065, i ? 0.39 : 0.242, i ? 0.136 : 0.213, 0, -0.145)
    f.box(ink, at, 1.075, -8.297, 0.289, 0.031, 0.129, satin)
  }
  for (let j = 0; j < 6; j++) {
    f.box(
      j % 2 ? 0xe2dbbf : milk,
      x - 0.621,
      1.058 + j * 0.019,
      -8.061,
      0.315,
      0.018,
      0.236,
      0,
      j * 0.074,
    )
    f.box(lacquer, x - 0.614, 1.062 + j * 0.019, -7.934, 0.263, 0.012, 0.015)
  }
  for (let j = 0; j < 2; j++) {
    const u = x - 0.172 + j * 0.354
    g.box(steel, u, 1.195, -7.876, 0.281, 0.28, 0.017, metal, 0, -0.19)
    g.sign(j ? art.ticket : art.pay, u, 1.196, -7.859, 0.274, 0.257, 0, -0.19)
  }
  // Staff have over 90 cm behind the worktop, with the stockroom door at
  // the back and the sign mounted above the recess.
  b.box(0xd0542b, x, 2.49, -8.633, 3.964, 0.823, 0.231, satin)
  b.sign(art.red, x, 2.49, -8.51, 3.851, 0.622, 0, 0, backlit)
  b.box(ink, x + 0.865, 1.036, -9.365, 0.978, 2.068, 0.033, metal)
  g.box(0x8b6151, x + 0.865, 1.019, -9.342, 0.907, 2.014, 0.024, satin)
  g.box(steel, x + 0.511, 0.944, -9.311, 0.035, 0.286, 0.048, metal)
  b.box(ink, gameDoor + 2.295, 1.122, -8.436, 0.922, 2.189, 0.406, satin)
  for (let j = 0; j < 3; j++) {
    const y = 0.557 + 0.573 * j
    g.box(steel, gameDoor + 2.294, y - 0.255, -8.114, 0.901, 0.045, 0.348, metal)
    g.sign(campaign(j + 1), gameDoor + 2.292, y, -8.198, 0.73, 0.452)
    f.box(0xffd791, gameDoor + 2.292, y + 0.249, -8.055, 0.846, 0.022, 0.062, light)
  }
}

export function hall(s: Store, floor: Batch) {
  const { base: b, goods: g, small: f } = s
  floor.box(0xffffff, gameDoor, -0.022, -4.14, 8.32, 0.044, 9.1, 11)
  b.box(0xe3d8bc, gameDoor, 2.996, -4.404, 8.38, 0.19, 8.926)
  // Only recess the wall behind the service counter. The playable
  // floor and the surveyed outline on the street are unchanged.
  b.box(0xdf7338, gameDoor, 1.471, -9.446, 3.82, 3, 0.126)
  b.box(0x474141, gameDoor, -0.029, -9.006, 3.82, 0.05, 0.884)
  b.box(0xe3d8bc, gameDoor, 2.996, -9.169, 3.82, 0.19, 0.775)
  for (const side of [-1, 1]) {
    b.box(0xdf7338, gameDoor + side * 3.015, 1.471, -8.765, 2.37, 3, 0.126)
    b.box(0xaf5129, gameDoor + side * 1.87, 1.471, -9.121, 0.08, 3, 0.622)
    const x = gameDoor + side * 4.16
    b.box(0xe4b489, x, 1.473, -4.375, 0.117, 3, 8.723)
    b.box(0xe55f21, x - side * 0.072, 2.565, -4.412, 0.058, 0.721, 8.604, satin)
    for (let j = 0; j < 5; j++)
      b.sign(art.ribbon, x - side * 0.106, 2.571, -0.94 - j * 1.703, 1.701, 0.563, (-side * Math.PI) / 2)
    const u = gameDoor + side * 1.72
    b.box(0x91847d, u, 2.883, -4.519, 0.181, 0.076, 8.001, metal)
    for (let j = 0; j < 5; j++) {
      const d = -1.327 - j * 1.593
      b.box(0xffeac0, u, 2.84, d, 0.115, 0.024, 1.539, light)
      g.box(0x716357, u, 2.834, d + 0.777, 0.188, 0.021, 0.02, metal)
    }
    for (let u = 0; u < 4; u++) {
      const x = gameDoor + side * (0.45 + u * 1.053)
      g.box(0xb3a693, x, 2.894, -4.417, 0.013, 0.018, 8.623, metal)
    }
  }
  for (let j = 0; j < 6; j++) {
    const z = -0.726 - j * 1.514
    g.box(0xaf9980, gameDoor, 2.89, z + 0.474, 8.18, 0.017, 0.017)
    for (const k of [-2, 0, 2]) {
      const x = gameDoor + k * 1.84
      g.pot(0x786958, x, 2.883, z, 0.143, 0.046, 1, metal, 10)
      g.pot(0xffedc6, x, 2.854, z, 0.119, 0.032, 1, light, 10)
    }
  }
  // Two-sided flags on wires, high enough to see down each aisle.
  for (const [i, dx, z] of [
    [0, -1.12, -1.587],
    [1, 1.196, -2.381],
    [2, -1.666, -5.925],
    [3, 1.764, -6.281],
  ]) {
    const x = gameDoor + dx
    for (const side of [-1, 1]) {
      g.box(steel, x + side * 0.207, 2.79, z, 0.005, 0.218, 0.006, metal)
      g.sign(campaign(i), x, 2.421, z + 0.01 * side, 0.647, 0.476, side < 0 ? Math.PI : 0)
    }
    g.box(lacquer, x, 2.42, z, 0.66, 0.491, 0.014)
    f.box(steel, x, 2.678, z, 0.663, 0.017, 0.025, metal)
    f.box(steel, x, 2.172, z, 0.661, 0.012, 0.019, metal)
  }
  counter(s)
}
