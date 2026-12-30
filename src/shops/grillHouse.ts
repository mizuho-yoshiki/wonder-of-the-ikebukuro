import { boards, lattice, sash } from './joinery.ts'
import * as T from 'three'
import { type Store, wood, metal, light, tile } from './mesh.ts'
import { bottle } from './fixtures.ts'
import { grill } from './laneCounters.ts'
import { noren, placard, paperSlips, stool } from './serviceware.ts'
import { condiments } from './dining.ts'
import { plates } from './crockery.ts'

const walnut = 0x552d1d,
  oak = 0xae6e38,
  coal = 0x282223,
  brass = 0xc39b4b
// Parcel 42817aa8. The two sides move to the right at 0.484 and
// 0.457 m per metre behind this frontage. Clip the deck at each side,
// including the underside, so that there is no spill into the next shop.
function casing(s: Store) {
  const b = s.base,
    half = s.width * 0.5
  const depth = 3.84
  const run = [0.484, 0.457]
  const shell = new T.BoxGeometry(s.width - 0.04, 1, depth)
  const p = shell.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    p.setX(i, x + run[x < 0 ? 0 : 1] * (depth * 0.5 - p.getZ(i)))
  }
  shell.computeVertexNormals()
  b.add(shell, 0x604533, [0, -0.027, -depth * 0.5], [1, 0.174, 1], tile)
  b.add(shell, 0x332117, [0, 2.76, -depth * 0.5], [1, 0.141, 1], wood)
  for (const sign of [-1, 1]) {
    const slope = run[sign < 0 ? 0 : 1]
    const length = Math.hypot(1, slope) * depth
    b.box(
      walnut,
      (half - 0.069) * sign + depth * 0.5 * slope,
      1.411,
      -depth * 0.5,
      0.111,
      2.722,
      length,
      wood,
      -Math.atan(slope),
    )
  }
  b.box(0x956340, 1.799, 1.353, -3.76, 3.855, 2.677, 0.114, wood)
  // The shallow lintel stops at the diagonal jambs on the rear face too.
  b.box(coal, 0.047, 2.556, -0.074, s.width - 0.118, 0.401, 0.201, wood)
}

export function parkGrill(s: Store) {
  const { base: b, goods: g, small: f } = s
  casing(s)
  // A cook faces the street through the left window. The back end of
  // the grill keeps the skewed wall clear, with the controls inside.
  b.box(0x6b4330, -1.05, 0.528, -0.449, 0.811, 0.932, 0.637, wood)
  s.fixture(-1.05, -0.469, Math.PI, () => {
    grill(s, 0, 0.995, 0, 4, true)
  })
  b.box(0x4f4843, -0.874, 2.154, -0.486, 1.118, 0.283, 0.772, metal)
  for (const side of [-1, 1]) {
    const x = -0.869 + side * 0.466
    g.box(0x25221d, x, 2.434, -0.424, 0.096, 0.322, 0.041, metal)
  }
  g.box(0xffc877, -0.883, 2.001, -0.398, 1.021, 0.032, 0.077, light)
  g.box(0x343333, -1.054, 1.086, -0.256, 0.643, 0.122, 0.026, metal)
  for (let k = 0; k < 9; k++) f.box(0xa29888, -1.299 + k * 0.062, 1.085, -0.241, 0.032, 0.078, 0.006, metal)
  // The timber wall turns with the lot line. A row of handwritten
  // slips sits beneath a brass reading light on that same bearing.
  const slope = 0.484
  s.fixture(-s.width * 0.5 + 0.172 + 1.872 * slope, -1.872, Math.PI * 0.5 - Math.atan(slope), () => {
    paperSlips(s, 'yakitori', 0, 1.89, 0.052, 0.216, 0.608)
    for (const a of [-0.33, 0.33]) g.rod(brass, [a, 2.035, -0.032], [a, 2.035, 0.134], 0.009, metal)
    g.rod(brass, [-0.46, 2.035, 0.134], [0.46, 2.035, 0.134], 0.042, metal)
    g.box(0xffd693, 0, 1.998, 0.134, 0.866, 0.018, 0.048, light)
  })
  // A shallow shoulder on the opposite side, below the open sightline.
  b.box(oak, 1.289, 0.941, -0.316, 1.091, 0.07, 0.469, wood)
  for (let i = 0; i < 6; i++)
    bottle(
      g,
      [1, 4, 0, 2, 5, 3][i],
      [0.867 + i * 0.163, 0.977, -0.273 + 0.051 * Math.cos(i * 7)],
      i === 4 ? 1.22 : 0.879 + 0.14 * s.random(),
      0.312 * Math.sin(i * 73),
    )
  b.box(0x392419, 1.319, 0.484, -0.331, 0.989, 0.847, 0.432, wood)
  // Pass, foot rail and three stools. Counter ends follow the aisle,
  // leaving the serving lane on the left open to the cook.
  b.box(walnut, 1.451, 0.522, -2.215, 2.385, 0.922, 0.551, wood)
  b.box(0xe1ae68, 1.444, 1.028, -2.216, 2.5, 0.094, 0.702, wood)
  g.box(0x53321f, 1.452, 0.973, -1.867, 2.454, 0.041, 0.042, wood)
  for (const x of [0.41, 2.39]) {
    condiments(s, x, 1.075, -2.337, 0x935324)
    g.rod(brass, [x, 0.264, -1.703], [x, 0.264, -1.967], 0.021, metal)
  }
  g.rod(brass, [0.26, 0.264, -1.705], [2.583, 0.264, -1.705], 0.025, metal)
  for (const x of [0.481, 1.271, 2.101]) {
    stool(s, x, -1.382, 0x8b3224, 0.061, 0.659)
    b.rod(coal, [x, 2.181, -2.016], [x, 2.701, -2.016], 0.014, metal)
    b.pot(0x383331, x, 2.145, -2.016, 0.141, 0.129, 0.21, metal)
    b.pot(0xffe5ab, x, 2.072, -2.016, 0.131, 0.019, 1, light)
  }
  b.box(walnut, 1.778, 0.514, -3.52, 3.161, 0.914, 0.342, wood)
  b.box(oak, 1.75, 0.998, -3.517, 3.274, 0.057, 0.356, wood)
  for (const y of [1.609, 2.136]) {
    g.box(walnut, 2.507, y, -3.523, 1.741, 0.052, 0.339, wood)
    g.box(0xfac164, 2.507, y - 0.035, -3.379, 1.747, 0.021, 0.037, light)
    for (let j = 0; j < 9; j++)
      bottle(
        g,
        (j + (y > 2 ? 2 : 0)) % 6,
        [1.746 + j * 0.189, y + 0.026, -3.524],
        0.887 + 0.248 * s.random(),
        s.random() * 0.644 - 0.322,
        true,
      )
  }
  for (let j = 0; j < 5; j++) plates(s, 1.875 + 0.282 * j, 1.028, -3.476, 7 - j, 0xf4dfb3)
  paperSlips(s, 'yakitori', 0.873, 2.376, -3.631, 0.273, 0.842)
  // A menu on the closed return and a serving window on the grill side.
  placard(s, 'yakitori', 1.267, 1.454, 0.099, 0.669)
  for (const u of [1.011, 1.523]) g.rod(brass, [u, 1.854, 0.093], [u, 2.04, 0.093], 0.008, metal)
  for (const x of [-1.882, -0.655, 0.657, 1.88]) {
    b.box(walnut, x, 1.281, -0.032, 0.104, 2.563, 0.153, wood)
    g.box(coal, x, 0.173, 0.016, 0.122, 0.296, 0.193, metal)
  }
  for (const x of [-1.263, 1.267]) {
    b.box(coal, x, 0.292, 0.007, 1.121, 0.556, 0.121, wood)
    for (let i = -4; i <= 4; i++) g.box(oak, x + 0.12 * i, 0.336, 0.076, 0.056, 0.437, 0.052, wood)
    b.box(oak, x, 0.587, 0.038, 1.121, 0.057, 0.148, wood)
    const l = x - 0.56,
      r = x + 0.56
    if (x < 0) {
      boards(s, [l, r, 0.611, 1.077], walnut)
      sash(s, [l, r, 1.077, 1.675], coal)
      boards(s, [l, r, 1.675, 1.977], walnut)
    } else boards(s, [l, r, 0.611, 1.977], 0x452819, 0.125)
    sash(s, [l, r, 1.977, 2.428], walnut, 0xf9c87b)
    lattice(s, [l, r, 1.977, 2.428], oak, 0.119)
  }
  // Inset timber door, glazed only at face height under the curtain.
  b.box(oak, 0, 0.06, 0.026, 1.236, 0.092, 0.255, wood)
  boards(s, [-0.605, 0.605, 0.377, 1.308], walnut, 0.121, -0.013)
  sash(s, [-0.605, 0.605, 1.308, 1.816], walnut, 0, 0.012)
  sash(s, [-0.605, 0.605, 1.816, 2.48], walnut, 0xf7d49b, 0.012)
  lattice(s, [-0.605, 0.605, 1.816, 2.48], oak, 0.122, 0.031, 0.047)
  b.box(walnut, 0, 0.25, -0.024, 1.198, 0.263, 0.066, wood)
  for (const x of [-0.557, -0.392, 0.401, 0.534]) g.box(oak, x, 1.357, 0.024, 0.027, 2.188, 0.039, wood)
  b.box(brass, -0.489, 1.171, 0.078, 0.034, 0.462, 0.035, metal)
  for (const y of [0.981, 1.361]) g.box(brass, -0.489, y, 0.055, 0.033, 0.028, 0.091, metal)
  noren(s, 'yakitori', 0.01, 2.503, 2.073, 0.58, 0.579, 2.634)
}
