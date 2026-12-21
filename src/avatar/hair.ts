import { initialStyle, tint, type Style } from './life/styleData'
import * as T from 'three'
import { part, pi } from './model'
import { rng } from './textures'
import { fibreMaterial, fibreU } from './filaments'
import { streetHair } from './streetHair'

const tau = pi * 2,
  smooth = T.MathUtils.smoothstep
const bell = (a: number) => Math.exp(-a * a)
const Vec = T.Vector3

// The head looks along -Z. Construct the groom in millimetres and keep the
// temples tight to the skin. Positive longitude runs toward the left ear.
function direction(a: number, t: number) {
  return new Vec(Math.sin(a) * Math.sin(t), Math.cos(t), -Math.cos(a) * Math.sin(t))
}

function scalp(n: T.Vector3, height: number) {
  const taper = Math.max(0, -n.y)
  const temple = 5.1 * bell((n.y - 0.62) / 0.35)
  return new Vec(
    n.x * (100 - 9 * taper + height + temple),
    695 + n.y * (136 + height),
    n.z * (n.z < 0 ? 122 + height + temple : 115 + height) - 4,
  )
}

// The sides clear the ears. Short hair follows the curve behind each ear
// down to the nape. A shallow widow's peak breaks up the forehead contour.
function edge(a: number) {
  const d = Math.acos(Math.cos(a))
  return (
    0.964 +
    0.034 * bell(d / 0.21) +
    0.28 * smooth(d, 0.37, 0.97) +
    0.19 * smooth(d, 0.98, 1.39) +
    0.24 * bell((d - 1.315) / 0.103) +
    0.82 * smooth(d, 1.64, 2.15) +
    0.127 * smooth(d, 2.08, 2.88) +
    0.019 * Math.sin(9 * a + 0.3) +
    0.012 * Math.cos(17 * a)
  )
}

type Shell = (u: number, v: number) => T.Vector3
function brush(p: T.Group, style: Style) {
  const positions: number[] = [],
    tangent: number[] = [],
    uv: number[] = [],
    normals: number[] = [],
    index: number[] = []
  // All curves share a single indexed surface. Smooth the normals over
  // adjacent locks; keep the fibre tangent independent of the surface.
  function patch(
    nx: number,
    ny: number,
    tile: number,
    position: Shell,
    shade: (u: number, v: number) => number,
  ) {
    const points: T.Vector3[] = []
    const start = positions.length / 3
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        const point = position(i / nx, j / ny)
        if (style.hair === 3 && tile !== 0) {
          // Let the side and nape locks fall away from the scalp, then
          // flick the tips outwards. Keep the fringe clear of the eyes.
          const fall = smooth(point.z, -94, -19) * smooth(771 - point.y, 0, 133)
          point.x *= 1 + 0.29 * fall
          point.z += 15 * fall
          point.y -= Math.min(Math.max(0, point.y - 584) * 0.8, 98 * fall)
        }
        points.push(point)
      }
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        const k = j * (nx + 1) + i,
          u = i / nx,
          v = j / ny
        const a = points[k],
          n = new Vec(a.x / 100, (a.y - 695) / 136, (a.z + 4) / 121).normalize()
        const t = points[k + (j < ny ? nx + 1 : 0)]
          .clone()
          .sub(points[k - (j ? nx + 1 : 0)])
          .normalize()
        const normal = n.addScaledVector(t, -0.67 * n.dot(t)).normalize()
        const w = shade(u, v)
        positions.push(0.001 * a.x, 0.001 * a.y, 0.001 * a.z)
        normals.push(normal.x, normal.y, normal.z)
        tangent.push(t.x * w, t.y * w, t.z * w)
        uv.push(fibreU(tile, u), 1 - v)
        if (i && j) {
          const b = start + k
          index.push(b - nx - 2, b - nx - 1, b - 1, b - 1, b - nx - 1, b)
        }
      }
  }

  // The cap uses several copies of the close-cropped strip around the
  // circumference. Root texture runs with the whorl, clear of the ears.
  for (let i = 0; i < 8; i++) {
    patch(
      8,
      13,
      0,
      (u, v) => {
        const a = ((i + u) * tau) / 8
        const t = edge(a) * v
        return scalp(direction(a + 0.51 * (1 - v) ** 3, t), 0.8 + 0.5 * Math.cos(8 * a))
      },
      (u, v) => 0.6 + 0.18 * Math.sin(pi * v) + 0.05 * Math.cos(u * 19),
    )
  }

  function finish() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(tangent, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(index)
    part(p, g, fibreMaterial(tint(style, 'dye')), 0, 0, 0)
  }
  return { patch, finish }
}

function traveler(p: T.Group, style: Style) {
  const { patch, finish } = brush(p, style)
  const crop = style.hair === 1,
    middle = style.hair === 2
  const random = rng(632010)
  const jitter = () => random() * 2 - 1
  const tuft = (path: T.Vector3[], width: number, lift: number, layer: number, steps: number) => {
    const guide = new T.CatmullRomCurve3(path)
    const fine = layer === 2
    const tile = 1 + 4 * layer + Math.floor(random() * (fine ? 3 : 4))
    const k = jitter(),
      curl = jitter(),
      sway = jitter()
    const gain = (layer === 0 ? 0.91 : 1.09) + 0.24 * jitter()
    const drift = 0.11 * jitter()
    const columns = fine ? 1 : 3
    const rows = Array.from({ length: steps + 1 }, (_, i) => {
      const v = i / steps
      const n = guide.getPoint(crop ? v * 0.86 : v).normalize()
      const t = guide.getTangent(v)
      const across = new Vec().crossVectors(t, n).normalize()
      const reach = smooth(v, 0, 0.31)
      const radius = width * (0.62 + 0.43 * Math.sin(v * 2.95) - (fine ? 0.11 : 0.52) * v ** 4)
      const wave = (k * 2.55 * Math.sin(7.2 * v + curl) + sway * (fine ? 5.9 : 3) * v) * reach
      const loft =
        reach *
        ((crop ? 0.43 : 1) * lift * (0.44 + 0.56 * Math.sin(2.67 * v)) +
          3.1 * Math.sin(v * 5 + k) +
          2.9 * Math.cos(v * 4 + curl))
      return { n, across, radius, wave, loft, reach }
    })
    patch(
      columns,
      steps,
      tile,
      (u, v) => {
        const row = rows[Math.round(v * steps)]
        const w = (u - 0.5) * row.radius
        const local = row.n
          .clone()
          .addScaledVector(row.across, (w + row.wave) / 110)
          .normalize()
        const arch = (1 - 4 * (u - 0.5) ** 2) * row.reach * (fine ? 0 : 2.4)
        const tip = v ** 4 * (2.1 + curl * 5.8)
        return scalp(local, -1.8 + row.reach * 3.2 + row.loft + arch + drift * w + tip)
      },
      (u, v) => gain * (0.61 + 0.46 * smooth(v, 0, 0.37)) * (0.9 + 0.12 * Math.sin(u * pi)),
    )
  }

  for (let layer = 0; layer < 3; layer++) {
    const fine = layer === 2
    const count = [43, 39, 55][layer]
    for (let i = 0; i < count; i++) {
      // Offset roots spread the swirl over the crown. Layers have different
      // root depths and lengths, so there is no hard horizontal edge.
      const a = 0.83 + ((tau - 1.66) * (i + 0.5 + 0.4 * jitter())) / count
      const top = layer === 0 ? 0.06 : random() * 0.48
      const behind = smooth(Math.acos(Math.cos(a)), 1.56, 2.28)
      const sign = a < pi ? 1 : -1
      const end = edge(a) + (0.165 + 0.14 * jitter()) + (fine ? 0.083 : 0) - layer * 0.017
      const run = 0.19 * jitter()
      const root = direction(a + 1.13, top).add(new Vec(-0.12 + 0.063 * run, 0, 0.17 + 0.31 * run))
      const mid = direction(a + 0.15 * sign + 0.1 + run * 0.67, 0.42 * end + top * 0.45)
      const last = direction(a + 0.065 * sign + 0.05 * jitter(), end * 0.81)
      tuft(
        [root, mid, last, direction(a + 0.095 * jitter(), end)],
        (fine ? 15 : layer ? 28 : 35) * (1 + 0.21 * jitter()),
        (layer === 0 ? 5 : layer === 1 ? 10 : 16) + 2 * jitter() + behind * 2,
        layer,
        fine ? 8 : 11,
      )
    }

    // Lift both sides away from an off-centre part. Each guide travels
    // outward over the forehead and turns down toward a different temple.
    for (const side of [1, -1]) {
      const count = (side > 0 ? 15 : 11) + (fine ? 6 : 0)
      for (let i = 0; i < count; i++) {
        const f = (i + 0.5 + 0.48 * jitter()) / count
        const wide = side === 1
        const x0 = (middle ? side * 0.014 : -0.205 + 0.085 * f) + 0.039 * jitter()
        const z0 = -0.676 + f * 0.8 + 0.061 * jitter()
        const root = new Vec(x0, Math.sqrt(1 - x0 * x0 - z0 * z0), z0)
        const longitude =
          side *
          ((middle ? 0.43 : wide ? -0.034 : 0.32) +
            (middle ? 0.99 : wide ? 1.45 : 1.08) * f +
            0.079 * jitter())
        const end =
          1.259 +
          (middle ? 0.105 : 0) +
          0.159 * Math.sin(f * pi) +
          0.315 * f ** 4 +
          0.108 * jitter() +
          (fine ? 0.084 : 0)
        const tip = direction(longitude, end)
        // Project a broad continuous sweep onto the scalp. At the part the
        // hair first grows outwards, then turns into the brow and temples.
        const control = direction(
          longitude - side * (0.157 + 0.2 * f),
          0.958 - 0.14 * f + 0.04 * jitter(),
        )
        const sweep = new T.QuadraticBezierCurve3(root, control, tip)
        const span = (fine ? 16 : layer === 0 ? 35 : 28) * (1 + 0.24 * jitter())
        const lift = (layer === 0 ? 9 : layer === 1 ? 16 : 22) + 4 * jitter() - 4 * f
        tuft(sweep.getPoints(5), span, lift, layer, fine ? 11 : 15)
      }
    }
  }
  // Short regrowth breaks up the edge of the cropped hair at both temples.
  for (let i = 0; i < 49; i++) {
    const a = (i / 48 - 0.5) * 3.43
    const t = edge(a)
    const sway = Math.sign(a + 0.21)
    tuft(
      [
        direction(a - 0.046 * sway, t - 0.45),
        direction(a, t - 0.06),
        direction(a + 0.024 * sway, t + 0.196 + 0.078 * jitter()),
      ],
      21,
      4,
      1,
      6,
    )
  }
  // Broken, overlapping arcs around the whorl and the edges of the part.
  for (let i = 0; i < 38; i++) {
    const a = (tau * i) / 38
    const at = (angle: number, r: number) => direction(angle, r).add(new Vec(-0.12, 0, 0.171))
    tuft(
      [
        at(a + 1.19, 0.084 + jitter() * 0.074),
        at(a + 0.62, 0.279),
        at(a + 0.29, 0.52),
        at(a + 0.09 * jitter(), 0.82 + 0.13 * jitter()),
      ],
      15 + 3 * jitter(),
      6.3 + 2 * jitter(),
      i % 4 ? 2 : 1,
      11,
    )
  }
  finish()
}
export function hairStyle(p: T.Group, color: T.Color, hero: boolean, id: number, style = initialStyle) {
  if (hero) traveler(p, style)
  else streetHair(p, color, id)
}
