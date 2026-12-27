import { PlaneGeometry } from 'three'
import { type Store, metal, light, wood, vinyl, enamel, satin, print, fabric, tile } from './mesh.ts'
import { prototypeMesh, footShade } from './fixtures.ts'
import { frame, glazing, cabinet, spots, runner } from './windows.ts'
import { label, mall, tonic, herb, gift, feature } from './esolaArt.ts'

const dark = 0x221817,
  black = 0x201e24,
  gold = 0xe4b260,
  ivory = 0xfff3d6,
  steel = 0xbdbab3

function bottle(s: Store, x: number, y: number, z: number, i: number, scale = 1) {
  const { goods: g, small: f } = s
  const simple = g.mobile
  const angle = 0.128 * Math.sin(i * 46 + x * 22)
  const r = scale * 0.911,
    h = scale * 0.916
  g.add(prototypeMesh(simple ? 'SakeLow' : 'Sake'), 0x251719, [x, y, z], [r, h, r], enamel, [
    0,
    angle,
    0,
  ])
  g.add(
    prototypeMesh(simple ? 'WrapLow' : 'Wrap'),
    0xffffff,
    [x, y + 0.025 * h, z],
    [r, 1.087 * h, r],
    print,
    [0, angle, 0],
    herb(i % 4),
  )
  f.pot(0x211819, x, y + 0.339 * h, z, 0.018 * r, 0.042 * h, 1, metal)
  f.pot(gold, x, y + 0.321 * h, z, 0.019 * r, 0.006 * h, 1, metal)
}

export function salon(s: Store) {
  const { base: b, goods: g, small: f, width: w } = s
  const side = w / 2
  b.box(dark, 0, 1.624, -3.497, w, 3.417, 0.14, wood)
  b.box(0xf2c994, 0, 0.001, -1.761, w, 0.162, 3.52, vinyl)
  b.box(0xf4c688, 0, 3.246, -1.762, w, 0.162, 3.52)
  for (const d of [-1, 1]) {
    b.box(dark, d * (side - 0.061), 1.67, -1.747, 0.111, 3.39, 3.493, wood)
    b.box(0x66523f, d * (side - 0.192), 1.67, -0.067, 0.365, 3.39, 0.246, metal)
    g.box(gold, d * (side - 0.363), 1.68, 0.061, 0.019, 3.294, 0.023, metal)
  }
  glazing(s, 0, 0, w - 0.695, 3.294, 2, 0.098, 0x815e36, true)
  for (const z of [-0.67, -1.94, -2.78]) spots(s, 3.167, z, 4.368, 4)
  // The black tower is asymmetric. An open aisle on the left reveals
  // the lower, warmly lit wall cabinet behind the hanging name.
  const tower = 0.883
  b.box(0x20191a, tower, 1.575, -1.268, 1.625, 3.164, 0.377, wood)
  cabinet(s, tower, 0.082, -1.012, 1.796, 0.727, 0.774, 2, dark, gold)
  b.box(0x100e10, tower, 1.588, -1.017, 1.061, 1.459, 0.166)
  g.box(0x251f22, tower, 1.581, -0.895, 1.002, 1.391, 0.092)
  g.sign(tonic, tower, 1.581, -0.843, 0.961, 1.349, 0, 0, light)
  g.box(gold, tower, 2.39, -0.937, 1.66, 0.029, 0.31, metal)
  g.box(0xffb44f, tower, 2.785, -0.961, 1.624, 0.017, 0.173, light)
  for (let i = 0; i < 15; i++)
    bottle(s, tower + 0.105 * (i - 7), 2.406, -0.875, [0, 0, 1, 2, 3][Math.floor(i / 3)], 0.985)
  for (const u of [tower - 0.691, tower + 0.668]) {
    g.pot(gold, u, 0.93, -0.759, 0.088, 0.24, 1, metal)
    g.pot(0x381a22, u, 1.078, -0.759, 0.085, 0.054, 1, satin)
    f.pot(gold, u, 1.111, -0.759, 0.081, 0.014, 1, metal)
  }
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 1.472
    cabinet(s, x, 0.082, -3.128, 1.406, 0.611, 0.565, 2, 0x3d241e, gold)
    frame(b, x, 1.571, -3.176, 1.391, 1.718, 0.024, gold)
    for (let j = 0; j < 4; j++) {
      if (i === 0 && j < 3) continue
      const y = 0.742 + j * 0.417
      b.box(0x8a5428, x, y, -3.096, 1.343, 0.037, 0.505, wood)
      g.box(0xffcc67, x, y - 0.02, -2.928, 1.266, 0.023, 0.094, light)
      for (let k = 0; k < 8; k++) {
        const u = x + (k - 3.5) * 0.141
        if (j === 3 || (i === 1 && j % 2)) bottle(s, u, y + 0.019, -2.935, i * 5 + j + (k >> 2), 0.907)
        else {
          const height = 0.106 + 0.116 * ((j + k + 1) % 2)
          g.box(
            k % 4 === 3 ? 0x784329 : 0xffedcd,
            u,
            y + 0.019 + height / 2,
            -2.988,
            0.116,
            height,
            0.161,
          )
          f.box(gold, u, y + 0.061, -2.899, 0.107, 0.012, 0.01, metal)
        }
      }
    }
  }
  b.box(0x180e0d, -1.472, 1.346, -3.088, 1.239, 1.232, 0.106, metal)
  frame(g, -1.472, 1.346, -3.025, 1.224, 1.211, 0.023, gold)
  g.sign(feature(0), -1.472, 1.346, -3.016, 1.183, 1.168, 0, 0, light)
  cabinet(s, -1.793, 0.082, -1.593, 0.914, 0.737, 1.53, 1, dark, gold)
  for (let i = 0; i < 4; i++) {
    bottle(s, -1.981 + 0.122 * i, 0.822, -1.277, 4 + i)
    g.pot(ivory, -1.929 + 0.145 * i, 0.892, -0.985, 0.056, 0.141, 1, satin)
    f.pot(gold, -1.929 + 0.145 * i, 0.97, -0.985, 0.057, 0.019, 1, metal)
  }
  footShade(g, 0xf2c994, [-1.793, 0.082, -1.59], 1.276, 1.986, vinyl)
  // Three clear rows suspended under the soffit, just like the shop photo.
  b.box(0x5a331b, -0.404, 2.787, -0.323, 2.766, 0.641, 0.059, wood)
  frame(g, -0.404, 2.787, -0.286, 2.786, 0.677, 0.022, gold)
  g.sign(label(8), -0.404, 3.003, -0.279, 1.588, 0.141, 0, 0, light)
  b.sign(label(4), -0.404, 2.797, -0.278, 2.599, 0.344, 0, 0, light)
  g.sign(gift, -0.404, 2.571, -0.276, 1.192, 0.134)
  for (const d of [-1, 1]) g.pot(gold, -0.404 + 1.11 * d, 3.122, -0.313, 0.009, 0.173, 1, metal)
}

export function lobby(s: Store) {
  const { base: b, goods: g, small: f, width: w } = s
  const side = w / 2
  // Deep sightline to a transverse escalator. This is a window onto
  // the shared lobby only, not a new connection into the concourse.
  b.box(0x8d8880, 0, 0.004, -3.246, w, 0.144, 6.543, vinyl)
  // Leave the full balustrade run open to the upper level. The return
  // behind the soffit is in shade, with a concealed strip on the back wall.
  b.box(0xf2e5c9, 0, 3.213, -2.32, w, 0.209, 4.654)
  b.box(0x766c60, 0, 5.55, -5.538, w, 0.18, 1.96)
  b.box(0x776c60, 0, 4.354, -4.62, w, 2.33, 0.076)
  b.box(0x7b756f, 0, 4.427, -6.457, w, 2.27, 0.126, tile)
  b.box(0xc6bca9, 0, 3.326, -6.373, w, 0.075, 0.082, metal)
  g.box(0xffcea5, 0, 3.383, -6.342, w - 0.36, 0.026, 0.027, light)
  b.box(0x948d82, 0, 1.643, -6.457, w, 3.322, 0.126, tile)
  for (const a of [-1, 1]) {
    b.box(0xe1d5c4, a * (side - 0.059), 1.647, -3.244, 0.118, 3.365, 6.508, tile)
    b.box(0x93877b, a * (side - 0.059), 4.43, -5.538, 0.118, 2.28, 1.96, tile)
    const x = a * (side - 0.375)
    b.box(black, x, 1.378, -0.056, 0.749, 2.822, 0.278, metal)
    g.box(0x443b37, x, 1.35, 0.099, 0.644, 2.123, 0.043, metal)
    g.sign(mall, x, 1.373, 0.128, 0.595, 1.833)
    b.box(0xbcb4a2, a * 2.281, 1.536, -2.551, 0.418, 3.158, 0.468, metal)
    g.box(0xffedc4, a * 2.281, 1.61, -2.308, 0.222, 2.469, 0.019, light)
    for (let i = 0; i < 4; i++) {
      const u = a * (0.624 + 1.169 * (i % 2)),
        z = -1.173 - 2.445 * (i >> 1)
      b.box(0xfff1d1, u, 3.088, z, 0.062, 0.043, 1.858, light)
    }
  }
  const clear = w - 1.498
  b.box(black, 0, 3.014, 0.016, w, 0.694, 0.188, metal)
  b.sign([360, 0, 304, 100], 0, 3.004, 0.121, 1.734, 0.571, 0, 0, light)
  b.box(steel, 0, 2.637, -0.003, clear, 0.157, 0.179, metal)
  b.box(0x211f22, 0, 2.553, 0.057, 0.214, 0.071, 0.073)
  g.oval(0x4d605f, 0, 2.555, 0.105, 0.068, 0.022, 0.02)
  runner(s, 0, 0.076, -0.772, 3.388, 1.234)
  for (let i = 0; i < 4; i++) {
    const inner = i === 1 || i === 2
    const x = ((i - 1.5) * clear) / 4,
      z = inner ? 0.014 : -0.074
    s.pane(x, 1.315, z, clear / 4, 2.47)
    for (const a of [-1, 1]) {
      g.box(steel, x + a * (clear / 8 - 0.015), 1.323, z, 0.029, 2.473, 0.047, metal)
      b.box(steel, x, 1.32 + a * 1.193, z, clear / 4, 0.102, 0.062, metal)
    }
    g.box(0xccc6b6, x, 1.119, z + 0.022, clear / 4 - 0.049, 0.047, 0.009)
    if (inner) {
      // Only the two sliding leaves have a white vinyl mark.
      g.sign([360, 0, 304, 100], x, 1.431, z + 0.018, 0.36, 0.118)
      f.box(0x2b354b, x, 1.077, z + 0.033, 0.202, 0.075, 0.011)
      for (const a of [-1, 1])
        f.box(
          ivory,
          x + Math.sign(x) * 0.056,
          1.077 + a * 0.011,
          z + 0.04,
          0.035,
          0.006,
          0.004,
          0,
          0,
          0,
          -a * Math.sign(x) * 0.53,
        )
    }
  }
  b.box(steel, 0, 0.061, 0, clear, 0.063, 0.238, metal)
  for (const z of [-0.073, 0.07]) g.box(0x36343b, 0, 0.094, z, clear, 0.007, 0.016)
  // The plan shows the escalator running across the view. Its landing
  // stays behind the vestibule mat, clear of the opening itself.
  const tread = 0.263,
    rise = 0.163
  for (let i = 0; i < 17; i++) {
    const x = 2.123 - i * tread,
      y = 0.121 + rise * i
    b.box(0x484648, x, y / 2, -5.535, tread + 0.002, y, 1.273, metal)
    g.box(0xdeb446, x + tread / 2 - 0.016, y, -5.527, 0.032, 0.018, 1.197)
  }
  const bottom = 2.25,
    run = tread * 17,
    gain = rise * 17,
    rail = 0.867
  const glass = new PlaneGeometry(run, rail - 0.05)
  const corners = glass.getAttribute('position')
  for (let j = 0; j < corners.count; j++)
    corners.setY(j, corners.getY(j) - (corners.getX(j) * rise) / tread)
  for (const z of [-4.862, -6.214]) {
    const low = 0.084
    for (const [h, r, color] of [
      [0, 0.074, steel],
      [0.09, 0.016, black],
      [rail, 0.045, black],
    ]) {
      b.rod(color, [bottom, low + h, z], [bottom - run, low + gain + h, z], r, metal, 10)
    }
    s.panes.add(glass, 0xffffff, [bottom - run / 2, low + (gain + rail) / 2, z], [1, 1, 1], 1)
    for (let i = 0; i <= 6; i++) {
      const x = bottom - (i * run) / 6,
        y = low + (i * gain) / 6
      g.rod(steel, [x, y, z], [x, y + rail, z], 0.018, metal)
    }
    // A rounded handrail return and stainless skirt distinguish the
    // inclined belt from the fixed stair next to the arcade.
    for (let i = 0; i < 7; i++) {
      const at = (t: number): [number, number, number] => [
        bottom + 0.193 * Math.sin(t),
        low + rail - 0.192 + 0.192 * Math.cos(t),
        z,
      ]
      b.rod(black, at((i * Math.PI) / 7), at(((i + 1) * Math.PI) / 7), 0.044, 0, 8)
    }
    b.box(steel, 2.261, 0.338, z, 0.186, 0.525, 0.132, metal)
    g.box(0x303036, 2.313, 0.536, z, 0.105, 0.163, 0.146, metal)
    g.box(0x5dff86, 2.313, 0.55, z + 0.079, 0.057, 0.041, 0.016, light)
  }
  b.box(0x464345, 0, 2.824, -3.419, 3.54, 0.46, 0.184, metal)
  b.sign(label(9), 0, 2.822, -3.318, 2.573, 0.291)
  for (const d of [-1, 1]) g.pot(steel, d * 1.366, 3.051, -3.459, 0.015, 0.317, 1, metal)
}
