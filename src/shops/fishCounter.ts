import { type Store, light, metal, wood, menuInk, stainless } from './mesh.ts'
import { dish } from './diningArt.ts'
import { paperSlips, placard, noren } from './serviceware.ts'
import { prototypeMesh as part } from './fixtures.ts'
const iron = 0x242021,
  oak = 0x9b5729,
  copper = 0xb27036,
  steel = 0xbcb8a9,
  brass = 0xcb9748

// Stand the grilled fish in small wire cradles. The y coordinate is
// measured to the bottom crust; the raised iron uses the same profile.
function bream(s: Store, x: number, y: number, z: number, size: number, tone: number, mould = false) {
  const { goods: g, small: f } = s
  s.fixture(x, z, 0, () => {
    g.add(part('Taiyaki'), tone, [0, y, 0], [size, size, size], mould ? metal : 0)
    const line = mould ? 0x63594b : 0x984318,
      tip = mould ? 0x3e3730 : 0xffbc57
    f.oval(
      line,
      -0.058 * size,
      y + 0.053 * size,
      0.017 * size,
      0.008 * size,
      0.008 * size,
      0.003 * size,
      0,
      0,
      0,
      true,
    )
    f.oval(
      tip,
      -0.058 * size,
      y + 0.053 * size,
      0.019 * size,
      0.0042 * size,
      0.0042 * size,
      0.003 * size,
    )
    const points = [
      [-0.043, 0.074],
      [-0.036, 0.054],
      [-0.038, 0.029],
      [-0.052, 0.016],
    ]
    for (let j = 1; j < points.length; j++) {
      const [px, h] = points[j - 1],
        [a, b] = points[j]
      f.rod(
        line,
        [px * size, y + h * size, 0.017 * size],
        [a * size, y + b * size, 0.017 * size],
        0.002 * size,
      )
    }
    for (let j = 0; j < 4; j++) {
      const tipX = 0.065 + (j === 0 ? 0.011 : 0.005)
      f.rod(
        line,
        [0.048 * size, y + 0.044 * size, 0.008 * size],
        [tipX * size, y + (0.065 - j * 0.015) * size, 0.005 * size],
        0.0014 * size,
      )
    }
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < (r === 1 ? 4 : 3); i++) {
        const a = i * 0.016 - 0.023 + (r === 1 ? 0 : 0.005),
          p = y + (0.024 + 0.018 * r) * size
        const d = 0.0185 - 0.0034 * (r - 1) ** 2 - 0.0039 * Math.abs(a / 0.045)
        f.oval(
          tip,
          a * size,
          p,
          d * size,
          0.0081 * size,
          0.0081 * size,
          0.0046 * size,
          -0.236,
          0,
          0,
          true,
        )
      }
  })
}
export function fishShop(s: Store) {
  const { base: b, goods: g, small: f } = s
  // Street opening, griddle and counter. The iron handles point toward
  // the operator and stay clear of the path behind the hot plate.
  b.box(0x54291d, 0.737, 0.507, -0.775, 5.014, 0.875, 0.749, wood)
  b.box(steel, 0.737, 0.992, -0.783, 5.056, 0.073, 0.765, stainless)
  b.box(0x3a2a23, -0.519, 1.071, -0.713, 2.139, 0.079, 0.741, metal)
  for (let k = 0; k < 3; k++) {
    const x = -1.193 + k * 0.673
    b.box(iron, x, 1.151, -0.742, 0.621, 0.086, 0.548, metal)
    for (const a of [-1, 1]) {
      g.rod(steel, [x + 0.241 * a, 1.201, -0.467], [x + 0.298 * a, 1.201, -0.467], 0.029, stainless)
      g.box(0x504940, x + a * 0.144, 1.197, -0.748, 0.259, 0.016, 0.441, metal)
    }
    if (k === 1) {
      b.box(0x474342, x, 1.247, -0.751, 0.613, 0.082, 0.511, metal)
      g.box(iron, x, 1.301, -0.737, 0.362, 0.038, 0.151)
    } else {
      b.box(0x52483d, x, 1.419, -0.459, 0.623, 0.471, 0.074, metal)
      for (const side of [-1, 1]) {
        const u = x + side * 0.141
        for (let i = 0; i < 2; i++) bream(s, u, 1.247 + 0.197 * i, -0.427, 1.416, 0x292422, true)
      }
      for (let j = 0; j < 4; j++)
        g.add(
          part('Taiyaki'),
          j === 3 ? 0x95501d : 0xe8a54a,
          [x + (j % 2 === 0 ? -0.142 : 0.142), 1.222, -0.596 - (j >> 1) * 0.27],
          [1.313, 1.308, 1.21],
          0,
          [-Math.PI / 2, 0, 0],
        )
    }
    b.rod(steel, [x, 1.178, -0.943], [x, 1.172, -1.242], 0.018, metal)
    b.box(0x582914, x, 1.169, -1.326, 0.061, 0.062, 0.245, wood)
    g.box(brass, x, 1.169, -1.242, 0.063, 0.064, 0.026, metal)
    g.box(0xd38e3f, x, 1.166, -0.45, 0.269, 0.024, 0.038, light)
  }
  // Lidded pots for the batter and filling, ladles, stack of takeaway bags.
  for (const [x, tint] of [
    [0.671, steel],
    [0.988, copper],
  ]) {
    g.pot(tint, x, 1.152, -0.91, 0.134, 0.246, 1, stainless, 14)
    g.pot(0x453223, x, 1.276, -0.91, 0.127, 0.008, 1, 0, 14)
    f.rod(steel, [x, 1.263, -0.921], [x + 0.054, 1.474, -1.035], 0.008, metal)
    f.rod(iron, [x + 0.054, 1.474, -1.035], [x + 0.079, 1.546, -1.083], 0.013)
  }
  const cx = 2.236
  b.box(oak, cx, 1.063, -0.748, 1.911, 0.068, 0.691, wood)
  for (const q of [-1, 1]) {
    const a = cx + 0.919 * q
    b.box(brass, a, 1.338, -0.442, 0.037, 0.532, 0.051, metal)
    b.box(oak, a, 1.338, -1.006, 0.048, 0.532, 0.053, wood)
    s.casePane(a, 1.376, -0.743, 0.656, 0.522, (q * Math.PI) / 2)
  }
  b.box(oak, cx, 1.623, -0.742, 1.931, 0.062, 0.711, wood)
  g.box(0xffe199, cx, 1.578, -0.461, 1.812, 0.017, 0.038, light)
  s.casePane(cx, 1.341, -0.391, 1.824, 0.492)
  for (let j = 0; j < 4; j++) {
    const u = cx + (j - 1.5) * 0.443
    for (const r of [0, 1]) {
      const y = 1.111 + r * 0.183,
        z = -0.622 - r * 0.258
      if (r === 1) g.box(0x7a4a24, u, 1.191, z, 0.426, 0.188, 0.237, wood)
      g.box(0xd88a49, u, y, z, 0.424, 0.031, 0.212, wood)
      for (const k of [-1, 1]) {
        if (j === 2 && k === -1 && r === 1) continue
        const v = u + k * 0.101
        bream(s, v, y + 0.026, z, 1.113, [0xd78832, 0xc57724, 0xe19941, 0xc86e2d][(j + r) % 4])
        for (const m of [-1, 1])
          f.rod(
            brass,
            [v + m * 0.044, y + 0.017, z + 0.034],
            [v + m * 0.044, y + 0.052, z + 0.025],
            0.004,
            metal,
          )
        g.rod(brass, [v - 0.059, y + 0.026, z], [v + 0.045, y + 0.026, z], 0.012, metal, 7)
      }
    }
    g.box(iron, u, 1.147, -0.452, 0.394, 0.084, 0.033)
    g.sign(dish('taiyaki', j), u, 1.147, -0.434, 0.376, 0.061, 0, 0, menuInk)
  }
  b.box(oak, 0.346, 1.435, -3.146, 5.335, 2.744, 0.183, wood)
  for (let j = 0; j < 25; j++)
    b.box(0x522f1b, -2.149 + j * 0.212, 1.761, -3.031, 0.044, 1.984, 0.069, wood)
  b.box(0x683b25, 0.329, 0.506, -2.867, 5.274, 0.875, 0.402, wood)
  b.box(0xde9955, 0.329, 0.962, -2.862, 5.324, 0.051, 0.464, wood)
  for (let k = 0; k < 11; k++)
    g.box(0xf6dca4, -0.02, 1.001 + k * 0.027, -2.831, 0.412, 0.025, 0.26, 0, 0.08 * Math.cos(k * 1.6))
  for (const u of [-1.911, -1.532, 0.932]) g.pot(copper, u, 1.209, -2.839, 0.154, 0.438, 0.979, metal)
  b.box(0xf9dea1, 1.827, 1.833, -2.954, 1.991, 1.016, 0.074)
  bream(s, 1.877, 1.497, -2.915, 7.084, 0xb46126)
  placard(s, 'taiyaki', -1.707, 1.856, -2.954, 0.773)
  paperSlips(s, 'taiyaki', -0.464, 2.377, -2.942, 0.251, 0.844)
  for (const x of [-1.697, 3.109]) {
    b.rod(iron, [x, 2.74, 0.637], [x, 2.458, 0.637], 0.017)
    b.oval(0xffc577, x, 2.188, 0.637, 0.201, 0.285, 0.201, 0, 0, light, true)
    for (const sign of [-1, 1]) b.pot(iron, x, 2.188 + sign * 0.265, 0.637, 0.114, 0.076)
    for (let j = -4; j <= 4; j++)
      f.pot(
        oak,
        x,
        2.188 + 0.047 * j,
        0.637,
        0.203 * Math.sqrt(1 - ((j * 0.047) / 0.285) ** 2),
        0.006,
        1,
        0,
        18,
      )
  }
  noren(s, 'taiyaki', -2.726, 2.481, 1.209, 0.607, 0.623, 2.716)
}
