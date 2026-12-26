import * as T from 'three'
import { type Store, type V, enamel, fabric, metal, satin, wood, wrapper } from './mesh.ts'
import { footShade } from './fixtures.ts'
import { offer } from './packaging.ts'

// Turned profiles are shared across all settings. A dish is hollow down
// to the well, allowing a low camera to see a real rim and an inner glaze.
function turn(points: number[][]) {
  const profile = points.map(([r, h]) => new T.Vector2(r, h))
  return [12, 20].map((count) => new T.LatheGeometry(profile, count))
}
const bowl = turn([
  [0.001, 0],
  [0.47, 0],
  [0.49, 0.17],
  [0.78, 0.47],
  [0.92, 0.75],
  [1, 0.976],
  [0.99, 1],
  [0.939, 1],
  [0.78, 0.56],
  [0.51, 0.28],
  [0.001, 0.247],
])
const saucer = turn([
  [0.001, 0],
  [0.57, 0],
  [0.67, 0.29],
  [0.98, 0.79],
  [1, 1],
  [0.938, 0.968],
  [0.67, 0.51],
  [0.01, 0.41],
])
const jug = turn([
  [0.01, 0],
  [0.568, 0],
  [0.85, 0.105],
  [1, 0.331],
  [0.91, 0.53],
  [0.435, 0.78],
  [0.352, 0.914],
  [0.498, 0.988],
  [0.42, 1],
  [0.31, 0.937],
])
const silver = 0xdab08b,
  ink = 0x27282b,
  cream = 0xfff5db,
  dark = 0x47302a
const oak = 0x995b32,
  cedar = 0xe5ae66
const handle = new T.TorusGeometry(0.052, 0.009, 6, 14, Math.PI)
const rim = new T.TorusGeometry(1, 0.021, 4, 24)
const volume = new T.SphereGeometry(1, 8, 6)
const bead = new T.SphereGeometry(1, 6, 4)
function bowlAt(
  s: Store,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  tint: number,
  ground: number,
) {
  footShade(s.small, ground, [x, y, z], 2.43 * r, 1.98 * r, wood)
  s.goods.add(bowl[0], tint, [x, y, z], [r, h, r], enamel)
  s.small.add(rim, tint === ink ? silver : 0x2a495b, [x, y + h, z], [r, r, r], enamel, [
    Math.PI / 2,
    0,
    0,
  ])
}
function chopsticks(s: Store, x: number, y: number, z: number) {
  const f = s.small
  f.box(0x213b41, x - 0.074, y + 0.005, z, 0.024, 0.01, 0.059, enamel, 0, 0, -0.065)
  for (const offset of [-1, 1]) {
    f.rod(
      0xd8b489,
      [x - 0.114, y + 0.016, z + offset * 0.009],
      [x + 0.102, y + 0.005, z + offset * 0.005],
      0.0045,
      wood,
    )
    f.rod(
      0x8e2518,
      [x - 0.122, y + 0.016, z + offset * 0.009],
      [x - 0.088, y + 0.015, z + offset * 0.0085],
      0.005,
      0,
    )
  }
}
function beer(s: Store, x: number, y: number, z: number) {
  const g = s.goods,
    f = s.small
  footShade(f, oak, [x, y, z], 0.186, 0.168, wood)
  g.pot(0x963f28, x, y + 0.004, z, 0.082, 0.008, 1, wood)
  g.pot(0xe9dbc2, x, y + 0.018, z, 0.053, 0.024, 0.928, enamel)
  g.pot(0xd99424, x, y + 0.093, z, 0.049, 0.143, 1.079, enamel)
  g.pot(cream, x, y + 0.18, z, 0.053, 0.035, 1, satin)
  f.add(handle, 0xeee2ce, [x + 0.045, y + 0.105, z], [1.01, 0.728, 1], enamel, [
    0,
    0,
    -Math.PI * 0.5,
  ])
  f.add(rim, 0xfcf2df, [x, y + 0.196, z], [0.054, 0.054, 0.054], enamel, [Math.PI / 2, 0, 0])
  for (let i = 0; i < 5; i++) {
    const a = 0.21 + i * 0.64
    f.rod(
      0xffce71,
      [x + 0.048 * Math.cos(a), y + 0.027, z + 0.048 * Math.sin(a)],
      [x + 0.053 * Math.cos(a), y + 0.157, z + 0.053 * Math.sin(a)],
      0.0028,
      enamel,
    )
    f.add(
      bead,
      cream,
      [x + Math.cos(2 * a) * 0.026, y + 0.196, z + 0.026 * Math.sin(2 * a)],
      [0.026, 0.009, 0.026],
      satin,
    )
  }
}
// Charcoal-grilled skewers with scallions and a small cup of dipping sauce.
function yakitori(s: Store, x: number, y: number, z: number) {
  const { goods: g, small: f } = s
  footShade(f, oak, [x, y, z], 0.496, 0.327, wood)
  g.add(saucer[0], ink, [x, y, z], [0.206, 0.041, 0.128], enamel)
  f.add(rim, 0xfae4a5, [x, y + 0.04, z], [0.204, 0.126, 0.187], enamel, [Math.PI / 2, 0, 0])
  for (let i = 0; i < 3; i++) {
    const d = z + 0.053 * (i - 1)
    f.rod(
      0xf2c484,
      [x - 0.13, y + 0.052, d - 0.016],
      [x + 0.192, y + 0.052, d + 0.017],
      0.0032,
      wood,
    )
    for (let j = 0; j < 5; j++) {
      const hit = x - 0.112 + 0.052 * j,
        at = d + (j - 2) * 0.005
      if (j === 1 || j === 3)
        f.rod(
          0xa3ac43,
          [hit - 0.019, y + 0.052, at],
          [hit + 0.019, y + 0.052, at],
          0.018,
          enamel,
          7,
        )
      else {
        const centre: V = [hit, y + 0.051, at]
        g.add(bead, i % 2 ? 0xbd5222 : 0xda8533, centre, [0.032, 0.029, 0.027], satin, [
          j * 0.844,
          0.017,
          i * 0.81,
        ])
        for (let k = 0; k < 2; k++)
          f.box(0x672c15, hit - 0.01 + k * 0.018, y + 0.077, at, 0.005, 0.003, 0.019, 0, -0.21)
      }
    }
  }
}
function edamame(s: Store, x: number, y: number, z: number) {
  bowlAt(s, x, y, z, 0.091, 0.069, cream, oak)
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.4) * 2.39996
    const r = 0.018 * Math.sqrt(i)
    s.small.add(
      volume,
      i % 2 ? 0x88a734 : 0x69962c,
      [x + Math.cos(a) * r, y + 0.063 + 0.013 * (i % 3), z + Math.sin(a) * r],
      [0.014, 0.015, 0.047],
      satin,
      [0.28, -a, 0.45],
    )
  }
}
function sake(s: Store, x: number, y: number, z: number) {
  const { goods: g, small: f } = s
  footShade(f, oak, [x, y, z], 0.156, 0.133, wood)
  g.add(jug[0], 0xced4ca, [x, y, z], [0.06, 0.191, 0.06], enamel)
  f.pot(0x252c31, x, y + 0.184, z, 0.018, 0.006, 1, enamel)
  for (let i = 0; i < 2; i++)
    f.add(
      rim,
      0x183451,
      [x, y + 0.042 + i * 0.009, z],
      [0.056 + 0.004 * i, 0.056 + 0.004 * i, 0.056 + 0.004 * i],
      enamel,
      [Math.PI / 2, 0, 0],
    )
  for (const dx of [-0.113, 0.118]) {
    bowlAt(s, x + dx, y, z + 0.047, 0.048, 0.049, 0x243b49, oak)
    f.pot(0xdbb284, x + dx, y + 0.04, z + 0.047, 0.038, 0.003, 1, enamel)
  }
}
function caddy(s: Store, x: number, y: number, z: number) {
  const { goods: g, small: f } = s
  g.box(dark, x, y + 0.02, z, 0.263, 0.04, 0.142, wood)
  g.box(0x533323, x, y + 0.137, z - 0.038, 0.243, 0.212, 0.023, wood)
  f.sign(offer(7), x, y + 0.168, z - 0.024, 0.23, 0.123, 0, 0, wrapper)
  for (const sign of [-1, 1]) {
    const u = x + 0.059 * sign
    f.pot(sign < 0 ? 0x4b2921 : 0xbb4318, u, y + 0.081, z + 0.022, 0.031, 0.082, 0.93, enamel)
    f.pot(sign < 0 ? 0xb62510 : 0xaea294, u, y + 0.13, z + 0.022, 0.032, 0.018, 0.854, satin)
    if (sign < 0) f.box(0xaf240f, u - 0.011, y + 0.139, z + 0.022, 0.075, 0.012, 0.021, satin)
    else
      for (let i = 0; i < 4; i++)
        f.pot(
          ink,
          u + 0.01 * Math.cos(i * 1.57),
          y + 0.14,
          z + 0.022 + 0.01 * Math.sin(i * 1.57),
          0.002,
          0.002,
        )
  }
}
export function pubTable(s: Store, x: number, y: number, z: number) {
  const { goods: g, small: f } = s
  const right = x > 0
  for (const dx of [-0.397, 0.397]) {
    const u = x + dx
    chopsticks(s, u, y, z + 0.218)
    // A folded towel, ceramic sauce dish and a soft shadow along the grain.
    f.rod(
      0xf5ecd4,
      [u - 0.072, y + 0.021, z + 0.294],
      [u + 0.072, y + 0.021, z + 0.294],
      0.021,
      fabric,
      9,
    )
    const a = u - (right ? 0.226 : -0.229)
    bowlAt(s, a, y, z + 0.112, 0.061, 0.037, 0xc6b69e, oak)
    f.pot(0x5a2915, a, y + 0.03, z + 0.112, 0.051, 0.003, 1, enamel)
  }
  caddy(s, x + 0.519, y, z - 0.265)
  if (right) {
    beer(s, x - 0.592, y, z - 0.106)
    beer(s, x + 0.249, y, z - 0.185)
    yakitori(s, x - 0.314, y, z - 0.041)
    edamame(s, x + 0.351, y, z)
  } else {
    sake(s, x - 0.458, y, z - 0.185)
    edamame(s, x - 0.351, y, z + 0.039)
    yakitori(s, x + 0.327, y, z - 0.024)
  }
  g.box(0x4d2919, x, y - 0.062, z + 0.374, 1.512, 0.032, 0.016, wood)
  for (const side of [-1, 1])
    f.box(0x63391f, x, y + 0.0007, z + side * 0.131, 1.49, 0.001, 0.0027, wood)
}
export function pubCounter(s: Store, x: number, y: number, z: number, i: number) {
  if (i === 0 || i === 3) caddy(s, x + 0.194, y, z - 0.294)
  if (i === -1 || i === 3) beer(s, x + 0.194, y, z)
  if (i === -3 || i === 1) sake(s, x + 0.197, y, z - 0.016)
  if (i % 2 === 0) return
  chopsticks(s, x - 0.093, y, z + 0.17)
  if (i === -1 || i === 1) yakitori(s, x - 0.124, y, z - 0.035)
  else edamame(s, x - 0.123, y, z)
}

export function noodleBar(s: Store, x: number, y: number, z: number, i: number) {
  const { goods: g, small: f } = s
  if (i !== 1 && i !== 4) {
    const glaze = i === 2 ? ink : cream
    bowlAt(s, x, y, z, 0.143, 0.118, glaze, cedar)
    g.pot(i === 2 ? 0x8f4c25 : 0xc57931, x, y + 0.092, z, 0.126, 0.012, 1, enamel, 14)
    for (let k = 0; k < (i === 2 ? 2 : 1); k++) {
      const a = x - 0.061 + k * 0.073
      const d = z - 0.033 + k * 0.094
      f.add(volume, 0xffebbe, [a, y + 0.108, d], [0.042, 0.026, 0.039], enamel)
      f.add(volume, 0xe79c18, [a, y + 0.13, d], [0.027, 0.011, 0.023], enamel)
    }
    for (let j = 0; j < 2; j++) {
      f.pot(
        0x9d5129,
        x + 0.05,
        y + 0.103 + j * 0.008,
        z - 0.051 + j * 0.031,
        0.044,
        0.009,
        1,
        satin,
        11,
      )
      f.pot(
        0xd68761,
        x + 0.05,
        y + 0.109 + j * 0.008,
        z - 0.051 + j * 0.031,
        0.036,
        0.006,
        1,
        satin,
        11,
      )
      f.box(
        0x273527,
        x - 0.07 + 0.077 * j,
        y + 0.154,
        z - 0.092,
        0.072,
        0.108,
        0.006,
        0,
        j * -0.142,
        -0.327,
        0.113,
      )
    }
    for (let k = 0; k < 11; k++) {
      const angle = k * 2.4
      f.add(
        bead,
        k % 2 ? 0x579334 : 0x8ab135,
        [
          x + 0.063 + 0.029 * Math.cos(angle),
          y + 0.111 + (k % 3) * 0.009,
          z + 0.049 + 0.031 * Math.sin(angle),
        ],
        [0.014, 0.014, 0.013],
        satin,
      )
    }
    chopsticks(s, x, y, z + 0.208)
  }
  if (i === 1 || i === 4 || i === 2) {
    const u = x + 0.215
    footShade(f, cedar, [u, y, z - 0.041], 0.139, 0.135, wood)
    g.pot(0x9cadac, u, y + 0.061, z - 0.041, 0.042, 0.122, 1.094, enamel)
    f.pot(0x597678, u, y + 0.123, z - 0.041, 0.039, 0.002, 1, enamel)
  }
}
