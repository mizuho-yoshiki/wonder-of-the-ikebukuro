import { coffeeMachine } from './marketFood.ts'
import { footShade } from './fixtures.ts'
import { backlit, enamel, light, metal, satin, type Store } from './mesh.ts'
import { prints } from './metroSigns.ts'

const black = 0x232427,
  white = 0xe9e6df,
  steel = 0xa9a6a6
const worktop = 0.977

// All local +Z faces are for customers. The operator display looks back
// across the counter and the till has room for a basket alongside it.
function register(s: Store, x: number, id: number) {
  const { base: b, goods: g, small: f } = s
  const u = x - 0.153
  b.box(0x595859, u, 1.142, -0.164, 0.062, 0.345, 0.078, metal)
  g.box(black, u, 1.326, -0.192, 0.428, 0.274, 0.072, satin, 0, 0.21)
  g.box(0x859590, u, 1.336, -0.235, 0.391, 0.227, 0.008, light, 0, 0.21)
  b.box(0xd8d2c8, u, 1.085, 0.213, 0.439, 0.219, 0.233, satin)
  b.box(black, u, 1.289, 0.26, 0.408, 0.272, 0.079, 0, 0, -0.33)
  g.sign(prints.display, u, 1.303, 0.299, 0.361, 0.231, 0, -0.33, backlit)
  g.box(black, u - 0.068, 1.074, 0.333, 0.194, 0.079, 0.029)
  f.box(0xa5ee90, u - 0.068, 1.079, 0.348, 0.155, 0.007, 0.003, light)
  g.box(0x714e39, u + 0.125, 1.079, 0.352, 0.104, 0.058, 0.066, metal)
  f.box(black, u + 0.125, 1.11, 0.357, 0.075, 0.006, 0.015)
  // Scanner and change tray.
  g.box(0x56504e, x + 0.166, 1.016, 0.095, 0.162, 0.077, 0.214, satin)
  f.box(0x511910, x + 0.166, 1.056, 0.095, 0.126, 0.004, 0.16, enamel)
  f.box(0xec2514, x + 0.166, 1.06, 0.117, 0.124, 0.003, 0.003, light)
  g.box(0x238576, x + 0.297, 0.989, 0.281, 0.253, 0.024, 0.167, satin)
  f.box(0x184736, x + 0.297, 1.002, 0.281, 0.229, 0.003, 0.148)
  g.rod(steel, [u, 1.991, 0], [u, 2.693, 0], 0.009, metal)
  g.box(0x207050, u, 1.965, 0, 0.433, 0.281, 0.051)
  g.sign(id === 1 ? prints.one : prints.two, u, 1.965, 0.029, 0.421, 0.27, 0, 0, backlit)
}

function warmer(s: Store, x: number) {
  const { base: b, goods: g, small: f } = s
  b.box(steel, x, worktop + 0.05, -0.018, 0.755, 0.096, 0.532, metal)
  b.box(0x991b0e, x, 1.602, -0.018, 0.758, 0.093, 0.53)
  g.sign(prints.hot, x, 1.602, 0.253, 0.731, 0.082, 0, 0, backlit)
  g.box(0xffd272, x, 1.548, 0.18, 0.696, 0.021, 0.053, light)
  for (const side of [-1, 1]) {
    for (const dz of [-0.24, 0.221]) b.box(steel, x + side * 0.36, 1.305, dz, 0.036, 0.506, 0.023, metal)
    s.casePane(x + side * 0.365, 1.313, -0.012, 0.429, 0.458, side * Math.PI * 0.5)
  }
  s.casePane(x, 1.311, 0.229, 0.702, 0.459)
  for (let i = 0; i < 3; i++) {
    const y = 1.094 + i * 0.146
    g.box(steel, x, y, -0.01, 0.697, 0.018, 0.427, metal)
    for (let j = 0; j < 6 - i; j++) {
      const u = x + j * 0.107 - 0.272
      f.oval(
        i === 0 ? 0xaf4b17 : 0xdc8129,
        u,
        y + 0.046,
        0.095,
        0.054,
        0.042,
        0.084,
        0.015,
        0,
        satin,
        true,
      )
      f.oval(0xe6a340, u + 0.011, y + 0.073, 0.104, 0.023, 0.019, 0.062)
    }
    f.sign(prints.hot, x, y - 0.005, 0.21, 0.439, 0.044)
  }
}

export function checkout(s: Store) {
  const { base: b, goods: g, small: f } = s
  b.box(0x474247, 0, 0.146, 0, 4.884, 0.152, 0.697)
  b.box(0xd9d6cf, 0, 0.537, 0, 4.927, 0.796, 0.78)
  b.box(white, 0, 0.933, 0, 4.974, 0.088, 0.853, satin)
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 0.703
    g.box(0xe6ded0, x, 0.561, 0.401, 0.69, 0.697, 0.017, satin)
    f.box(steel, x, 0.875, 0.414, 0.673, 0.033, 0.016, metal)
  }
  for (const end of [-1, 1]) {
    const x = end * 2.465
    g.box(0xada79b, x, 0.534, 0, 0.009, 0.778, 0.733, metal)
    g.box(0xe3ded6, x + end * 0.007, 0.534, 0, 0.012, 0.725, 0.696)
    f.box(0x716860, x + end * 0.015, 0.535, 0, 0.004, 0.716, 0.007)
    for (let j = 0; j < 9; j++)
      f.box(0x453f3d, x + end * 0.016, 0.238 + j * 0.021, 0.166, 0.004, 0.007, 0.218)
  }
  // Service strip at the wall, accessible from both tills.
  b.box(0xbcb9b2, 0, 0.527, -1.471, 4.943, 0.935, 0.27)
  b.box(white, 0, 1.019, -1.448, 4.952, 0.057, 0.334)
  for (let j = 0; j < 2; j++) {
    const u = -1.872 + 0.738 * j
    b.box(black, u, 1.252, -1.426, 0.681, 0.404, 0.322)
    g.box(0x545554, u - 0.072, 1.254, -1.257, 0.489, 0.303, 0.027, enamel)
    f.box(white, u + 0.224, 1.256, -1.249, 0.094, 0.284, 0.032)
    f.box(0x173f35, u + 0.224, 1.314, -1.231, 0.079, 0.067, 0.009)
    g.box(steel, u + 0.148, 1.245, -1.195, 0.025, 0.287, 0.045, metal)
  }
  // A bank of small, numbered cartons behind the two clerks.
  for (let j = 0; j < 3; j++) {
    const u = -0.21 + j * 1.034
    b.box(0x545459, u, 1.656, -1.496, 1.028, 1.204, 0.222)
    g.sign(prints.cartons, u, 1.669, -1.378, 1.003, 1.117)
    for (let k = 0; k < 8; k++) g.box(white, u, 1.112 + 0.157 * k, -1.358, 1.013, 0.018, 0.059)
  }
  for (const x of [-2.141, -1.704]) {
    footShade(f, white, [x, worktop, 0.04], 0.64, 0.85, satin)
    coffeeMachine(s, x, worktop, -0.057)
  }
  g.box(black, -1.338, 1.191, 0.024, 0.246, 0.425, 0.219)
  for (let j = 0; j < 3; j++) {
    g.box(0x5f5852, -1.338, 0.998 + j * 0.138, 0.087, 0.257, 0.014, 0.144)
    for (const side of [-0.055, 0.055])
      for (let k = 0; k < 4; k++)
        f.pot(white, -1.338 + side, 1.014 + j * 0.138 + 0.018 * k, 0.107, 0.051, 0.013, 1, satin, 9)
  }
  g.sign(prints.coffee, -1.889, 2.074, -1.242, 0.462, 0.65)
  warmer(s, -0.69)
  register(s, 0.329, 1)
  register(s, 1.764, 2)
}
