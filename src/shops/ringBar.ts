import { CylinderGeometry } from 'three'
import { type Store, enamel, light, metal, wood, satin, polished } from './mesh.ts'
import { bottle, footShade, prototypeMesh as part } from './fixtures.ts'
import { cabinet } from './windows.ts'
import { coffeeBoard, deskSign, cupSeal, snackSign, roast, filling, scoopLabel } from './parkArt.ts'
import { brewer, grinder, cups, plates, paperStack, kettle } from './crockery.ts'

const steel = 0xaea597,
  dark = 0x211f24,
  copper = 0xb87549,
  oak = 0xb67948,
  white = 0xf7edda
const ledge = 1.154

// Four dispensers on a wooden stand. Food, glass and metal have different
// profiles; the scoops end over a recessed tray rather than on the till.
const contents = new CylinderGeometry(1, 1, 1, 16, 1, true)
function bulk(s: Store) {
  const { base: b, goods: g, small: f } = s
  b.box(oak, 0, ledge + 0.455, -0.189, 1.12, 0.911, 0.055, wood)
  b.box(0x85532c, 0, ledge + 0.23, 0, 1.13, 0.05, 0.378, wood)
  b.box(dark, 0, ledge + 0.014, 0.032, 1.04, 0.029, 0.25, metal)
  for (let j = 0; j < 4; j++) {
    const x = (j - 1.5) * 0.269
    const tone = [0x89532b, 0xb8894f, 0xddb37a, 0x8c5125][j]
    g.pot(steel, x, ledge + 0.354, 0, 0.064, 0.183, 1.75, metal)
    g.pot(dark, x, ledge + 0.444, 0, 0.115, 0.023, 1, metal)
    s.panes.pot(white, x, ledge + 0.663, 0, 0.104, 0.41, 1, 1, 14)
    g.rod(dark, [x, ledge + 0.674, 0.092], [x, ledge + 0.674, 0.113], 0.061, 0, 16)
    f.sign(scoopLabel(j), x, ledge + 0.675, 0.115, 0.084, 0.076)
    const h = [0.057, 0.187, 0.261, 0.35][j]
    g.add(
      contents,
      0xffffff,
      [x, ledge + 0.456 + h * 0.5, 0],
      [0.101, h, 0.101],
      0,
      [0, Math.PI, 0],
      filling(j),
    )
    g.pot(tone, x, ledge + 0.454 + h, 0, 0.099, 0.006, 1, 0, 16)
    g.pot(steel, x, ledge + 0.87, 0, 0.112, 0.023, 1, metal)
    g.rod(steel, [x, ledge + 0.31, 0.049], [x, ledge + 0.31, 0.127], 0.019, metal)
    for (let i = 0; i < 3; i++) {
      const t = i * 1.047 + j
      f.rod(
        steel,
        [x - 0.059 * Math.cos(t), ledge + 0.31 - 0.059 * Math.sin(t), 0.132],
        [x + 0.059 * Math.cos(t), ledge + 0.31 + 0.059 * Math.sin(t), 0.132],
        0.01,
        metal,
      )
    }
    for (let i = 0; i < (s.world.mobile ? 11 : 21); i++) {
      const phi = i * 2.4
      const r = 0.082 * Math.sqrt((i + 1) / (s.world.mobile ? 11 : 21))
      f.oval(
        i % 3 ? [0xdfb67a, 0x773120, 0xf4c574, 0x9d522b][j] : 0xf7c588,
        x + r * Math.cos(phi),
        ledge + 0.459 + h + 0.009 * Math.sin(i),
        r * Math.sin(phi),
        0.019,
        j === 2 ? 0.007 : 0.014,
        j === 2 ? 0.02 : 0.012,
        i,
      )
    }
    f.pot(0xbf925c, x, ledge + 0.093, 0.05, 0.054, 0.125, 1.29)
    f.pot(0xddbd92, x, ledge + 0.156, 0.05, 0.06, 0.006)
  }
  paperStack(s, -0.66, ledge, 0.087, 12, 0xc78d50)
  paperStack(s, -0.789, ledge, 0.107, 9, 0xbc803b)
  b.box(steel, -0.731, ledge + 0.251, -0.11, 0.027, 0.499, 0.027, metal)
  b.box(dark, -0.731, ledge + 0.576, -0.094, 0.278, 0.422, 0.021)
  b.sign(snackSign, -0.731, ledge + 0.576, -0.081, 0.269, 0.412)
}

// The case is a drinks cooler with two clear ends. Leave the outer pane
// unobstructed. Cups and folded papers belong on the pick-up shelf above.
function pickUp(s: Store) {
  const { base: b, goods: g, small: f } = s
  const center = 2.067,
    width = 1.529
  const bottom = ledge + 0.052
  b.box(dark, center, ledge + 0.026, -1.844, width, 0.052, 0.571, metal)
  b.box(dark, center, ledge + 0.472, -1.844, width, 0.042, 0.571, metal)
  for (const sign of [-1, 1]) {
    const x = center + sign * (width / 2 - 0.019)
    for (const z of [-2.108, -1.579]) {
      b.box(dark, x, ledge + 0.254, z, 0.034, 0.42, 0.034, metal)
    }
    s.casePane(x, ledge + 0.25, -1.844, 0.512, 0.407, (sign * Math.PI) / 2)
  }
  b.box(0x363538, center, ledge + 0.252, -2.099, width - 0.066, 0.416, 0.025, metal)
  b.box(0xfff6d6, center, ledge + 0.435, -1.641, width - 0.073, 0.027, 0.044, light)
  s.casePane(center, ledge + 0.252, -1.588, width - 0.069, 0.416)
  const set = [11, 11, 6, 6, 6, 7, 7, 10, 10, 11, 6, 7, 7]
  for (const [i, item] of set.entries()) {
    const x = center + (i - 6) * 0.108
    const scale = i === 0 || i === 1 || i === 9 ? 1.39 : 1.145
    bottle(g, item, [x, bottom, -1.71 + 0.018 * Math.sin(i)], scale, 0.231 * Math.sin(26 * i))
    if (!s.world.mobile && i % 5 !== 1) bottle(f, item, [x, bottom, -1.91], scale, 0.55, true)
  }
  for (const side of [-1, 1]) {
    const x = center + side * 0.724
    b.box(0x252122, x, ledge + 0.661, -1.813, 0.03, 0.363, 0.027, metal)
    b.box(0x252122, x, ledge + 0.831, -1.841, 0.032, 0.043, 0.459, metal)
  }
  b.box(dark, center, ledge + 0.848, -1.828, 1.59, 0.036, 0.464, metal)
  b.box(0xffeed1, center, ledge + 0.821, -1.659, 1.54, 0.018, 0.041, light)
  for (const [i, n] of [7, 5, 8].entries())
    plates(s, center - 0.531 + i * 0.252, ledge + 0.494, -1.777, n, 0x224a70)
  for (const u of [0.28, 0.413, 0.551]) cups(g, center + u, ledge + 0.494, -1.799, u > 0.48 ? 2 : 3)
  for (let j = 0; j < 6; j++) {
    const x = center - 0.651 + j * 0.106
    bottle(g, [6, 7, 7, 11, 10, 6][j], [x, ledge + 0.867, -1.773], 1.16, 0.137 * Math.cos(j), true)
  }
  for (let j = 0; j < 2; j++) {
    const x = center + 0.279 + j * 0.268
    g.box(oak, x, ledge + 0.939, -1.794, 0.254, 0.145, 0.221, wood)
    for (let i = 0; i < 5; i++) {
      const a = (i - 2) * 0.079
      f.box(
        i % 2 ? 0xffeed5 : 0xd9c3ac,
        x + a,
        ledge + 1.037 + 0.03 * Math.sin(j + i),
        -1.86 + 0.043 * i,
        0.133,
        0.206,
        0.009,
        0,
        -0.21 * i,
        0.07,
        -a * 2.5,
      )
    }
  }
  b.box(dark, 3.099, 1.297, -1.594, 0.42, 0.101, 0.046, metal)
  b.sign(deskSign(1), 3.099, 1.297, -1.568, 0.406, 0.081)
  b.box(steel, 3.099, 1.225, -1.611, 0.029, 0.146, 0.031, metal)
}
function tap(s: Store, x: number, z: number) {
  const g = s.goods,
    f = s.small
  g.pot(copper, x, ledge + 0.225, z, 0.046, 0.45, 0.81, polished)
  g.pot(copper, x, ledge + 0.031, z, 0.086, 0.062, 0.6, polished)
  g.rod(copper, [x - 0.196, ledge + 0.366, z], [x + 0.196, ledge + 0.366, z], 0.038, polished, 10)
  g.oval(copper, x, ledge + 0.46, z, 0.051, 0.057, 0.051, 0, 0, polished, true)
  for (const y of [0.063, 0.306, 0.411]) g.pot(0xe69a57, x, ledge + y, z, 0.056, 0.014, 1, polished, 12)
  for (const u of [x - 0.133, x + 0.133]) {
    f.rod(steel, [u, ledge + 0.369, z], [u, ledge + 0.358, z - 0.121], 0.018, polished)
    f.pot(steel, u, ledge + 0.333, z - 0.12, 0.017, 0.09, 0.88, polished)
    f.rod(dark, [u, ledge + 0.365, z - 0.121], [u, ledge + 0.504, z - 0.163], 0.016, satin)
    f.rod(copper, [u, ledge + 0.358, z + 0.034], [u, ledge + 0.358, z + 0.05], 0.056, polished, 14)
    f.sign(cupSeal, u, ledge + 0.358, z + 0.052, 0.079, 0.079)
  }
}

export function ringBar(s: Store) {
  const { base: b, goods: g, small: f } = s
  // Counter front is 1.41 m behind the glazing. The 1.18 m staff aisle
  // and its north return are continuous with the existing departure path.
  b.box(0x553222, -0.051, 0.66, -1.938, 6.982, 0.903, 0.813, wood)
  for (let i = 0; i < 16; i++) {
    const x = (i - 7.5) * 0.435 - 0.051
    b.box(i % 3 ? 0x955636 : 0xa96641, x, 0.692, -1.508, 0.427, 0.789, 0.046, wood)
    for (let j = -2; j <= 2; j++) {
      const off = j * 0.083
      f.box(
        i % 2 ? 0x925336 : 0xbd7c4a,
        x + (i % 2 ? off : 0),
        0.697 + (i % 2 ? 0 : off * 1.71),
        -1.484,
        0.001 + (i % 2 ? 0.003 : 0.391),
        i % 2 ? 0.766 : 0.005,
        0.006,
        wood,
      )
    }
  }
  b.box(0xffb15b, -0.05, 1.073, -1.47, 6.977, 0.029, 0.038, light)
  b.box(0x30252a, -0.05, ledge - 0.032, -1.907, 7.071, 0.064, 0.994, satin)
  b.box(0x86704d, -0.05, ledge - 0.048, -1.406, 7.067, 0.008, 0.012, metal)
  cabinet(s, 0, 0.212, -4.384, 7.27, 0.927, 0.947, 10, 0x76503a, steel)
  b.box(0x362e31, 0, 1.978, -4.836, 7.82, 3.54, 0.128)
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 2.224 - 0.094
    b.box(dark, x, 2.582, -2.081, 2.223, 0.572, 0.119)
    b.sign(coffeeBoard(i), x, 2.582, -2.018, 2.196, 0.553)
    b.box(0xffd793, x, 2.285, -2.102, 2.187, 0.027, 0.05, light)
  }
  for (const [i, h] of [1.72, 2.148].entries()) {
    b.box(0x805239, 0, h, -4.473, 7.194, 0.044, 0.58, wood)
    b.box(0xffcc80, 0, h - 0.027, -4.244, 7.136, 0.012, 0.028, light)
    for (let j = 0; j < 23; j++) {
      const u = -3.343 + 0.302 * j
      if (!i && (Math.abs(u) < 1.45 || j < 5)) continue
      if (i === 1 && [4, 13, 19].includes(j)) continue
      if (j % 6 === 0 || j % 6 === 1) {
        const tone = j % 4 ? 0x9b8e6b : 0x3d5850
        g.pot(tone, u, h + 0.172, -4.337, 0.104, 0.298, 1, satin)
        g.pot(steel, u, h + 0.321, -4.337, 0.108, 0.018, 1, metal)
        f.sign(roast, u, h + 0.173, -4.226, 0.128, 0.076)
      } else if (j % 6 === 2) {
        for (let k = -1; k <= 1; k++) cups(f, u + 0.105 * k, h + 0.022, -4.32, 2)
      } else {
        if (!i || j === 10) {
          plates(s, u, h + 0.022, -4.341, 5 + (j % 5), j % 3 ? white : 0x1a5381)
        } else if (j % 4 === 1) {
          kettle(s, u, h + 0.022, -4.336, 1.2, steel, 0.26)
        } else {
          for (const flip of [-1, 1]) {
            const px = u + flip * 0.063,
              y = h + 0.022,
              height = 0.16 + 0.024 * ((j + flip) % 4)
            const tone = flip === -1 ? 0xc4a171 : 0x3a645c
            g.box(tone, px, y + height / 2, -4.331, 0.118, height, 0.079)
            g.box(tone, px, y + height + 0.021, -4.346, 0.118, 0.058, 0.032, 0, 0, -0.513)
            f.box(0xdebd7c, px, y + height + 0.052, -4.358, 0.118, 0.013, 0.016)
            f.sign(roast, px, y + height * 0.59, -4.288, 0.092, 0.056)
          }
        }
      }
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = -3.14 + i * 0.41
    plates(s, x, 1.14, -4.292, 4 + i, 0xa6c6c5)
    cups(f, x + 0.054, 1.14, -4.087, 3)
    cups(f, x - 0.064, 1.14, -4.091, 2)
  }
  kettle(s, -1.791, 1.14, -4.193, 1.28, steel, 0.29)
  brewer(s, -0.719, 1.14, -4.23, 0x303a37)
  grinder(s, 0.061, 1.14, -4.23, 0x60412e)
  for (const u of [0.441, 0.774, 1.084]) {
    g.box(steel, u, 1.369, -4.299, 0.286, 0.459, 0.49, metal)
    f.box(dark, u, 1.402, -4.051, 0.254, 0.321, 0.013)
    f.box(0xdfcb98, u, 1.527, -4.037, 0.072, 0.025, 0.02, light)
  }
  // The customer sees the till display, not the work side of the espresso
  // pump. Nest the spare cups. Do not set food out on unoccupied tables.
  s.fixture(-1.542, -1.919, Math.PI, () => brewer(s, 0, ledge, 0, 0x243e3b))
  grinder(s, -2.115, ledge, -1.814, 0x2a2b2e, 0.8)
  for (let i = 0; i < 3; i++) paperStack(s, -0.96 + 0.122 * i, ledge, -1.753, 12 - i * 3)
  tap(s, 0.674, -1.773)
  b.box(dark, -0.124, ledge + 0.185, -1.796, 0.404, 0.247, 0.059, satin, 0, -0.1)
  b.box(dark, -0.124, ledge + 0.076, -1.812, 0.104, 0.156, 0.046, metal)
  f.box(0x193338, -0.124, ledge + 0.186, -1.761, 0.366, 0.207, 0.009, 0, 0, -0.1)
  f.sign(deskSign(0), -0.124, ledge + 0.189, -1.751, 0.311, 0.064, 0, -0.1)
  g.box(0x74492d, 0.296, ledge + 0.014, -1.62, 0.313, 0.027, 0.226, wood)
  f.box(0x987558, 0.296, ledge + 0.029, -1.62, 0.286, 0.005, 0.201, wood)
  for (const [x, w] of [
    [-1.55, 0.911],
    [-2.115, 0.387],
    [-0.124, 0.479],
    [0.674, 0.35],
    [1.14, 0.287],
  ]) {
    footShade(f, 0x30252a, [x, ledge, -1.858], w, 0.664, satin)
  }
  g.box(oak, 1.046, ledge + 0.084, -1.66, 0.347, 0.168, 0.211, wood)
  for (let j = 0; j < 22; j++) {
    const x = 0.923 + j * 0.011
    f.rod(
      j % 3 ? 0xf6e6c5 : white,
      [x, ledge + 0.156, -1.69],
      [x + (j - 11) * 0.004, ledge + 0.267 + 0.03 * Math.cos(j * 31), -1.658],
      0.007,
    )
  }
  s.fixture(-2.886, -1.795, 0, () => bulk(s))
  pickUp(s)
  for (const x of [-3.441, -1.21, 1.021, 3.266]) {
    b.box(dark, x, 2.66, -1.616, 0.036, 0.893, 0.041, metal)
    b.box(dark, x, 2.99, -1.92, 0.035, 0.043, 0.736, metal)
    b.pot(dark, x, 2.777, -1.612, 0.064, 0.189, 1, metal)
    b.pot(0xfff1c4, x, 2.681, -1.612, 0.055, 0.011, 1, light)
  }
  b.box(dark, -0.089, 2.232, -1.617, 6.757, 0.033, 0.044, metal)
  b.box(steel, -0.089, 2.246, -1.61, 6.762, 0.006, 0.045, metal)
}
