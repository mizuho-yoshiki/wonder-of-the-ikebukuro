import * as T from 'three'
import { footShade, shelfBoard } from './fixtures.ts'
import { enamel, light, metal, satin, type Store, type V, wrapper } from './mesh.ts'
import { prints } from './metroSigns.ts'
import { promotion } from './packaging.ts'

// Taper the cup towards the foot. The printed area wraps around the
// forward 154 degrees; viewed from the aisle it does not float off the rim.
const tub = new T.CylinderGeometry(1, 0.789, 1, 12, 1, true, -1.344, 2.688)
export function cupNoodles(s: Store, x: number, top: number, row: number) {
  const { base: b, goods: g, small: f } = s
  const rim = 0.058
  // The top bay is shallower under the header cap.
  const rise = row === 2 ? 0.081 : 0.102
  const h = rise - 0.008
  const front = -1.966
  shelfBoard(b, g, x, top, front, 0.891, 0.333, false, false)
  for (let i = 0; i < 7; i++) {
    const u = x + (i - 3) * 0.124
    const flavour = (row + Math.floor(i / 3)) % 3
    const colour = [0x12634a, 0xce3926, 0x154994][flavour]
    const wrap = [prints.soba, prints.spicy, prints.seafood][flavour]
    const n = s.world.mobile ? 8 : 12
    const z = front - 0.069 - 0.024 * s.random() ** 3
    const stack = (i + 2 * row) % 6 === 4 ? 1 : 2
    for (let j = 0; j < stack; j++) {
      const a = (s.random() - 0.5) * 0.57
      const y = top + j * rise
      g.pot(0xede4cd, u, y + h * 0.5, z, 0.0435, h, 1.245, satin, n)
      g.add(tub, 0xffffff, [u, y + h * 0.5, z], [0.056, h, 0.056], satin, [0, a, 0], wrap)
      g.pot(colour, u, y + rise - 0.004, z, rim, 0.008, 1, satin, n)
      f.box(0xf2e1bc, u, y + rise - 0.002, z + 0.055, 0.027, 0.003, 0.021)
    }
    if (stack === 1 || !s.world.mobile) {
      const reserve = z - 0.132
      const layers = (i + row) % 4 === 3 ? 1 : 2
      for (let j = 0; j < layers; j++) {
        const y = top + j * rise
        f.pot(0xe8ddc5, u, y + h * 0.5, reserve, 0.0435, h, 1.245, satin, 8)
        f.add(
          tub,
          0xffffff,
          [u, y + h * 0.5, reserve],
          [0.056, h, 0.056],
          satin,
          [0, -0.33 + j * 0.55, 0],
          wrap,
        )
        f.pot(colour, u, y + rise - 0.004, reserve, rim, 0.008, 1, satin, 8)
      }
    }
    if (i % 3 === 0) f.sign(prints.cupPrice, u, top - 0.022, front + 0.014, 0.067, 0.034)
  }
}

// Rounded triangular rice packets. Keep a compact shared solid for the
// wrapper and save the pull tab and flavour sticker for the nearest layer.
function parcel() {
  const outline = new T.Shape()
  outline.moveTo(-0.052, 0)
  outline.lineTo(0.052, 0)
  outline.quadraticCurveTo(0.079, 0, 0.063, 0.032)
  outline.lineTo(0.018, 0.12)
  outline.quadraticCurveTo(0, 0.148, -0.018, 0.12)
  outline.lineTo(-0.063, 0.032)
  outline.quadraticCurveTo(-0.079, 0, -0.052, 0)
  const form = new T.ExtrudeGeometry(outline, {
    depth: 0.046,
    curveSegments: 3,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.003,
    bevelSegments: 1,
  })
  form.translate(0, 0.003, -0.023)
  form.attributes.uv.array.fill(0.5)
  return form
}
const rice = parcel()
const plum = 0x993526
const fillings = [0xb34336, 0x658849, 0xf3c14b]
const seaweed = 0x243632

export function breakfast(s: Store, x: number, y: number, front: number, width: number, nigiri = x < 0) {
  const { base: b, goods: g, small: f } = s
  const board = shelfBoard(b, g, x, y, front, width, 0.36)
  const count = nigiri ? 12 : 10
  const pitch = (width - 0.035) / count
  for (let j = 0; j < count; j++) {
    const u = x + (j - (count - 1) * 0.5) * pitch
    if (j % 2 === 0) {
      const edge = u + pitch / 2
      f.box(0x837b74, edge, y - 0.023, front + 0.016, 0.089, 0.049, 0.006, metal)
      f.sign(nigiri ? prints.ricePrice : prints.sandwichPrice, edge, y - 0.023, front + 0.02, 0.083, 0.046)
    }
    if (j === (nigiri ? 9 : 3)) continue
    const z = front - 0.083 - (j % 4 === 2 ? 0.052 : 0)
    const id = Math.floor(j / 2) % 3
    if (nigiri) {
      const lean = (s.random() - 0.5) * 0.18
      for (let k = 0; k < (j % 3 && !s.world.mobile ? 2 : 1); k++) {
        const d = z - k * 0.092
        const turn: V = [0, lean, 0]
        const at = (dx: number, h: number, dz: number): V => [
          u + Math.cos(lean) * dx + Math.sin(lean) * dz,
          y + h,
          d - Math.sin(lean) * dx + Math.cos(lean) * dz,
        ]
        g.add(rice, seaweed, at(0, 0, 0), [1, 1, 1], satin, turn)
        g.box(0xfffcf0, ...at(0, 0.063, 0.028), 0.052, 0.092, 0.003, satin, lean)
        if (k) continue
        f.box(plum, ...at(0, 0.122, 0.028), 0.013, 0.052, 0.003, satin, lean)
        f.box(0xe9e2d7, ...at(0, 0.143, 0), 0.035, 0.012, 0.021, satin, lean)
        f.sign([830, 826 + id * 62, 202, 62], ...at(0, 0.067, 0.031), 0.075, 0.026, lean)
        for (let l = 0; l < 4; l++)
          f.box(0x504746, ...at(0, 0.046 - 0.006 * l, 0.03), 0.036 - (l % 2) * 0.01, 0.002, 0.001, 0, lean)
      }
    } else {
      // Two slices in the same bag. The filling stays clear of its neighbour.
      const cream = 0xffe9bf
      for (const t of [-1, 1]) {
        const bx = u + t * 0.043
        g.box(0xc2763f, bx, y + 0.083, z, 0.081, 0.166, 0.129, satin)
        g.box(cream, bx, y + 0.084, z + 0.003, 0.075, 0.159, 0.129)
        g.box(fillings[id], bx, y + 0.084, z + 0.005, 0.025, 0.143, 0.129)
        f.box(0x72a244, bx + 0.012, y + 0.085, z + 0.007, 0.008, 0.131, 0.13)
      }
      g.box(0xf7eddf, u, y + 0.039, z + 0.076, 0.166, 0.052, 0.01, satin)
      f.box(fillings[id], u, y + 0.028, z + 0.082, 0.155, 0.007, 0.003)
      f.box(0xd3ccba, u, y + 0.046, z + 0.083, 0.115, 0.007, 0.003)
      f.box(0xece9da, u, y + 0.178, z, 0.149, 0.026, 0.012, satin)
    }
    footShade(f, board, [u, y, z], 0.166, nigiri ? 0.084 : 0.177)
  }
  if (nigiri) {
    g.box(0x2c5240, x, y + 0.361, front + 0.038, 0.421, 0.183, 0.015)
    g.sign(promotion.rice, x, y + 0.361, front + 0.048, 0.403, 0.173, 0, 0, wrapper)
    for (const side of [-1, 1])
      g.box(0x535049, x + 0.154 * side, y + 0.334, front - 0.012, 0.019, 0.034, 0.104, metal)
  }
}

// Machines are handed along the checkout. The single spout, selection
// panel and drip tray face the aisle. Only lids and stirrers are self-service.
export function coffeeMachine(s: Store, x: number, y: number, z: number) {
  const { base: b, goods: g, small: f } = s
  const chrome = 0xbcb6b1,
    dark = 0x19161a
  // Recess the lower casing behind the drip tray. A cup must actually
  // fit under the spout, with space to slide in from the customer side.
  b.box(0x615c56, x, y + 0.312, z - 0.056, 0.385, 0.624, 0.378, metal)
  b.box(0x514d49, x, y + 0.445, z + 0.189, 0.385, 0.358, 0.112, metal)
  for (const side of [-1, 1])
    b.box(chrome, x + side * 0.166, y + 0.134, z + 0.169, 0.048, 0.268, 0.072, metal)
  for (const side of [-1, 1]) {
    g.box(chrome, x + side * 0.164, y + 0.327, z + 0.251, 0.048, 0.593, 0.096, metal)
    f.box(0xf7f0d2, x + side * 0.141, y + 0.428, z + 0.297, 0.004, 0.353, 0.009, metal)
    // The Blender bands surround the hoppers. Keep both removable lids apart.
    g.pot(0x401f11, x + side * 0.078, y + 0.698, z + 0.025, 0.071, 0.148, 1.025, enamel)
    g.pot(dark, x + side * 0.078, y + 0.779, z + 0.025, 0.077, 0.017, 1, satin)
  }
  for (const side of [-1, 1]) {
    const u = x + 0.194 * side
    f.box(0x8a8680, u, y + 0.377, z, 0.007, 0.336, 0.347, metal)
    f.box(0x5c5854, u + 0.004 * side, y + 0.377, z, 0.003, 0.329, 0.336, metal)
    for (let j = 0; j < 15; j++)
      f.box(0x1d1a19, u + 0.006 * side, y + 0.235 + 0.019 * j, z, 0.003, 0.008, 0.294)
    for (const k of [-0.18, 0.18]) g.box(0x383536, u, y + 0.032, z + k, 0.02, 0.063, 0.041)
  }
  b.box(dark, x, y + 0.446, z + 0.248, 0.293, 0.359, 0.103, satin)
  b.box(dark, x, y + 0.142, z + 0.138, 0.284, 0.251, 0.012)
  g.box(0x4d4949, x, y + 0.595, z + 0.299, 0.238, 0.037, 0.008, satin)
  f.sign(promotion.coffee, x, y + 0.548, z + 0.305, 0.151, 0.069, 0, 0, wrapper)
  for (let i = 0; i < 2; i++) {
    const row = y + 0.467 - i * 0.083
    const c = i ? 0x309aef : 0xde2812
    g.box(c, x, row, z + 0.302, 0.204, 0.01, 0.006, light)
    for (const a of [-0.059, 0.059]) {
      f.rod(chrome, [x + a, row - 0.036, z + 0.298], [x + a, row - 0.036, z + 0.311], 0.021, metal, 12)
      f.rod(dark, [x + a, row - 0.036, z + 0.31], [x + a, row - 0.036, z + 0.313], 0.016, 0, 10)
      f.box(c, x + a, row - 0.036, z + 0.314, 0.021, 0.004, 0.002, light)
    }
  }
  b.box(dark, x, y + 0.032, z + 0.265, 0.283, 0.064, 0.246, satin)
  g.pot(chrome, x, y + 0.065, z + 0.274, 0.109, 0.012, 1, metal, 16)
  f.pot(dark, x, y + 0.072, z + 0.278, 0.063, 0.006, 1, satin, 16)
  g.pot(chrome, x, y + 0.249, z + 0.274, 0.024, 0.05, 0.87, metal)
  for (let k = 0; k < 11; k++)
    f.box(0x453835, x + (k - 5) * 0.016, y + 0.077, z + 0.285, 0.008, 0.003, 0.102)
}
