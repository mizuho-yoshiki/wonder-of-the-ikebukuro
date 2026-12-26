import * as T from 'three'
import { elevation } from '../pavement.ts'
import { breakfast, coffeeMachine } from './marketFood.ts'
import { fillShelf } from './fixtures.ts'
import { light, backlit, metal, tile, brick, satin, fabric, type Store } from './mesh.ts'
import { prints } from './metroSigns.ts'
import type { Label } from './signs.ts'

// Metropolitan-dori, between the optician and the crossing. The street view
// shows two continuous floors, with shop units only in our simulation.
// Both meshes meet at x=0 in frontage space. The sign crosses the joint.
export const metroDoor = -0.837
const white = 0xeeeae4,
  black = 0x252326,
  grey = 0x73767a
const stripe = [0xed7127, 0x008152, 0xcf2425]
const sweets = [
  [21, 22, 13, 15],
  [16, 17, 20, 19],
  [12, 13, 14, 15],
  [23, 18, 19, 20],
]
const chilled = [
  [11, 6, 11, 7],
  [9, 9, 8, 8],
  [7, 10, 7, 11],
  [6, 6, 11, 8],
  [8, 9, 10, 7],
]

function shelf(s: Store, x: number, z: number, w: number, count: number, glass: boolean) {
  const b = s.base
  const levels = glass ? 5 : 4
  const top = 0.29 + levels * 0.31
  b.box(grey, x, top / 2, z - 0.196, w, top, 0.063)
  b.box(0x35393b, x, 0.139, z - 0.01, w, 0.256, 0.366)
  b.box(white, x, top + 0.058, z, w, 0.13, 0.46)
  if (glass) {
    s.casePane(x, top * 0.5 + 0.119, z + 0.224, w, top - 0.217)
    for (const side of [-1, 1]) {
      const a = x + side * 0.057
      s.goods.box(0x3a4445, a, 1.232, z + 0.29, 0.025, 0.474, 0.026, metal)
      for (const y of [1.014, 1.455])
        s.small.box(0x887c72, a, y, z + 0.261, 0.028, 0.025, 0.065, metal)
      s.goods.box(
        0xf7faff,
        x + side * (w * 0.5 - 0.042),
        1.057,
        z + 0.036,
        0.014,
        1.427,
        0.046,
        light,
      )
    }
    for (const side of [-1, 0, 1])
      b.box(
        grey,
        x + side * (w / 2 - 0.013),
        top * 0.5 + 0.128,
        z + 0.241,
        0.031,
        top - 0.2,
        0.034,
        metal,
      )
  }
  for (let i = 0; i < levels; i++) {
    const y = 0.288 + i * 0.307
    if (!glass && i === levels - 1) {
      breakfast(s, x, y + 0.026, z + 0.195, w - 0.021)
      continue
    }
    const row = (glass ? chilled : sweets)[i]
    const variant = Math.round((x + 4) * 11) + i + Math.floor(s.origin.z + 60)
    fillShelf(s, {
      x,
      top: y + 0.026,
      front: z + 0.195,
      width: w - 0.021,
      count,
      depth: 0.36,
      seed: variant,
      labels: row.map((_, j) => row[(j + variant) % row.length]),
      compact: glass,
    })
  }
  b.box(0xf8fffd, x, top - 0.018, z + 0.135, w - 0.056, 0.022, 0.06, light)
}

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
    if (i === 1 || i === 3) {
      b.box(black, x, 5.003, 0.37, 1.245, 1.406, 0.109)
      b.sign(i === 3 ? prints.mealA : prints.mealB, x, 5.003, 0.427, 1.172, 1.313)
      for (const side of [-1, 1]) {
        g.rod(black, [x + 0.33 * side, 5.799, 0.302], [x + 0.33 * side, 5.799, 0.712], 0.026)
        g.pot(black, x + 0.33 * side, 5.745, 0.711, 0.101, 0.116, 0.6)
        g.pot(white, x + 0.33 * side, 5.685, 0.711, 0.093, 0.011, 1, light)
      }
    } else b.sign(prints.lunch, x, 4.837, 0.344, 0.459, 0.822)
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
  b.box(0xc6bbb0, 0, -0.025, -1.437, s.width, 0.187, 3.2, tile)
  b.box(0xddd6c6, 0, 1.49, -3.24, s.width, 3.04, 0.113)
  b.box(white, 0, 2.804, -1.39, s.width, 0.168, 3.526)
  b.box(0xc8904f, end * (h - 0.173), 1.385, -1.442, 0.346, 2.959, 3.371, brick)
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
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 1.623
    b.box(0xd6d8d3, x, 2.683, -1.397, 0.279, 0.088, 2.021, metal)
    b.box(0xfff9e8, x, 2.631, -1.397, 0.228, 0.031, 1.927, light)
  }
  restaurant(s, entry)
  // A full-width refrigerated wall, shared by the two shop sections.
  for (let i = 0; i < 3; i++)
    shelf(s, (i - 1) * 1.457, -2.929, 1.42, s.world.mobile ? 10 : 12, true)
  const pane = (x: number, w: number) => {
    s.pane(x, 1.444, 0.039, w, 2.244)
    b.box(black, x, 0.148, 0.015, w, 0.333, 0.149)
    b.box(black, x + w * 0.5, 1.417, 0.073, 0.056, 2.645, 0.124)
    b.sign(prints.glass, x, 1.067, 0.125, w - 0.026, 0.099)
  }
  b.box(black, 0, 2.53, 0.074, s.width, 0.2, 0.142)
  if (!entry) {
    const span = (s.width - 0.354) / 4
    for (let i = 0; i < 4; i++) {
      const x = -h + 0.354 + (i + 0.5) * span
      pane(x, span)
      if (i !== 1)
        b.sign(
          [prints.offer, prints.tea, prints.coffee, prints.till][i],
          x,
          1.938,
          0.08,
          0.401,
          0.548,
        )
    }
    for (const x of [-1.024, 1.267]) shelf(s, x, -0.47, 2.175, s.world.mobile ? 12 : 14, false)
    // Low stockroom worktop behind the forward rack.
    b.box(white, 0.287, 0.537, -1.36, 2.431, 0.942, 0.44)
    b.box(0x757b7e, 0.287, 1.047, -1.36, 2.539, 0.083, 0.49, metal)
    coffeeMachine(s, 0.285, 1.0885, -1.385)
    return
  }
  b.sign(prints.seven, 0.238, 3.267, 0.424, 1.098, 1.089)
  blade(s, h - 0.261, 3.018, 0.939, 0.684, 0.951, prints.blade, 0xcccdc7)
  const center = metroDoor
  b.box(black, center, 2.33, 0.132, 2.228, 0.187, 0.189)
  b.box(grey, center, 2.33, 0.228, 0.285, 0.082, 0.041, metal)
  for (const sign of [-1, 1]) {
    const x = center + sign * 0.501
    b.box(black, center + sign * 1.027, 1.229, 0.065, 0.064, 2.324, 0.123)
    s.pane(x, 1.152, 0.026, 0.993, 2.171)
    b.box(black, center + sign * 0.981, 1.18, 0.047, 0.038, 2.258, 0.064)
    g.box(0xc4c5bc, center + sign * 0.037, 1.274, 0.128, 0.014, 1.966, 0.041, metal)
    g.box(0xa8a9ab, x, 0.189, 0.121, 0.986, 0.019, 0.017, metal)
    for (const y of [0.261, 2.151]) f.box(0x68635b, x, y, 0.104, 0.943, 0.014, 0.024, metal)
    b.box(black, x, 0.143, 0.086, 0.998, 0.199, 0.066)
    b.sign(prints.glass, x, 1.067, 0.125, 0.98, 0.1)
    b.sign(sign === 1 ? prints.offer : prints.till, x + 0.103 * sign, 1.563, 0.128, 0.303, 0.387)
    g.box(white, x - 0.426 * sign, 1.249, 0.131, 0.042, 0.187, 0.013)
    f.box(0x237452, x - 0.426 * sign, 1.246, 0.139, 0.022, 0.126, 0.005)
  }
  pane((-h - 1.86) / 2, h - 1.86)
  for (const x of [0.718, 1.788]) pane(x, 1.063)
  b.box(black, center, 1.151, 0.083, 0.059, 2.22, 0.104)
  b.sign(prints.wrap, -0.065, 2.505, 0.171, 4.512, 0.399)
  b.box(0xc96530, center, 0.027, 0.405, 2.173, 0.099, 0.639, tile)
  b.box(0x4e4940, center, 0.082, 0.417, 2.034, 0.013, 0.552)
  for (let i = 0; i < 6; i++) f.box(black, center, 0.089, 0.186 + i * 0.088, 1.93, 0.003, 0.025)
  b.box(white, 1.25, 0.539, -1.293, 2.128, 0.954, 0.627)
  b.box(0x6d7275, 1.052, 1.034, -1.293, 2.438, 0.089, 0.727, metal)
  for (let i = 0; i < 2; i++) {
    const x = 0.52 + i * 1.031
    b.box(black, x, 1.171, -1.276, 0.18, 0.251, 0.134, metal)
    b.box(black, x, 1.371, -1.211, 0.417, 0.266, 0.071)
    g.box(0x399180, x, 1.371, -1.171, 0.362, 0.21, 0.013, light)
    b.box(0xb0a89b, x + 0.168, 1.161, -1.04, 0.31, 0.142, 0.181)
  }
  b.box(grey, center, 0.079, 0.11, 2.15, 0.027, 0.113, metal)
  b.box(0x38302e, center, 0.093, 0.111, 2.14, 0.004, 0.012)
  deliveries(s)
  lunchBanner(s)
}
