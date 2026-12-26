import * as T from 'three'
import { footShade, shelfBoard } from './fixtures.ts'
import { enamel, light, metal, satin, type Store, type V, wrapper } from './mesh.ts'
import { prints } from './metroSigns.ts'
import { offer } from './packaging.ts'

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

export function breakfast(s: Store, x: number, y: number, front: number, width: number) {
  const { base: b, goods: g, small: f } = s
  const board = shelfBoard(b, g, x, y, front, width, 0.36)
  const nigiri = x < 0
  const count = nigiri ? 12 : 10
  const pitch = (width - 0.035) / count
  for (let j = 0; j < count; j++) {
    const u = x + (j - (count - 1) * 0.5) * pitch
    if (j % 2 === 0) {
      const edge = u + pitch / 2
      f.box(0x837b74, edge, y - 0.023, front + 0.016, 0.089, 0.049, 0.006, metal)
      f.sign(
        [prints.prices[0] + (nigiri ? 0 : 600), 872, 200, 140],
        edge,
        y - 0.023,
        front + 0.02,
        0.083,
        0.046,
      )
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
          f.box(
            0x504746,
            ...at(0, 0.046 - 0.006 * l, 0.03),
            0.036 - (l % 2) * 0.01,
            0.002,
            0.001,
            0,
            lean,
          )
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
    g.sign(offer(6), x, y + 0.361, front + 0.048, 0.403, 0.173, 0, 0, wrapper)
    for (const side of [-1, 1])
      g.box(0x535049, x + 0.154 * side, y + 0.334, front - 0.012, 0.019, 0.034, 0.104, metal)
  }
}

export function coffeeMachine(s: Store, x: number, y: number, z: number) {
  const { base: b, goods: g, small: f } = s
  const chrome = 0x909090,
    dark = 0x312e31
  b.box(dark, x, y + 0.322, z, 0.519, 0.643, 0.421, metal)
  b.box(chrome, x, y + 0.411, z + 0.211, 0.537, 0.226, 0.034, metal)
  b.box(0x232325, x, y + 0.581, z + 0.169, 0.539, 0.125, 0.147)
  b.box(0xb9a995, x, y + 0.035, z + 0.28, 0.509, 0.068, 0.16, metal)
  for (const side of [-1, 1]) {
    const dx = x + 0.123 * side
    g.box(dark, dx, y + 0.412, z + 0.232, 0.186, 0.137, 0.013, satin)
    g.box(side > 0 ? 0xdd8244 : 0x58a99b, dx, y + 0.399, z + 0.241, 0.143, 0.074, 0.009, light)
    f.box(0x38281d, dx, y + 0.429, z + 0.247, 0.125, 0.021, 0.003)
    g.pot(chrome, dx, y + 0.288, z + 0.268, 0.031, 0.063, 0.765, metal)
    g.box(chrome, dx, y + 0.305, z + 0.236, 0.084, 0.051, 0.097, metal)
    g.pot(0x5b3925, dx, y + 0.72, z - 0.011, 0.109, 0.147, 1.02, enamel)
    g.pot(dark, dx, y + 0.798, z - 0.011, 0.114, 0.019, 1, satin)
    for (let k = 0; k < 10; k++)
      f.pot(0xf7ede0, x + 0.39 * side, y + 0.066 + k * 0.021, z + 0.035, 0.044, 0.131, 1.233, satin)
    f.pot(0xa99d89, x + 0.39 * side, y + 0.321, z + 0.035, 0.048, 0.004, 1, satin)
  }
  g.sign(offer(5), x, y + 0.581, z + 0.244, 0.48, 0.118, 0, 0, wrapper)
  for (let k = 0; k < 13; k++)
    f.box(0x453835, x + (k - 6) * 0.036, y + 0.069, z + 0.285, 0.014, 0.003, 0.121)
}
