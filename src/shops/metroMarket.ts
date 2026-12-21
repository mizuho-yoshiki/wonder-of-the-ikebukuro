import { light, metal, tile, type Store } from './mesh.ts'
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
const packs = [0xf1d495, 0xc35125, 0xf8f4e6, 0x86aa6c, 0x326197, 0xdfab52, 0x982f25]

function shelf(s: Store, x: number, z: number, w: number, count: number, glass: boolean) {
  const b = s.base,
    g = s.goods,
    f = s.small
  const levels = glass ? 5 : 4
  const top = 0.29 + levels * 0.31
  b.box(grey, x, top / 2, z - 0.196, w, top, 0.063)
  b.box(0x35393b, x, 0.154, z, w, 0.29, 0.43)
  b.box(white, x, top + 0.058, z, w, 0.13, 0.46)
  if (glass) {
    s.pane(x, top * 0.5 + 0.119, z + 0.224, w, top - 0.217)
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
    b.box(white, x, y, z, w, 0.051, 0.443)
    b.box(0xefeee1, x, y + 0.268, z + 0.132, w, 0.022, 0.061, light)
    g.sign(prints.prices, x, y, z + 0.222, w, 0.054)
    for (let j = 0; j < count; j++) {
      const u = x + w * ((j + 0.5) / count - 0.5),
        color = packs[(i * 2 + Math.floor(j / 3)) % packs.length]
      const dx = w / count - 0.017
      const h = 0.144 + 0.073 * s.random()
      // Bottles behind refrigerator doors; cartons, books and snacks
      // turn broadside to the pavement in the front window.
      if (glass && (i + j) % 3 === 0) {
        g.pot(color, u, y + 0.115, z + 0.072, 0.059, 0.167, 1, 0, 6)
        f.pot(white, u, y + 0.22, z + 0.072, 0.042, 0.045, 0.71, 0, 6)
      } else {
        g.box(color, u, y + 0.03 + h / 2, z + 0.072, dx, h, 0.166)
        f.box(0xf6f0d9, u, y + 0.068 + h * 0.3, z + 0.156, dx * 0.68, 0.047, 0.004)
        f.box(black, u, y + 0.06 + h * 0.3, z + 0.159, dx * 0.42, 0.007, 0.004)
      }
    }
  }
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
      b.rod(black, [u + x, 0.064, 0.629], [u + x, 0.064, 0.69], 0.071)
    for (let i = 0; i < (side === 1 ? 9 : 6); i++) {
      const y = 0.192 + i * 0.112
      b.box(i % 3 === 0 ? 0x184681 : 0x1c549e, u, y, 0.453, 0.649, 0.103, 0.533)
      g.box(0x4275b6, u, y + 0.038, 0.455, 0.683, 0.019, 0.567)
      g.box(0x1a2e43, u, y, 0.722, 0.122, 0.03, 0.008)
      g.box(0xf6ebc2, u - 0.215, y, 0.722, 0.074, 0.045, 0.007)
      for (const dx of [-0.271, -0.146, 0.146, 0.217, 0.271])
        f.box(0x0e335c, u + dx, y, 0.721, 0.011, 0.07, 0.008)
    }
  }
  s.obstacle(1.332, 0.45, 1.4, 0.573)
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
  b.box(0xad8762, end * (h - 0.173), 1.385, -1.442, 0.346, 2.959, 3.371, tile)
  // Continuous horizontal band, with a single square emblem to the right.
  b.box(white, 0, 3.267, 0.167, s.width, 1.123, 0.443)
  for (let i = 0; i < 3; i++) {
    b.box(stripe[i], 0, 3.539 - i * 0.273, 0.399, s.width, 0.179, 0.025)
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
  for (let i = 0; i < 3; i++) shelf(s, (i - 1) * 1.457, -2.929, 1.42, s.world.mobile ? 8 : 10, true)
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
    for (const x of [-1.024, 1.267]) shelf(s, x, -0.47, 2.175, s.world.mobile ? 11 : 14, false)
    // Low stockroom worktop behind the forward rack.
    b.box(white, 0.287, 0.537, -1.36, 2.431, 0.942, 0.44)
    b.box(0x757b7e, 0.287, 1.047, -1.36, 2.539, 0.083, 0.49, metal)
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
    b.box(black, x, 1.18, 0.047, 0.038, 2.258, 0.064)
    b.box(black, x, 0.143, 0.086, 0.998, 0.199, 0.066)
    b.sign(prints.glass, x, 1.067, 0.125, 0.98, 0.1)
    b.sign(sign === 1 ? prints.offer : prints.till, x + 0.103 * sign, 1.563, 0.128, 0.303, 0.387)
    g.box(white, x - 0.426 * sign, 1.249, 0.131, 0.042, 0.187, 0.013)
  }
  pane((-h - 1.86) / 2, h - 1.86)
  for (const x of [0.718, 1.788]) pane(x, 1.063)
  b.box(black, center, 1.151, 0.083, 0.059, 2.22, 0.104)
  b.sign(prints.wrap, -0.065, 2.505, 0.171, 4.512, 0.399)
  b.box(0xc96530, center, 0.06, 0.405, 2.173, 0.099, 0.639, tile)
  b.box(0x4e4940, center, 0.112, 0.417, 2.034, 0.013, 0.552)
  for (let i = 0; i < 6; i++) f.box(black, center, 0.119, 0.186 + i * 0.088, 1.93, 0.003, 0.025)
  b.box(white, 1.25, 0.539, -1.293, 2.128, 0.954, 0.627)
  b.box(0x6d7275, 1.052, 1.034, -1.293, 2.438, 0.089, 0.727, metal)
  for (let i = 0; i < 2; i++) {
    const x = 0.52 + i * 1.031
    b.box(black, x, 1.171, -1.276, 0.18, 0.251, 0.134, metal)
    b.box(black, x, 1.371, -1.211, 0.417, 0.266, 0.071)
    g.box(0x399180, x, 1.371, -1.171, 0.362, 0.21, 0.013, light)
    b.box(0xb0a89b, x + 0.168, 1.161, -1.04, 0.31, 0.142, 0.181)
  }
  deliveries(s)
}
