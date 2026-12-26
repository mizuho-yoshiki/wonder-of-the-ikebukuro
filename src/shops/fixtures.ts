import * as T from 'three'
import { kitData } from './kitData.ts'
import {
  type Batch,
  type V,
  light,
  metal,
  wood,
  enamel,
  satin,
  wrapper,
  film,
  contact,
  shelfPrint,
} from './mesh.ts'
import { stockList, price, sleeve } from './packaging.ts'

type Part = keyof typeof kitData
const cache = new Map<Part, T.BufferGeometry>()
export function prototypeMesh(name: Part) {
  const cached = cache.get(name)
  if (cached) return cached
  const [n, packed] = kitData[name]
  const bytes = Uint8Array.from(atob(packed), (c) => c.charCodeAt(0))
  if (
    n > 256 ||
    bytes.length <= n * 11 ||
    (bytes.length - n * 11) % 3 ||
    bytes.subarray(n * 11).some((i) => i >= n)
  )
    throw Error('Invalid shop mesh: ' + name)
  const data = new DataView(bytes.buffer)
  const position = new T.Float32BufferAttribute(n * 3, 3)
  const normal = new T.Float32BufferAttribute(n * 3, 3)
  const uv = new T.Float32BufferAttribute(n * 2, 2)
  for (let i = 0; i < n; i++) {
    const p = i * 11
    position.setXYZ(
      i,
      data.getInt16(p, true) * 0.0001,
      data.getInt16(p + 2, true) * 0.0001,
      data.getInt16(p + 4, true) * 0.0001,
    )
    normal.setXYZ(
      i,
      data.getInt8(p + 6) / 127,
      data.getInt8(p + 7) / 127,
      data.getInt8(p + 8) / 127,
    )
    uv.setXY(i, bytes[p + 9] / 255, bytes[p + 10] / 255)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', position)
  geometry.setAttribute('normal', normal)
  geometry.setAttribute('uv', uv)
  geometry.setIndex(new T.Uint16BufferAttribute(bytes.subarray(n * 11), 1))
  cache.set(name, geometry)
  return geometry
}

const capMesh = [new T.CylinderGeometry(0.5, 0.5, 1, 8), new T.CylinderGeometry(0.5, 0.5, 1, 12)]
const patch = new T.PlaneGeometry()
// Retain the support's BRDF, including the direction of wood grain. The
// footprint fades out well before a millimetre intersects the depth buffer.
export function footShade(g: Batch, base: number, [x, y, z]: V, w: number, d: number, kind = 0) {
  g.add(
    patch,
    base,
    [x, y + 0.001, z],
    [w, d, 1],
    kind + contact,
    [-Math.PI * 0.5, 0, 0],
    [2, 2, 2044, 1020],
  )
}

// No scene nodes per item. Bake all parts of a bottle using one yaw and
// one shelf datum, including the curved printed label and the rolled lip.
export function bottle(
  g: Batch,
  item: number,
  [x, y, z]: V,
  scale = 1,
  yaw = 0,
  compact = g.mobile,
) {
  const sake = item < 6,
    can = item === 8
  const model = sake ? 'Sake' : can ? 'Coffee' : 'Juice'
  const base = prototypeMesh(compact ? `${model}Low` : model)
  const r = (sake ? 0.047 : can ? 0.034 : 0.039) * scale
  const tilt: V = [0, yaw, 0]
  g.add(
    base,
    can ? 0xcac8bf : stockList[item][2],
    [x, y, z],
    [scale, scale, scale],
    can ? metal : enamel,
    tilt,
  )
  const a = r / 0.047
  g.add(
    prototypeMesh(compact ? 'WrapLow' : 'Wrap'),
    0xffffff,
    [x, y + scale * (sake ? 0.039 : can ? 0.011 : 0.024), z],
    [a, scale * (sake ? 0.957 : can ? 0.671 : 0.689), a],
    film,
    tilt,
    sleeve(item),
  )
  if (!can) {
    const h = scale * (sake ? 0.027 : 0.018),
      top = scale * (sake ? 0.36 : 0.216)
    const cap = sake
      ? [0xb29864, 0x922420, 0xb6cbd3, 0x282528, 0xe0b574, 0x45555b][item]
      : item === 6
        ? 0x4a7335
        : 0xe7e8dc
    const w = r * 0.894
    g.add(capMesh[compact ? 0 : 1], cap, [x, y + top - h * 0.5, z], [w, h, w], sake ? metal : satin)
  }
}

// At middle distance trade the curved body and cap for a shaped facing.
// Both use the same slot, height and sleeve. The GPU uses complementary
// pixel masks for this layer and the close one, including in wet mirrors.
function outline(rings: number[][]) {
  const g = new T.BufferGeometry()
  const p = [],
    n = [],
    u = [],
    idx = []
  for (const [i, [y, r]] of rings.entries()) {
    p.push(-r, y, 0, r, y, 0)
    n.push(0, 0, 1, 0, 0, 1)
    u.push(0, y, 1, y)
    if (i) {
      const j = i * 2
      idx.push(j - 2, j - 1, j + 1, j - 2, j + 1, j)
    }
  }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2))
  g.setIndex(idx)
  return g
}
const neck = outline([
  [0, 1],
  [0.68, 1],
  [0.83, 0.41],
  [1, 0.41],
])
const bag = outline([
  [0, 0.86],
  [0.67, 1],
  [1, 0.88],
])
export function bottledStock(
  s: Display,
  item: number,
  base: V,
  scale = 1,
  yaw = 0,
  compact = false,
) {
  const can = item === 8,
    sake = item < 6
  const r = scale * (sake ? 0.047 : can ? 0.034 : 0.039)
  const h = scale * (sake ? 0.36 : can ? 0.148 : 0.216)
  const [x, y, z] = base
  if (can) s.goods.sign(sleeve(item), x, y + h / 2, z + r * 0.77, 2 * r, h, yaw, 0, shelfPrint)
  else
    s.goods.add(
      neck,
      0xf7f6ef,
      [x, y, z + r * 0.77],
      [r, h, 1],
      shelfPrint,
      [0, yaw, 0],
      sleeve(item),
    )
  bottle(s.small, item, base, scale, yaw, compact || s.small.mobile)
}

export type Display = { base: Batch; goods: Batch; small: Batch }
type Shelf = {
  x: number
  top: number
  front: number
  width: number
  count: number
  labels: number[]
  seed: number
  depth?: number
  timber?: boolean
  strip?: boolean
  compact?: boolean
}
const slot = (n: number) => {
  const j = Math.imul(n ^ 0x3d3921d7, 0x2c1b3c6d)
  return (Math.imul(j ^ (j >>> 15), 0x297a2d39) >>> 0) / 4294967296
}

export function shelfBoard(
  b: Batch,
  g: Batch,
  x: number,
  top: number,
  front: number,
  width: number,
  depth: number,
  timber = false,
  strip = true,
) {
  const board = timber ? 0x814a2e : 0xe8e4dc
  b.box(board, x, top - 0.017, front - depth * 0.5, width, 0.034, depth, timber ? wood : 0)
  b.box(timber ? 0x52362b : 0x777672, x, top - 0.024, front + 0.002, width, 0.049, 0.013, metal)
  g.box(
    timber ? 0xc49864 : 0xf2eee2,
    x,
    top - 0.022,
    front + 0.01,
    width - 0.011,
    0.039,
    0.005,
    satin,
  )
  if (strip)
    b.box(
      timber ? 0xffce88 : 0xecf6ff,
      x,
      top - 0.044,
      front - 0.041,
      width - 0.039,
      0.016,
      0.047,
      light,
    )
  return board
}

// Bottom and front are measured from the actual shelf, not the wall.
// Keep matching facings together. Leave some gaps, set others back, and
// vary the headroom between sorts of goods rather than randomising each box.
export function fillShelf(
  { base: b, goods: g, small: f }: Display,
  {
    x,
    top,
    front,
    width,
    count,
    labels,
    seed,
    depth = 0.32,
    timber = false,
    strip = true,
    compact = false,
  }: Shelf,
) {
  const board = shelfBoard(b, g, x, top, front, width, depth, timber, strip)
  const pitch = (width - 0.034) / count
  for (let j = 0; j < count; j++) {
    const pair = Math.floor(j / 2),
      item = labels[pair % labels.length]
    const key = (seed + 1) * 131 + j * 17
    const u = x + (j + 0.5 - count * 0.5) * pitch
    if (!(j % 2)) {
      const middle = j + 1 < count ? u + pitch * 0.5 : u
      const w = Math.min(0.094, pitch * 0.936)
      f.box(0x5f5951, middle, top - 0.023, front + 0.015, w + 0.006, 0.044, 0.005)
      f.sign(price(item), middle, top - 0.023, front + 0.0185, w, 0.041, 0, 0, wrapper)
    }
    const offset = slot(key + 1)
    if (j % 2 && offset < 0.082) continue
    const back = Math.min(depth * 0.25, offset > 0.8 ? 0.072 : 0.031) * slot(key)
    const tilt = (slot(key + 2) - 0.5) * 0.146
    const px = u + (slot(key + 3) - 0.5) * 0.004
    if (!compact)
      footShade(f, board, [px, top, front - 0.08 - back], pitch - 0.01, 0.145, timber ? wood : 0)
    if (item < 12 && item !== 9) {
      const radius = item === 8 ? 0.034 : 0.039
      const scale = Math.min(
        (pitch - 0.014) / (2 * radius),
        item === 8 ? 1.1 : item === 11 ? 1.035 : 1,
      )
      bottledStock(
        { base: b, goods: g, small: f },
        item,
        [px, top, front - radius * scale - 0.021 - back],
        scale,
        tilt * 2,
        compact || g.mobile,
      )
    } else if (item === 9) {
      const scale = Math.min(1.05, (pitch - 0.017) / 0.082)
      g.add(
        prototypeMesh('Milk'),
        0xffffff,
        [px, top, front - 0.07 - back],
        [scale, 1, scale],
        wrapper,
        [0, tilt, 0],
        sleeve(item),
      )
    } else if ([12, 13, 14, 15, 21, 22].includes(item)) {
      const scale = Math.min(1.07, (pitch - 0.019) / 0.132)
      const height = 0.94 + slot(key + 4) * 0.161
      g.add(
        bag,
        0xffffff,
        [px, top, front - 0.038 - back],
        [scale * 0.066, 0.196 * height, 1],
        shelfPrint,
        [0, tilt, 0],
        sleeve(item),
      )
      f.add(
        prototypeMesh('Pouch'),
        0xffffff,
        [px, top, front - 0.069 - back],
        [scale, height, 1],
        film,
        [0, tilt, 0],
        sleeve(item),
      )
    } else {
      const w = Math.min(0.139, pitch - 0.019),
        d = 0.087,
        h = [0.165, 0.148, 0.198, 0.177][item % 4]
      const z = front - d * 0.5 - 0.024 - back
      g.box(stockList[item][2], px, top + h * 0.5, z, w, h, d, 0, tilt)
      const gap = d * 0.5 + 0.00085
      g.sign(
        sleeve(item),
        px + Math.sin(tilt) * gap,
        top + h * 0.5,
        z + Math.cos(tilt) * gap,
        w - 0.004,
        h - 0.002,
        tilt,
        0,
        wrapper,
      )
    }
  }
}

// Rows too deep for the curved bottle models. The box fronts belong to
// real solids so the ends and the stepped tops survive a view down the run.
// Only the shelf-facing sides, top and front can be seen.
const carton = new T.BoxGeometry()
carton.setIndex([0, 2, 1, 2, 3, 1, 4, 6, 5, 6, 7, 5, 8, 10, 9, 10, 11, 9, 16, 18, 17, 18, 19, 17])
const cartonUV = carton.attributes.uv
for (let i = 0; i < cartonUV.count; i++) {
  if (i < 8) cartonUV.setX(i, 0.014 + 0.163 * cartonUV.getX(i))
  if (i >= 8 && i < 12) cartonUV.setY(i, 0.962 + 0.03 * cartonUV.getY(i))
}
type StockRun = Omit<Shelf, 'count'> & { height: number; pitch: number }
export function packedRow(
  { base: b, goods: g, small: f }: Display,
  { x, top, front, width, height, pitch, labels, seed, depth = 0.31, strip = false }: StockRun,
) {
  shelfBoard(b, g, x, top, front, width, depth, false, strip)
  const count = Math.max(1, Math.floor((width - 0.02) / pitch))
  const step = (width - 0.017) / count
  const run = seed % 2 ? 3 : 2
  for (let i = 0; i < count; i++) {
    const group = Math.floor(i / run)
    const item = labels[(group + seed) % labels.length]
    const key = seed * 341 + group * 11
    const h = height * (0.786 + 0.207 * slot(key))
    const u = x + (i + 0.5 - count * 0.5) * step
    const d = depth - 0.044 - 0.026 * slot(key + i + 12)
    g.add(
      carton,
      0xffffff,
      [u, top + h * 0.5, front - depth + 0.008 + d * 0.5],
      [step - 0.005, h, d],
      wrapper,
      [0, 0, 0],
      sleeve(item),
    )
    if (i % run === 0) {
      const w = Math.min(step * Math.min(run, count - i) - 0.006, 0.105)
      f.sign(
        price(item),
        u + (Math.min(run, count - i) - 1) * step * 0.5,
        top - 0.022,
        front + 0.014,
        w,
        0.036,
        0,
        0,
        wrapper,
      )
    }
  }
}
