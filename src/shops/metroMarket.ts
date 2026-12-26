import * as T from 'three'
import { elevation } from '../pavement.ts'
import { marketAisles } from './marketAisle.ts'
import { light, backlit, metal, tile, brick, satin, fabric, vinyl, type Store } from './mesh.ts'
import { prints } from './metroSigns.ts'
import type { Label } from './signs.ts'

// Metropolitan-dori, between the optician and the crossing. The street view
// shows two continuous floors, with shop units only in our simulation.
// Both meshes meet at x=0 in frontage space. The sign crosses the joint.
export const metroDoor = -1.809
const white = 0xeeeae4,
  black = 0x252326,
  grey = 0x73767a
const stripe = [0xed7127, 0x008152, 0xcf2425]
function blade(
  s: Store,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  label: Label,
  frame: number,
) {
  const b = s.base
  for (const sign of [-1, 1]) {
    b.box(black, x, y + sign * h * 0.373, z / 2, 0.092, 0.11, z, metal)
  }
  b.box(frame, x, y, z, 0.182, h, w)
  for (const sign of [-1, 1]) {
    b.sign(label, x + 0.092 * sign, y, z, w - 0.05, h - 0.06, sign * Math.PI * 0.5)
  }
}

function restaurant(s: Store, entry: boolean) {
  const b = s.base,
    g = s.goods,
    h = s.width / 2
  // Panels project in front of the generic 2F PLATEAU wall ribs.
  b.box(white, 0, 5.47, 0.107, s.width, 3.6, 0.206)
  for (let i = 0; i < 4; i++) {
    const x = -h + ((i + 0.5) * s.width) / 4
    b.box(0xc8c3b9, x, 4.07, 0.214, s.width / 4 - 0.018, 0.47, 0.046)
    b.box(black, x, 5.111, 0.226, s.width / 4 - 0.02, 1.63, 0.102)
    b.box(0x343237, x, 5.11, 0.286, s.width / 4 - 0.106, 1.51, 0.027)
    s.pane(x, 5.11, 0.313, s.width / 4 - 0.106, 1.51)
    for (const u of [-0.24, 0.24]) b.box(0xd8a76b, x + u, 5.61, 0.304, 0.177, 0.05, 0.007, light)
    b.box(black, x, 5.305, 0.329, s.width / 4, 0.084, 0.087)
    if (i % 2 === 0) {
      // Top-hinged ventilators tilted out over the lower lights.
      b.box(0x292627, x, 5.584, 0.454, s.width / 4 - 0.03, 0.598, 0.042, metal, 0, -0.44)
      s.pane(x, 5.584, 0.483, s.width / 4 - 0.092, 0.56, 0, -0.44)
      g.box(grey, x, 5.316, 0.598, s.width / 4 - 0.055, 0.04, 0.056, metal)
    }
    if (i === (entry ? 0 : 3)) {
      b.box(black, x, 5.003, 0.37, 1.245, 1.406, 0.109)
      b.sign(i === 3 ? prints.mealA : prints.mealB, x, 5.003, 0.427, 1.172, 1.313)
      for (const side of [-1, 1]) {
        g.rod(black, [x + 0.33 * side, 5.799, 0.302], [x + 0.33 * side, 5.799, 0.712], 0.026)
        g.pot(black, x + 0.33 * side, 5.745, 0.711, 0.101, 0.116, 0.6)
        g.pot(white, x + 0.33 * side, 5.685, 0.711, 0.093, 0.011, 1, light)
      }
    } else if ((entry && i === 3) || (!entry && i === 0))
      b.sign(prints.lunch, x, 4.837, 0.344, 0.349, 0.672)
  }
  b.box(0xb4aca4, 0, 6.492, 0.261, s.width, 1.142, 0.24)
  // One inscription crossing the centreline, spanning both bays.
  if (entry) {
    b.box(black, -h, 6.503, 0.403, 7.634, 1.287, 0.135)
    b.sign(prints.upstairs, -h, 6.503, 0.473, 7.531, 1.189)
    blade(s, h + 0.96, 5.214, 1.136, 0.974, 4.325, prints.beef, 0x212025)
  }
}

// Cloth returns around the support. Keep the weighted foot back from
// the tactile route at 1.73 metres even when viewed from the park.
function lunchBanner(s: Store) {
  const { base: b, goods: g, small: f } = s
  const x = s.width / 2 - 0.226,
    z = 0.729
  b.pot(0xd4ccc1, x, 0.066, z, 0.194, 0.132, 0.75, satin)
  b.pot(white, x, 0.159, z, 0.061, 0.046, 0.62)
  b.pot(white, x, 1.115, z, 0.016, 1.901, 1, metal)
  b.rod(white, [x, 2.055, z], [x - 0.523, 2.055, z + 0.08], 0.011, metal)
  const at = x - 0.26
  for (let i = 0; i < 7; i++) {
    const u = (i - 3) * 0.063
    const out = z + 0.041 - u * 0.16 + 0.009 * Math.cos(i * 1.35)
    const angle = 0.16 + 0.169 * Math.sin(i * 1.35)
    const [left, y, width, h] = prints.flag
    const strip: Label = [left + ((width - 4) * i) / 7, y, (width - 4) / 7 + 4, h]
    b.box(0xc63721, at + u, 1.244, out, 0.067, 1.482, 0.007, fabric, angle)
    g.sign(strip, at + u, 1.244, out + 0.005, 0.066, 1.472, angle, 0, fabric)
  }
  for (const y of [0.607, 1.377, 1.93]) f.box(0xffede1, x - 0.035, y, z, 0.09, 0.034, 0.019, satin)
  for (const sign of [-1, 1])
    f.box(white, at + sign * 0.149, 2.011, z + 0.041 - sign * 0.023, 0.042, 0.094, 0.013, satin)
  s.obstacle(at, 0.77, 0.534, 0.112)
  s.obstacle(x, z, 0.389, 0.389)
}

function deliveries(s: Store) {
  const b = s.base,
    g = s.goods,
    f = s.small
  // Two blue delivery dollies stacked beside the door. Keep the central
  // tactile strip and door leaves unobstructed at all times.
  for (const side of [-1, 1]) {
    const u = 1.332 + 0.36 * side
    b.box(0x233b5a, u, 0.114, 0.45, 0.698, 0.066, 0.565)
    for (const x of [-0.218, 0.218])
      for (const z of [0.233, 0.61]) {
        b.rod(black, [u + x, 0.058, z], [u + x, 0.058, z + 0.052], 0.058, 0, 10)
        g.rod(grey, [u + x, 0.056, z + 0.05], [u + x, 0.056, z + 0.066], 0.022, metal, 9)
        g.box(grey, u + x, 0.077, z + 0.065, 0.042, 0.051, 0.012, metal)
      }
    const count = side > 0 ? 8 : 6
    for (let i = 0; i < count; i++) {
      const y = 0.201 + i * 0.111
      const blue = i % 3 === 0 ? 0x184681 : 0x1c549e
      const top = i === count - 1
      b.box(blue, u, y - 0.047, 0.453, 0.63, 0.014, 0.519, satin)
      for (const edge of [-1, 1]) {
        b.box(blue, u + edge * 0.318, y, 0.453, 0.016, 0.099, 0.527, satin)
        b.box(blue, u, y - 0.023, 0.453 + edge * 0.256, 0.622, 0.052, 0.017, satin)
        // Hand hold is a real opening, including on the returns.
        for (const dx of [-0.191, 0.191])
          b.box(blue, u + dx, y + 0.021, 0.453 + edge * 0.256, 0.244, 0.04, 0.017, satin)
        g.box(0x4886c5, u, y + 0.047, 0.453 + edge * 0.266, 0.663, 0.019, 0.026, satin)
        g.box(0x4886c5, u + edge * 0.329, y + 0.047, 0.453, 0.021, 0.019, 0.53, satin)
        for (let k = 0; k < 5; k++)
          f.box(
            0x145183,
            u + edge * 0.326,
            y - 0.006,
            0.269 + k * 0.091,
            0.021,
            0.084,
            0.013,
            satin,
          )
      }
      if (!top) b.box(0x122f43, u, y + 0.013, 0.69, 0.153, 0.061, 0.012)
      g.box(0xf6ebc2, u - 0.215, y - 0.003, 0.72, 0.074, 0.044, 0.007)
      for (let c = 0; c < 7; c++)
        f.box(
          0x323336,
          u - 0.239 + c * 0.007,
          y - 0.005,
          0.725,
          0.002 + (c % 2) * 0.002,
          0.028,
          0.002,
        )
      for (const dx of [-0.271, -0.146, -0.078, 0.078, 0.146, 0.217, 0.271])
        f.box(0x3168a2, u + dx, y - 0.006, 0.722, 0.011, 0.091, 0.015, satin)
    }
  }
  s.obstacle(1.332, 0.45, 1.4, 0.573)
}

// The shared indoor datum is level. The street falls about 11 cm over
// these two bays. Sample each vertex of the apron against the terrain.
function threshold(s: Store, entry: boolean) {
  const c = Math.cos(s.yaw),
    sn = Math.sin(s.yaw)
  const depth = entry ? 0.961 : 0.706
  const top = (u: number, d: number) => {
    const street = elevation(s.origin.x + u * c + d * sn, s.origin.z - u * sn + d * c)
    return Math.max(0, street - s.origin.y + 0.015)
  }
  const bed = new T.BoxGeometry(s.width, 0.086, depth, 12, 1, 1)
  const p = bed.attributes.position
  for (let i = 0; i < p.count; i++) {
    const d = p.getZ(i) + depth * 0.5
    p.setXYZ(i, p.getX(i), top(p.getX(i), d) + p.getY(i) - 0.043, d)
  }
  bed.computeVertexNormals()
  s.base.add(bed, 0xb66038, [0, 0, 0], [1, 1, 1], tile)
}

export function metroMarket(s: Store, entry: boolean) {
  const b = s.base,
    g = s.goods,
    f = s.small,
    h = s.width / 2
  const end = entry ? 1 : -1
  b.box(0xe3dace, 0, -0.025, -4.092, s.width, 0.187, 8.27, vinyl)
  b.box(0xf1ebdc, 0, 1.49, -8.23, s.width, 3.04, 0.113)
  b.box(white, 0, 2.804, -3.968, s.width, 0.168, 8.627)
  b.box(0xb87d44, end * (h - 0.173), 1.385, -0.202, 0.346, 2.959, 0.89, brick)
  b.box(0xf7f2db, end * (h - 0.173), 1.391, -4.424, 0.344, 2.986, 7.606)
  b.box(0x6d4633, end * (h - 0.173), 0.091, 0.242, 0.344, 0.183, 0.039, satin)
  threshold(s, entry)
  // Continuous horizontal band, with a single square emblem to the right.
  b.box(white, 0, 3.267, 0.167, s.width, 1.123, 0.443)
  for (let i = 0; i < 3; i++) {
    b.box(stripe[i], 0, 3.539 - i * 0.273, 0.399, s.width, 0.179, 0.025, backlit)
    f.box(0xe5e2d9, 0, 3.426 - i * 0.273, 0.401, s.width, 0.018, 0.021)
  }
  for (let i = 1; i < 5; i++)
    g.box(0xc0bfb7, -h + (i * s.width) / 5, 3.268, 0.41, 0.009, 1.069, 0.009)
  b.box(0x827c75, 0, 3.822, 0.234, s.width, 0.076, 0.533, metal)
  b.box(0x565559, 0, 2.721, 0.216, s.width, 0.083, 0.419, metal)
  b.box(0xfff8e4, 0, 2.646, 0.372, s.width, 0.036, 0.066, light)
  for (let i = -1; i <= 1; i++) {
    const x = (i * s.width) / 3
    b.box(0xadb3b0, x, 2.681, -4.215, 0.201, 0.081, 7.674, metal)
    for (let j = 0; j < 6; j++) {
      for (const side of [-1, 1])
        b.box(0xf8fbff, x + 0.046 * side, 2.631, -1.006 - 1.282 * j, 0.064, 0.023, 1.229, light)
    }
  }
  for (let j = 0; j < 13; j++) g.box(0xb7b7b1, 0, 2.713, -0.424 - 0.628 * j, s.width, 0.013, 0.012)
  for (let j = -3; j <= 3; j++) g.box(0xa7aaa8, j * 0.709, 2.713, -4.192, 0.012, 0.013, 7.88)
  restaurant(s, entry)
  marketAisles(s, entry)
  const pane = (left: number, right: number) => {
    const w = right - left,
      x = 0.5 * (left + right)
    s.pane(x, 1.263, 0.042, w, 2.341)
    b.box(black, x, 0.126, 0.015, w, 0.133, 0.149, metal)
    b.box(black, right, 1.32, 0.046, 0.047, 2.534, 0.108, metal)
    g.box(0x6c655f, x, 0.199, 0.08, w, 0.024, 0.021, metal)
    b.sign(prints.glass, x, 1.119, 0.072, w - 0.052, 0.065)
  }
  b.box(black, 0, 2.535, 0.074, s.width, 0.224, 0.142)
  const edge = metroDoor - 1.057
  if (!entry) {
    const start = -h + 0.348,
      stop = s.width + edge
    for (let i = 0; i < 4; i++)
      pane(start + (i * (stop - start)) / 4, start + ((i + 1) * (stop - start)) / 4)
    const last = stop - (stop - start) / 8
    b.sign(prints.service, last, 1.867, 0.075, 0.618, 0.289)
    b.sign(prints.notice, last - (stop - start) / 4, 0.861, 0.119, 0.276, 0.364)
    b.sign(prints.offer, -h + 0.884, 0.771, 0.075, 0.283, 0.418)
    b.sign(prints.coupon, h - 0.756, 0.684, 0.123, 0.352, 0.544)
    b.sign(prints.notice, -h + 2.03, 0.75, 0.075, 0.266, 0.361)
    return
  }
  // The door falls just across the cadastral seam. Give it a single
  // continuous sill, logo, seasonal banner and contrasting entrance mat.
  const center = metroDoor
  b.box(white, center, 3.267, 0.448, 1.254, 1.084, 0.058)
  b.sign(prints.seven, center, 3.267, 0.482, 1.092, 1.072, 0, 0, backlit)
  blade(s, h - 0.261, 3.018, 0.939, 0.684, 0.951, prints.blade, 0xcccdc7)
  b.box(black, center, 2.341, 0.127, 2.188, 0.197, 0.185)
  b.box(grey, center, 2.293, 0.226, 0.26, 0.076, 0.04, metal)
  for (const side of [-1, 1]) {
    b.box(black, center + side * 1.029, 1.214, 0.06, 0.057, 2.283, 0.113, metal)
    const u = center + side * 0.497
    s.pane(u, 1.166, 0.096, 0.992, 2.156)
    b.box(black, center + side * 0.978, 1.166, 0.097, 0.043, 2.178, 0.065, metal)
    b.box(black, center + side * 0.021, 1.166, 0.1, 0.042, 2.189, 0.064, metal)
    b.box(black, u, 0.138, 0.098, 0.968, 0.149, 0.086)
    b.sign(prints.glass, u, 1.119, 0.15, 0.902, 0.065)
    b.sign(prints.seven, u, 1.511, 0.15, 0.269, 0.247)
    b.sign(side === 1 ? prints.bin : prints.notice, u, 0.652, 0.147, 0.311, 0.348)
    g.box(white, u - 0.419 * side, 1.303, 0.141, 0.047, 0.188, 0.016)
    f.box(0x237452, u - 0.419 * side, 1.299, 0.15, 0.022, 0.126, 0.005)
    g.box(0xa8a9ab, u, 0.222, 0.122, 0.969, 0.02, 0.017, metal)
    b.sign(prints.store, u, 0.994, 0.152, 0.367, 0.077)
  }
  for (let j = 0; j < 3; j++) {
    const l = center + 1.057,
      span = (h - 0.346 - l) / 3
    pane(l + j * span, l + (j + 1) * span)
  }
  b.sign(prints.till, 0.812, 1.672, 0.118, 0.361, 0.436)
  b.sign(prints.notice, 0.386, 1.664, 0.119, 0.252, 0.336)
  b.sign(prints.coupon, 1.895, 1.633, 0.118, 0.299, 0.442)
  b.box(0x384d5d, center - 0.26, 2.512, 0.257, 6.274, 0.334, 0.019)
  b.sign(prints.wrap, center - 0.26, 2.512, 0.27, 6.27, 0.332)
  g.box(grey, center - 0.26, 2.344, 0.262, 6.278, 0.012, 0.036, metal)
  g.box(0x39493f, center, 2.318, -0.576, 0.438, 0.285, 0.073)
  g.sign(prints.exit, center, 2.318, -0.534, 0.426, 0.267, 0, 0, backlit)
  g.box(grey, center, 2.496, -0.576, 0.053, 0.337, 0.05, metal)
  b.box(0xb15d31, center, 0.026, 0.458, 2.267, 0.095, 0.791, tile)
  b.box(0x393434, center, 0.082, 0.459, 2.127, 0.017, 0.697, fabric)
  for (let i = 0; i < 13; i++) f.box(black, center, 0.091, 0.183 + i * 0.045, 2.01, 0.002, 0.009)
  b.box(0x625a52, center, 0.074, -0.686, 2.113, 0.01, 1.241, fabric)
  b.box(grey, center, 0.079, 0.11, 2.15, 0.027, 0.113, metal)
  b.box(0x38302e, center, 0.093, 0.111, 2.14, 0.004, 0.012)
  deliveries(s)
  lunchBanner(s)
}
