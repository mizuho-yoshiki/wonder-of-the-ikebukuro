import { type Batch, metal, light } from './shops/mesh'
import { panel } from './stationArt'
import { facade, tobuCenter } from './west'

// Entrance-level letters are seen from below. Give each stroke its own
// silver return and an enamel face set forward of the wall joints.
export function entranceMark(b: Batch) {
  const navy = 0x4264a9,
    scarlet = 0xc14d52
  const line = (x: number, y: number, dx: number, dy: number, tint = navy) => {
    const l = Math.hypot(dx, dy),
      angle = Math.atan2(dy, dx)
    const u = tobuCenter + 4.12 + x + dx / 2,
      h = 6.64 + y + dy / 2
    b.box(0xc2c5c4, u, h, 1.604, l + 0.019, 0.128, 0.2, 0, 0, 0, angle)
    b.box(tint, u, h, 1.717, l + 0.008, 0.091, 0.038, 0, 0, 0, angle)
  }
  const arc = (cx: number, cy: number, r: number, start: number, end: number, tint = navy) => {
    const n = Math.ceil((end - start) * 4)
    for (let i = 0; i < n; i++) {
      const a = start + ((end - start) * i) / n,
        b = start + ((end - start) * (i + 1)) / n
      const x = r * Math.cos(a),
        y = r * Math.sin(a)
      line(cx + x, cy + y, r * Math.cos(b) - x, r * Math.sin(b) - y, tint)
    }
  }
  line(-2.04, 0.32, 0.9, 0)
  line(-1.59, 0.33, 0, -0.69)
  arc(-0.626, 0, 0.404, 0.067, Math.PI - 0.067, scarlet)
  arc(-0.626, 0, 0.404, Math.PI + 0.067, 2 * Math.PI - 0.067)
  line(0.03, 0.345, 0, -0.69)
  line(0.16, 0.344, 0.337, 0)
  arc(0.497, 0.172, 0.172, -0.25, Math.PI / 2)
  line(0.16, 0, 0.398, 0)
  arc(0.558, -0.172, 0.172, -Math.PI / 2, Math.PI / 2)
  line(0.16, -0.344, 0.398, 0)
  arc(1.421, 0.042, 0.386, Math.PI, 2 * Math.PI)
  for (const side of [-1, 1]) line(1.421 + 0.386 * side, 0.042, 0, 0.31)
  // Small recessed floodlights along the top of the tiled apron.
  for (let j = -3; j <= 0; j++) {
    const u = tobuCenter + j * 2.115
    b.box(0x45474a, u, 6.814, 1.536, 0.215, 0.144, 0.071, metal)
    b.box(0xc9bd9f, u, 6.789, 1.576, 0.152, 0.065, 0.012, light)
  }
}

export function upperWindows(b: Batch, signs: Batch) {
  const box = b.box.bind(b)
  // The first row of windows behind JR has a frosted band and a rolling
  // dark sill. The shallow open bay between the fascias has a low guard.
  const start = facade.jr - 7.82
  const span = 2.84
  box(0x364154, start + span * 2.5, 6.39, 0.499, span * 5, 1.085, 0.116)
  for (let j = 0; j < 5; j++) {
    const x = start + span * (j + 0.5)
    box(0x657681, x, 6.386, 0.578, span - 0.081, 0.991, 0.041)
    box(0x353940, x - span / 2, 6.382, 0.624, 0.089, 1.086, 0.129, metal)
    signs.sign(panel(6), x, 6.158, 0.609, span - 0.127, 0.534)
    box(0x41444a, x, 6.44, 0.628, span, 0.036, 0.074)
  }
  box(0x262c34, start + span * 2.5, 5.868, 0.697, span * 5, 0.078, 0.326)
  const mid = 10.02
  box(0x3d423f, mid, 5.731, 1.384, 2.924, 2.73, 0.084)
  box(0x66696a, mid, 6.051, 1.483, 2.12, 1.651, 0.055)
  for (const side of [-1, 1]) {
    box(0x8e9399, mid + 1.215 * side, 5.748, 1.536, 0.31, 2.805, 0.208)
    box(0xadafae, mid, 6.054 + side * 0.858, 1.546, 2.211, 0.099, 0.181)
  }
  box(0x898e90, mid, 4.663, 1.534, 2.201, 0.944, 0.211)
  box(0xb6b7b4, mid, 5.643, 1.614, 2.131, 0.039, 0.056, metal)
  for (let i = -5; i <= 5; i++)
    box(0x9d9d98, mid + i * 0.194, 5.449, 1.61, 0.021, 0.44, 0.03, metal)
  box(0xbdbdbe, mid + 0.505, 6.076, 1.501, 0.042, 1.834, 0.066, metal, 0, 0, -0.588)
  box(0x575759, facade.jr, 5.874, 2.573, 13.4, 0.061, 0.139, metal)
  box(0x4b4c4b, facade.jr, 3.93, 2.568, 13.4, 0.067, 0.14, metal)
}

// Thin edge profiles, clips and frames on the dark metal pier cladding.
// Stay within the pre-existing corners and clear the pair of side aisles.
export function pierTrim(b: Batch, u: number, z: number) {
  const box = b.box.bind(b)
  for (const side of [-1, 1]) {
    for (const offset of [-1, 1]) {
      box(0x796858, u + side * 0.707, 1.524, z + offset * 0.733, 0.028, 2.714, 0.035, metal)
      box(0x786c5b, u + offset * 0.431, 1.528, z + side * 0.771, 0.031, 1.497, 0.019, metal)
      box(0x786c5b, u + side * 0.741, 1.531, z + offset * 0.45, 0.012, 1.425, 0.027, metal)
      box(0x80786b, u, 1.528 + offset * 0.73, z + side * 0.771, 0.875, 0.027, 0.019, metal)
      box(0x80786b, u + side * 0.741, 1.531 + offset * 0.708, z, 0.012, 0.027, 0.92, metal)
    }
    box(0x635950, u + side * 0.732, 2.872, z, 0.033, 0.058, 1.48, metal)
    box(0x6b625b, u + side * 0.722, 1.523, z - 0.562, 0.012, 2.626, 0.017)
  }
  box(0x2f2b28, u, 0.183, z, 1.457, 0.039, 1.5)
}
