import { initialStyle } from './life/styleData'
import * as T from 'three'
import { ball, part, pi } from './model'
import { complexion, uvForFace } from './complexion'
import { hairStyle } from './hair'

// Small curved areas with baked colour and soft relief. Both bake() and
// dressPedestrian() fold these into the existing character batches.
const paint = new T.MeshLambertMaterial({ vertexColors: true })
type Vertex = [number, number, number, T.Color]
export function surface(
  p: T.Group,
  nx: number,
  ny: number,
  point: (u: number, v: number, i: number, j: number) => Vertex,
  flip = false,
) {
  const pos: number[] = [],
    colors: number[] = [],
    tri: number[] = []
  for (let j = 0; j <= ny; j++) {
    for (let i = 0; i <= nx; i++) {
      const [x, y, z, c] = point(i / nx, j / ny, i, j)
      pos.push(x, y, z)
      colors.push(c.r, c.g, c.b)
      const a = j * (nx + 1) + i
      if (i && j) {
        const b = a - 1,
          d = a - nx - 1,
          c = d - 1
        if (flip) tri.push(c, b, d, b, a, d)
        else tri.push(c, d, b, b, d, a)
      }
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.userData.grid = [nx, ny, flip]
  geometry.setIndex(tri)
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return part(p, geometry, paint, 0, 0, 0)
}
const ridge = (v: number) => Math.exp(-v * v)
const skinFinish = new T.MeshStandardMaterial({
  map: complexion,
  vertexColors: true,
  roughness: 0.68,
  metalness: 0,
})

// Cross sections in millimetres. Forehead, eye sockets, cheekbones, bridge,
// nostrils, philtrum, lips and chin have independent depth, with space for
// the jaw to taper toward the ear instead of a constant oval of revolution.
// Height, radius, front plane, rear extent, nose, lips, keep in crowd
const skull = [
  [566, 9, 82, -48, 0, 0, 1],
  [569, 27, 98, -26, 0, 0],
  [574, 39, 106, -9, 0, 0, 1],
  [581, 49, 111, 6, 0, 0],
  [589, 57, 112, 21, 0, 0, 1],
  [596, 64, 110, 32, 0, 0],
  [601, 68, 110, 45, 0, 1, 1],
  [606, 71, 112, 53, 0, 3],
  [610, 73, 113, 61, 0, 4, 1],
  [613, 74, 112, 65, 0, 3],
  [616, 75, 113, 68, 0, 5, 1],
  [619, 76, 113, 70, 0, 4],
  [622, 77, 113, 72, 0, 2],
  [629, 80, 112, 76, 0, 1, 1],
  [636, 82, 111, 80, 1, 0],
  [640, 84, 111, 82, 5, 0, 1],
  [643, 85, 111, 83, 12, 0],
  [646, 86, 111, 84, 18, 0, 1],
  [650, 87, 111, 85, 23, 0],
  [654, 88, 111, 86, 24, 0, 1],
  [659, 89, 111, 87, 22, 0],
  [666, 90, 110, 88, 18, 0, 1],
  [674, 91, 110, 90, 14, 0],
  [681, 91, 110, 91, 11, 0, 1],
  [685, 91, 110, 92, 10, 0, 1],
  [689, 91, 110, 93, 8, 0],
  [693, 91, 110, 94, 7, 0, 1],
  [697, 91, 110, 95, 6, 0],
  [701, 91, 111, 96, 5, 0, 1],
  [706, 91, 113, 97, 5, 0],
  [712, 91, 114, 98, 4, 0, 1],
  [718, 91, 114, 98, 2, 0],
  [728, 91, 113, 98, 0, 0, 1],
  [740, 90, 112, 97, 0, 0],
  [753, 88, 109, 95, 0, 0, 1],
  [770, 85, 100, 92, 0, 0],
  [783, 79, 91, 87, 0, 0, 1],
  [803, 59, 66, 65, 0, 0, 1],
  [816, 26, 30, 31, 0, 0, 1],
  [819, 1, 1, 1, 0, 0, 1],
]
const street = skull.filter((row) => row[6] || [613, 643, 650, 689, 697, 706].includes(row[0]))
function ears(p: T.Group, side: number, hero: boolean, skin: string) {
  const shade = new T.Color(skin)
  surface(
    p,
    hero ? 18 : 8,
    hero ? 6 : 3,
    (u, v) => {
      const a = u * pi * 2
      const rim = Math.sin(v * pi)
      const ear = (1 - v) * (0.93 + 0.16 * Math.sin(a))
      const y = 0.661 + 0.033 * ear * Math.sin(a)
      const x = 0.085 + 0.021 * ridge((v - 0.24) / 0.23) + 0.009 * v + 0.003 * Math.cos(a)
      return [
        side * x,
        y,
        -0.003 + 0.019 * ear * Math.cos(a) + 0.18 * (y - 0.661),
        shade.clone().multiplyScalar(1 - 0.22 * rim - 0.45 * v),
      ]
    },
    side > 0,
  )
  if (hero) {
    ball([p, skin, side * 0.094, 0.658, -0.005, 0.02, 0.051, 0.031])
    ball([p, '#242d40', side * 0.105, 0.652, -0.013, 0.014, 0.025, 0.021])
    ball([p, '#71eaf3', side * 0.112, 0.654, -0.013, 0.004, 0.009, 0.007])
  }
}

// Curve the throat into the jaw and taper the upper ring inside the
// skull, even on a head turn. The underside stays in the collar's shade.
export function neck(chest: T.Group, skin: string, hero: boolean) {
  const sections = [
    [0.504, 0.098, 0.083, 0.012, 0.51],
    [0.543, 0.069, 0.071, 0.013, 0.6],
    [0.57, 0.06, 0.067, 0.012, 0.69],
    [0.592, 0.057, 0.066, 0.011, 0.71],
    [0.616, 0.057, 0.069, 0.008, 0.55],
    [0.637, 0.06, 0.071, 0.002, 0.49],
    [0.66, 0.056, 0.066, 0.002, 0.41],
    [0.69, 0.038, 0.048, 0.0, 0.34],
  ]
  const tint = new T.Color(skin)
  surface(chest, hero ? 24 : 10, sections.length - 1, (u, v, _i, j) => {
    const [y, w, d, z, light] = sections[j]
    const angle = u * 2 * pi
    const muscle = ridge((Math.abs(angle - pi) - 0.7 - v * 0.65) / 0.26)
    const front = Math.max(0, -Math.cos(angle))
    const r = 1 + 0.049 * muscle
    return [
      Math.sin(angle) * w * r,
      y,
      z + Math.cos(angle) * d * r,
      tint
        .clone()
        .multiplyScalar(light * (1 + 0.07 * muscle - 0.28 * front * ridge((y - 0.606) / 0.027))),
    ]
  })
}

export function portrait(
  p: T.Group,
  eyes: T.Group,
  hero: boolean,
  skin: string,
  id: number,
  ident: number,
  style = initialStyle,
) {
  const hair = new T.Color(
    hero
      ? '#221e20'
      : ['#302020', '#211c23', '#412a21', '#22232d', '#353137', '#483833', '#2b2126'][id % 7],
  )
  const silver = [0, 0, 0.31, 0.94, 0.03, 0, 0.79, 0.07, 0.41, 0.04, 0, 0.99, 0.13, 0, 0.16, 0.82][
    ident
  ]
  hair.lerp(new T.Color('#c1bdb6'), silver)
  const shape = hero ? 0 : Math.cos(id * 2.781)
  const width = [
    1, 0.96, 1.09, 0.97, 1.08, 0.91, 1.04, 0.99, 1.07, 0.96, 0.93, 1.06, 1.13, 0.92, 1.01, 1.04,
  ][ident]
  const rows = hero ? skull : street
  const nx = hero ? 66 : 36
  const uv = new Float32Array((nx + 1) * rows.length * 2)
  const map = uvForFace(ident, shape)
  const hue = hero ? 1 : 0.925 + 0.075 * Math.cos(5.1 * id)
  const face = surface(p, nx, rows.length - 1, (u, _v, i, j) => {
    const [height, radius, depth, back, nose, lip] = rows[j]
    const y = height / 1000
    // Angular density peaks over the inner canthi and nose.
    const n = 2 * u - 1
    const a = n * (1.45 + (pi - 1.45) * n * n)
    const c = Math.cos(a),
      sn = Math.sin(a)
    const jaw = ridge((height - 608) / 37)
    const rawX = -radius * sn
    const x =
      rawX *
      (1 +
        (width - 1 + 0.049 * shape) * jaw +
        (hero ? 0 : 0.026 * Math.sin(id * 3.7) * ridge((height - 663) / 29)))
    let z = (back - depth) * 0.5 - c * (depth + back) * 0.5
    let shade = 1
    if (c > 0) {
      const ax = Math.abs(rawX)
      const eye = ridge((ax - 34) / 20.5)
      const bone = ridge((ax - 49) / 26)
      const socket = eye * ridge((height - 693) / 13)
      const root = ridge((height - 650) / 9)
      const alar = ridge((ax - 14) / 6) * ridge((height - 646) / 6.8)
      const tilt = (ident % 2 ? 1 : 0.92) * 0.003
      const wing = 9 * alar - 2 * ridge((ax - 9) / 3.5) * ridge((height - 643) / 2)
      const bridge = nose * ridge(ax / (10.7 + 2 * root + 4 * ridge((height - 707) / 13)))
      const cheek = bone * (7.9 * ridge((height - 665) / 22) + 5.7 * ridge((height - 711) / 11))
      const mouth =
        lip * ridge(ax / 20) +
        1.65 * ridge(ax / 27) * ridge((height - 616) / 13) -
        1.25 * ridge(ax / 2.8) * ridge((height - 627) / 7)
      const brow = 1.8 * eye * ridge((height - 712) / 6)
      const round = 3.7 * ridge((ax - 34) / 13) * ridge((height - 693) / 6)
      const relief =
        bridge * (0.94 + 0.11 * Math.cos(ident * 2.2)) +
        wing +
        mouth * (1 - silver * 0.29) +
        cheek * (width - 0.08 * silver) +
        brow +
        round -
        (4.2 + 1.5 * silver) * socket
      z -= c * relief
      shade -=
        0.095 * socket +
        0.12 * ridge((height - 640) / 5) * ridge(ax / 16) +
        0.08 * ridge((height - 601) / 4) * ridge(ax / 19)
      shade += tilt * (x / 58)
      if (!hero) {
        // The cheek and eyelid take the shadow of the brow and temples.
        // Retain an asymmetry at the mouth away from the eyelid weights.
        const eyelid = ridge((height - 700) / 6) * eye
        const smile = ridge((height - 618) / 10) * ridge((ax - 20) / 8)
        z -= c * (1.5 * eyelid + (1.6 + shape) * smile)
        shade *=
          1 -
          0.084 * eyelid -
          0.071 * smile -
          0.09 * ridge((height - 755) / 27) * ridge((ax - 54) / 26)
      }
    }
    // Ambient occlusion from the fringe, temples and high collar.
    shade *=
      hue *
      (1 - 0.22 * ridge((height - 765) / 35) - 0.28 * ridge((height - 568) / 18)) *
      (0.68 + 0.32 * T.MathUtils.smoothstep(c, 0, 0.7))
    const [s, t] = map(rawX / 1000, y, c, radius / 1000)
    const k = (j * (nx + 1) + i) * 2
    uv[k] = s
    uv[k + 1] = t
    return [x / 1000, y, z / 1000, new T.Color(shade, shade, shade)]
  })
  face.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2))
  face.material = skinFinish
  if (!hero) face.userData.eyelids = eyes
  for (const side of [-1, 1]) ears(p, side, hero, skin)
  const start = p.children.length
  hairStyle(p, hair, hero, id, style)
  if (!hero) for (const tuft of p.children.slice(start)) tuft.userData.fibre = true
}
