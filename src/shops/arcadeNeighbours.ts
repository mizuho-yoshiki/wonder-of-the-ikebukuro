import type { World } from '../world.ts'
import { cellarAwning } from '../shopRoofs.ts'
import { arcadeFloor, bearing, front, span, local } from '../nishiike.ts'
import { type Store, metal, light, wood, tile, satin, backlit, vinyl } from './mesh.ts'
import { plate, plazaArt } from './plazaArt.ts'
import { displayPower, frame, glazing, runner, showWindow, spots, windowAt } from './windows.ts'

const steel = 0xbfc3c7,
  stone = 0xc6c8ca,
  black = 0x201f25,
  slate = 0x383b40
const half = span / 2

// Evening service ends the next day. Local time wraps at midnight, but
// the same fade curve spans the entire night (including the first hours).
export function cellarLight(minute: number) {
  const m = minute < 6 * 60 ? minute + 24 * 60 : minute
  return 0.16 + 0.84 * displayPower(m, 17 * 60, 27 * 60)
}

// The arcade stays in its own carve-out (-5.4..2.9). Use the two remaining
// spans of the surveyed frontage, plus its short folded return. The ground
// floor sits on the same plinth as the playable shop.
function shell(s: Store, depth: number, lintel: number, soffit = depth) {
  const b = s.base,
    w = s.width
  b.box(0x756d67, 0, -0.082, -depth / 2 + 0.03, w, 0.25, depth + 0.06, vinyl)
  b.box(0x373437, 0, 1.53, -depth, w, 3.44, 0.15)
  for (const x of [-1, 1]) {
    b.box(slate, x * (w / 2 - 0.077), 1.45, -depth * 0.5, 0.154, 3.24, depth, metal)
    b.box(steel, x * (w / 2 - 0.078), 1.448, 0.03, 0.16, 3.026, 0.076, metal)
  }
  b.box(stone, 0, (4.1 + lintel) / 2, -0.114, w, 4.1 - lintel, 0.283, metal)
  b.box(0xa39e96, 0, lintel + 0.051, -soffit / 2, w, 0.12, soffit)
  b.box(0x424349, 0, lintel + 0.016, 0.033, w, 0.041, 0.072, metal)
  for (let y = lintel + 0.317; y < 4; y += 0.56) b.box(0x9a9b9d, 0, y, 0.031, w, 0.018, 0.016, metal)
}

// The clinic's photographed route points to the *left* of Taito. Glass
// slider, stairs and separate ceramic-school lightbox on a dark pier.
function firstEntrance(s: Store) {
  const { base: b, goods: g, small: f } = s
  // The stair rises past the ceiling of the adjoining lift lobby.
  // Only bridge the first five risers, then leave the stairwell open.
  const across = 1.931
  shell(s, 4.55, 3.07, across)
  for (const [left, right] of [
    [-s.width / 2, 0.114],
    [1.452, s.width / 2],
  ]) {
    b.box(0xa39e96, (left + right) / 2, 3.121, -(across + 4.55) / 2, right - left, 0.12, 4.55 - across)
  }
  b.box(0x544f4b, 0.784, 4.697, -3.297, 1.46, 0.14, 2.832)
  for (const x of [0.057, 1.518]) b.box(0x696160, x, 3.835, -3.26, 0.118, 1.612, 2.655)
  b.box(0x5f5a58, 0.773, 3.86, -4.257, 1.458, 1.73, 0.142)
  b.box(0x615c5b, 0.781, 3.869, -1.986, 1.462, 1.623, 0.121)
  const post = 0x33343b
  // The bank face turns down the side street behind its blade sign.
  // Stop at the window line. There is no evidence for a bank lobby here.
  b.box(post, -0.344, 1.51, -2.136, 0.924, 3.18, 4.54, metal)
  b.box(0x20212a, -0.344, 0.108, 0.153, 0.922, 0.187, 0.043)
  b.box(post, 2.64, 1.49, -2.09, 0.48, 3.22, 4.39, metal)
  b.box(0x958c7e, 1.268, 1.72, -4.26, 2.28, 3.04, 0.15, tile)
  b.box(0xd0cbbe, -1.781, 1.51, -2.25, 2.11, 3.1, 0.162)
  // The photographed blue blade sign belongs to the side return. A
  // clipped poster and a small directory are visible through this recess.
  b.box(0x41444a, -1.823, 1.493, -2.126, 2.084, 2.94, 0.105, metal)
  b.box(0x222937, -1.81, 1.5, -2.059, 1.953, 2.835, 0.046)
  b.box(0xcbd3d4, -1.816, 1.636, -1.891, 1.706, 1.269, 0.088)
  b.sign(plate.offer, -2.227, 1.635, -1.843, 0.783, 1.021)
  b.box(0x1a3755, -1.403, 1.967, -1.834, 0.612, 0.157, 0.037, metal)
  for (let j = 0; j < 6; j++) {
    const width = 0.578 - ((j + 1) % 3) * 0.079
    g.box(j === 1 ? 0x3d72a6 : 0x626974, -1.689 + width / 2, 1.777 - 0.116 * j, -1.835, width, 0.023, 0.026)
  }
  glazing(s, -1.807, -1.658, 2.011, 2.977, 2, 0.148, 0x58585e)
  b.box(steel, -1.812, 0.878, -1.619, 2.052, 0.039, 0.08, metal)
  s.fixture(-0.822, -0.849, -Math.PI / 2, () => {
    b.box(0x868587, 0, 1.554, -0.013, 1.491, 2.982, 0.047, metal)
    b.box(0x262731, 0, 1.5, 0.032, 1.397, 2.04, 0.057)
    b.sign(plate.bank, 0, 2.723, 0.063, 1.402, 0.207, 0, 0, backlit)
    frame(g, 0, 1.509, 0.078, 1.311, 1.946, 0.044, steel)
    g.sign(plate.offer, 0, 1.528, 0.082, 1.14, 1.468)
  })
  spots(s, 3.056, -0.637, 1.913, 2, -1.819)
  // Stainless low guard at the inner edge of the setback
  const rail = -0.302
  for (const x of [-2.567, -1.811, -1.05]) {
    g.pot(steel, x, 0.395, rail, 0.029, 0.71, 1, metal)
    f.pot(slate, x, 0.064, rail, 0.067, 0.04, 1, metal)
  }
  g.rod(steel, [-2.582, 0.748, rail], [-1.03, 0.748, rail], 0.029, metal, 10)
  // One continuous flight on the left of the lift approach. The lower
  // nosing, rail posts and rail all derive from the same pitch.
  const pitch = 0.272,
    rise = 0.168
  for (let i = 0; i < 13; i++) {
    const z = -0.747 - i * pitch,
      y = 0.076 + (i + 1) * rise
    b.box(0x979596, 0.766, y / 2, z, 1.293, y, pitch, vinyl)
    g.box(0x514f4c, 0.769, y - 0.015, z + pitch / 2 + 0.001, 1.286, 0.027, 0.012, metal)
    if (i % 2 === 0) g.rod(steel, [1.41, y - 0.139, z], [1.41, y + 0.794, z], 0.019, metal, 8)
  }
  b.rod(steel, [1.41, 0.975, -0.644], [1.41, 3.075, -4.044], 0.03, metal, 9)
  b.box(0x504f50, 1.396, 1.62, -3.69, 0.074, 3.24, 1.018)
  b.box(0x272731, 1.916, 1.232, -3.26, 1.027, 2.464, 0.136)
  for (const x of [1.691, 2.143]) b.box(0x817a75, x, 1.143, -3.178, 0.442, 2.184, 0.064, metal)
  g.box(0xf3b063, 1.925, 2.336, -3.185, 0.055, 0.044, 0.027, light)
  g.box(0x272523, 2.392, 1.238, -2.724, 0.045, 0.372, 0.087, metal)
  f.rod(steel, [2.391, 1.217, -2.724], [2.35, 1.217, -2.724], 0.028, metal, 8)
  b.box(0xb3aba0, 1.934, 0.064, -1.842, 0.983, 0.02, 2.691)
  for (const z of [-0.883, -1.532]) {
    b.box(0x635d5a, 1.202, 3.051, z, 0.807, 0.046, 0.58, metal)
    for (let i = -1; i <= 1; i++) b.box(0xfff4d6, 1.202 + i * 0.24, 3.025, z, 0.178, 0.023, 0.516, light)
  }
  b.box(0xaaa39d, 1.264, 0.057, -0.246, 2.293, 0.026, 0.643, vinyl)
  glazing(s, 1.24, -0.378, 2.299, 3.035, 2, 0.076, steel)
  b.box(steel, 1.24, 2.332, -0.364, 2.287, 0.1, 0.109, metal)
  b.box(0x373433, 1.24, 2.337, -0.3, 0.053, 0.054, 0.032)
  b.sign(plate.lobby, 1.175, 2.677, -0.355, 1.646, 0.238, 0, 0, backlit)
  for (const x of [1.132, 1.346]) {
    g.rod(steel, [x, 0.87, -0.308], [x, 1.272, -0.308], 0.019, metal, 8)
    for (const y of [0.88, 1.264]) g.rod(steel, [x, y, -0.309], [x, y, -0.4], 0.016, metal)
  }
  // The box projects beyond the building footprint at eye level.
  const sign = { x: -0.303, z: 0.214, width: 0.624, thickness: 0.239 }
  s.obstacle(sign.x, sign.z, sign.width + 0.018, sign.thickness + 0.016)
  b.box(slate, sign.x, 2.172, sign.z, sign.width, 1.397, sign.thickness, metal)
  b.sign(plate.ceramic, sign.x, 2.172, sign.z + sign.thickness / 2 + 0.006, 0.577, 1.343, 0, 0, backlit)
  for (const d of [-1, 1])
    b.sign(
      plate.ceramic,
      sign.x + d * (sign.width / 2 + 0.006),
      2.17,
      sign.z,
      0.205,
      1.338,
      (d * Math.PI) / 2,
    )
  b.sign(plate.clinic, -0.306, 0.875, 0.141, 0.482, 1.094)
  // Paired fire connection and the small red identification strip
  g.box(0x8f8782, 2.603, 0.713, 0.124, 0.346, 0.173, 0.103, metal)
  g.box(0xb51c27, 2.603, 0.873, 0.13, 0.316, 0.071, 0.044)
  for (const x of [2.521, 2.68]) {
    g.rod(steel, [x, 0.701, 0.161], [x, 0.701, 0.236], 0.058, metal, 10)
    f.rod(0x605b52, [x, 0.701, 0.237], [x, 0.701, 0.252], 0.042, metal, 8)
  }
}

// At street level beyond the X-STATION fascia the visible spaces are
// entrances. The bar is downstairs (B1/B2) in the adjoining 三仲ビル.
function nextDoor(s: Store) {
  const { base: b, goods: g, small: f } = s
  shell(s, 3.93, 2.871)
  const cream = 0xdcd3be
  // Transom and a stone-lined passage to the lifts. Keep the first
  // projecting arcade pier and canopy separate from this recessed frame.
  b.box(0x26252b, -3.651, 1.435, -1.986, 0.832, 3.041, 4.116, metal)
  b.box(0x797270, -1.542, 1.51, -3.495, 3.42, 3.1, 0.123, tile)
  for (let i = 0; i < 2; i++) {
    const x = -2.31 + 1.48 * i
    b.box(0x343032, x, 1.259, -3.337, 1.266, 2.432, 0.244)
    for (const a of [-1, 1]) {
      b.box(a < 0 ? 0xa3a2a2 : 0x959698, x + a * 0.268, 1.184, -3.227, 0.53, 2.262, 0.098, metal)
      g.box(0xc5b9af, x + a * 0.569, 1.169, -3.163, 0.046, 2.282, 0.087, metal)
    }
    b.box(0x191b1d, x, 2.322, -3.199, 0.304, 0.105, 0.044, metal)
    g.box(0xff6717, x, 2.326, -3.175, 0.013, 0.045, 0.01, light)
  }
  b.box(0x42404b, -1.573, 1.15, -3.286, 0.103, 0.573, 0.184, metal)
  for (let i = 0; i < 2; i++)
    f.rod(steel, [-1.57, 1.14 - 0.126 * i, -3.194], [-1.57, 1.14 - 0.126 * i, -3.174], 0.029, metal, 10)
  spots(s, 2.852, -1.312, 2.697, 3, -1.52)
  spots(s, 2.852, -2.902, 2.73, 2, -1.52)
  runner(s, -1.54, 0.044, -0.711, 2.946, 1.019)
  glazing(s, -1.549, -0.17, 3.309, 2.858, 4, 0.062, 0x6d6a6a)
  b.box(0x514a43, -1.53, 2.331, -0.139, 3.316, 0.123, 0.136, metal)
  b.box(0x16141b, -1.54, 2.598, -0.147, 3.266, 0.405, 0.134)
  b.sign(plate.floor, -1.529, 2.6, -0.073, 2.085, 0.336, 0, 0, backlit)
  for (const a of [-1, 1]) {
    const u = -1.549 + a * 0.141
    g.rod(steel, [u, 0.96, -0.105], [u, 1.296, -0.105], 0.022, metal, 8)
    for (const v of [0.982, 1.276]) g.rod(steel, [u, v, -0.106], [u, v, -0.216], 0.017, metal)
    g.box(0xddd6cb, -1.549 + 0.823 * a, 1.152, -0.185, 1.601, 0.048, 0.013)
  }
  b.box(cream, 0.83, 1.414, -1.854, 1.411, 3.08, 3.928, tile)
  b.box(0x41403e, 0.809, 0.139, 0.114, 1.409, 0.238, 0.043, metal)
  b.box(0x565051, 0.792, 1.485, 0.127, 1.178, 1.793, 0.097, metal)
  b.box(0x282b31, 0.792, 1.48, 0.18, 1.108, 1.716, 0.042)
  s.obstacle(0.792, 0.112, 1.446, 0.238)
  b.sign(plate.street, 0.79, 1.485, 0.208, 1.032, 1.555, 0, 0, backlit)
  frame(g, 0.792, 1.484, 0.209, 1.088, 1.67, 0.016, steel)
  // The charcoal canopy has a grid of individual bulbs on the soffit.
  // Under it the entrance turns left down the flight. No ground-floor tables.
  const x0 = cellarAwning.center - (half + 2.9) / 2
  b.box(0x252024, x0, 2.59, -cellarAwning.setback, cellarAwning.width, 0.423, cellarAwning.depth, metal)
  b.sign(plate.wine, x0, 2.597, 0.722, 1.862, 0.356, 0, 0, backlit)
  b.box(0x533d29, x0, 2.36, -0.027, 1.944, 0.055, 1.36, metal)
  for (let i = -3; i <= 3; i++) {
    const x = x0 + i * 0.261
    b.box(0xc0803f, x, 2.32, -0.021, 0.095, 0.039, 1.263, metal)
    for (let j = 0; j < 5; j++) {
      const z = 0.511 - j * 0.27
      g.pot(0xb79771, x, 2.307, z, 0.052, 0.044, 1, metal)
      b.oval(0xffdc98, x, 2.271, z, 0.041, 0.053, 0.041, 0, 0, light, true)
    }
  }
  b.box(black, 3.717, 1.458, -1.796, 0.702, 3.043, 3.906, metal)
  b.sign(plate.cellar, 3.701, 1.979, 0.165, 0.571, 0.93, 0, 0, backlit)
  // The open A-board sits tight to the pier, beyond the stair opening.
  // The illuminated wall strip above already carries the vertical name.
  s.obstacle(3.56, 0.411, 0.463, 0.434)
  for (const x of [3.438, 3.653, 3.864]) {
    g.box(0x392e2f, x, 0.715, 0.162, 0.192, 1.371, 0.01, wood)
  }
  b.sign(plate.grape, 3.7, 0.952, 0.171, 0.555, 0.811, 0, 0, backlit)
  frame(g, 3.7, 0.952, 0.175, 0.6, 0.866, 0.023, 0x8e7759)
  b.box(0x49403b, 2.449, 1.354, -1.649, 1.838, 3.027, 0.14)
  for (let i = 0; i < 7; i++) {
    const y = 0.882 + i * 0.245
    b.box(0x8b7d72 + (i % 3) * 0x040403, x0, y, -1.545, 1.801, 0.236, 0.087)
    for (const u of [-0.812, 0.57])
      g.rod(0x504947, [x0 + u, y + 0.062, -1.5], [x0 + u, y + 0.062, -1.494], 0.014, metal)
  }
  for (let i = 0; i < 14; i++)
    b.box(i % 2 ? 0x5c3824 : 0x664329, 1.594 + i * 0.133, 0.428, -1.53, 0.131, 0.871, 0.1, wood)
  b.box(0x48382f, x0, 0.846, -1.463, 1.782, 0.048, 0.086, wood)
  // Inlaid bottle and stemmed glass on the concrete wall
  const line = (u: number, v: number, p: number, q: number) =>
    b.rod(0xffead0, [x0 + u, v, -1.446], [x0 + p, q, -1.446], 0.012, light, 7)
  for (const side of [-1, 1]) {
    const u = -0.126 + side * 0.109
    line(u, 1.354, u, 1.746)
    line(u, 1.746, -0.126 + side * 0.044, 1.848)
    line(-0.126 + side * 0.044, 1.848, -0.126 + side * 0.044, 2)
    line(0.139 + side * 0.104, 1.703, 0.139 + side * 0.076, 1.533)
    line(0.139 + side * 0.076, 1.533, 0.139, 1.476)
  }
  line(-0.235, 1.354, -0.017, 1.354)
  line(-0.17, 2, -0.082, 2)
  line(0.035, 1.703, 0.243, 1.703)
  line(0.139, 1.476, 0.139, 1.354)
  line(0.062, 1.354, 0.218, 1.354)
  b.sign(plate.wine, x0, 1.129, -1.43, 0.882, 0.161, 0, 0, backlit)
  // Street datum hides the lower treads. Model only the raised landing,
  // reveal and descending handrail which are visible from the pavement.
  b.box(0x786d62, 2.797, 0.105, -0.681, 1.131, 0.156, 1.457)
  b.box(0x3a2d26, 2.214, 0.103, -0.705, 0.075, 0.147, 1.411)
  b.box(0x211a1a, 1.865, 0.012, -0.698, 0.619, 0.024, 1.44)
  for (const z of [-1.361, -0.098]) {
    g.rod(0xab8561, [1.576, 0.522, z], [2.821, 1.022, z], 0.029, metal, 9)
    for (let i = 0; i < 3; i++) {
      const x = 1.643 + i * 0.568
      g.rod(0x4d3e36, [x, [0.046, 0.167, 0.183][i], z], [x, 0.556 + i * 0.229, z], 0.021, metal, 8)
    }
  }
  b.box(black, 1.559, 1.268, 0.021, 0.165, 2.494, 0.257, metal)
  // A square wine-coloured blade above the grid, angled down to the pavement.
  b.box(0x343339, 3.481, 3.466, 0.091, 1.061, 1.076, 0.252, metal)
  b.box(0x372f32, 3.481, 3.466, 0.258, 1.049, 1.042, 0.238, metal, 0, 0.167)
  b.box(0x6d242e, 3.481, 3.445, 0.38, 0.981, 0.989, 0.026, satin, 0, 0.167)
  b.sign(plate.upstairs, 3.481, 3.442, 0.401, 0.949, 0.459, 0, 0.167, backlit)
  g.box(0xffdcad, 3.481, 2.939, 0.193, 0.797, 0.022, 0.02, light)
  // Follow the short folded PLATEAU edge over to the Bell Building.
  const [x1, z1] = local(53.53, -61),
    width = Math.hypot(x1 - half, z1)
  const angle = Math.atan2(-z1, x1 - half)
  // Keep the collision on the same folded face as the projecting frame.
  const panel = { x: 0.04, width: 0.994, front: 0.254 }
  const board = front(
    (x1 + half) / 2 + panel.x * Math.cos(angle) + (panel.front / 2) * Math.sin(angle),
    z1 / 2 - panel.x * Math.sin(angle) + (panel.front / 2) * Math.cos(angle),
  )
  s.world.box(...board, panel.width + 0.008, panel.front + 0.008, bearing + angle)
  s.fixture((x1 + half) / 2 - (half + 2.9) / 2, z1 / 2, angle, () => {
    b.box(0x646369, 0, 1.429, 0.053, width, 3.21, 0.107, metal)
    b.box(0x24242b, panel.x, 1.623, 0.146, panel.width, 2.691, 0.128)
    b.sign(plate.guide, panel.x, 1.637, 0.215, 0.862, 2.531, 0, 0, backlit)
    frame(g, panel.x, 1.628, 0.225, 0.931, 2.618, 0.03, steel)
    for (let i = 1; i < 6; i++)
      g.box(0x575358, panel.x, 0.408 + i * 0.406, panel.front - 0.022, 0.882, 0.033, 0.044, metal)
    for (const side of [-1, 1]) b.box(0xa8a8a2, side * 0.628, 1.593, 0.106, 0.052, 3.23, 0.044, metal)
  })
  // The PLATEAU footprints leave a narrow service joint, about 0.50 m
  // across. Close the view into the unmodelled rear behind both piers.
  const joint = { x: 53.287, z: -60.855, width: 0.521 }
  const [end, depth] = local(joint.x, joint.z)
  s.fixture(end - (half + 2.9) / 2, depth, Math.PI - bearing, () => {
    b.box(0x292931, 0, 1.943, 0, joint.width, 4.162, 0.112, metal)
    for (let i = 0; i < 6; i++) g.box(0x414045, (i - 2.5) * 0.075, 1.823, 0.069, 0.029, 3.585, 0.056, metal)
    b.box(0x242429, 0, 0.113, 0.073, 0.503, 0.222, 0.052, metal)
  })
  s.world.box(joint.x, joint.z - 0.033, joint.width, 0.178)
}
export function arcadeNeighbours(w: World) {
  const tex = plazaArt(w)
  const station = windowAt(w, front((-half - 5.4) / 2, 0), bearing, half - 5.4, arcadeFloor)
  firstEntrance(station)
  showWindow(station, 'bank', tex, (m) => 0.21 + 0.79 * displayPower(m, 450, 1320), '第一西池ビル / 駅側')
  const park = windowAt(w, front((2.9 + half) / 2, 0), bearing, half - 2.9, arcadeFloor)
  nextDoor(park)
  showWindow(park, 'cellar', tex, cellarLight, '三仲ビル / 公園側')
}
