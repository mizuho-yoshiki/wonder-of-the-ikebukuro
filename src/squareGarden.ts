import * as T from 'three'
import { StreetDetail } from './streetDetail.ts'
import type { Point } from './bounds.ts'
import type { World } from './world'
import { Batch, light, metal, wood } from './shops/mesh.ts'
import { brick, foliage, petals, plaque, sandstone } from './squareArt.ts'
import { islandBed, beds, lanterns, stationAt, stationOffset, gateYaw } from './west.ts'

const leaves = [0x435831, 0x667738, 0x444b21, 0x687940, 0x61722a, 0x386135]
const flowers = [0xeaa54b, 0xffebd3, 0x903c62, 0xd56d63, 0xdb89a4, 0xffcc67]
const coal = 0x2c312b

// Reuse short indexed shapes across the planting beds. Five lobes and a
// pollen centre together take the same 20 triangles as one old flower head.
function shape(points: number[], indices: number[]) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('uv', new T.BufferAttribute(new Float32Array((points.length / 3) * 2), 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
function bloom() {
  const points = [0, -0.56, 0],
    indices: number[] = []
  for (let j = 0; j < 15; j++) {
    const a = (j * Math.PI * 2) / 15,
      tip = j % 3 !== 0
    const r = tip ? 1 : 0.46
    points.push(r * Math.cos(a), tip ? 0.31 + 0.12 * Math.cos(j * 2) : 0.03, -r * Math.sin(a))
    indices.push(0, j + 1, ((j + 1) % 15) + 1)
  }
  return shape(points, indices)
}
function tips(count: number) {
  const points: number[] = [],
    indices: number[] = []
  // Two staggered rings of pointed leaves break up the outline of the hedge.
  for (let i = 0; i < count; i++) {
    const a = i * 2.4,
      c = Math.cos(a),
      s = Math.sin(a)
    const high = i % 3 === 1
    const r = high ? 0.32 : 0.74,
      h = (high ? 0.93 : 0.54) + 0.11 * Math.sin(i * 4)
    const leaf = (u: number, y: number, v: number) => points.push(u * c - v * s, y, u * s + v * c)
    leaf(r - 0.23, h - 0.34, 0)
    leaf(r, h, 0.155)
    leaf(r + 0.37, h + 0.16 * Math.cos(i * 3), 0.05)
    leaf(r, h - 0.08, -0.155)
    const k = i * 4
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3)
  }
  return shape(points, indices)
}
const crown = bloom(),
  pollen = new T.CircleGeometry(0.33, 5).rotateX(-Math.PI / 2)
const borderLow = tips(5),
  foliageLow = tips(8),
  foliageHigh = tips(17)

// Three planted figures, an eggshell and a book on a low bank of flowers.
// The municipal photograph is a model reference, never used as a texture.
function family(b: Batch, u: number, d: number) {
  const box = b.box.bind(b)
  const egg = 0xf1e9d4
  for (const [dx, size, dy] of [
    [-1.1, 0.94, 0.03],
    [1.014, 1.044, 0.08],
    [-0.386, 0.53, -0.47],
  ]) {
    const x = u + dx,
      z = d + dy,
      base = 0.69
    const cub = size < 0.6,
      book = dx < -1,
      coat = book ? 0x5b5b2f : cub ? 0x788142 : 0x525420
    const oval = (
      c: number,
      xx: number,
      y: number,
      dd: number,
      rx: number,
      ry: number,
      rz: number,
      roll = 0,
      k = foliage,
      high = false,
    ) =>
      b.oval(
        c,
        x + xx * size,
        base + y * size,
        z + dd * size,
        rx * size,
        ry * size,
        rz * size,
        roll,
        0,
        k,
        high,
      )
    b.pot(0x533f32, x, base - 0.075, z, 0.62 * size, 0.26, 0.87, 0, 12)
    oval(coat, 0, 0.77, 0, 0.642, 0.784, 0.536, 0, foliage, true)
    oval(coat, 0, 1.417, -0.03, 0.548, 0.451, 0.461, 0, foliage, true)
    for (let j = 0; j < (b.mobile ? 80 : 148); j++) {
      const a = j * 2.4,
        h = 0.16 + (1.616 * ((j * 37) % 149)) / 149
      const r = Math.max(
        Math.sqrt(Math.max(0, 1 - ((h - 0.768) / 0.74) ** 2)),
        0.87 * Math.sqrt(Math.max(0, 1 - ((h - 1.408) / 0.45) ** 2)),
      )
      const tuft = 0.118 + 0.039 * Math.sin(j * 54)
      oval(leaves[j % 6], r * 0.577 * Math.cos(a), h, r * 0.49 * Math.sin(a), tuft, 0.132, tuft, a)
    }
    for (const side of [-1, 1]) {
      oval(coat, 0.52 * side, 0.825, -0.112, 0.237, 0.524, 0.311, side * 0.26)
      oval(0x454821, side * 0.354, 1.741, -0.061, 0.313, 0.139, 0.38, side * 0.427)
      oval(0x37391e, side * 0.224, 1.466, -0.39, 0.165, 0.152, 0.113, 0, 0, true)
      oval(0xf3eed9, side * 0.224, 1.466, -0.471, 0.101, 0.099, 0.045, 0, 0, true)
      oval(0x171d12, side * 0.214, 1.468, -0.512, 0.055, 0.056, 0.026, 0, 0, true)
      oval(0xffffff, side * 0.214 + 0.019, 1.495, -0.544, 0.014, 0.014, 0.008, 0, light)
      for (let j = -1; j <= 1; j++)
        oval(0xcca35b, side * 0.245 + j * 0.064, 0.061, -0.347, 0.062, 0.072, 0.124, 0, 0)
      if (book) {
        box(
          egg,
          x + side * 0.255,
          base + 0.968,
          z - 0.634,
          0.54,
          0.59,
          0.058,
          0,
          side * 0.28,
          0,
          side * 0.203,
        )
        for (let j = 0; j < 6; j++)
          box(
            0xaa8868,
            x + side * 0.246,
            base + 0.821 + j * 0.061,
            z - 0.691,
            0.32,
            0.015,
            0.018,
            0,
            side * 0.28,
            0,
            side * 0.203,
          )
      }
    }
    oval(0xd7a053, 0, 1.286, -0.504, 0.091, 0.148, 0.102, 0, 0)
    if (cub) {
      oval(egg, 0, 0.39, -0.544, 0.67, 0.454, 0.33, 0, 0, true)
      for (let j = -2; j <= 2; j++)
        oval(egg, 0.25 * j, 0.568, -0.673 + Math.abs(j) * 0.062, 0.146, 0.231, 0.149, j * 0.27, 0)
    }
  }
  const frameZ = d - 1.125
  box(0x554039, u, 0.519, frameZ, 5.57, 0.832, 0.102, 0, 0, 0.705)
  for (let j = 0; j < 6; j++) {
    const a = u + (j - 2.5) * 0.91
    box(0x8c7257, a, 0.566, frameZ - 0.053, 0.819, 0.618, 0.036, metal, 0, 0.705)
    b.sign(plaque(j), a, 0.581, frameZ - 0.074, 0.785, 0.574, Math.PI, 0.705)
    box(coal, a, 0.248, frameZ + 0.13, 0.046, 0.486, 0.047)
    b.pot(coal, a, 0.623, d - 0.715, 0.071, 0.134)
    b.pot(0xffedb7, a, 0.695, d - 0.715, 0.062, 0.015, 1, light)
  }
}
export function shrub(b: Batch, x: number, y: number, z: number, j: number, k: number) {
  const at: [number, number, number] = [
    x + 0.082 * Math.sin(j * 7 + k),
    y + 0.075 * Math.sin(k * 5),
    z,
  ]
  const h = 0.322 + 0.093 * Math.cos(k + j * 0.59)
  b.oval(leaves[(j + k) % 6], ...at, 0.346, h, 0.321, k, 0.38 * j, foliage)
  b.add(
    b.mobile ? foliageLow : foliageHigh,
    (j + k) % 2 ? 0x94a940 : 0x758936,
    at,
    [0.331, 0.22 + h * 0.34, 0.321],
    foliage,
    [0, j * 2.365 + k, 0],
  )
}
function border(b: Batch, x: number, soil: number, z: number, j: number, offset: number) {
  const y = soil + 0.141 + 0.034 * Math.cos(j * 32)
  b.oval(leaves[j % 6], x, y, z, 0.209, 0.159, 0.207, 0.54, 0, foliage)
  b.add(b.mobile ? borderLow : foliageLow, 0x6a893a, [x, y, z], [0.21, 0.143, 0.21], foliage, [
    0,
    j * 1.34,
    0,
  ])
  for (let k = 0; k < (b.mobile ? 3 : 5); k++) {
    const t = k * 2.394 + j * 0.71
    const at: [number, number, number] = [
      x + 0.105 * Math.cos(t),
      y + 0.13 + 0.021 * Math.cos(k * 3 + j),
      z + 0.106 * Math.sin(t),
    ]
    const tilt: [number, number, number] = [0, -t, -0.56 + 0.27 * Math.sin(j + k)]
    const size: [number, number, number] = [0.063, 0.058, 0.061]
    b.add(crown, flowers[(Math.floor(j / 4) + (k % 2) + offset) % 6], at, size, petals, tilt)
    b.add(pollen, 0xf0ac28, at, size, petals, tilt)
  }
}

// Keep the taxi rank's footprint in road metres, but render the wedge in
// the plaza batch so its brick, leaves and petals share the seasonal shader.
function ridge(w: World, b: Batch) {
  const points: Point[] = islandBed.map(([u, d]) => [u - stationOffset, d])
  w.polygon(points.map(([u, d]) => stationAt(u, d)))
  const soil = new T.ShapeGeometry(new T.Shape(points.map(([x, z]) => new T.Vector2(x, -z))))
  soil.rotateX(-Math.PI / 2)
  b.add(soil, 0x392f24, [0, 0.304, 0], [1, 1, 1])
  soil.dispose()

  // Scaling each edge about the incentre keeps a uniform setback, including
  // near the narrow end where random planting used to spill over the kerb.
  let cx = 0,
    cz = 0,
    perimeter = 0
  for (let i = 0; i < 3; i++) {
    const [u, d] = points[i],
      [x, z] = points[(i + 1) % 3],
      [a, c] = points[(i + 2) % 3],
      length = Math.hypot(u - x, d - z),
      yaw = Math.atan2(d - z, x - u)
    cx += length * a
    cz += length * c
    perimeter += length
    b.box(0x926854, (u + x) / 2, 0.149, (d + z) / 2, length, 0.298, 0.126, brick, yaw)
    b.box(0xe1d5b8, (u + x) / 2, 0.326, (d + z) / 2, length, 0.079, 0.167, 0, yaw)
  }
  cx /= perimeter
  cz /= perimeter
  const [[x, z], [u, v], [a, c]] = points
  const radius = Math.abs((u - x) * (c - z) - (v - z) * (a - x)) / perimeter
  let j = 0
  for (const inset of [0.31, 0.72, 1.04]) {
    const f = 1 - inset / radius
    for (let i = 0; i < 3; i++) {
      const [start, front] = points[i],
        [end, back] = points[(i + 1) % 3],
        count = Math.ceil(Math.hypot(end - start, back - front) * f * 4)
      for (let n = 0; n < count; n++, j++) {
        const px = cx + (start - cx + ((end - start) * n) / count) * f
        const pz = cz + (front - cz + ((back - front) * n) / count) * f
        if (inset < 0.4) border(b, px, 0.304, pz, j, 0)
        else shrub(b, px, 0.438 + (inset - 0.72) * 0.57, pz, j, j % 4)
      }
    }
  }
}
// The low mass, topiary silhouettes and coping remain with the skyline.
// Only individual blades, petals and small clumps change with distance.
export function plazaBatch(mobile: boolean) {
  return new StreetDetail(
    mobile,
    (shape, size, kind) =>
      kind === petals ||
      (kind === foliage &&
        (shape === foliageLow ||
          shape === borderLow ||
          shape === foliageHigh ||
          Math.max(...size) < 0.156)),
    stationAt,
  )
}

export function garden(w: World, b: Batch) {
  ridge(w, b)
  const box = b.box.bind(b)
  for (const [x, d, len, width] of beds) {
    const owls = d > 14,
      h = owls ? 0.426 : 0.415
    w.box(...stationAt(x, d), len, width, gateYaw)
    box(owls ? 0x9c5f46 : 0xbeb2a3, x, h / 2, d, len, h, width, owls ? brick : sandstone)
    box(0x483b31, x, 0.048, d, len + 0.035, 0.117, width + 0.035)
    box(0x392f24, x, h, d, len - 0.16, 0.072, width - 0.125)
    for (const s of [-1, 1]) {
      box(0xc7b7a9, x, h, d + s * (width - 0.125) * 0.5, len + 0.036, 0.093, 0.169)
      box(0xc7b7a9, x + (len - 0.13) * 0.5 * s, h, d, 0.169, 0.093, width - 0.17)
    }
    if (owls) family(b, x, d)
    else {
      const z = d + width / 2
      // The low stone coping is segmented on both the bench and flower sides.
      for (const s of [-1, 1])
        for (let j = -4; j <= 4; j++)
          box(
            0x917f6d,
            x + (j * len) / 10,
            h + 0.047,
            d + s * (width - 0.125) * 0.5,
            0.009,
            0.003,
            0.166,
          )
      for (const sign of [-1, 1]) {
        const a = x + sign * 1.63
        for (let j = 0; j < 13; j++) {
          // Broad base and tapering live tips in the pair of clipped evergreens.
          const r = 0.754 - 0.053 * j
          const y = 0.795 + j * 0.099
          b.pot(j % 2 ? 0x608134 : 0x577438, a, y, d, r, 0.145, 1 - 0.051 / r, foliage, 14)
          const count = Math.ceil(3 + 14 * r)
          for (let k = 0; k < count; k++) {
            const t = j * 2.41 + (k * Math.PI * 2) / count
            const radius = r * (0.956 + 0.046 * Math.sin(k * 31 + j))
            const at: [number, number, number] = [
              a + radius * Math.cos(t),
              y + 0.029 * Math.cos(j + 3 * k),
              d + radius * Math.sin(t),
            ]
            const size = 0.064 + r * 0.108
            b.oval(
              [0x5a823c, 0x769637, 0x8ca545, 0x507738][(j + k) % 4],
              ...at,
              size,
              0.098,
              size,
              t,
              0,
              foliage,
            )
            if (!b.mobile || k % 2 === 0)
              b.add(
                foliageLow,
                (j + k) % 2 ? 0x97b456 : 0x87a448,
                [at[0], at[1] + 0.042, at[2]],
                [size * 1.22, 0.115, size * 1.22],
                foliage,
                [0, t, 0],
              )
          }
        }
      }
      if (x < 0) {
        // A slatted seat on four steel brackets within the original footprint.
        for (let j = 0; j < 4; j++)
          box(
            j % 2 ? 0x865a41 : 0x794833,
            x,
            0.485,
            z + 0.04 + j * 0.082,
            4.534,
            0.081,
            0.076,
            wood,
          )
        for (const offset of [-2.09, -0.71, 0.71, 2.09]) {
          const u = x + offset
          box(coal, u, 0.42, z + 0.151, 0.077, 0.05, 0.31, metal)
          box(coal, u, 0.27, z + 0.015, 0.102, 0.255, 0.043, metal)
          box(coal, u, 0.289, z + 0.147, 0.046, 0.044, 0.338, metal, 0, -0.76)
          if (!b.mobile)
            for (let j = 0; j < 4; j++)
              box(0xa89880, u, 0.525, z + 0.04 + j * 0.082, 0.015, 0.006, 0.015, metal)
        }
        w.box(...stationAt(x, z + 0.128), 4.56, 0.394, gateYaw)
      }
    }
    const count = Math.ceil(len * 4)
    for (let j = 0; j < count; j++) {
      const a = x + ((j - (count - 1) / 2) * (len - 0.49)) / (count - 1)
      // Leave the brickwork at the lantern feet exposed on the rotary side.
      const nearLamp =
        !owls && lanterns.some(([u, v]) => Math.abs(a - u) < 0.78 && Math.abs(d - v) < 0.5)
      const high = owls ? Math.abs(a - x) > 2.16 : !nearLamp
      if (high) {
        const y = h + 0.128 + 0.169 * (0.5 + 0.5 * Math.sin(j * 1.89))
        for (let k = 0; k < 4; k++) shrub(b, a, y, d - 0.31 + k * 0.209, j, k)
      }
      for (const s of [-1, 1]) {
        if (nearLamp && s > 0) continue
        const z = d + s * (width / 2 - 0.31)
        border(b, a, h, z, j, s + 1)
      }
    }
  }
  for (const [u, d] of lanterns) {
    w.box(...stationAt(u, d), 0.72, 0.72, gateYaw)
    const raised = beds.some(
      ([x, z, len, width]) => Math.abs(u - x) < len / 2 && Math.abs(d - z) < width / 2,
    )
    const base = raised ? 0.273 : 0
    box(0xa76851, u, base + 0.284, d, 0.709, 0.575, 0.709, brick)
    box(0xb09c8b, u, base + 0.572, d, 0.746, 0.043, 0.746)
    b.pot(0x594943, u, base + 0.779, d, 0.298, 0.381, 0.52, metal)
    if (raised) {
      box(0x675d51, u, 0.655, d + 0.355, 0.457, 0.209, 0.024)
      box(0xd8cfc1, u, 0.655, d + 0.371, 0.429, 0.188, 0.012)
      if (!b.mobile)
        for (const side of [-1, 1]) {
          box(0x756656, u + side * 0.19, 0.655, d + 0.377, 0.013, 0.013, 0.007)
          box(0x9a8f7d, u, 0.655 + side * 0.022, d + 0.377, 0.208 + side * 0.061, 0.013, 0.007)
        }
    }
  }
}
