import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Batch, light, metal } from '../shops/mesh.ts'
import { driver } from './coach.ts'

// Vehicle-local metres. -X points forward and +Z faces the rank. The swept
// shell is split at the sliding door, right down to the top of the sill.
const edge = 0.13,
  back = 0.99,
  step = 0.25,
  lintel = 1.655
const black = 0x161b20,
  trim = 0x333b41,
  alloy = 0xaeb8bc,
  upholstery = 0x2e363d
type V = [number, number, number]
type Section = [number, number, number]

// Each strip follows the preceding profile. Sweep the centre of the roof
// separately from the doors, to preserve headroom above the rear seat.
function sweep(profiles: V[][]) {
  const xyz: number[] = [],
    indices: number[] = []
  const n = profiles[0].length
  for (const row of profiles) {
    const i = xyz.length / 3
    for (const v of row) xyz.push(...v)
    if (i)
      for (let j = i; j < i + n - 1; j++) indices.push(j - n, j, j + 1, j - n, j + 1, j - n + 1)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((xyz.length / 3) * 2), 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

const bonnet: Section[] = [
  [-2.25, 0.772, 0.754],
  [-2.125, 0.862, 0.834],
  [-1.68, 0.892, 0.906],
  [-1.207, 0.894, 0.942],
]
const nose: Section[] = [...bonnet, [-0.91, 0.896, 0.954], [edge, 0.898, 0.967]]
const tail: Section[] = [
  [back, 0.898, 0.98],
  [1.69, 0.897, 0.989],
  [2.113, 0.864, 0.971],
  [2.25, 0.789, 0.932],
]
const sliding: Section[] = [nose.at(-1)!, tail[0]]
function skin(rows: Section[], s: number) {
  return sweep(
    rows.map(([x, w, h]): V[] => [
      [x, step, s * (w - 0.047)],
      [x, 0.334, s * (w - 0.022)],
      [x, 0.578, s * w],
      [x, 0.819, s * (w - 0.005)],
      [x, h, s * (w - 0.047)],
      [x, h - 0.014, s * (w - 0.089)],
    ]),
  )
}
const paintwork = [
  skin(nose, 1),
  skin(tail, 1),
  skin([...nose, ...tail], -1),
  sweep(
    tail.slice(-2).map(([x, w, h]): V[] => [
      [x, h, w - 0.047],
      [x, h, 0.047 - w],
    ]),
  ),
  sweep(
    bonnet.map(([x, w, h]): V[] => [
      [x, h, w - 0.047],
      [x, h + 0.028, w * 0.69],
      [x, h + 0.036, 0],
      [x, h + 0.028, -w * 0.69],
      [x, h, 0.047 - w],
    ]),
  ),
  sweep(
    [
      [-0.587, 0.66, 1.764],
      [-0.27, 0.715, 1.819],
      [0.83, 0.723, 1.834],
      [1.577, 0.703, 1.811],
      [1.887, 0.655, 1.733],
    ].map(([x, w, h]): V[] => [
      [x, h - 0.095, w],
      [x, h - 0.031, w * 0.925],
      [x, h, w * 0.64],
      [x, h + 0.01, 0],
      [x, h, -w * 0.64],
      [x, h - 0.031, -w * 0.925],
      [x, h - 0.095, -w],
    ]),
  ),
  ...[bonnet[0], tail.at(-1)!].map(([x, w, h]) =>
    sweep([
      [
        [x, step, w - 0.047],
        [x, step, 0.047 - w],
      ],
      [
        [x, 0.58, w],
        [x, 0.58, -w],
      ],
      [
        [x, h, w - 0.047],
        [x, h, 0.047 - w],
      ],
    ]),
  ),
]
const doorPaint = skin(sliding, 1)

// Window perimeter sections, from the waist to the roof. Separate the
// passenger window so it actually travels past the rear quarter window.
function profile(i: number, s: number): V[] {
  const x = [-1.207, edge, back, 2.113][i]
  const top = [-0.575, edge, back, 1.877][i]
  const y = [0.941, 0.965, 0.978, 0.97][i]
  return [
    [x, y, s * (i === 3 ? 0.817 : 0.851)],
    [x + (top - x) * 0.61, 1.425, s * 0.795],
    [top, 1.69, s * 0.691],
  ]
}
const doorPillars = [1, 2].map((i) => {
  const p = profile(i, 1)
  p[2] = [p[2][0], 1.635, 0.713]
  return p
})
const sideGlass = sweep(doorPillars)
const glassSections = [
  [profile(0, 1), profile(1, 1)],
  [profile(2, 1), profile(3, 1)],
  [profile(0, -1), profile(1, -1), profile(2, -1), profile(3, -1)],
  [profile(0, -1), profile(0, 1)],
  [profile(3, -1), profile(3, 1)],
]
export const cabGlass = mergeGeometries(glassSections.map(sweep))

const center = (edge + back) / 2
const width = back - edge
const amber = 0xf6bb54

export function taxiCab(body: Batch, color: number) {
  const door = new Batch(0, body.mobile)
  const box = body.box.bind(body)
  for (const g of paintwork) body.add(g, color, [0, 0, 0], [1, 1, 1])
  door.add(doorPaint, color, [0, 0, 0], [1, 1, 1])
  box(color, -0.555, 1.719, 0, 0.087, 0.081, 1.33)
  box(color, 1.84, 1.704, 0, 0.106, 0.058, 1.345)
  const accent = color === 0x16795b ? 0xf59533 : color === 0xe6e4db ? 0x2097a8 : 0xd5a748
  for (const s of [-1, 1]) {
    const rearPanel = s > 0 ? door : body
    // End the inserts at each wheel arch, and separate the sliding trim.
    for (const [a, end] of [
      [-2.061, -1.786],
      [-0.986, edge],
      [edge, back],
      [1.753, 2.061],
    ]) {
      const b = a === edge ? rearPanel : body
      const x = (a + end) / 2,
        l = end - a
      b.box(black, x, 0.299, s * 0.88, l, 0.083, 0.044)
      b.box(accent, x, 0.664, s * 0.896, l, 0.068, 0.021)
      b.box(0x225948, x, 0.59, s * 0.896, l, 0.071, 0.022)
      b.box(trim, x, 0.419, s * 0.854, l, 0.017, 0.023)
    }
    box(alloy, -0.948, 0.839, s * 0.886, 2.156, 0.018, 0.02, metal)
    rearPanel.box(alloy, center, 0.839, s * 0.886, width, 0.018, 0.02, metal)
    box(alloy, 1.508, 0.839, s * 0.886, 1.036, 0.018, 0.02, metal)
    for (let i = 0; i < 4; i++) {
      const [lo, mid, top] = profile(i, s)
      const r = [0.053, 0.046, 0.043, 0.069][i]
      body.rod(i === 1 || i === 2 ? black : color, lo, mid, r)
      body.rod(i === 1 || i === 2 ? black : color, mid, top, r)
      if (i === 3) break
      const next = profile(i + 1, s)
      const b = i === 1 ? rearPanel : body
      b.rod(black, lo, next[0], 0.026)
      body.rod(color, top, next[2], b === door ? 0.034 : 0.044)
    }
    for (const x of [-0.11, 0.348]) {
      const b = x > 0 ? rearPanel : body
      b.box(black, x, 0.765, 0.891 * s, 0.185, 0.051, 0.019)
      b.box(alloy, x, 0.772, 0.913 * s, 0.151, 0.028, 0.026, metal)
    }
    box(black, edge, 0.592, 0.895 * s, 0.011, 0.683, 0.024)
    box(black, back, 0.602, 0.895 * s, 0.011, 0.703, 0.024)
    box(0xf7f6ee, -0.536, 0.654, 0.913 * s, 0.432, 0.202, 0.019)
    box(0x126d59, -0.536, 0.654, 0.925 * s, 0.214, 0.096, 0.009)
    box(0xc12c39, 2.062, 1.216, s * 0.781, 0.087, 0.557, 0.134, 8, 0, -s * 0.1, 0.304)
    body.rod(alloy, [-0.483, 1.726, s * 0.672], [1.791, 1.714, s * 0.676], 0.013, metal)
    box(black, -0.808, 1.051, 0.914 * s, 0.096, 0.053, 0.247)
    body.oval(color, -0.779, 1.115, s * 1.021, 0.108, 0.077, 0.139, 0, 0, 0, true)
  }
  // Rear sliding track, rubber seals, map pocket, grab handle and step.
  box(trim, 1.545, 0.771, 0.892, 1.071, 0.036, 0.018)
  for (const p of doorPillars) {
    box(black, p[0][0], 0.597, 0.842, 0.031, 0.694, 0.074)
    door.rod(black, p[0], p[1], 0.021)
    door.rod(black, p[1], p[2], 0.021)
  }
  door.rod(black, doorPillars[0][2], doorPillars[1][2], 0.022)
  door.box(trim, center, 0.61, 0.848, width - 0.031, 0.629, 0.048)
  door.box(black, center, 0.496, 0.821, 0.593, 0.129, 0.036)
  door.rod(alloy, [0.257, 0.797, 0.804], [0.433, 0.797, 0.804], 0.017, metal)
  box(black, center, lintel + 0.041, 0.704, width, 0.082, 0.118)
  box(0xffefcb, center, lintel + 0.017, 0.642, 0.63, 0.034, 0.021, light)
  box(black, center, step - 0.042, 0.889, width, 0.084, 0.093)
  box(amber, center, step - 0.032, 0.941, 0.729, 0.018, 0.013)
  body.rod(amber, [0.093, 0.824, 0.644], [0.093, 1.295, 0.644], 0.018)
  for (const y of [0.824, 1.295]) body.rod(trim, [0.093, y, 0.644], [0.115, y, 0.81], 0.022)

  // The rear cushion is lower than the belt line, with free space for feet
  // between its front edge and the front seat. Driver and passenger face -X.
  box(trim, 0, step - 0.041, 0, 4.255, 0.082, 1.685)
  box(black, 1.532, 0.603, 0, 1.048, 0.715, 1.59)
  box(black, -1.497, 0.554, 0, 1.439, 0.625, 1.542)
  box(0x26333b, -0.852, 0.893, 0, 0.516, 0.183, 1.496)
  box(black, 0.755, 0.429, 0, 0.464, 0.358, 1.32)
  for (const s of [-1, 1]) {
    const z = 0.36 * s
    for (const x of [-0.161, 0.755]) {
      if (x < 0) box(black, x, 0.416, z, 0.331, 0.324, 0.442)
      const w = x > 0 ? 0.713 : 0.502
      box(upholstery, x - 0.054, 0.627, z, 0.461, 0.106, w)
      box(upholstery, x + 0.176, 0.938, z, 0.117, 0.647, w, 0, 0, 0, -0.116)
      box(0xd7d6d1, x + 0.21, 1.167, z, 0.124, 0.155, w - 0.028, 0, 0, 0, -0.116)
      for (const d of [-0.082, 0.082])
        body.rod(alloy, [x + 0.211, 1.202, z + d], [x + 0.216, 1.344, z + d], 0.009)
      body.oval(black, x + 0.216, 1.338, z, 0.074, 0.115, 0.156, 0, 0, 0, true)
    }
  }
  driver(body, -0.236, 1.364, -0.37, true)
  box(black, -0.058, 1.328, 0.358, 0.082, 0.135, 0.197)
  box(0x40546a, -0.013, 1.328, 0.358, 0.01, 0.113, 0.181)
  box(0x9aa6a7, 0.621, 1.765, 0, 2.34, 0.034, 1.305)
  box(0xfff0cd, 0.617, 1.739, 0, 0.266, 0.019, 0.13, light)
  box(black, 0.11, 1.856, 0, 0.337, 0.044, 0.511)
  box(0xffedc5, 0.11, 1.952, 0, 0.314, 0.157, 0.473, light)
  return door
}

type Display = '空車' | '乗車中' | '実車'
const controls = new WeakMap<T.Group, (open: number, occupied: boolean) => void>()

export function fitTaxiDoor(
  group: T.Group,
  door: Batch,
  body: T.Material,
  glazing: T.Material,
  display: (state: Display) => void,
) {
  const leaf = door.mesh(body)
  leaf.name = 'taxi/sliding door'
  leaf.geometry.computeVertexNormals()
  const window = new T.Mesh(sideGlass, glazing)
  window.name = 'taxi/door glass'
  const track = new T.Group()
  track.name = 'taxi/track'
  track.add(leaf, window)
  group.add(track)
  let last: Display | undefined,
    previous = -1
  controls.set(group, (open, occupied) => {
    const target = T.MathUtils.clamp(open, 0, 1)
    if (previous !== target) {
      // Unseat the seals before the panel passes over the rear wheel arch.
      track.position.set(
        0.94 * T.MathUtils.smoothstep(target, 0.13, 1),
        0,
        0.173 * T.MathUtils.smoothstep(target, 0, 0.18),
      )
      previous = target
    }
    const state = target > 0 ? '乗車中' : occupied ? '実車' : '空車'
    if (last !== state) display(state)
    last = state
  })
  taxiDoor(group, 0, false)
  return window
}

export function taxiDoor(group: T.Group, open: number, occupied: boolean) {
  controls.get(group)?.(open, occupied)
}
