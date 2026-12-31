import * as T from 'three'
import { type Batch, metal } from './mesh.ts'
import { waste } from './lettering.ts'

// An uneven bottom, compressed top and pleats that converge on a twisted tie.
// Each sack is closed geometry, including the foot and the gathered plastic.
function sack(seed: number) {
  const p: number[] = [],
    uv: number[] = [],
    idx: number[] = [],
    n = 22
  const rings = [
    [0.71, 0],
    [0.98, 0.21],
    [0.95, 0.52],
    [0.78, 0.74],
    [0.38, 0.84],
    [0.087, 0.895],
    [0.19, 0.986],
  ]
  // Replace two front panels with the printed film. Both are part of the
  // permanent shell, so walking away never opens a hole through the bag.
  const front = 4
  const label: number[] = []
  for (let j = 0; j < rings.length; j++) {
    const [r, y] = rings[j]
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n + 0.13 * y
      const bulge = 0.084 * Math.sin(a * 3 + seed + 2 * y) + 0.061 * Math.cos(a * 5 + 6 * y + seed)
      // The adhesive paper stiffens the film across the front two folds.
      const printed = (j === 2 || j === 3) && i >= front && i <= front + 2
      const fold = bulge + (i % 2 ? 1 : -1) * (0.068 + 0.16 * y * y)
      const rad = r * (1 + (printed ? 0.18 : 1) * fold)
      p.push(
        rad * Math.cos(a) + y * y * 0.24,
        y + (j > 0 ? 0.024 * Math.sin(a * 3 + j + 1 + seed) : 0),
        rad * Math.sin(a) * 0.94,
      )
      // Give every fold, including the seam of the even-sided ring, an
      // area inside the plain white tile. Constant UVs produced dark flecks.
      uv.push(0.42 + 0.16 * (i % 2), 0.42 + (0.16 * j) / (rings.length - 1))
      if (printed) label.push(...p.slice(-3))
      if (!j || (j === 3 && (i === front || i === front + 1))) continue
      const k = (j - 1) * n + i,
        l = (j - 1) * n + ((i + 1) % n)
      idx.push(k, k + n, l, l, k + n, l + n)
    }
  }
  const base = p.length / 3
  const tip = base + 1
  p.push(0, 0, 0, 0.24, 1, 0)
  uv.push(0.5, 0.38, 0.5, 0.62)
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    idx.push(base, i, j, tip, base - n + j, base - n + i)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  // Sharp folded ridges give the gathered film alternating highlights.
  const normal = g.attributes.normal
  for (let k = 0; k < normal.count; k++) {
    const a = ((k % n) * 2 * Math.PI) / n,
      f = (k % 2 ? 1 : -1) * 0.54
    const v = new T.Vector3().fromBufferAttribute(normal, k)
    v.x += f * Math.sin(a)
    v.z -= f * Math.cos(a)
    v.normalize()
    normal.setXYZ(k, v.x, v.y, v.z)
  }
  const sticker = new T.BufferGeometry()
  sticker.setAttribute('position', new T.Float32BufferAttribute(label, 3))
  sticker.setAttribute('uv', new T.Float32BufferAttribute([1, 0, 0.5, 0, 0, 0, 1, 1, 0.5, 1, 0, 1], 2))
  sticker.setIndex([0, 3, 1, 1, 3, 4, 1, 4, 2, 2, 4, 5])
  sticker.computeVertexNormals()
  return { shell: g, sticker }
}
const sacks = [sack(0.48), sack(1.8), sack(5.2)]
export function collection(m: Batch, x: number, seed: number) {
  for (let j = 0; j < 2; j++) {
    const u = x + (j - 0.5) * 0.523,
      z = j ? 0.362 : 0.427,
      r = j ? 0.248 : 0.292,
      h = j ? 0.556 : 0.662
    const i = (seed + j) % 3
    m.add(sacks[i].shell, [0xa9afa9, 0x83888c, 0xc1c2be][i], [u, 0, z], [r, h, r])
    m.pot(0xf1dfcf, u + 0.19 * r, h * 0.895, z, 0.046, 0.032)
    m.oval(0xdcdedb, u + 0.26 * r, h * 0.953, z, 0.072, 0.035, 0.047, j ? 0.41 : -0.42)
    m.add(sacks[i].sticker, 0xfffcf3, [u, 0, z], [r, h, r], 0, [0, 0, 0], waste(2))
  }
}
// Empty bottle cases or tied delivery boxes left for collection.
export function freight(m: Batch, x: number, seed: number) {
  if (seed % 2) {
    for (let j = 0; j < 3; j++) {
      const y = 0.179 + j * 0.338,
        c = [0xa62c20, 0xcea233, 0x315449][(seed + j) % 3]
      m.box(c, x, y, 0.34, 0.583, 0.316, 0.393)
      for (const v of [-1, 1]) m.box(c, x, y + 0.142 * v, 0.34, 0.611, 0.036, 0.417)
      m.box(0x3a3230, x, y + 0.071, 0.541, 0.214, 0.054, 0.012)
      for (let i = -3; i <= 3; i++) m.box(c, x + i * 0.083, y - 0.044, 0.546, 0.017, 0.151, 0.02)
      if (j === 2)
        for (let i = 0; i < 5; i++) {
          m.pot(0x343c24, x - 0.22 + i * 0.11, y + 0.19, 0.41, 0.048, 0.095, 0.51)
          m.pot(0x264125, x - 0.22 + i * 0.11, y + 0.26, 0.41, 0.024, 0.087)
        }
    }
  } else {
    for (let i = 0; i < 7; i++) {
      m.box(
        i % 2 ? 0xbb9566 : 0x96724a,
        x,
        0.045 + i * 0.062,
        0.35,
        0.816,
        0.058,
        0.494,
        0,
        0.037 * Math.sin(i),
      )
    }
    for (const s of [-1, 1]) m.box(0xdde1d7, x + s * 0.228, 0.227, 0.349, 0.015, 0.455, 0.547)
    m.box(0xb69261, x + 0.03, 0.636, 0.348, 0.693, 0.351, 0.419)
    m.box(0x8e6d4e, x + 0.03, 0.638, 0.35, 0.086, 0.356, 0.425)
    m.sign(waste(3), x - 0.141, 0.658, 0.564, 0.124, 0.106)
  }
}
export function meter(m: Batch, x: number) {
  m.box(0x878681, x, 1.58, 0.131, 0.428, 0.644, 0.216, metal)
  m.box(0x393b3d, x, 1.623, 0.244, 0.327, 0.299, 0.024)
  m.box(0xd6ccb4, x, 1.632, 0.269, 0.252, 0.116, 0.028)
  for (let j = 0; j < 6; j++)
    m.box(j === 5 ? 0x812720 : 0x393b3d, x - 0.099 + j * 0.04, 1.641, 0.293, 0.031, 0.068, 0.018)
  for (const n of [-0.12, 0.11]) {
    m.rod(0x737574, [x + n, 0.156, 0.143], [x + n, 3.617, 0.143], 0.032)
    for (let j = 0; j < 3; j++)
      m.box(0x4d4d4f, x + n, 0.309 + 1.49 * j, 0.133, 0.115, 0.051, 0.114, metal)
  }
}
