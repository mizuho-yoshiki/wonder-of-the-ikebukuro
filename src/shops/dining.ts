import * as T from 'three'
import { type Store, enamel, metal, satin, wood } from './mesh.ts'
import { footShade } from './fixtures.ts'
import { board } from './signs.ts'

const oak = 0x995b32,
  cedar = 0xe5ae66,
  ink = 0x29242a,
  dark = 0x49241b,
  white = 0xfcebd7

// Permanent service items sit against the wall or the back of the counter.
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

// One recently vacated place, during short gaps between seatings. The
// register and kitchen still follow the shop's regular 16:00–01:00 shift.
const departures = [17 * 60 + 28, 19 * 60 + 38, 21 * 60 + 9, 23 * 60 + 14]
const awaitingClearance = (minute: number) =>
  departures.some((at) => minute >= at && minute < at + 15)

export function lastGuest(s: Store, x: number, y: number, z: number) {
  s.scheduleDetail(awaitingClearance, () => usedPlaceSetting(s, x, y, z))
}

function usedPlaceSetting(s: Store, x: number, y: number, z: number) {
  const { small: g, panes } = s
  const glass = 0xc4d0c9,
    pearl = 0xfff6d8
  const u = x + 0.173,
    v = z - 0.056
  const sides = g.mobile ? 12 : 20
  // Thin, open glass shares the window's transparent pass. The rim,
  // traces of foam and warm highlights follow the tapered wall.
  panes.add(
    new T.CylinderGeometry(0.048, 0.052, 0.18, sides, 1, true),
    0xffffff,
    [u, y + 0.1, v],
    [1, 1, 1],
    1,
  )
  footShade(g, oak, [u, y, v], 0.175, 0.153, wood)
  g.pot(glass, u, y + 0.009, v, 0.053, 0.016, 0.98, enamel, sides)
  g.pot(0xd57b0a, u, y + 0.041, v, 0.049, 0.049, 0.984, enamel, sides)
  g.pot(0xffb02a, u, y + 0.066, v, 0.048, 0.005, 1, enamel, sides)
  const ring = (dy: number, r: number, tube: number, colour: number, arc = Math.PI * 2, yaw = 0) =>
    g.add(new T.TorusGeometry(r, tube, 5, sides, arc), colour, [u, y + dy, v], [1, 1, 1], enamel, [
      -Math.PI / 2,
      0,
      yaw,
    ])
  ring(0.069, 0.043, 0.005, pearl)
  ring(0.19, 0.048, 0.0036, glass)
  ring(0.143, 0.047, 0.0024, pearl, 1.61, 3.265)
  ring(0.132, 0.047, 0.0019, pearl, 0.637, 5.263)
  for (const [angle, span, low, top] of [
    [-1.53, 0.22, 0.014, 0.19],
    [-0.98, 0.074, 0.034, 0.178],
    [-0.82, 0.036, 0.052, 0.163],
    [0.86, 0.07, 0.075, 0.178],
    [1.32, 0.174, 0.016, 0.19],
  ]) {
    const bright = new T.CylinderGeometry(0.049, 0.053, top - low, 3, 1, true, angle, span)
    g.add(bright, 0xdce9df, [u, y + (low + top) / 2, v], [1, 1, 1], enamel)
  }
  for (let i = 0; i < 9; i++) {
    const a = i * 1.61,
      radius = i % 2 ? 0.038 : 0.031
    g.oval(
      pearl,
      u + Math.cos(a) * radius,
      y + 0.069,
      v + Math.sin(a) * radius,
      0.009,
      0.005,
      0.005,
    )
  }
  // Grip turned towards the vacant stool.
  const handle = [
    [0.048, 0.153],
    [0.082, 0.147],
    [0.091, 0.132],
    [0.088, 0.069],
    [0.08, 0.056],
    [0.05, 0.047],
  ]
  for (let i = 1; i < handle.length; i++) {
    const [a, b] = handle[i - 1],
      [c, d] = handle[i]
    g.rod(glass, [u + a, y + b, v + a * 0.17], [u + c, y + d, v + c * 0.17], 0.008, enamel, 7)
  }

  // A blue-rimmed ceramic dish, tare, two spent skewers and one last bite.
  const px = x - 0.059,
    pz = z + 0.016
  footShade(g, oak, [px, y, pz], 0.33, 0.294, wood)
  g.pot(white, px, y + 0.015, pz, 0.077, 0.028, 1.43, enamel, sides)
  g.pot(0x264863, px, y + 0.03, pz, 0.11, 0.004, 1, enamel, sides)
  g.pot(0xfff2da, px, y + 0.032, pz, 0.104, 0.002, 1, enamel, sides)
  g.oval(0x853819, px - 0.016, y + 0.034, pz + 0.021, 0.059, 0.002, 0.017, 0, 0.47, satin, true)
  g.oval(0x873414, px + 0.042, y + 0.034, pz - 0.017, 0.014, 0.002, 0.011)
  for (const [i, a] of [0.446, 0.275].entries()) {
    const d = pz + 0.042 * i - 0.021
    g.rod(
      0xd5994d,
      [px - 0.093, y + 0.036, d - 0.093 * a],
      [px + 0.121, y + 0.036, d + 0.121 * a],
      0.0034,
      wood,
    )
  }
  g.oval(0xb45c24, px - 0.037, y + 0.047, pz - 0.036, 0.021, 0.015, 0.019, 0.06, -0.28, satin, true)
  g.oval(0x693017, px - 0.032, y + 0.059, pz - 0.039, 0.013, 0.004, 0.009)
  for (const [dx, dz] of [
    [0.021, -0.052],
    [0.058, 0.009],
    [-0.043, 0.052],
  ])
    g.oval(0x768c2a, px + dx, y + 0.04, pz + dz, 0.015, 0.007, 0.006, 0, dz * 31, satin)
  // Unevenly laid chopsticks, a torn paper sleeve and a used oshibori.
  for (const [i, a] of [0.016, 0.039].entries())
    g.rod(
      0xe8bc70,
      [x - 0.137, y + 0.005, z + 0.188 + a],
      [x + 0.078, y + 0.005, z + 0.132 + 0.015 * i],
      0.0048,
      wood,
      6,
    )
  g.box(0xf1e6cb, x + 0.177, y + 0.003, z + 0.185, 0.139, 0.004, 0.035, 0, -0.32)
  g.box(0x943321, x + 0.213, y + 0.0055, z + 0.197, 0.024, 0.001, 0.031, 0, -0.32)
  footShade(g, oak, [x - 0.204, y, z + 0.158], 0.134, 0.115, wood)
  for (let i = 0; i < 3; i++)
    g.oval(
      i === 1 ? 0xe5d6be : 0xfef9eb,
      x - 0.204 + 0.011 * i,
      y + 0.01935,
      z + 0.136 + 0.021 * i,
      0.038,
      0.019,
      0.018,
      0.17,
      i * 0.27,
    )
}
