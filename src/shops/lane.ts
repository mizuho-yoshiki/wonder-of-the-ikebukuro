import * as T from 'three'
import { Store, metal, light, wood, tile } from './mesh.ts'
import { plaque, bill, lantern } from '../fixtures.ts'
export const laneNames = ['charcoal', 'records', 'noodles'] as const
const red = 0xaf2919,
  charcoal = 0x262325,
  brass = 0xbc955b,
  oak = 0x8a5026,
  cream = 0xffedcb,
  steel = 0xa8a5a1
// Three small tenancies share a service wall and have independent interiors.
export function lane(s: Store, i: number) {
  const b = s.base,
    f = s.goods,
    t = s.small
  const h = s.width / 2,
    coffee = i === 1,
    skewers = i === 0
  const paint = [red, 0x214940, 0xe6bd72][i],
    frame = coffee ? 0x563829 : charcoal
  const box = b.box.bind(b),
    glow = 0xffc16f
  box(0x40352b, 0, 0.012, -2.02, s.width, 0.149, 4.32, tile)
  box(0x352721, 0, 3, -1.87, s.width, 0.22, 4.64, wood)
  box(coffee ? oak : 0xd8c1a0, 0, 1.52, -4.16, s.width, 3.26, 0.215, coffee ? wood : tile)
  for (const r of [-1, 1]) {
    box(frame, r * (h - 0.076), 1.7, -1.96, 0.162, 3.67, 4.27, wood)
    box(frame, r * (h - 0.1), 1.44, 0.16, 0.186, 2.98, 0.36, metal)
  }
  box(frame, 0, 0.058, 0.02, s.width, 0.104, 0.17)
  box(paint, 0, 3.268, 0.093, s.width, 1.09, 0.533)
  box(frame, 0, 3.764, 0.328, s.width, 0.139, 0.758, metal)
  b.sign(plaque(8 + i), 0, 3.279, 0.37, 3.94, 0.904)
  const awning = coffee ? 0x245d52 : skewers ? 0x852018 : 0x262120
  for (let k = 0; k < 16; k++)
    box(
      k % 2 || !coffee ? awning : cream,
      ((k - 7.5) * s.width) / 16,
      2.694,
      0.495,
      s.width / 16 + 0.002,
      0.097,
      0.91,
      0,
      0,
      0.229,
    )
  box(awning, 0, 2.548, 0.91, s.width, 0.169, 0.073)
  box(glow, 0, 2.573, 0.477, s.width - 0.1, 0.063, 0.083, light)
  for (let j = 0; j < 5; j++) {
    const x = (j - 2) * 1.185
    const finish = j === 1 ? s.leaf(1.13) : undefined
    s.pane(x, 1.575, 0.048, 1.13, 2.082)

    box(frame, x, 1.04, 0.12, 1.16, 0.082, 0.104)
    if (j !== 1) box(coffee ? 0x543420 : 0x904325, x, 0.56, 0.093, 1.137, 0.699, 0.15, wood)
    if (j === 1) {
      box(brass, x - 0.419, 1.22, 0.201, 0.048, 0.55, 0.097, metal)
      box(frame, x, 0.287, 0.093, 1.137, 0.417, 0.15, wood)
      b.sign(plaque(8 + i), x, 1.58, 0.16, 0.58, 0.157)
    } else if (!coffee)
      for (let n = -3; n <= 3; n++) box(oak, x + n * 0.145, 0.574, 0.192, 0.061, 0.668, 0.068, wood)
    finish?.()
    box(frame, x - 0.579, 1.52, 0.072, 0.064, 2.56, 0.14, wood)
  }
  box(oak, 0.41, 1.026, -2.044, 4.76, 0.158, 0.703, wood)
  box(0x573220, 0.42, 0.543, -2.1, 4.69, 0.92, 0.57, wood)
  box(0xff9a46, 0.42, 0.87, -1.793, 4.61, 0.049, 0.041, light)
  for (let j = -1; j <= 2; j++) {
    const x = j * 1.012 + 0.19
    f.pot(charcoal, x, 0.123, -1.14, 0.25, 0.091)
    f.pot(steel, x, 0.362, -1.14, 0.044, 0.469, 1, metal)
    f.pot(coffee ? 0x375043 : red, x, 0.655, -1.14, 0.29, 0.143, 1, 0, 14)
    if (coffee) {
      f.box(oak, x, 0.91, -0.89, 0.54, 0.303, 0.079, wood)
      f.box(oak, x, 0.79, -0.89, 0.099, 0.36, 0.079)
    }
    f.rod(charcoal, [x, 2.904, -1.996], [x, 2.336, -1.996], 0.012)
    f.pot(coffee ? brass : charcoal, x, 2.274, -1.996, 0.227, 0.19, 0.35, metal)
    f.pot(glow, x, 2.172, -1.996, 0.16, 0.031, 1, light)
    t.pot(cream, x, 1.179, -1.903, coffee ? 0.078 : 0.163, 0.148, coffee ? 0.925 : 0.54)
    t.pot(skewers ? 0xba6127 : 0x5a3216, x, 1.253, -1.903, coffee ? 0.067 : 0.135, 0.009)
    if (!coffee)
      for (let k = 0; k < 2; k++)
        t.rod(
          0xd3a667,
          [x + 0.12, 1.268, -2.02 + k * 0.019],
          [x - 0.12, 1.268, -1.814 + k * 0.019],
          0.006,
        )
    f.pot(brass, x + 0.306, 1.232, -2.051, 0.062, 0.251, 0.91, metal)
    for (let k = 0; k < 6; k++) {
      const ox = x + 0.301 + (s.random() - 0.5) * 0.081
      t.rod(
        0xe8cd97,
        [ox, 1.31, -2.042],
        [ox + (s.random() - 0.5) * 0.14, 1.461 + s.random() * 0.069, -2.051],
        0.007,
      )
    }
  }
  for (let j = 0; j < 3; j++) {
    const y = 1.24 + j * 0.593
    box(oak, 0, y, -3.877, 5.71, 0.084, 0.417, wood)
    box(0xffbf68, 0, y - 0.062, -3.71, 5.58, 0.054, 0.061, light)
    for (let n = -8; n <= 8; n++) {
      const x = n * 0.306
      if (coffee && j > 0) {
        if (n % 3) continue
        const turn = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI / 2)
        for (const [r, color, z] of [
          [0.25, charcoal, -3.85],
          [0.083, n % 2 ? red : cream, -3.829],
          [0.021, charcoal, -3.807],
        ]) {
          t.add(new T.CylinderGeometry(1, 1, 1, 18), color, [x, y + 0.297, z], [r, 0.023, r], 0, turn)
        }
      } else if (skewers || coffee) {
        const color = [0x474824, 0x273f31, 0x804428, 0x244150][(n + 10 + j) % 4]
        f.pot(color, x, y + 0.209, -3.83, 0.095, 0.324, 0.946)
        f.pot(color, x, y + 0.4, -3.83, 0.043, 0.16)
        t.pot(n % 2 ? 0xf7dbab : 0xcdae69, x, y + 0.206, -3.83, 0.098, 0.129)
      } else {
        f.pot(n % 2 ? 0xc3c9cf : cream, x, y + 0.181, -3.83, 0.13, 0.264, 0.62)
        for (let a = -1; a <= 1; a++)
          t.pot(charcoal, x, y + 0.185 + a * 0.054, -3.83, 0.113 + a * 0.011, 0.019)
      }
    }
  }
  if (!coffee) {
    for (let k = 0; k < 6; k++) {
      const x = -2.41 + k * 0.916,
        y = 2.142 + 0.057 * Math.sin(14 * k)
      if (!skewers) {
        box(k % 2 ? 0x242a37 : 0x333644, x, y - 0.05, 0.261, 0.886, 0.619, 0.026)
        b.sign(lantern(4), x, y - 0.05, 0.284, 0.263, 0.514)
        continue
      }
      f.rod(charcoal, [x, y, 0.53], [x, 2.66, 0.53], 0.014)
      f.oval(0xff5821, x, y, 0.52, 0.197, 0.304, 0.197, 0, 0, light, true)
      for (const sign of [-1, 1]) f.pot(charcoal, x, y + sign * 0.267, 0.52, 0.123, 0.058)
      for (let j = -4; j <= 4; j++)
        t.pot(0xc8361c, x, y + j * 0.051, 0.52, 0.198 * Math.sqrt(1 - (j / 5.9) ** 2), 0.009)
      f.sign(lantern(k % 4), x, y, 0.712, 0.176, 0.327)
    }
  }
  const x = h - 0.694
  if (coffee) {
    box(0x422e21, x, 0.635, 0.554, 0.119, 1.19, 0.773, wood)
    for (const r of [-1, 1])
      b.sign(bill(6), x + r * 0.067, 0.644, 0.554, 0.704, 1.029, (r * Math.PI) / 2)
    f.pot(0x986543, x - 0.67, 0.313, 0.53, 0.241, 0.574, 0.8)
    for (let a = 0; a < 18; a++)
      f.oval(
        a % 2 ? 0x558041 : 0x34572d,
        x - 0.67 + Math.sin(a) * 0.211,
        0.684 + s.random() * 0.38,
        0.53 + Math.cos(a) * 0.211,
        0.066,
        0.315,
        0.135,
        a * 0.61,
        a * 3,
      )
    s.obstacle(x - 0.28, 0.56, 1.02, 0.82)
  } else if (skewers) {
    for (let j = 0; j < 3; j++) {
      f.box(0x9e331c, x, 0.226 + j * 0.324, 0.597, 0.731, 0.319, 0.495)
      f.box(0xf78e3f, x, 0.354 + j * 0.324, 0.597, 0.762, 0.043, 0.527)
      f.sign(plaque(8), x, 0.209 + j * 0.324, 0.854, 0.425, 0.104)
    }
    for (let j = -2; j <= 2; j++) f.pot(0x3b4923, x + j * 0.128, 1.035, 0.634, 0.057, 0.331, 0.63)
    s.obstacle(x, 0.57, 0.78, 0.53)
  } else {
    box(0xd3cdc1, x, 0.956, 0.516, 0.871, 1.836, 0.557, metal)
    box(0x342e2a, x, 1.329, 0.805, 0.794, 0.913, 0.07)
    for (let j = 0; j < 5; j++)
      for (let k = -2; k <= 2; k++)
        f.box(
          [0xffecd0, 0xffcd70, 0xff7d43][(j + k + 3) % 3],
          x + k * 0.147,
          1.001 + j * 0.157,
          0.849,
          0.124,
          0.107,
          0.021,
          light,
        )
    box(charcoal, x, 0.654, 0.807, 0.632, 0.091, 0.092)
    s.obstacle(x, 0.529, 0.914, 0.632)
  }
  b.sign(bill(5 + i), -h + 0.413, 1.401, 0.22, 0.535, 0.81)
}
