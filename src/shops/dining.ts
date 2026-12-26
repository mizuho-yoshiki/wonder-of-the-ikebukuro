import { type Store, enamel, metal, satin, wood } from './mesh.ts'
import { footShade } from './fixtures.ts'
import { board } from './signs.ts'

const oak = 0x995b32,
  cedar = 0xe5ae66,
  ink = 0x29242a,
  dark = 0x49241b,
  white = 0xfcebd7

// Only service items belong on an unoccupied place. Keep them against
// the wall or at the back of the counter, leaving room for the guest.
function sticks(s: Store, x: number, y: number, z: number) {
  const { goods: g, small: f } = s
  g.pot(ink, x, y + 0.062, z, 0.047, 0.124, 1.1, enamel)
  f.pot(0xb04e22, x, y + 0.115, z, 0.052, 0.006, 1, satin)
  f.pot(0x160f0c, x, y + 0.125, z, 0.044, 0.003, 1)
  for (let j = 0; j < 14; j++) {
    const a = j * 2.4
    const radius = 0.01 * Math.sqrt(j)
    const dx = Math.sin(a) * radius,
      dz = Math.cos(a) * radius
    f.rod(
      j % 3 ? 0xf1ce91 : 0xd8ab74,
      [x + dx, y + 0.123, z + dz],
      [x + dx * 1.55, y + 0.23 + 0.016 * Math.cos(j * 5), z + dz * 1.55],
      0.0043,
      wood,
      4,
    )
  }
}

export function condiments(s: Store, x: number, y: number, z: number, ground: number) {
  const { goods: g, small: f } = s
  footShade(f, ground, [x, y, z], 0.365, 0.19, wood)
  g.box(dark, x, y + 0.008, z, 0.31, 0.016, 0.132, wood)
  for (const side of [-1, 1]) {
    f.box(ink, x, y + 0.018, z + side * 0.064, 0.311, 0.028, 0.006)
    f.box(ink, x + side * 0.152, y + 0.018, z, 0.006, 0.028, 0.127)
  }
  sticks(s, x - 0.089, y + 0.016, z)
  // Soy dispenser with a short offset spout, seven-spice shaker and toothpicks.
  const u = x + 0.012
  g.pot(0x361912, u, y + 0.066, z, 0.038, 0.1, 0.77, enamel)
  f.pot(0x9f1a0c, u, y + 0.128, z, 0.033, 0.026, 0.7, satin)
  f.box(0xad2111, u - 0.011, y + 0.125, z, 0.083, 0.014, 0.021, satin)
  const v = x + 0.091
  g.pot(0xb33111, v, y + 0.057, z + 0.012, 0.025, 0.082, 1, enamel)
  f.pot(0xb7aba3, v, y + 0.101, z + 0.012, 0.026, 0.012, 0.9, metal)
  for (let i = 0; i < 5; i++)
    f.pot(
      ink,
      v + 0.012 * Math.cos(i * 1.257),
      y + 0.1075,
      z + 0.012 + 0.012 * Math.sin(i * 1.257),
      0.002,
      0.001,
      1,
      0,
      4,
    )
  f.pot(white, v + 0.028, y + 0.042, z - 0.031, 0.018, 0.052, 1, enamel)
  for (let j = 0; j < 8; j++)
    f.pot(
      0xd8ae74,
      v + 0.028 + 0.011 * Math.cos(j * 0.79),
      y + 0.076,
      z - 0.031 + 0.011 * Math.sin(j * 0.79),
      0.002,
      0.019 + 0.003 * Math.sin(j),
      1,
      wood,
      4,
    )
}

function cleanDishes(s: Store, x: number, y: number, z: number, count: number) {
  footShade(s.small, oak, [x, y, z], 0.224, 0.2, wood)
  for (let j = 0; j < count; j++) {
    const cy = y + 0.016 * j
    s.goods.pot(white, x, cy + 0.014, z, 0.061, 0.028, 1.39, enamel)
    s.small.pot(0x274767, x, cy + 0.026, z, 0.084, 0.003, 1, enamel)
    if (j === count - 1) s.small.pot(0xe6d6bc, x, cy + 0.028, z, 0.076, 0.002, 1, enamel)
  }
}

export function pubTable(s: Store, x: number, y: number, z: number) {
  const { goods: g, small: f } = s
  const side = Math.sign(x)
  const end = x + side * 0.562
  condiments(s, end, y, z - 0.238, oak)
  // A menu folder and spare copies sit in the groove of a freestanding holder.
  const u = x + side * 0.262,
    d = z - 0.271
  footShade(f, oak, [u, y, d], 0.292, 0.15, wood)
  g.box(dark, u, y + 0.017, d, 0.238, 0.034, 0.096, wood)
  for (let i = 0; i < 3; i++) {
    const h = 0.263 + i * 0.024
    g.box(
      i === 2 ? dark : 0xf8dfb1,
      u,
      y + 0.029 + h * 0.5,
      d + 0.027 - 0.021 * i,
      0.214,
      h,
      0.014,
      0,
      0,
      -0.043,
    )
  }
  f.sign(board(0), u, y + 0.164, d + 0.036, 0.194, 0.244, 0, -0.043)
  f.box(0x71271b, u - 0.104, y + 0.165, d + 0.037, 0.009, 0.271, 0.012, 0, 0, -0.043)
  cleanDishes(s, end, y, z - 0.017, side > 0 ? 4 : 3)
  g.box(0x4d2919, x, y - 0.062, z + 0.374, 1.512, 0.032, 0.016, wood)
  for (const k of [-1, 1]) f.box(0x62391f, x, y + 0.0007, z + k * 0.131, 1.49, 0.001, 0.0027, wood)
}

export function pubCounter(s: Store, x: number, y: number, z: number, i: number) {
  if (i % 2) condiments(s, x - 0.067, y, z - 0.359, cedar)
  if (i === -2 || i === 2) {
    // Wrapped napkins held vertically between two short timber sides.
    s.goods.box(0xf7edd9, x, y + 0.073, z - 0.362, 0.159, 0.136, 0.047)
    for (const side of [-1, 1])
      s.goods.box(dark, x, y + 0.041, z - 0.362 + side * 0.028, 0.172, 0.082, 0.009, wood)
    for (let j = 0; j < 5; j++)
      s.small.box(
        white,
        x,
        y + 0.141 + 0.004 * Math.cos(j * 3),
        z - 0.378 + j * 0.008,
        0.156,
        0.006,
        0.004,
      )
  }
}

export function noodleBar(s: Store, x: number, y: number, z: number, i: number) {
  if (i % 2 === 0) return
  const { goods: g, small: f } = s
  // Refillable iced water pitcher, nested clean tumblers. No bowls waiting at empty seats.
  const u = x + 0.129,
    d = z - 0.169
  footShade(f, cedar, [u, y, d], 0.246, 0.214, wood)
  g.pot(0x66858b, u, y + 0.126, d, 0.093, 0.252, 0.886, satin)
  g.pot(ink, u, y + 0.262, d, 0.088, 0.032, 1, satin)
  f.box(ink, u - 0.07, y + 0.269, d, 0.084, 0.019, 0.061, satin)
  f.box(0x58686e, u + 0.128, y + 0.164, d, 0.019, 0.159, 0.033, satin)
  for (const off of [0.089, 0.237]) f.box(0x58686e, u + 0.107, y + off, d, 0.06, 0.018, 0.033, satin)
  for (let j = 0; j < 4; j++)
    g.pot(0xc1d1d0, x - 0.071, y + 0.053 + 0.019 * j, d, 0.042, 0.106, 0.78, enamel)
}
