import * as T from 'three'
import { finish } from './fixtures.ts'
import { elevation } from './pavement.ts'
import { Batch, metal, light } from './shops/mesh.ts'
import type { Point } from './bounds'
import type { World } from './world'

// Toshima 043 looking west along the bus street. The tenant strip is
// illustrative. Keep the middle of the sheet white for Batch's blank UV.
const sheets = new WeakMap<World, T.CanvasTexture>()
function artwork(w: World) {
  const stored = sheets.get(w)
  if (stored) return stored
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const c = canvas.getContext('2d')!
  c.fillStyle = '#fff'
  c.fillRect(0, 0, 1024, 512)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = '#bd1c36'
  c.fillRect(2, 2, 40, 508)
  c.fillStyle = '#ffda7d'
  c.font = 'bold 19px sans-serif'
  Array.from('お部屋探しは').forEach((t, i) => c.fillText(t, 22, 46 + i * 29))
  c.fillStyle = '#fff'
  c.font = 'bold 32px sans-serif'
  Array.from('ハウスメイト').forEach((t, i) => c.fillText(t, 22, 244 + i * 42))
  for (const [i, title] of ['会議室', '歯科', '貸事務所', '西口ビル'].entries()) {
    const x = 47 + (i % 2) * 36,
      y = Math.floor(i / 2) * 244 + 3
    c.fillStyle = ['#227678', '#286a96', '#854039', '#333943'][i]
    c.fillRect(x, y, 34, 238)
    c.fillStyle = '#ffe4aa'
    c.fillRect(x + 4, y + 9, 26, 4)
    c.fillStyle = '#fff'
    c.font = 'bold 26px sans-serif'
    Array.from(title).forEach((t, j) =>
      c.fillText(t, x + 17, y + 130 + (j - (title.length - 1) * 0.5) * 46),
    )
  }
  for (const [i, [bg, label, sub]] of [
    ['#286a96', '西口歯科', 'DENTAL OFFICE'],
    ['#f4fcff', '駅前クリニック', 'CLINIC'],
    ['#227678', '貸 会 議 室', 'RENTAL SPACE'],
    ['#333943', '西 口  ビ ル', 'WEST  BUILDING'],
    ['#854039', '貸 事 務 所', 'OFFICE'],
    ['#19313a', '↓　地下入口', 'UNDERGROUND'],
  ].entries()) {
    const x = i < 3 ? 128 : 588,
      y = (i % 3) * 166
    c.fillStyle = bg
    c.fillRect(x, y, 430, 158)
    c.fillStyle = i === 1 ? '#9b1c34' : '#fffdf5'
    c.font = 'bold 69px sans-serif'
    c.fillText(label, x + 215, y + 65, 392)
    c.font = 'bold 24px sans-serif'
    c.fillText(sub, x + 215, y + 127, 397)
  }
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  sheets.set(w, tex)
  return tex
}

const steel = 0xc1c8ca,
  frame = 0x363e49,
  stone = 0x898989
function board(
  b: Batch,
  i: number,
  x: number,
  y: number,
  z: number,
  width: number,
  h: number,
  yaw = 0,
) {
  b.sign([(i < 3 ? 128 : 588) * 2, (i % 3) * 332, 860, 316], x, y, z, width, h, yaw)
}

// The two runs are at different depths. From the entrance corner both
// flights are visible through the glazing between the landings.
function stairwell(b: Batch, width: number, top: number, base: number) {
  const box = b.box.bind(b),
    mid = width * 0.5
  const clear = width - 1.01,
    left = mid - clear / 2,
    right = mid + clear / 2
  const rise = (top - base) / 9
  for (const x of [left / 2, width - left / 2]) {
    box(stone, x, (base + top) / 2, -0.04, left, top - base, 0.08)
    box(frame, x < mid ? left : right, (base + top) / 2, -0.85, 0.09, top - base, 1.76)
  }
  box(0xdbebe6, mid, (top + base) / 2, -1.79, clear, top - base, 0.14, light)
  box(frame, mid, base, -0.8, clear, 0.12, 1.78)
  const run = clear - 1.35,
    dy = rise / 2,
    angle = Math.atan2(dy, run)
  for (let k = 0; k < 18; k++) {
    const dir = k % 2 === 0 ? 1 : -1
    const y = base + dy * k,
      z = dir === 1 ? -0.52 : -1.29
    const start = mid - (dir * run) / 2
    box(0x727981, mid - dir * (clear / 2 - 0.36), y, -0.896, 0.73, 0.129, 1.59)
    if (k < 16)
      box(
        0xfffadd,
        mid - dir * (clear / 2 - 0.36),
        y + dy * 2 - 0.096,
        -0.88,
        0.36,
        0.058,
        0.41,
        light,
      )
    box(0x889291, mid, y + dy / 2 - 0.09, z, Math.hypot(run, dy), 0.12, 0.79, 0, 0, 0, dir * angle)
    // Keep stringers and handrails on upper levels even without individual treads.
    if (!b.mobile || k < 8)
      for (let i = 0; i < 10; i++) {
        const t = (i + 0.5) / 10
        box(0x525963, start + dir * run * t, y + dy * t, z, run / 10 + 0.004, 0.064, 0.79)
      }
    for (const offset of [0.34, 0.61, 0.91]) {
      box(
        frame,
        mid,
        y + dy / 2 + offset,
        z + 0.391,
        Math.hypot(run, dy),
        0.039,
        0.039,
        0,
        0,
        0,
        dir * angle,
      )
      box(frame, mid - dir * (clear / 2 - 0.36), y + offset, z + 0.391, 0.73, 0.039, 0.039)
    }
    for (const t of [0, 0.5, 1])
      box(frame, start + dir * run * t, y + dy * t + 0.443, z + 0.39, 0.04, 0.943, 0.04)
    box(steel, mid, y + 0.04, 0.015, clear, 0.056, 0.089, metal)
  }
  for (let j = 0; j <= 4; j++)
    box(steel, left + (clear * j) / 4, (top + base) / 2, 0.023, 0.066, top - base, 0.123, metal)
  box(stone, mid, top - 0.14, -0.84, width, 0.28, 1.81)
  const glass = new T.Mesh(
    new T.PlaneGeometry(clear, top - base),
    new T.MeshPhongMaterial({
      color: 0x9dbaca,
      specular: 0xffffff,
      shininess: 46,
      transparent: true,
      opacity: 0.21,
      depthWrite: false,
    }),
  )
  glass.position.set(mid, (top + base) / 2, -0.014)

  glass.name = 'West corner / stair glass'
  return glass
}

function lobby(b: Batch, len: number, base: number) {
  const box = b.box.bind(b),
    mid = len * 0.5
  box(0x22272b, mid, 1.86, -1.2, len, 4, 0.12)
  for (const side of [-1, 1]) {
    box(stone, mid + side * (mid - 0.46), 1.86, -0.54, 0.92, 4, 1.1)
    box(0x504b42, mid + side * (mid - 0.91), 1.84, -0.54, 0.069, 3.62, 1.14)
    const x = mid + side * 1.71
    box(0x203135, x, 1.59, -0.37, 1.01, 2.82, 0.056)
    for (let j = 0; j < 5; j++) board(b, [3, 0, 2, 4, 3][j], x, 2.47 - j * 0.4, -0.328, 0.91, 0.344)
    box(0x35404a, mid + side * 0.584, 1.61, -0.58, 1.15, 2.81, 0.06)
    for (let j = 0; j < 3; j++)
      box(steel, mid + side * (0.024 + j * 0.57), 1.61, -0.533, 0.049, 2.8, 0.069, metal)
    box(steel, mid + side * 0.19, 1.27, -0.425, 0.034, 0.59, 0.045)
    for (const dy of [-0.25, 0.25])
      box(steel, mid + side * 0.19, 1.27 + dy, -0.492, 0.034, 0.033, 0.134)
    for (const dy of [0.33, 2.44, 2.93])
      box(steel, mid + side * 0.575, dy, -0.526, 1.17, 0.086, 0.041)
    box(0x6f888d, mid + side * 0.58, 2.677, -0.529, 0.504, 0.361, 0.038)
  }
  box(0x645f55, mid, 0.19, -0.555, len - 1.79, 0.13, 1.25)
  box(frame, mid, 3.394, -0.46, len - 1.79, base - 2.98, 1.15)
  board(b, 3, mid, 3.36, 0.13, 2.05, 0.62)
  box(0xe7e2d5, mid, 3.799, -0.305, len, 0.131, 1.99)
  box(0xfff8de, mid, 3.71, 0.44, len - 0.38, 0.05, 0.139, light)
  for (let j = 0; j < 5; j++) board(b, j % 5, 0.49, 2.65 - j * 0.36, 0.029, 0.786, 0.323)
}

function frontage(
  b: Batch,
  len: number,
  base: number,
  h: number,
  cornermost: boolean,
  side: boolean,
) {
  const box = b.box.bind(b),
    mid = len / 2
  const floors = cornermost ? 9 : 8
  const height = (h - base) / floors
  const wall = side ? 0x87898c : cornermost ? 0x99999b : 0xb0ada8
  box(wall, mid, (h + base) / 2, -0.062, len, h - base, 0.124)
  for (let i = 0; i < floors; i++) {
    const bottom = base + i * height
    box(0x545559, mid, bottom + 0.055, 0.02, len, 0.073, 0.138)
    const x = side ? len * 0.775 : cornermost ? len * 0.635 : mid
    const windows = side ? 1 : cornermost ? 3 : 5
    const width = (side ? len * 0.34 : cornermost ? len * 0.59 : len * 0.82) / windows
    const wy = bottom + height * 0.545,
      wh = side ? 0.59 : height * 0.54
    box(frame, x, wy, 0.048, windows * width + 0.12, wh + 0.13, 0.12)
    for (let j = 0; j < windows; j++) {
      const lit = !side && (j * 7 + i * 5 + (cornermost ? 3 : 0)) % 11 < 4
      const u = x + width * (j - (windows - 1) * 0.5)
      box(
        lit ? (i % 2 ? 0xffecd6 : 0xc8e4ee) : [0x3e4953, 0x49555f, 0x5b636a][(i + j) % 3],
        u,
        wy,
        0.117,
        width - 0.072,
        wh,
        0.038,
        lit ? light : 0,
      )
      if (!side && i < 6) {
        box(steel, u, wy + 0.245 * wh, 0.151, width, 0.04, 0.056, metal)
        if (lit) box(0xffffed, u, wy + 0.37 * wh, 0.15, width * 0.66, 0.032, 0.032, light)
      }
    }
    box(steel, x, wy - wh * 0.5 - 0.066, 0.143, width * windows + 0.21, 0.088, 0.13, metal)
    if (!side && i < 5 && (i === 0 || i === 2 || i === 4)) {
      box(frame, x, wy, 0.184, width * windows, 0.872, 0.135)
      board(b, (i / 2 + (cornermost ? 0 : 2)) % 5, x, wy, 0.259, width * windows - 0.07, 0.79)
    }
  }
  if (side) {
    for (const u of [0.27, 0.52, 0.958])
      box(0x717276, u * len, (base + h) / 2, 0.007, 0.018, h - base, 0.018)
    for (let i = 0; i < 7; i++) {
      const y = base + 2.35 + 3.5 * i
      box(frame, len * 0.253, y, 0.053, 1.85, 0.92, 0.155)
      board(b, [1, 2, 0, 4, 3, 0, 1][i], len * 0.253, y, 0.132, 1.76, 0.847)
    }
  } else if (cornermost) {
    for (let j = 0; j < 6; j++) {
      const y = 4.425 + 0.638 * j
      box(frame, 0.506, y, 0.33, 0.88, 0.62, 0.61)
      board(b, [0, 4, 2, 3, 1, 2][j], 0.506, y, 0.65, 0.845, 0.578)
    }
  } else {
    // Put the tenant's two vertical signs on the same building. The glazed stair
    // tower belongs to the adjoining corner block, not to Shinto Daiichi.
    const x = len * 0.179
    box(frame, x, 18.53, 0.192, 1.52, 23.11, 0.254)
    box(0xc3c0c3, x, 18.53, 0.333, 1.44, 22.94, 0.072)
    b.sign([4, 4, 80, 1016], x, 21, 0.376, 1.39, 17.31)
    for (let j = 0; j < 4; j++) board(b, [1, 4, 0, 2][j], x, 11.21 - j * 0.8, 0.38, 1.39, 0.762)
    // Service bays and the refuse enclosure occupy the middle of this
    // return. Keep both shop reveals within the depth of its existing lip.
    for (const side of [-1, 1]) {
      const x = mid + side * (mid - 1.13)
      box(frame, x, 1.805, 0.042, 1.76, 3.2, 0.05)
      box(0x566064, x, 1.607, 0.077, 1.594, 2.72, 0.03)
      for (const u of [-0.83, 0, 0.83]) box(steel, x + u, 1.58, 0.096, 0.056, 2.753, 0.066, metal)
      for (const y of [0.332, 2.833]) box(steel, x, y, 0.106, 1.68, 0.12, 0.069, metal)
      for (const u of [-0.093, 0.093]) box(steel, x + u, 1.284, 0.133, 0.035, 0.48, 0.047)
      for (const u of [-0.896, 0.896]) box(0x514f4c, x + u, 1.776, 0.094, 0.094, 3.148, 0.155)
      box(0x323338, x, 3.156, 0.113, 1.714, 0.537, 0.199)
      board(b, side === 1 ? 0 : 2, x, 3.15, 0.221, 1.649, 0.487)
      box(0xfff1dd, x, 2.879, 0.181, 1.581, 0.039, 0.057, light)
    }
    for (const u of [0.18, len - 0.18])
      box(0xa8a6a2, u, (base + h) / 2, 0.11, 0.325, h - base, 0.32)
    for (let i = 0; i < 4; i++) {
      const y = 6 + i * 6.21
      box(frame, 0.52, y, 0.82, 0.29, 5.281, 1.68)
      for (const side of [-1, 1])
        b.sign(
          [94 + (i % 2) * 72, 6 + Math.floor(i / 2) * 488, 68, 476],
          0.52 + side * 0.154,
          y,
          0.815,
          1.54,
          5.1,
          (side * Math.PI) / 2,
        )
    }
  }
}

export function westCorner(w: World, id: string, a: Point, end: Point, h: number, base: number) {
  const tower = id === '29c0a6a7'
  if (
    !base ||
    !(tower ? [30.95, 35.36, 34.61].includes(a[0]) : id === 'f8055812' && a[0] === 27.56)
  )
    return false
  const dx = end[0] - a[0],
    dz = end[1] - a[1],
    len = Math.hypot(dx, dz),
    yaw = -Math.atan2(dz, dx)
  const b = new Batch(0, w.mobile)
  let glazing: ReturnType<typeof stairwell> | undefined
  if (a[0] === 35.36) {
    const top = h - 1.34
    glazing = stairwell(b, len, top, base)
    b.box(stone, len / 2, (h + top) / 2, -0.043, len, h - top, 0.086)
    b.box(frame, len / 2, 2.787, 0.076, len, 0.671, 0.093)
    for (let j = 0; j < 4; j++)
      board(b, [3, 0, 2, 4][j], (len * (j + 0.5)) / 4, 2.787, 0.129, len / 4 - 0.045, 0.597)
  } else {
    frontage(b, len, base, h, tower, a[0] === 30.95)
    if (a[0] === 34.61) lobby(b, len, base)
  }
  b.box(0x696a6b, len / 2, h - 0.076, 0.032, len, 0.146, 0.18)
  const mesh = finish(w, b, 'West corner / ' + a[0], a, yaw, 0, artwork(w))
  if (glazing) {
    mesh.add(glazing)
    const pane = glazing.material
    w.tick(() => (pane.opacity = 0.49 - 0.33 * w.illumination))
  }
  return true
}

export function westCanopy(w: World, p: Point[], h: number) {
  const [a, e, f, r] = p
  // The short side visible from the station in 043 has a continuous white parapet.
  const yaw = Math.atan2(e[1] - a[1], a[0] - e[0])
  const len = Math.hypot(e[0] - a[0], e[1] - a[1]),
    depth = Math.hypot(r[0] - a[0], r[1] - a[1])
  const center: Point = [(a[0] + f[0]) / 2, (a[1] + f[1]) / 2]
  const y = elevation(...center),
    top = h - y
  const b = new Batch(0, w.mobile),
    box = b.box.bind(b)
  const end = len / 2 - 0.31,
    side = depth / 2 - 0.188
  box(0xb4b2ac, 0, top - 0.118, 0, len, 0.206, depth)
  box(0xd6d5ce, 0, top - 0.036, 0, len + 0.046, 0.071, depth + 0.046)
  box(0xeceae1, 0, top - 0.223, 0, len - 0.132, 0.021, depth - 0.139)
  for (const s of [-1, 1]) {
    const z = s * side
    box(0x928d84, 0, 0.495, z, 2 * end, 1, 0.15)
    box(0xf2eee2, 0, 1.026, z, 2 * end + 0.062, 0.087, 0.219)
    for (let i = 0; i < 12; i++)
      box(0xe6e4d8, ((i - 5.5) * end) / 6, 0.55, z, end / 6 - 0.014, 0.844, 0.167)
    for (const x of [-end + 0.094, 0, end - 0.094]) {
      box(0xf1eee2, x, (top + 0.81) / 2, z, 0.157, top - 1.168, 0.149)
      box(steel, x, 1.163, z, 0.178, 0.209, 0.166, metal)
      box(0xd9d6c9, x, top - 0.347, z, 0.28, 0.228, 0.186)
    }
    for (const x of [-2, 0, 2]) box(0xfff8da, x, top - 0.26, z * 0.59, 1.27, 0.048, 0.115, light)
    // Only the visible head of the flight is known. No underground link.
    b.rod(steel, [-1.24, 0.106, s * 0.837], [0.64, 0.989, s * 0.837], 0.047, metal)
    b.rod(steel, [0.64, 0.989, s * 0.837], [end - 0.176, 0.989, s * 0.837], 0.047, metal)
    for (const x of [0.7, 1.87, end - 0.2]) box(frame, x, 0.91, s * 0.887, 0.05, 0.177, 0.097)
    box(frame, 2.8, top - 0.43, s * 0.501, 0.036, 0.559, 0.039)
  }
  box(0xe2e0d6, -end, 0.515, 0, 0.17, 1.07, 2 * side)
  box(0x15191b, 0, 0.025, 0, end * 2, 0.038, side * 2)
  for (let i = 0; i < 7; i++)
    box(
      [0x999990, 0x787970, 0x65655f, 0x545149, 0x424240, 0x33312e, 0x242325][i],
      end - 0.15 - i * 0.278,
      0.051 - i * 0.0008,
      0,
      0.229,
      0.012,
      side * 2 - 0.182,
    )
  box(frame, 2.8, top - 0.811, 0, 0.073, 0.504, 1.625)
  board(b, 5, 2.844, top - 0.811, 0, 1.59, 0.468, Math.PI / 2)
  board(b, 5, 2.756, top - 0.811, 0, 1.59, 0.468, -Math.PI / 2)
  w.box(...center, 2 * end + 0.082, 2 * side + 0.177, yaw)
  finish(w, b, 'West corner / subway canopy', center, yaw, y, artwork(w))
}
