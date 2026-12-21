import { initialStyle, tint as styleColor } from './life/styleData'
import * as T from 'three'
import { ball, box, part, pi, rod, round, tube } from './model'
import { surface } from './portrait'
type Section = [number, number, number, number?, number?]

// Use fewer facets on buttons, fingers, laces and other small fittings.
const bead = new T.SphereGeometry(0.5, 6, 4)
const thread = new T.CylinderGeometry(0.5, 0.5, 1, 5)
const stitch = new T.CylinderGeometry(0.5, 0.5, 1, 5, 1, true)
const fingertip = new T.SphereGeometry(0.5, 5, 4)
const cloth = new T.MeshLambertMaterial({ vertexColors: true })
export function trimDetails(joint: T.Group, hero: boolean) {
  for (const o of joint.children) {
    if (!(o instanceof T.Mesh)) continue
    if (o.geometry.type === 'SphereGeometry' && o.scale.y < (hero ? 0.092 : 0.19))
      o.geometry = !hero && o.scale.x < 0.045 ? fingertip : bead
    if (o.geometry.type === 'CylinderGeometry' && o.scale.x < 0.058)
      o.geometry = !hero && o.scale.x < 0.024 ? stitch : thread
  }
}

const ridge = (t: number) => Math.exp(-t * t)

// Compression folds are strongest at joints. The coat's lower edge rests
// against the belt. Occlusion on the chest follows the harness and the hood.
function drape(y: number, radius: number, a: number, upper: boolean) {
  const front = -Math.cos(a)
  const across = Math.sin(a)
  const waist = upper && radius > 0.14
  const contact = waist
    ? ridge((y - 0.136) / 0.113)
    : ridge((y + 0.292) / 0.07) + 0.6 * ridge((y + 0.035) / 0.069)
  const line = y * (waist ? 55 : 67) + across * (front * 2 + 1.6)
  const folds = Math.sin(line) + 0.52 * Math.sin(line * 1.83 + 0.95 * Math.sin(3 * a))
  const warp = folds * (0.012 + 0.032 * contact) + 0.012 * Math.sin(5 * a + y * 12)
  const compression = (0.004 + 0.007 * contact) * Math.cos(2 * a + y * 9)
  let light = 0.91 + 3.4 * warp - 0.13 * contact
  if (waist) {
    const strap = ridge((Math.abs(across) - 0.71) / 0.174)
    const collar = ridge((y - 0.485) / 0.09)
    light *= 1 - 0.52 * collar
    light *= front > 0 ? 1 - 0.43 * strap : 1 - 0.56 * ridge((y - 0.27) / 0.26)
    light *= 1 - 0.39 * ridge(front / 0.28)
  } else {
    light *= 1 - 0.37 * ridge((y + 0.01) / 0.05)
    light *= 1 - 0.14 * ridge(front / 0.12)
  }
  return { warp, compression, light }
}

// Sculpt a stack of oval cross sections for sleeves, trousers and the anorak.
export function tailoring(
  parent: T.Group,
  sections: Section[],
  color: string,
  detail = true,
  fold = 0,
  segments = detail ? 16 : 8,
) {
  const positions: number[] = [],
    index: number[] = [],
    uv: number[] = [],
    shading: number[] = []
  const tint = new T.Color(color)
  let row = 0
  for (let r = 0; r < sections.length; r++) {
    if (
      !detail &&
      fold > 0 &&
      r % 2 &&
      r < sections.length - 1 &&
      !(r === sections.length - 2 && sections.at(-1)![1] < 0.01)
    )
      continue
    const [y, rx, rz, dz = 0, dx = 0] = sections[r]
    for (let i = 0; i <= segments; i++) {
      const a = (i * 2 * pi) / segments
      const crease = detail && fold ? drape(y, rx, a, sections[0][0] > -0.1) : null
      const warp =
        crease?.warp ??
        (fold
          ? fold *
            (detail ? 1 : 0.69) *
            (Math.sin(y * 72 + Math.cos(a * 3) * 2.3) * 0.024 +
              Math.sin(y * 147 + Math.sin(a * 5) * 1.9) * 0.013 +
              Math.cos(a * 11) * 0.009)
          : 0)
      const scale = 1 + warp
      positions.push(
        dx + rx * scale * Math.sin(a),
        y + (crease?.compression ?? Math.cos(a * 2 + row * 0.64) * fold * 0.004),
        dz + rz * scale * Math.cos(a),
      )
      uv.push(i / segments, r / (sections.length - 1))
      const light =
        (crease?.light ?? 0.92 + 2.8 * warp + 0.05 * Math.sin(a * 3 + 0.5)) - 0.19 * Math.exp(-r * 0.85)
      shading.push(light * tint.r, light * tint.g, light * tint.b)
      const start = row * (segments + 1) + i
      if (row && i < segments)
        index.push(start - segments - 1, start - segments, start, start, start - segments, start + 1)
    }
    row++
  }
  const geo = new T.BufferGeometry()
  geo.userData.grid = [segments, row - 1]
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setAttribute('color', new T.Float32BufferAttribute(shading, 3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  seam(geo, segments)
  return part(parent, geo, cloth, 0, 0, 0)
}

function seam(geo: T.BufferGeometry, segments: number) {
  // The back of the coat faces the camera. Weld the shading across its UV seam.
  const normals = geo.attributes.normal
  const avg = new T.Vector3(),
    other = new T.Vector3()
  for (let i = 0; i < normals.count; i += segments + 1) {
    avg
      .fromBufferAttribute(normals, i)
      .add(other.fromBufferAttribute(normals, i + segments))
      .normalize()
    normals.setXYZ(i, avg.x, avg.y, avg.z)
    normals.setXYZ(i + segments, avg.x, avg.y, avg.z)
  }
}

type Ring = [height: number, width: number, depth: number, z: number, tint: string]
// Dye the fabric while preserving the original relative brightness of its
// creases, stitching and hems. Each garment owns a fresh set of rings.
function dye(rings: Ring[], color: string, peak: string) {
  const value = (c: string) => Math.max(...new T.Color(c).toArray())
  const reference = value(peak)
  const base = new T.Color(color)
  for (const r of rings)
    r[4] =
      '#' +
      base
        .clone()
        .multiplyScalar(value(r[4]) / reference)
        .getHexString()
}
// A ring of each piece of cut cloth or leather carries its own dye. Use the
// existing shared textile map. No additional draw calls per fixture.
function loft(
  p: T.Group,
  rings: Ring[],
  count: number,
  point: (a: number, i: number, j: number, tint: T.Color) => [number, number, number, T.Color],
) {
  const colors = rings.map((r) => new T.Color(r[4]))
  const uv: number[] = []
  const g = surface(p, count, rings.length - 1, (u, v, i, j) => {
    uv.push(u, v)
    return point(u * 2 * pi, i, j, colors[j].clone())
  }).geometry
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  seam(g, count)
}
const curve = (x: number, e: number) => Math.sign(x) * Math.pow(Math.abs(x), e)

// Keep the same contact plane and ankle pivot as the shop sneakers. Raise
// only the toe of the outsole and the lining, not the sole below the heel.
export function heroBoot(foot: T.Group, side: number, style = initialStyle) {
  const rings: Ring[] = [
    [-0.1145, 0.001, 0.001, -0.028, '#281f21'],
    [-0.1145, 0.066, 0.139, -0.046, '#10131a'],
    [-0.109, 0.071, 0.145, -0.046, '#342e27'],
    [-0.096, 0.072, 0.145, -0.046, '#161821'],
    [-0.093, 0.073, 0.145, -0.046, '#806e5d'],
    [-0.08, 0.072, 0.144, -0.046, '#c0a07a'],
    [-0.078, 0.07, 0.143, -0.046, '#362223'],
    [-0.072, 0.07, 0.142, -0.046, '#261f23'],
    [-0.056, 0.069, 0.141, -0.046, '#563b2d'],
    [-0.04, 0.069, 0.134, -0.043, '#996546'],
    [-0.024, 0.067, 0.112, -0.024, '#865334'],
    [-0.003, 0.067, 0.086, -0.004, '#613c2c'],
    [0.02, 0.067, 0.08, 0.003, '#a06c40'],
    [0.031, 0.069, 0.081, 0.003, '#543326'],
    [0.038, 0.068, 0.078, 0.002, '#34272a'],
    [0.048, 0.067, 0.076, 0.003, '#201b20'],
    [0.049, 0.046, 0.053, 0.003, '#151520'],
  ]
  if (style.shoes) {
    dye(rings.slice(6), styleColor(style, 'shoes'), '#a06c40')
    rings[5][4] = style.shoes === 3 ? '#5ee7f9' : '#acb2b3'
    const trim = style.shoes === 3 ? '!#5ee7f9' : '#686979'
    for (const y of [-0.054, -0.035]) {
      rod(foot, trim, [0.069 * side, y, -0.083], [0.069 * side, y + 0.025, -0.034], 0.009)
      rod(foot, trim, [0.069 * side, y + 0.025, -0.034], [0.069 * side, y, 0.041], 0.009)
    }
  }
  loft(foot, rings, 20, (a, i, j, tint) => {
    const [y, w, d, z] = rings[j]
    const toe = Math.max(0, -Math.cos(a))
    const t = curve(Math.sin(a), 0.77)
    const x = w * t * (1 + 0.1 * toe) + side * 0.003 * toe
    const roll = toe ** 9 * 0.016 * Math.max(0, 1 - j / 16)
    const welt = j >= 8 && j <= 14 && (i === 6 || i === 14)
    return [
      x,
      y + roll,
      z + d * curve(Math.cos(a), 0.86),
      tint.multiplyScalar(welt ? 0.54 : 1 - 0.15 * Math.sin(a * 3) ** 2),
    ]
  })
  for (let i = 0; i < 3; i++) {
    const y = -0.02 + i * 0.017,
      z = -0.138 + i * 0.025
    for (const s of [-1, 1]) {
      rod(
        foot,
        style.shoes === 2 ? '#303549' : style.shoes ? '#d7dbdb' : '#d4a470',
        [s * 0.03, y, z],
        [-s * 0.027, y + 0.017, z + 0.023],
        0.006,
      )
      ball([foot, '#684c2e', s * 0.029, y, z, 0.012, 0.012, 0.011])
    }
  }
  box([foot, '#462b20', 0, -0.018, 0.092, 0.041, 0.095, 0.012])
  box([
    foot,
    style.shoes === 3 ? '!#5ee7f9' : style.shoes ? '#9e9fac' : '#da894c',
    0,
    -0.013,
    0.099,
    0.016,
    0.078,
    0.004,
  ])
  for (const y of [-0.044, 0.01]) box([foot, '#bc8d61', 0, y, 0.102, 0.031, 0.003, 0.003])
}

function harness(p: T.Group, s: number) {
  // Position the padded straps along the coat, continuing over the shoulder
  // to the point where they are stitched to the top of the satchel.
  const points: Ring[] = [
    [0.053, 0.022, 0.008, -0.114, '#39261e'],
    [0.076, 0.024, 0.011, -0.132, '#8b5737'],
    [0.134, 0.023, 0.009, -0.139, '#825339'],
    [0.228, 0.023, 0.01, -0.146, '#825339'],
    [0.282, 0.024, 0.012, -0.149, '#603920'],
    [0.299, 0.031, 0.015, -0.153, '#462c24'],
    [0.351, 0.034, 0.017, -0.159, '#955730'],
    [0.4, 0.033, 0.016, -0.16, '#a26338'],
    [0.438, 0.034, 0.017, -0.145, '#985936'],
    [0.484, 0.032, 0.018, -0.107, '#925437'],
    [0.514, 0.033, 0.018, -0.065, '#582f23'],
    [0.518, 0.032, 0.018, -0.011, '#4e322a'],
    [0.49, 0.031, 0.017, 0.071, '#603e29'],
    [0.453, 0.023, 0.015, 0.132, '#70432c'],
    [0.399, 0.022, 0.012, 0.169, '#4a3429'],
  ]
  const lateral = [
    0.209, 0.202, 0.185, 0.162, 0.155, 0.154, 0.152, 0.156, 0.161, 0.164, 0.169, 0.17, 0.17, 0.165,
    0.153,
  ]
  const patina = [0.32, 0.32, 0.25, 0.21, 0.51, 1.51, 1.17, 1.51, 0.51, 0.21, 0.25, 0.32, 0.32]
  loft(p, points, 12, (a, i, j, c) => {
    const [y, w, h, z] = points[j]
    const b = points[Math.max(j - 1, 0)],
      e = points[Math.min(j + 1, points.length - 1)]
    const norm = Math.atan2(e[3] - b[3], e[0] - b[0])
    const radius = h * curve(Math.cos(a), 0.43)
    const amount = lateral[j]
    const value = patina[i]
    return [
      s * amount + w * curve(Math.sin(a), 0.58),
      y - Math.sin(norm) * radius,
      z + Math.cos(norm) * radius + Math.max(0, Math.min(0.013, (0.455 - y) * 0.18)) * (z < 0 ? 1 : 0),
      c.multiplyScalar(value),
    ]
  })
  // Side ties fold under the arm into the pocket seam.
  const side = [
    [0.131, 0.082, 0.219],
    [0.165, 0.079, 0.196],
    [0.186, 0.075, 0.154],
    [0.217, 0.078, 0.11],
    [0.229, 0.085, 0.056],
    [0.236, 0.084, -0.008],
    [0.232, 0.076, -0.062],
    [0.204, 0.064, -0.109],
  ]
  const leather = new T.Color('#76432c')
  surface(
    p,
    side.length - 1,
    4,
    (_, v, i, j) => {
      const [x, y, z] = side[i]
      const border = [0.42, 1.36, 0.85, 1.3, 0.37][j]
      return [
        s * (x + 0.008 * Math.sin(v * pi)),
        y + (v - 0.5) * 0.045,
        z,
        leather.clone().multiplyScalar(border),
      ]
    },
    s < 0,
  )
  // Loop over the turning point so the raw end never floats over the coat.
  round([p, '#4c3025', s * 0.208, 0.061, -0.106, 0.053, 0.021, 0.026]).rotation.z = 0.22 * s
  box([p, '#c2905c', s * 0.208, 0.061, -0.119, 0.048, 0.008, 0.004]).rotation.z = 0.22 * s
  const x = s * 0.155
  const frame = '#ca9555'
  for (const t of [-1, 1]) {
    box([p, frame, x + t * 0.028, 0.292, -0.155, 0.008, 0.044, 0.01])
    box([p, frame, x, 0.292 + t * 0.021, -0.155, 0.062, 0.007, 0.01])
  }
  round([p, '#5c3423', x, 0.286, -0.151, 0.036, 0.069, 0.016])
  box([p, '#bf814e', x, 0.287, -0.16, 0.022, 0.054, 0.004])
  for (let i = 0; i < 6; i++) {
    const y = 0.322 + i * 0.017
    for (const side of [-1, 1])
      box([p, '#be8c5d', s * (0.152 + i * 0.001) + side * 0.021, y, -0.163, 0.002, 0.008, 0.002])
  }
}

function haori(p: T.Group, color: string) {
  const lining = '#1d2132',
    gold = '#d6b879'
  // A flared lower hem, wrapped obi and contrasting woven lapels.
  tailoring(
    p,
    [
      [-0.102, 0.245, 0.181],
      [-0.099, 0.26, 0.194],
      [-0.079, 0.258, 0.19],
      [-0.035, 0.256, 0.19],
      [0.062, 0.241, 0.18],
      [0.099, 0.229, 0.165],
    ],
    color,
    true,
    1,
    24,
  )
  tailoring(
    p,
    [
      [0.064, 0.243, 0.176],
      [0.078, 0.247, 0.182],
      [0.131, 0.237, 0.169],
      [0.154, 0.226, 0.159],
    ],
    lining,
    true,
    0,
    24,
  )
  for (const y of [0.081, 0.093, 0.134])
    tailoring(
      p,
      [
        [y, 0.251 - (y - 0.08) * 0.2, 0.185 - (y - 0.08) * 0.23],
        [y + 0.006, 0.25 - (y - 0.08) * 0.2, 0.184 - (y - 0.08) * 0.23],
      ],
      gold,
      true,
      0,
      24,
    )
  for (const side of [-1, 1]) {
    surface(p, 8, 14, (u, v, i) => {
      const x = side * (0.096 - 0.179 * v) + (u - 0.5) * 0.058
      const y = 0.475 - 0.33 * v
      const depth = 0.173 - 0.016 * v + 0.012 * Math.sin(Math.PI * v) - x * x * 0.86
      const c = new T.Color(i === 1 || i === 7 ? gold : i === 0 || i === 8 ? '#b08b58' : lining)
      return [
        x,
        y,
        -depth - (side === 1 ? 0.008 : 0) - 0.003 * Math.sin(u * Math.PI),
        c.multiplyScalar(0.96 + 0.12 * Math.sin(u * Math.PI)),
      ]
    })
  }
  round([p, gold, 0.025, 0.111, -0.182, 0.064, 0.042, 0.016])
  box([p, lining, 0.025, 0.111, -0.192, 0.021, 0.021, 0.006]).rotation.z = Math.PI / 4
}
function futureVest(p: T.Group) {
  // Individually stepped plates follow the chest profile. The centre seam
  // deliberately leaves a gap for the flexible blue underlayer.
  for (const side of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      const y = 0.37 - k * 0.083
      const width = 0.129 - k * 0.007
      const z = -0.167 + (k === 0 ? -0.012 : 0)
      const plate = round([
        p,
        k % 2 ? '#39495a' : '#526578',
        side * (width * 0.5 + 0.011),
        y,
        z,
        width,
        0.072,
        0.028,
      ])
      plate.rotation.set(0, side * -0.31, side * 0.24, 'YXZ')
      const x = side * 0.023,
        end = side * (width - 0.016)
      rod(
        p,
        k === 0 || k === 3 ? '!#56f4f7' : '#a2b6bf',
        [x, y - 0.026, z - 0.035],
        [end, y - 0.004, z - 0.007],
        0.007,
      )
    }
    rod(p, '#182a38', [side * 0.198, 0.218, -0.103], [side * 0.105, 0.025, -0.171], 0.043)
    rod(p, '!#68e5fa', [side * 0.195, 0.215, -0.126], [side * 0.104, 0.023, -0.194], 0.008)
  }
  tube([p, '#191d2c', 0, 0.014, 0, 0.5, 0.046, 0.38])
  round([p, '#acbfcb', 0, 0.015, -0.193, 0.113, 0.049, 0.022])
  box([p, '!#68e5fa', 0, 0.015, -0.206, 0.071, 0.008, 0.006])
}

export function jacket(p: T.Group, style = initialStyle) {
  // The two sides of the hood tuck behind the scarf. Below the neck the
  // weight of the fabric pools in the middle on top of the pack.
  const hood: Ring[] = [
    [0.329, 0.067, 0.052, 0.134, '#0d151c'],
    [0.407, 0.172, 0.094, 0.119, '#0d1b29'],
    [0.443, 0.195, 0.113, 0.103, '#142431'],
    [0.472, 0.206, 0.126, 0.094, '#1d384b'],
    [0.49, 0.203, 0.123, 0.093, '#132633'],
    [0.503, 0.193, 0.123, 0.09, '#2a4859'],
    [0.526, 0.181, 0.12, 0.085, '#1f3d54'],
    [0.554, 0.172, 0.117, 0.077, '#2b495b'],
    [0.562, 0.166, 0.117, 0.072, '#395367'],
    [0.551, 0.157, 0.101, 0.071, '#101d2b'],
    [0.525, 0.11, 0.085, 0.067, '#0a121e'],
  ]
  if (style.fabric) dye(hood, styleColor(style, 'fabric'), '#2b495b')
  if (style.coat !== 1)
    loft(p, hood, 28, (a, i, j, c) => {
      const [y, w, d, z] = hood[j]
      // Fold the front of the hood inside the collar. In a close-up the
      // raised shoulder must not peek through the lower side of the scarf.
      const front = T.MathUtils.smoothstep(-Math.cos(a), -0.26, 0.82)
      const valley = Math.max(0, Math.cos(a)) ** 4
      const s = Math.sin(a)
      const bunch = Math.cos(a * 4 + j * 0.74) + 0.5 * Math.sin(a * 7 - 0.8 * j)
      return [
        w * s,
        y - 0.034 * valley + 0.021 * s + 0.007 * bunch - 0.095 * front,
        z + d * Math.cos(a) + 0.006 * bunch + 0.032 * front,
        c.multiplyScalar(1 + 0.107 * bunch - 0.29 * valley),
      ]
    })
  // A single continuous, sloping wrap. Set the creases into the profile so
  // the nap follows the folded rims without exposed ends or intersecting rings.
  const wrap: Ring[] = [
    [0.433, 0.106, 0.101, -0.061, '#5e191e'],
    [0.447, 0.152, 0.147, -0.037, '#831519'],
    [0.46, 0.166, 0.165, -0.032, '#ad2124'],
    [0.47, 0.173, 0.17, -0.032, '#e34a31'],
    [0.482, 0.17, 0.168, -0.028, '#cc3025'],
    [0.49, 0.159, 0.16, -0.025, '#831b21'],
    [0.496, 0.161, 0.167, -0.025, '#83191b'],
    [0.504, 0.178, 0.176, -0.024, '#cc2a21'],
    [0.524, 0.185, 0.177, -0.016, '#ed3925'],
    [0.537, 0.18, 0.176, -0.014, '#a3201b'],
    [0.544, 0.17, 0.167, -0.016, '#6e181d'],
    [0.55, 0.162, 0.165, -0.013, '#971b1b'],
    [0.558, 0.164, 0.171, -0.01, '#df3727'],
    [0.57, 0.158, 0.165, -0.009, '#d45336'],
    [0.573, 0.146, 0.156, -0.008, '#b12b21'],
    [0.569, 0.12, 0.124, -0.005, '#791e22'],
    [0.553, 0.069, 0.063, 0, '#391924'],
  ]
  if (style.scarf) dye(wrap, styleColor(style, 'scarf'), '#df3727')
  loft(p, wrap, 32, (a, i, j, c) => {
    const [y, w, d, z] = wrap[j]
    const side = Math.sin(a),
      back = Math.cos(a)
    const low = j / 16
    const fold =
      0.044 * side * (0.9 - 1.55 * low) +
      0.006 * Math.sin(3 * a - 0.17 * j) +
      0.007 * Math.cos(2 * a + 0.08 * j)
    const sag = 0.024 * (1 - low) * Math.min(0, back)
    const pressure = ridge((Math.abs(side) - 0.87) / 0.17)
    const warp = 0.98 + 0.025 * Math.sin(4 * a + 0.54 * j) + 0.045 * side * low - 0.067 * pressure
    return [
      side * w * warp,
      y + fold + sag,
      z + d * back * warp,
      c.multiplyScalar(
        0.95 - 0.32 * pressure - 0.28 * ridge((back - 1) / 0.65) + 0.08 * Math.sin(6 * a + 0.47 * j),
      ),
    ]
  })
  if (style.coat) {
    for (const side of [-1, 1]) harness(p, side)
    if (style.coat === 1) haori(p, styleColor(style, 'fabric'))
    else futureVest(p)
    return
  }
  // Sewn welts, waterproof zip and the exposed pull under the scarf.
  const stops = [
    [0.411, -0.176],
    [0.366, -0.178],
    [0.29, -0.168],
    [0.213, -0.159],
    [0.15, -0.16],
    [0.094, -0.17],
    [0.023, -0.184],
    [-0.045, -0.186],
  ]
  const shade = [
    '#10202d',
    '#486073',
    '#1a2937',
    '#977865',
    '#deba88',
    '#775849',
    '#172736',
    '#344e5e',
    '#0b141c',
  ]
  surface(p, 8, stops.length - 1, (_, v, i, j) => {
    const [y, z] = stops[j]
    return [
      [-0.022, -0.017, -0.013, -0.004, 0, 0.004, 0.013, 0.017, 0.022][i] + 0.002 * Math.sin(10 * v),
      y,
      z + (0.01 * Math.abs(i - 4)) / 4,
      new T.Color(shade[i]),
    ]
  })
  round([p, '#69472f', 0, 0.404, -0.181, 0.028, 0.023, 0.014])
  rod(p, '#d3a26e', [0, 0.401, -0.19], [0.013, 0.362, -0.193], 0.009)
  box([p, '#281f1d', 0.016, 0.352, -0.194, 0.014, 0.036, 0.009]).rotation.z = 0.21
  for (const s of [-1, 1]) {
    harness(p, s)
    rod(p, '#0a1b27', [s * 0.166, 0.212, -0.117], [s * 0.072, 0.082, -0.163], 0.024)
    rod(p, '#2a5166', [s * 0.166, 0.218, -0.124], [s * 0.066, 0.091, -0.167], 0.014)
    rod(p, '#466071', [s * 0.105, 0.121, -0.159], [s * 0.075, 0.081, -0.169], 0.005)
    rod(p, '#be8f49', [s * 0.166, 0.216, -0.131], [s * 0.158, 0.182, -0.143], 0.007)
  }
}

export function satchel(p: T.Group, style = initialStyle) {
  // Welt, flap and gusset share a continuous skin. Keep the map on the
  // left, and clear the charm mounted on the right buckle in the shop.
  const pack: Ring[] = [
    [0.038, 0.018, 0.019, 0.211, '#1d1720'],
    [0.042, 0.124, 0.073, 0.214, '#35222a'],
    [0.052, 0.155, 0.084, 0.216, '#472622'],
    [0.075, 0.168, 0.089, 0.215, '#713a27'],
    [0.089, 0.169, 0.094, 0.214, '#955638'],
    [0.119, 0.167, 0.094, 0.212, '#83432a'],
    [0.167, 0.166, 0.091, 0.211, '#a35b35'],
    [0.215, 0.162, 0.087, 0.209, '#6a3623'],
    [0.231, 0.161, 0.085, 0.209, '#3f221f'],
    [0.238, 0.166, 0.104, 0.213, '#391d1b'],
    [0.249, 0.176, 0.111, 0.214, '#66301f'],
    [0.254, 0.18, 0.116, 0.215, '#c37c41'],
    [0.262, 0.18, 0.117, 0.215, '#895132'],
    [0.304, 0.178, 0.117, 0.215, '#915333'],
    [0.357, 0.177, 0.116, 0.213, '#a56238'],
    [0.39, 0.172, 0.112, 0.212, '#95542f'],
    [0.414, 0.169, 0.103, 0.21, '#af6e46'],
    [0.425, 0.166, 0.092, 0.206, '#b37c4a'],
    [0.434, 0.152, 0.076, 0.2, '#663421'],
    [0.445, 0.126, 0.053, 0.187, '#4b2724'],
    [0.447, 0.005, 0.002, 0.185, '#301721'],
  ]
  if (style.bag) dye(pack, styleColor(style, 'bag'), '#995531')
  loft(p, pack, 36, (a, i, j, tint) => {
    const [y, w, d, z] = pack[j]
    const side = curve(Math.sin(a), 0.42),
      back = curve(Math.cos(a), 0.47)
    const crease = Math.sin(4 * a + 0.59 * j) * 0.0022 + 0.0014 * Math.cos(6 * a - 0.64 * j)
    const x = w * side
    const sag = 0.011 * side * side * ridge((y - 0.244) / 0.059) - 0.004 * Math.sin(2 * a + 0.25 * j)
    const underBelt = ridge((Math.abs(x) - 0.108) / 0.029)
    const underClock = ridge(x / 0.065) * ridge((y - 0.34) / 0.066)
    const corner = ridge((Math.abs(side) - 0.94) / 0.034)
    const light =
      (0.81 + 0.19 * back + 0.16 * corner + crease * 30) *
      (1 - 0.46 * underBelt) *
      (1 - 0.4 * underClock)
    return [x + side * crease, y + sag, z + d * back + crease, tint.multiplyScalar(light)]
  })
  const pocket: Ring[] = [
    [0.063, 0.09, 0.012, 0.288, '#271a21'],
    [0.071, 0.133, 0.018, 0.295, '#471f19'],
    [0.083, 0.146, 0.023, 0.304, '#8e512f'],
    [0.127, 0.152, 0.025, 0.306, '#aa6239'],
    [0.147, 0.151, 0.022, 0.302, '#7d4023'],
    [0.154, 0.149, 0.021, 0.301, '#331d21'],
    [0.161, 0.154, 0.026, 0.31, '#592d1b'],
    [0.166, 0.156, 0.03, 0.311, '#cd7a3f'],
    [0.175, 0.155, 0.03, 0.312, '#9d5631'],
    [0.202, 0.154, 0.03, 0.307, '#b36b43'],
    [0.212, 0.15, 0.026, 0.304, '#82472b'],
    [0.217, 0.135, 0.015, 0.296, '#5c3322'],
    [0.215, 0.022, 0.002, 0.285, '#381f1b'],
  ]
  if (style.bag) dye(pocket, styleColor(style, 'bag'), '#995531')
  loft(p, pocket, 24, (a, i, j, tint) => {
    const [y, w, d, z] = pocket[j]
    const x = w * curve(Math.sin(a), 0.43)
    const pull = ridge((Math.abs(x) - 0.108) / 0.028)
    return [
      x,
      y + 0.006 * Math.sin(a) ** 2,
      z + d * curve(Math.cos(a), 0.55) - 0.0035 * pull,
      tint.multiplyScalar(1 - 0.46 * pull),
    ]
  })
  // Carry loop spanning the gusset, with the underside in deep shadow.
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.027
    const y = (u: number) => 0.427 + 0.036 * Math.cos(u * 19)
    rod(p, '#4d2b1f', [x - 0.0135, y(x - 0.0135), 0.227], [x + 0.0135, y(x + 0.0135), 0.227], 0.021)
  }
  const brass = '#cd9952'
  for (const s of [-1, 1]) {
    round([p, '#532f21', s * 0.174, 0.184, 0.21, 0.064, 0.156, 0.108])
    round([p, '#85482e', s * 0.18, 0.193, 0.221, 0.06, 0.14, 0.104])
    round([p, '#42201c', s * 0.184, 0.225, 0.222, 0.057, 0.049, 0.113])
    round([p, '#a8633d', s * 0.186, 0.231, 0.222, 0.058, 0.047, 0.118])
    box([p, '#b88343', s * 0.215, 0.224, 0.225, 0.005, 0.013, 0.015])
    const x = s * 0.109
    // The buckle has a dark leather tongue, a rolled metal rim, and pins.
    const belt: Ring[] = [
      [0.141, 0.011, 0.006, 0.336, '#362221'],
      [0.148, 0.016, 0.009, 0.345, '#875133'],
      [0.165, 0.018, 0.009, 0.352, '#c78950'],
      [0.191, 0.018, 0.009, 0.352, '#a66333'],
      [0.211, 0.018, 0.008, 0.348, '#8b5029'],
      [0.222, 0.02, 0.008, 0.345, '#73391f'],
      [0.233, 0.021, 0.008, 0.347, '#cb7e36'],
      [0.25, 0.021, 0.01, 0.344, '#bc6d2c'],
      [0.31, 0.021, 0.01, 0.341, '#b36931'],
      [0.366, 0.021, 0.011, 0.338, '#b77542'],
      [0.403, 0.022, 0.01, 0.321, '#c98950'],
      [0.421, 0.022, 0.009, 0.296, '#824323'],
      [0.435, 0.022, 0.008, 0.278, '#865236'],
      [0.442, 0.021, 0.008, 0.248, '#b87542'],
      [0.431, 0.021, 0.008, 0.2, '#55311f'],
    ]
    loft(p, belt, 10, (a, i, j, c) => {
      const [y, w, d, z] = belt[j]
      const q = curve(Math.sin(a), 0.65)
      return [
        x + w * q,
        y,
        z + d * curve(Math.cos(a), 0.58),
        c.multiplyScalar(Math.abs(q) > 0.92 ? 0.32 : 1.03),
      ]
    })
    for (const q of [-1, 1]) {
      box([p, brass, x + q * 0.022, 0.225, 0.356, 0.006, 0.046, 0.012])
      box([p, q === 1 ? '#ecc078' : brass, x, 0.225 + q * 0.02, 0.356, 0.046, 0.006, 0.012])
    }
    rod(p, '#d7ac62', [x, 0.236, 0.354], [x, 0.245, 0.367], 0.006)
    box([p, '#502b21', x, 0.173, 0.36, 0.047, 0.021, 0.008])
    box([p, '#a26339', x, 0.176, 0.364, 0.046, 0.013, 0.005])
    for (let i = 0; i < 5; i++)
      box([p, '#311e1a', x, 0.263 + i * 0.023, 0.355 - 0.001 * i, 0.005, 0.006, 0.002])
    for (let i = 0; i < 8; i++)
      box([p, '#dba56b', x + s * 0.012, 0.267 + i * 0.016, 0.355 - 0.00085 * i, 0.002, 0.008, 0.001])
    ball([p, brass, x, 0.11, 0.327, 0.016, 0.016, 0.009])
    box([p, '!#47ebff', s * 0.037, 0.125, 0.331, 0.047, 0.005, 0.005])
  }
  for (let i = -4; i <= 4; i++) {
    box([p, '#e4ac73', 0.017 * i, 0.264, 0.335, 0.008, 0.002, 0.002])
    box([p, '#d39b67', 0.017 * i, 0.176, 0.343, 0.008, 0.002, 0.002])
  }
  // Recessed dark enamel face, two raised bezels, brass five-minute marks.
  part(p, new T.CylinderGeometry(0.071, 0.071, 0.025, 32), '#48281e', 0, 0.343, 0.33).rotation.x = pi / 2
  part(p, new T.CylinderGeometry(0.062, 0.062, 0.011, 32), '#16232b', 0, 0.343, 0.346).rotation.x =
    pi / 2
  for (const [r, w, c] of [
    [0.066, 0.005, brass],
    [0.061, 0.002, '#6c4729'],
    [0.051, 0.0025, '!#65eeff'],
  ] as const)
    part(p, new T.TorusGeometry(r, w, 5, 28), c, 0, 0.343, 0.352)
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6
    box([
      p,
      '#d8b57b',
      0.056 * Math.sin(a),
      0.343 + 0.056 * Math.cos(a),
      0.353,
      0.0028,
      i % 3 === 0 ? 0.008 : 0.004,
      0.002,
    ]).rotation.z = -a
  }
  rod(p, '!#ccffff', [0, 0.343, 0.354], [0.012, 0.383, 0.354], 0.005)
  rod(p, '!#ccffff', [0, 0.343, 0.354], [-0.024, 0.345, 0.354], 0.005)
  ball([p, brass, 0, 0.343, 0.357, 0.011, 0.011, 0.006])
}

const wool = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
export function scarf(p: T.Group, style = initialStyle) {
  // Folded wool with a dark selvedge, a pair of stripes near the hem and a
  // scalloped edge. Update the existing vertex buffer as the loose end sways.
  const lengths = [
    0, 0.063, 0.12, 0.18, 0.25, 0.32, 0.39, 0.46, 0.53, 0.6, 0.67, 0.735, 0.79, 0.833, 0.85, 0.867,
    0.889, 0.901, 0.916, 0.936, 0.97, 0.984, 1,
  ]
  const columns = [-0.5, -0.47, -0.405, -0.31, -0.19, -0.11, 0.02, 0.12, 0.22, 0.34, 0.415, 0.47, 0.5]
  const rows = lengths.length,
    cols = columns.length
  const vertices = new T.BufferAttribute(new Float32Array(rows * cols * 3), 3).setUsage(
    T.DynamicDrawUsage,
  )
  const colors: number[] = [],
    indices: number[] = []
  const red = new T.Color(styleColor(style, 'scarf')),
    border = new T.Color('#ffad6d')
  const rib = [0.35, 1.3, 0.88, 1.16, 0.98, 0.76, 0.82, 1.26, 0.88, 1.06, 0.84, 1.34, 0.3]
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const k = j * cols + i
      if (i && j) indices.push(k - cols - 1, k - cols, k, k - cols - 1, k, k - 1)
      const dyed = red.clone().lerp(border, j === 14 ? 0.54 : j === 17 ? 0.32 : 0)
      dyed.multiplyScalar(
        rib[i] * (0.85 + 0.11 * Math.sin(j * 0.78 + i * 0.62)) * (j === rows - 1 ? 0.55 : 1),
      )
      dyed.toArray(colors, k * 3)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', vertices)
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(indices)
  g.boundingSphere = new T.Sphere(new T.Vector3(-0.31, 0.37, 0.43), 0.67)
  part(p, g, wool, 0, 0, 0)
  return (t: number, power: number, sprint: number) => {
    const wind = power * (0.6 + 0.4 * sprint)
    for (let j = 0; j < rows; j++) {
      const u = lengths[j]
      const wave = t * (3.1 + wind * 1.6) - u * 5
      const ripple = Math.sin(wave) * u
      const x = -0.101 - 0.213 * Math.sin(1.72 * u) - 0.084 * wind * u + 0.031 * ripple
      const y =
        0.546 -
        0.467 * u ** 1.6 +
        0.037 * Math.sin(2 * pi * u) +
        wind * 0.292 * u * u +
        0.047 * wind * ripple
      const z = 0.114 + 0.398 * u - 0.119 * u * u + 0.245 * u * wind + 0.036 * Math.cos(wave) * u
      const twist = 0.53 + 0.31 * Math.cos(wave * 0.77) + 0.12 * wind
      for (let i = 0; i < cols; i++) {
        const v = columns[i],
          r = 0.127 * v * (1 - 0.08 * u)
        const fold = 0.009 * Math.sin(v * 10 + u * 6) + 0.006 * Math.cos(v * 17 - u * 4)
        vertices.setXYZ(
          j * cols + i,
          x + r * Math.cos(twist) - fold * Math.sin(twist),
          y + r * (u - 0.54) * 0.77 + 0.024 * v * v + (j === rows - 1 ? 0.007 * Math.sin(i * 7) : 0),
          z + r * Math.sin(twist) + fold * Math.cos(twist),
        )
      }
    }
    vertices.needsUpdate = true
    g.computeVertexNormals()
  }
}
