import { shinkoGarden, apronBeds, wardPanel, hedgeBounds, exitHedge } from './junctionGarden.ts'
import * as T from 'three'
import type { World } from './world'
import { Batch, type V } from './shops/mesh.ts'
import { elevation } from './pavement.ts'
import {
  districts,
  boarding,
  elevator,
  stepLamp,
  callPanel,
  liftNotice,
  unprinted,
  exitDecal,
} from './junctionArt.ts'
import {
  accessBounds,
  c9,
  liftFins,
  liftSlats,
  liftWall,
  liftBridge,
  hoods,
  escalators,
  parkStair,
  hasStairs,
  hoodHeight,
  hoodEnd,
  hoodDepth,
  hoodInset,
  type Head,
} from './junctionAccess.ts'

// The short street-level view down into each well is part of the exterior.
// The underground route is not yet open. Axes: across, up, towards street.
const iron = 0x302c2a,
  rim = 0x171d20,
  stainless = 0xb2b2a8
export function streetFlight(b: Batch, glass: Batch, lit: Batch, head: Head) {
  const { width: w, run: l } = head
  const a = w / 2,
    sill = a - 0.294
  const end = l - 0.19
  const top = 0.88
  const run = 6.79
  const rise = 3.82
  const count = 23
  const lane = sill / 2
  const single = head === parkStair
  const fixed = hasStairs(head)
  const pitch = run / count
  const halfRail = (d: number, y: number) => [d, y] as const
  const line = [
    halfRail(0.238, 0.62),
    halfRail(0.279, 0.81),
    halfRail(0.411, 0.94),
    halfRail(0.64, 1.014),
    halfRail(0.91, 1.007),
    halfRail(1.25, 0.927),
    halfRail(1.5, 0.84),
    halfRail(7.38, -2.51),
    halfRail(7.86, -2.71),
    halfRail(8.39, -2.81),
    halfRail(l - 0.18, -2.81),
  ]
  // Beige stone caps, divided side tiles, counterflashing and dark return.
  for (const dir of [-1, 1]) {
    const x = dir * (a - 0.143)
    b.box(0x9f9485, x, -1.947, -l / 2, 0.29, 4.58, l)
    b.box(0xb5aa9b, x, 0.427, -l / 2, 0.306, 0.11, l + 0.03)
    b.box(0x817568, x, 0.369, -l / 2, 0.295, 0.018, l)
    for (let i = 0; i < 13; i++) {
      const d = (l * (i + 0.5)) / 13
      b.box(i % 3 === 1 ? 0xbfb2a3 : 0xcbbdad, x, 0.209, -d, 0.299, 0.288, l / 13 - 0.014)
      b.box(0x706b60, x, 0.044, -d, 0.315, 0.076, l / 13 - 0.014)
    }
    for (let i = 0; i < 9; i++) {
      b.box(i > 3 ? 0x8a8d87 : 0xceccc0, dir * sill, -0.132 - i * 0.415, -l / 2, 0.031, 0.406, l - 0.12)
    }
    if (single || (fixed && dir < 0)) continue
    b.rod(stainless, [dir * (sill - 0.081), 0.64, -0.27], [dir * (sill - 0.081), 0.64, -0.87], 0.034, 0, 9)
    b.rod(stainless, [dir * (sill - 0.081), 0.64, -0.87], [dir * (sill - 0.081), -3.09, -7.63], 0.034, 0, 9)
  }
  b.box(0x6a665b, 0, -2.1, -end - 0.065, w, 4.86, 0.21)
  b.box(0x262b2c, 0, -2.279, -end + 0.049, w - 0.54, 3.15, 0.046)
  b.box(0xa6997e, 0, -0.4, -end + 0.053, w - 0.54, 0.692, 0.028)
  if (single) {
    // Small directory under a shallow arch, visible between both rails.
    const back = end - 0.112
    const r = sill - 0.011
    for (let i = 0; i < 23; i++) {
      const u = (i - 11) / 11
      const h = 0.614 * Math.sqrt(1 - u * u)
      b.box(iron, u * (r - 0.051), 0.078 + h * 0.5, -back, (r * 2) / 23 + 0.002, 0.761 + h, 0.132)
      b.box(0x9d8975, u * (r - 0.051), 0.445 + h, -back, (r * 2) / 23 + 0.002, 0.02, 0.151)
    }
    b.box(iron, 0, -0.317, -back, r * 2, 0.696, 0.131)
    b.box(0xe3e3d7, 0, 0.137, -back + 0.081, 1.602, 0.87, 0.041)
    lit.sign(stepLamp, 0, 0.268, -back + 0.108, 1.443, 0.263)
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 0.198
      b.pot(i === 2 ? 0xa78e6d : 0x42352d, x, -0.013, -back + 0.115, 0.064, 0.098)
      b.box(0x3e4343, x, -0.154, -back + 0.115, 0.105, 0.018, 0.013)
    }
  } else lit.sign(stepLamp, 0, -0.411, -end + 0.081, 2.65, 0.484)
  for (const y of [-1.13, -1.94, -2.65]) {
    b.box(0x242121, 0, y, -end + 0.13, 2.62, 0.137, 0.18)
    lit.box(0xffedc6, 0, y - 0.03, -end + 0.24, 2.31, 0.052, 0.087)
  }
  b.box(0x5e5c53, 0, -rise - 0.104, -l / 2, 2 * sill, 0.194, l)
  b.box(0x4c5050, 0, -0.052, -0.33, 2 * sill, 0.137, 1.12)
  for (const s of [-1, 1]) {
    if (single && s > 0) break
    const x = single ? 0 : lane * s
    if (fixed && s < 0) {
      // C8 places steps left of the escalator. At 2a the same flight
      // spans the full width and returns into both tiled walls.
      const half = single ? sill : lane
      // Two handrail heights return into the wall and the dividing rail.
      b.box(0x85807a, x, 0.009, -0.388, 2 * half - 0.053, 0.014, 0.782)
      for (let i = 0; i < count; i++) {
        const d = top + pitch * (i + 0.5),
          y = (-rise * (i + 1)) / count
        b.box(i < 14 ? 0x64615c : 0x40403f, x, y - 0.092, -d, 2 * half - 0.066, 0.184, pitch + 0.005)
        b.box(0x98938c, x, y + 0.012, -d + pitch * 0.463, 2 * half - 0.081, 0.027, 0.042)
      }
      for (const sign of [-1, 1]) {
        const xx = x + sign * (half - 0.149)
        for (let i = 0; i < 7; i++) {
          const t = 0.241 + i * 1.23
          const y = -Math.max(0, ((t - top) * rise) / run)
          if (sign > 0 && !single) b.pot(stainless, xx, y + 0.337, -t, 0.035, 1.094)
          else b.rod(stainless, [xx + sign * 0.152, y + 0.601, -t], [xx, y + 0.603, -t], 0.021)
        }
        for (const y of [0.659, 0.899]) {
          b.rod(stainless, [xx, y - 0.142, -0.237], [xx, y, -0.237], 0.033, 0, 8)
          b.rod(stainless, [xx, y, -0.237], [xx, y, -top], 0.033, 0, 8)
          b.rod(stainless, [xx, y, -top], [xx, y - rise, -top - run], 0.033, 0, 8)
        }
      }
      for (const dir of single ? [-1, 1] : [-1])
        for (let j = 0; j < 8; j++)
          for (let i = 0; i < 11; i++)
            b.box(
              (i + 3 * j) % 7 === 0 ? 0xb1b0a6 : 0xd6d5c9,
              dir * (sill - 0.013),
              0.434 - 0.1335 * j,
              -0.167 - i * 0.272 - (j % 2) * 0.126,
              0.032,
              0.126,
              0.264,
            )
      continue
    }
    b.box(0x9e9e93, x, 0.012, -0.294, 2 * lane - 0.24, 0.033, 0.724)
    for (let j = -14; j <= 14; j++) b.box(0x747672, x + j * 0.05, 0.031, -0.28, 0.016, 0.007, 0.632)
    b.box(0x373c3e, x, 0.012, -0.73, 2 * lane - 0.233, 0.03, 0.158)
    for (let i = 0; i < count; i++) {
      const d = top + pitch * (i + 0.5),
        y = (-rise * i) / count
      const width = 2 * lane - 0.253
      b.box(i > 12 ? 0x3c4041 : 0x666763, x, y - 0.097, -d, width, 0.19, pitch + 0.006)
      b.box(i > 12 ? 0x656764 : 0x8e8d86, x, y - 0.014, -d, width, 0.028, pitch)
      b.box(i < 12 ? 0xe2b24a : 0x867038, x, y + 0.004, -d + pitch * 0.37, width, 0.012, 0.031)
      for (const sign of [-1, 1])
        b.box(0x393d3c, x + (lane - 0.118) * sign, y + 0.01, -d, 0.021, 0.158, pitch + 0.01)
    }
  }
  if (single) return
  for (const x of [-sill + 0.102, 0, sill - 0.102]) {
    if (fixed && x < 0) continue
    // Smoke-tinted balustrade and paired rubber handrails on the spine.
    for (let i = 1; i < line.length; i++) {
      const [u, h] = line[i - 1],
        [v, k] = line[i]
      const angle = Math.atan2(k - h, v - u)
      const length = Math.hypot(k - h, v - u)
      const wide = x === 0 ? 0.267 : 0.19
      for (const s of x === 0 ? (fixed ? [1] : [-1, 1]) : [0]) {
        const xx = x + s * 0.072
        b.rod(rim, [xx, h, -u], [xx, k, -v], 0.048, 0, 8)
        b.rod(stainless, [xx, h - 0.071, -u], [xx, k - 0.071, -v], 0.033)
      }
      if (i < 4) continue
      b.box(0x737b80, x, (h + k) / 2 - 0.796, -(u + v) / 2, wide, 0.456, length + 0.021, 0, 0, angle)
      glass.box(0x9eb7b4, x, (h + k) / 2 - 0.426, -(u + v) / 2, 0.084, 0.84, length + 0.02, 0, 0, angle)
    }
    b.box(0x595d60, x, 0.36, -0.558, x === 0 ? 0.267 : 0.19, 0.706, 0.42)
    b.box(0x20282b, x, 0.516, -0.329, 0.15, 0.255, 0.044)
    lit.box(x < 0 || fixed ? 0xf28861 : 0x68f4ac, x, 0.527, -0.3, 0.093, 0.028, 0.016)
  }
}

// One strip per half ellipse, with a continuous reveal above the
// curved glass. Sampling the inner and outer edges at the same angles
// keeps the rim at a single height, including at the two tangencies.
export function streetVisor(b: Batch, glass: Batch, { width, run }: Head) {
  const rad = width / 2 - hoodInset,
    segments = 30
  const hood = new T.Shape()
  hood.moveTo(rad, hoodEnd)
  for (const s of [1, -1]) {
    const end = s > 0 ? hoodEnd : run - hoodEnd
    function trace(path: T.Shape, offset: number, reverse = false) {
      for (let i = 0; i <= segments; i++) {
        const a = ((reverse ? segments - i : i) * Math.PI) / segments
        const x = s * (rad + offset) * Math.cos(a),
          z = end - s * (hoodDepth + offset) * Math.sin(a)
        if (i === 0 && !reverse && offset !== 0) path.moveTo(x, z)
        else path.lineTo(x, z)
      }
    }
    trace(hood, 0)
    function returnBand(color: number, y: number, height: number, half: number) {
      const arc = new T.Shape()
      trace(arc, half)
      trace(arc, -half, true)
      arc.closePath()
      const band = new T.ExtrudeGeometry(arc, { depth: height, bevelEnabled: false, steps: 1 })
      b.add(band, color, [0, y - height / 2, 0], [1, 1, 1], 0, [-Math.PI / 2, 0, 0])
      band.dispose()
    }
    returnBand(iron, 3.627, 0.205, 0.0715)
    returnBand(0x88715b, 3.653, 0.012, 0.078)
  }
  hood.closePath()
  const roof = new T.ShapeGeometry(hood)
  glass.add(roof, 0x75a194, [0, hoodHeight, 0], [1, 1, 1], 0, [-Math.PI / 2, 0, 0])
  roof.dispose()
}

function echika(b: Batch, glass: Batch, lit: Batch, head: Head) {
  const { width: w, run: l } = head
  const a = w / 2,
    post = a - hoodInset
  streetFlight(b, glass, lit, head)
  // Mullions stand on the stone, clear glass between them. The upper half
  // extends past the sign in a round-ended visor on scrolled brackets.
  const n = 5
  for (const s of [-1, 1]) {
    const x = s * post
    for (let i = 0; i <= n; i++) {
      const z = -0.14 - ((l - 0.3) * i) / n
      const r = i === 0 || i === n ? 0.099 : 0.071
      b.pot(iron, x, 2.109, z, r, 3.284, 1, 0, 14)
      for (const y of [0.523, 0.679, 3.19, 3.36, 3.621]) {
        b.pot(i === 0 ? 0x564739 : 0x504b43, x, y, z, r + 0.024, 0.055)
      }
      if (i < n) {
        const dz = (l - 0.3) / n
        glass.box(0x92b5a5, x, 1.993, z - dz / 2, 0.019, 3.018, dz - 0.014)
        for (const h of [1.16, 2.53]) {
          b.rod(0x898d84, [x, h, z], [x, h, z - dz], 0.015)
          b.pot(0xc3c6c1, x, h, z - 0.13, 0.046, 0.09)
        }
      }
    }
    lit.sign(exitDecal(head.code), x + s * 0.022, 1.796, -1.157, 0.354, 0.354, (s * Math.PI) / 2)
    b.box(iron, x, 3.63, -l / 2, 0.172, 0.203, l - 0.045)
    b.box(0x837561, x + s * 0.082, 3.7, -l / 2, 0.036, 0.024, l)
    b.box(rim, x, 0.485, -l / 2, 0.079, 0.035, l - 0.058)
    // Hooked braces outside the face of the transom.
    b.rod(iron, [x, 2.807, -0.081], [x, 3.57, 0.571], 0.028)
    let last: V = [x, 3.55, 0.559]
    for (let i = 1; i <= 12; i++) {
      const t = (i / 12) * 5.09,
        r = 0.196 - i * 0.013
      const p: V = [x, 3.364 + r * Math.cos(t), 0.559 + r * Math.sin(t)]
      b.rod(iron, last, p, 0.019)
      last = p
    }
  }
  const plank = w - 0.352
  b.box(iron, 0, 2.912, -0.15, plank, 0.797, 0.169)
  b.box(0x8f8469, 0, 2.912, -0.058, plank - 0.088, 0.707, 0.026)
  lit.sign(boarding, 0, 2.912, -0.037, plank - 0.157, head === parkStair ? 0.53 : 0.656)
  for (const y of [2.473, 3.335]) b.box(rim, 0, y, -0.151, plank, 0.079, 0.21)
  const repeats = head === parkStair ? 3 : 4
  for (let i = -repeats; i <= repeats; i++) {
    const x = i * 0.381
    for (const sign of [-1, 1]) {
      let last: V = [x + sign * 0.178, 3.352, -0.15]
      for (let t = 1; t <= 7; t++) {
        const theta = t * 0.664
        const p: V = [x + sign * (0.052 + 0.126 * Math.cos(theta)), 3.435 + 0.078 * Math.sin(theta), -0.15]
        b.rod(iron, last, p, 0.011)
        last = p
      }
    }
  }
  streetVisor(b, glass, head)
  for (let i = 0; i <= n; i++) {
    const z = -0.14 - ((l - 0.3) * i) / n
    b.box(iron, 0, 3.623, z, post * 2, 0.142, 0.092)
    b.box(0x908675, 0, 3.703, z, post * 2, 0.035, 0.039)
  }
  if (head === parkStair) {
    lit.sign(exitDecal(head.code), 0, 1.831, -l + 0.126, 0.428, 0.428, Math.PI)
    // Recessed black arches seen successively through the plate glass.
    for (let j = 1; j <= n; j++) {
      const z = -0.14 - ((l - 0.3) * j) / n
      for (const side of [-1, 1]) {
        let previous: V = [side * (post - 0.014), 2.713, z]
        for (let i = 1; i <= 12; i++) {
          const a = (i / 12) * Math.PI * 0.5
          const next: V = [side * (post - 0.014) * Math.cos(a), 2.713 + 0.653 * Math.sin(a), z]
          b.rod(iron, previous, next, 0.043, 0, 7)
          previous = next
        }
        b.rod(iron, [side * (post - 0.043), 3.523, z], [side * 0.269, 3.368, z], 0.024)
        b.rod(iron, [side * (post - 0.043), 3.048, z], [side * 0.863, 3.516, z], 0.025)
      }
    }
  }
  for (const x of [-1.18, 0, 1.18]) b.box(0x3b3531, x, 3.692, -l / 2, 0.053, 0.068, l - 0.19)
  b.box(iron, 0, 0.519, -l + 0.149, w, 0.121, 0.145)
  b.box(iron, 0, 2.368, -l + 0.154, w, 0.044, 0.062)
  glass.box(0x97baa9, 0, 2.006, -l + 0.15, w - 0.33, 3.055, 0.023)
}

function lift(b: Batch, glass: Batch, lit: Batch) {
  const { width: w, run: l } = c9
  const cream = 0xd2d0c6
  b.box(0x6f756b, 0, 1.76, -(l + 1.26) / 2, w, 3.55, l - 1.26)
  b.box(0xdbd9cc, 0, 1.505, -1.273, w, 3.077, 0.096)
  const wall = 0xd9dace,
    trim = 0x81817a
  // The door is offset away from the right-hand call panel. A glazed
  // windbreak with black skirting frames the inset vestibule (C9).
  b.box(0x716d69, 0, 0.025, -0.63, w, 0.061, 1.28)
  for (const x of [-1.03, -0.26, 0.51]) b.box(0x4f4c48, x, 0.057, -0.63, 0.008, 0.006, 1.25)
  b.box(0x383835, 0, 0.056, -0.508, w, 0.008, 0.012)
  for (const y of [0.637, 1.338, 2.321]) b.box(0x706d60, 0, y, -1.218, w, 0.011, 0.012)
  for (const x of [-1.23, -0.494, 0.243, 0.98]) b.box(0x9c998b, x, 1.56, -1.219, 0.009, 2.832, 0.012)
  b.box(0x282929, 0, 0.328, -1.205, w, 0.547, 0.066)
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.115)
    b.pot(stainless, x, 1.554, -0.103, 0.112, 3.105, 1, 0, 20)
    b.pot(0x272925, x, 0.324, -0.103, 0.123, 0.655)
    for (const y of [0.664, 1.437, 2.371]) b.pot(0x292c2a, x, y, -0.103, 0.117, 0.022)
    glass.box(0xb4c6c4, x, 1.677, -0.672, 0.051, 2.259, 1.173)
    b.box(0x232826, x, 0.328, -0.651, 0.105, 0.594, 1.21)
    b.box(stainless, x, 0.659, -0.65, 0.111, 0.033, 1.23)
    b.box(0x333838, x, 2.701, -0.667, 0.078, 0.043, 1.195)
    b.box(trim, x, 1.673, -1.127, 0.067, 2.081, 0.098)
  }
  const hatch = -0.342
  b.box(0x404443, hatch, 1.173, -1.148, 1.639, 2.344, 0.125)
  for (const s of [-1, 1]) {
    const x = hatch + s * 0.375
    b.box(trim, hatch + s * 0.784, 1.177, -1.079, 0.068, 2.278, 0.053)
    b.box(0x9d9e98, x, 1.146, -1.064, 0.742, 2.147, 0.054)
    b.box(0x454c4f, x, 1.214, -1.033, 0.189, 1.61, 0.027)
    b.box(0x203039, x, 1.214, -1.011, 0.156, 1.581, 0.014)
    for (let i = 0; i < 4; i++) b.box(0x5a737f, x - 0.051 + i * 0.034, 1.222, -1.002, 0.006, 1.569, 0.006)
  }
  b.box(trim, hatch, 2.312, -1.08, 1.638, 0.094, 0.046)
  b.box(0xbbafa2, hatch, 0.065, -1.066, 1.67, 0.042, 0.125)
  b.box(0x343536, 0.59, 1.484, -1.167, 0.137, 0.455, 0.078)
  b.box(0x3a403e, 0.59, 0.991, -1.167, 0.137, 0.447, 0.078)
  for (const y of [1.44, 1.06]) {
    b.box(0xa8a48a, 0.59, y, -1.114, 0.103, 0.144, 0.041)
    b.box(0x333534, 0.59, y, -1.088, 0.078, 0.084, 0.016)
    lit.box(0xffdc9e, 0.59, y, -1.078, 0.054, 0.057, 0.012)
  }
  lit.sign(callPanel, 0.796, 1.928, -1.189, 0.319, 0.249)
  lit.sign(liftNotice, 0.885, 0.416, -1.15, 0.583, 0.193)
  b.box(0x242a27, -0.149, 2.553, -1.173, 2.051, 0.291, 0.09)
  b.box(cream, -0.149, 2.553, -1.103, 0.027, 0.296, 0.061)
  for (let i = 0; i < 6; i++) b.box(0x535555, -0.149, 2.45 + i * 0.04, -1.115, 2.046, 0.016, 0.029)
  b.box(cream, 0, 3.079, -0.599, w, 0.694, 1.32)
  b.box(wall, 0, 2.733, -0.616, w - 0.124, 0.032, 1.213)
  for (const x of [-0.981, -0.13, 0.729]) b.box(0x6b6a64, x, 2.716, -0.61, 0.012, 0.008, 1.25)
  for (const x of [-0.722, 0.651]) lit.box(0xffefce, x, 2.709, -0.653, 0.173, 0.02, 0.104)
  b.box(0x171e1e, 0, 3.118, 0.09, 2.573, 0.58, 0.085)
  lit.sign(elevator, 0, 3.124, 0.145, 2.441, 0.5)
  // Short T at the call button. Carry on to the junction of the surface
  // guidance path outside the closed portal.
  const slope = Math.atan2(0.056, liftBridge)
  const ramp = Math.hypot(liftBridge, 0.056)
  b.box(0x79776d, 0, 0.012, liftBridge * 0.5, w - 0.28, 0.03, ramp, 0, 0, slope)
  b.box(0xb9a469, 0, 0.039, liftBridge * 0.5, 0.359, 0.023, ramp + 0.004, 0, 0, slope)
  b.box(0xb9a469, 0, 0.065, -0.36, 0.359, 0.021, 0.729)
  for (const x of [-0.128, -0.043, 0.043, 0.128]) {
    b.box(0xdbc078, x, 0.058, liftBridge * 0.5, 0.033, 0.015, ramp, 0, 0, slope)
    b.box(0xdbc078, x, 0.083, -0.358, 0.033, 0.017, 0.722)
  }
  b.box(0xbfa967, 0, 0.072, -0.864, 0.822, 0.022, 0.283)
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 11; i++) b.pot(0xe2c982, -0.36 + i * 0.072, 0.088, -0.786 - j * 0.076, 0.016, 0.016)
  // The rear low envelope follows PLATEAU. The use behind the screen
  // cannot be established from the pavement, so there is no stair here.
  const { u, d, width, depth, angle } = liftWall
  b.box(0x303c38, u, 1.712, -d, width, 3.449, depth, 0, angle)
  for (const s of liftSlats) b.box(0x59614e, s.u, 1.78, -s.d, s.width, 3.226, s.depth)
  for (const s of liftFins) b.box(0x364332, s.u, 1.831, -s.d, s.width, 3.661, s.depth)
  for (const y of [3.45, 4.146]) b.box(0x747e67, -4.02, y, -0.115, 10.874, 0.064, 0.062)
  for (let i = 0; i < 67; i++) {
    const x = -1.42 + 0.162 * i
    b.box(0x8a8a71, -x, 3.795, -0.125, 0.018, 0.667, 0.019)
  }
  // A dark perforated screen behind the evergreen trailing vines.
  // Use the park leaf material (park.ts) so they respond to weather.
  b.box(0x242a25, -4.02, 3.807, -0.315, 10.895, 0.729, 0.111)
  for (let j = 0; j < 5; j++) b.box(0x586353, -4.02, 3.501 + j * 0.149, -0.13, 10.794, 0.019, 0.022)
  b.box(0x3b4336, -4.02, 4.13, -0.197, 10.892, 0.248, 0.435)
}

// Theatre-dori, the recessed strip between the blue corner sign and the
// first civic window. Folded glazing above a bronze plinth, not a flat
// panel. Share the lit street geometry, keeping the fins at all distances.
export function shinkoScreen(b: Batch, head: Head) {
  const { at, yaw, beds } = shinkoGarden
  const base = elevation(...at(0, 0)) - elevation(head.x, head.z)
  const p = (u: number, y: number, d: number): V => {
    const [x, z] = head.local(...at(u, d))
    return [x, base + y, -z]
  }
  const a = yaw - head.yaw
  for (const { u, d, width, length } of beds) {
    // Bed and curb share neither of their long vertical faces.
    b.box(0x4d3c2e, ...p(u - 0.016, 0.048, d), width - 0.032, 0.116, length, 0, a)
  }
  b.box(0x827c71, ...p(2.44, 0.068, 0.109), 4.8, 0.163, 0.071, 0, a)
  b.box(0x90897e, ...p(4.806, 0.068, 1.565), 0.068, 0.163, 2.841, 0, a)
  // Each pair of facets has a recessed join and a bright folded lip.
  // Turn the last five bays through 90 degrees to close the visible end.
  // Sky, a narrow pale reflection and ground. End the highlights
  // on each folded face; the silver mullions run straight through.
  const levels = [0.5, 0.197, 0.126, 0.097, 0.071, -0.058, -0.5]
  const intensity = [1.58, 1.06, 0.78, 1.63, 0.72, 0.59, 0.368]
  const facet = new T.PlaneGeometry(1, 1, 1, levels.length - 1)
  for (let i = 0; i < levels.length; i++) {
    facet.attributes.position.setY(i * 2, levels[i])
    facet.attributes.position.setY(i * 2 + 1, levels[i])
  }
  for (const side of [false, true]) {
    const n = side ? 5 : 12
    const angle = side ? a + Math.PI / 2 : a
    const spot = (x: number, y: number, d: number) =>
      side ? p(4.06 - d, y, 1.285 + x) : p(0.04 + x, y, 1.02 + d)
    const pitch = side ? 0.34 : 0.335,
      span = n * pitch
    b.box(0x344044, ...spot(span / 2, 1.43, 0.238), span, 1.449, 0.043, 0, angle)
    b.box(0x847f70, ...spot(span / 2, 0.36, 0.124), span, 0.74, 0.221, 0, angle)
    b.box(0x485054, ...spot(span / 2, 0.742, 0.119), span, 0.065, 0.232, 0, angle)
    b.box(0x939b99, ...spot(span / 2, 2.163, 0.129), span, 0.034, 0.259, 0, angle)
    for (let j = 0; j < n; j++) {
      const x = (j + 0.5) * pitch
      for (const s of [-1, 1]) {
        const tilt = angle + s * Math.atan2(0.195, pitch / 2)
        const width = Math.hypot(0.195, pitch / 2)
        const cx = x + s * pitch * 0.25
        const start = b.color.length
        const sky = 1 + 0.174 * Math.cos(j * 1.74 + s)
        b.add(facet, s < 0 ? 0x657b80 : 0x28434b, spot(cx, 1.46, 0.107), [width, 1.38, 1], 0, [0, tilt, 0])
        for (let i = start; i < b.color.length; i += 3) {
          const row = Math.floor((i - start) / 6)
          const v = intensity[row] * (row < 4 ? sky : 1)
          b.color[i] *= v
          b.color[i + 1] *= v
          b.color[i + 2] *= v * (row < 4 ? 1 : 0.8)
        }
      }
      b.box(0xa1aaaa, ...spot(x, 1.464, 0.014), 0.027, 1.379, 0.032, 0, angle)
      b.box(0x56564f, ...spot(j * pitch, 0.381, 0.008), 0.011, 0.698, 0.018, 0, angle)
    }
  }
  facet.dispose()
  b.box(0x838b89, ...p(4.036, 1.442, 1.16), 0.047, 1.43, 0.26, 0, a)
}

export function gates(w: World, atlas: T.Texture) {
  accessBounds(w)
  hedgeBounds(w)
  const stone = new T.MeshPhongMaterial({ vertexColors: true, shininess: 23, specular: 0x454039 })
  const transparent = new T.MeshPhongMaterial({
    vertexColors: true,
    opacity: 0.214,
    transparent: true,
    side: T.DoubleSide,
    shininess: 92,
    specular: 0xefefef,
    depthWrite: false,
  })
  transparent.forceSinglePass = true
  const sign = new T.MeshBasicMaterial({
    vertexColors: true,
    map: atlas,
    alphaTest: 0.4,
    toneMapped: false,
  })
  w.tick(() => {
    stone.emissive.setRGB(0.013, 0.012, 0.01).multiplyScalar(w.illumination)
    transparent.emissive.setRGB(0.078, 0.115, 0.133).multiplyScalar(1 - 0.823 * w.illumination)
    sign.color.setScalar(0.826 + 0.18 * w.illumination)
  })
  for (const head of [...hoods, c9]) {
    const b = new Batch(0, w.mobile, true),
      pane = new Batch(0, w.mobile, true),
      lit = new Batch(0, w.mobile, true)
    if (head === c9) lift(b, pane, lit)
    else echika(b, pane, lit, head)
    if (head.code === 'C8') shinkoScreen(b, head)
    if (head === parkStair) {
      for (const { u, d, width, length } of apronBeds) {
        b.box(0x3b3529, u, 0.076, -d, width, 0.16, length)
        for (const side of [-1, 1]) {
          b.box(0x88847a, u + (side * (width - 0.077)) / 2, 0.094, -d, 0.078, 0.194, length)
          b.box(0x928d84, u, 0.094, -d + (side * (length - 0.081)) / 2, width - 0.154, 0.194, 0.082)
        }
      }
      const { u, d } = wardPanel
      b.box(0x342a24, u, 1.237, -d, 1.311, 1.774, 0.108)
      for (const s of [-1, 1]) b.box(0x9d8e73, u + s * 0.68, 1.06, -d, 0.067, 2.128, 0.132)
      lit.sign(districts, u, 1.477, -d - 0.057, 1.3, 1.286, Math.PI)
    }
    if (head === escalators[0]) {
      b.box(0x503d2c, -2.845, 0.056, -5.69, exitHedge.width, 0.124, exitHedge.length)
      for (const side of [-1, 1]) {
        b.box(0xaaa294, -2.845, 0.074, -5.69 + side * 4.37, 1.07, 0.167, 0.104)
        b.box(0x999589, -2.845 + side * 0.48, 0.074, -5.69, 0.104, 0.167, 8.84)
      }
    }
    unprinted(lit)
    const base = b.mesh(stone)
    base.name = 'Echika/' + head.code
    base.position.set(head.x, elevation(head.x, head.z), head.z)
    base.rotation.y = head.yaw
    base.receiveShadow = true
    base.castShadow = true
    const glass = pane.mesh(transparent)
    glass.name = base.name + '/glass'
    base.add(glass, lit.mesh(sign))
    w.scene.add(base)
  }
}
