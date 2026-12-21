import * as T from 'three'
import { beds, boards, bronze, casework, parkBoundaryBounds } from './parkBoundary.ts'
import type { World } from './world.ts'
import type { Point } from './bounds.ts'
import { Batch, metal } from './shops/mesh.ts'
import { finish } from './fixtures.ts'

// The street side of the two end screens and the notice case are visible in
// the city's 019 / 020 and the JSCE award photographs. Compose the small
// print locally: none of the event notices or timetables are photographic.
function signs() {
  const paper = document.createElement('canvas')
  paper.width = 1536
  paper.height = 768
  const c = paper.getContext('2d')!
  c.fillStyle = '#222728'
  c.fillRect(0, 0, 1536, 768)
  function line(text: string, x: number, y: number, px: number, col: string, limit: number) {
    c.font = '600 ' + px + 'px "Noto Sans CJK JP", sans-serif'
    c.textAlign = 'center'
    c.fillStyle = col
    c.fillText(text, x, y, limit)
  }
  const g = c.createLinearGradient(0, 0, 1024, 300)
  g.addColorStop(0, '#484844')
  g.addColorStop(0.52, '#202425')
  g.addColorStop(1, '#333536')
  c.fillStyle = g
  c.fillRect(0, 0, 1024, 360)
  line('池 袋 西 口 公 園', 512, 156, 62, '#fff6d7', 900)
  line('I K E B U K U R O   N I S H I G U C H I   P A R K', 512, 234, 31, '#f4e9c8', 928)
  for (let i = 0; i < 4; i++) {
    const a = 22 + i * 249
    c.fillStyle = ['#e4eeee', '#f5efe0', '#dfebef', '#e4e4d8'][i]
    c.fillRect(a, 391, 222, 356)
    const col = ['#17736a', '#653847', '#2d6687', '#2d4446'][i]
    c.fillStyle = col
    c.fillRect(a, 391, 222, 21)
    line(['池袋西口公園', '園内のお願い', 'GLOBAL RING', 'お知らせ'][i], a + 111, 460, 31, col, 206)
    if (!i) {
      line('開園時間', a + 111, 545, 27, col, 202)
      line('5:00 – 翌 1:00', a + 111, 603, 28, col, 212)
    } else {
      c.strokeStyle = col
      c.lineWidth = 4
      for (let k = 0; k < 4; k++) {
        c.beginPath()
        c.ellipse(a + 111, 534 + k * 9, 78, 30, 0.14 * i, 0, Math.PI * 2)
        c.stroke()
      }
    }
    for (let j = 0; j < 7; j++) c.fillRect(a + 17, 635 + j * 12, j % 3 === 0 ? 129 : 188, 4)
  }
  c.fillStyle = '#5d7779'
  c.fillRect(1040, 0, 496, 768)
  c.fillStyle = '#efefdd'
  c.fillRect(1056, 13, 464, 738)
  line('池袋西口公園', 1288, 99, 54, '#1b4f56', 430)
  line('GLOBAL RING', 1288, 148, 25, '#1b4f56', 400)
  c.fillStyle = '#dce8d7'
  c.fillRect(1074, 192, 427, 385)
  c.fillStyle = '#83b583'
  c.fillRect(1100, 226, 356, 312)
  c.fillStyle = '#ede8d8'
  c.beginPath()
  c.arc(1272, 391, 142, 0, 7)
  c.fill()
  c.strokeStyle = '#b6823e'
  c.lineWidth = 17
  c.beginPath()
  c.arc(1272, 391, 105, 0, 7)
  c.stroke()
  c.fillStyle = '#558cad'
  c.beginPath()
  c.arc(1272, 391, 30, 0, 7)
  c.fill()
  c.fillStyle = '#a94832'
  c.beginPath()
  c.arc(1440, 533, 13, 0, 7)
  c.fill()
  line('東京芸術劇場　　←', 1288, 649, 38, '#184250', 408)
  line('→　　池袋駅 西口', 1288, 711, 38, '#184250', 408)
  const t = new T.CanvasTexture(paper)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}

// Hand-shaped, patinated silhouette from two oblique views. The plaque is
// deliberately blank: its inscription and the far side are not legible.
function monument(w: World) {
  const g = new T.Group()
  const { x, z, yaw } = bronze
  g.position.set(x, 0, z)
  g.rotation.y = yaw
  const slab = document.createElement('canvas')
  slab.width = slab.height = 256
  const ctx = slab.getContext('2d')!
  const dots = ctx.createImageData(256, 256)
  for (let i = 0; i < dots.data.length; i += 4) {
    const n =
      Math.sin(i * 0.464) * 13 + Math.sin(i * i * 0.716) * 27 + Math.cos((i % 1024) * 0.07) * 3
    const base = 165 + n - 48 * Math.pow(i / dots.data.length, 7)
    dots.data.set([base + 12, base + 9, base, 255], i)
  }
  ctx.putImageData(dots, 0, 0)
  const granite = new T.CanvasTexture(slab)
  granite.colorSpace = T.SRGBColorSpace
  const stone = new T.MeshStandardMaterial({ map: granite, roughness: 0.84 })
  const alloy = new T.MeshStandardMaterial({ color: 0x425f57, roughness: 0.55, metalness: 0.28 })
  const copper = new T.MeshStandardMaterial({ color: 0x42352c, roughness: 0.42, metalness: 0.25 })
  function block(
    m: T.Material,
    y: number,
    d: number,
    width: number,
    height: number,
    depth: number,
  ) {
    const q = new T.Mesh(new T.BoxGeometry(width, height, depth), m)
    q.position.set(0, y, d)
    g.add(q)
  }
  block(copper, 0.044, 0, 1.28, 0.088, 1.17)
  block(stone, 0.83, 0, 1.23, 1.56, 1.12)
  block(stone, 1.646, 0, 1.07, 0.086, 1.017)
  block(alloy, 1.73, 0, 0.98, 0.09, 0.93)
  block(copper, 1.04, 0.565, 0.171, 0.628, 0.036)
  block(copper, 1.6, -0.126, 0.42, 0.028, 0.27)
  type Vec = [number, number, number]
  const sphere = new T.SphereGeometry(1, 12, 9)
  function form(at: Vec, size: Vec, rz = 0, m = alloy) {
    const p = new T.Mesh(sphere, m)
    p.position.set(...at)
    p.scale.set(...size)
    p.rotation.z = rz
    g.add(p)
  }
  function span(a: Vec, b: Vec, lo: number, hi: number) {
    const from = new T.Vector3(...a),
      to = new T.Vector3(...b)
    const s = new T.Mesh(new T.CylinderGeometry(hi, lo, from.distanceTo(to), 11), alloy)
    s.position.lerpVectors(from, to, 0.5)
    s.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), to.sub(from).normalize())
    g.add(s)
  }
  for (const sign of [-1, 1]) {
    const foot: Vec = [sign * 0.365, 1.85, sign * 0.153]
    const knee: Vec = [sign * 0.254 - 0.038, 2.21, 0.068 + sign * 0.122]
    form(foot, [0.082, 0.059, 0.164])
    span(foot, knee, 0.047, 0.088)
    form(knee, [0.089, 0.098, 0.086])
    span(knee, [sign * 0.089 - 0.08, 2.59, 0.01], 0.088, 0.134)
  }
  form([-0.08, 2.59, 0], [0.214, 0.18, 0.148])
  span([-0.08, 2.58, 0], [0.024, 2.998, 0.02], 0.162, 0.188)
  form([0.021, 2.985, 0.01], [0.248, 0.118, 0.145])
  span([0.03, 3, 0.01], [0.065, 3.162, 0.025], 0.081, 0.074)
  form([0.07, 3.221, 0.049], [0.113, 0.151, 0.122], -0.23)
  form([0.056, 3.269, 0.014], [0.115, 0.125, 0.119], -0.23)
  form([0.1, 3.219, 0.156], [0.025, 0.038, 0.031])
  for (const s of [-1, 1]) {
    const shoulder: Vec = [s * 0.195 + 0.02, 2.984, 0.026]
    const elbow: Vec = s < 0 ? [-0.439, 2.872, 0.048] : [0.469, 3.033, 0.013]
    const hand: Vec = s < 0 ? [-0.684, 2.694, 0.164] : [0.591, 3.31, 0.019]
    form(shoulder, [0.091, 0.102, 0.091])
    span(shoulder, elbow, 0.086, 0.056)
    form(elbow, [0.059, 0.063, 0.062])
    span(elbow, hand, 0.06, 0.035)
    form(hand, [0.083, 0.041, 0.061], s < 0 ? 0.58 : 0.11)
  }
  // Small raised ornament on the outstretched hand.
  form([0.587, 3.411, 0], [0.133, 0.061, 0.056], 0.12)
  form([0.683, 3.476, 0], [0.049, 0.052, 0.045])
  form([0.523, 3.499, 0], [0.165, 0.043, 0.072], -0.68)
  w.batch(g)
}

export function parkFittings(w: World) {
  parkBoundaryBounds(w)
  const b = new Batch(0, w.mobile)
  const ink = 0x2b3031,
    lip = 0x555759,
    black = 0x15191a
  const g = new T.Group(),
    flat = new T.PlaneGeometry()
  const art = new T.MeshBasicMaterial({ map: signs() })
  const panel = (
    parent: T.Group,
    x: number,
    y: number,
    z: number,
    a: number,
    h: number,
    u: number,
    v: number,
    du: number,
    dv: number,
    yaw = 0,
  ) => {
    const geom = flat.clone(),
      uv = geom.attributes.uv
    for (let j = 0; j < uv.count; j++)
      uv.setXY(j, (u + uv.getX(j) * du) / 1536, 1 - (v + (1 - uv.getY(j)) * dv) / 768)
    const q = new T.Mesh(geom, art)
    q.position.set(x, y, z)
    q.scale.set(a, h, 1)
    q.rotation.y = yaw
    parent.add(q)
  }
  for (const [key, { x, z, yaw, width }] of Object.entries(boards)) {
    const south = key === 'south',
      c = Math.cos(yaw),
      s = Math.sin(yaw)
    const at = (u: number, d: number): Point => [x + c * u + s * d, z - s * u + c * d]
    const box = (
      color: number,
      u: number,
      y: number,
      d: number,
      ww: number,
      h: number,
      dd: number,
    ) => {
      const [px, pz] = at(u, d)
      b.box(color, px, y, pz, ww, h, dd, 0, yaw)
    }
    const obj = new T.Group()
    obj.position.set(x, 0, z)
    obj.rotation.y = yaw
    g.add(obj)
    box(ink, 0, 0.973, 0, width, 1.946, 0.281)
    box(black, 0, 0.095, 0, width + 0.019, 0.19, 0.303)
    box(lip, 0, 1.955, 0, width + 0.018, 0.03, 0.304)
    for (const side of [-1, 1]) {
      box(black, side * (width / 2 - 0.053), 0.958, 0.064, 0.081, 1.92, 0.21)
      panel(
        obj,
        side * (width / 2 + 0.011),
        1.21,
        0,
        0.237,
        0.385,
        1041,
        0,
        494,
        767,
        (side * Math.PI) / 2,
      )
    }
    const dx = south ? -1.042 : 0
    box(black, dx, 1.114, 0.15, 1.424, 0.998, 0.084)
    box(lip, dx, 1.114, 0.194, 1.387, 0.929, 0.033)
    panel(obj, dx, 1.115, 0.214, 1.31, 0.853, 0, 370, 1020, 398)
    for (const offset of [-0.347, 0.347]) box(black, dx + offset, 1.611, 0.23, 0.073, 0.063, 0.091)
    if (south) {
      box(black, 0.769, 1.062, 0.137, 2.027, 0.765, 0.182)
      panel(obj, 0.769, 1.062, 0.235, 1.996, 0.71, 0, 0, 1020, 356)
      box(lip, 0.769, 1.458, 0.196, 2.048, 0.035, 0.172)
      panel(obj, 0.938, 1.066, -0.142, 0.875, 1.346, 1041, 0, 494, 767, Math.PI)
    }
  }
  const { x, z, yaw } = casework
  const C = Math.cos(yaw),
    S = Math.sin(yaw)
  b.box(ink, x, 0.627, z, 2.03, 1.245, 0.605, 0, yaw)
  b.box(lip, x, 1.265, z, 2.05, 0.052, 0.631, metal, yaw)
  for (let i = 0; i < 4; i++) {
    const d = (i - 1.5) * 0.483
    b.box(black, x + C * d + S * 0.306, 1.018, z - S * d + C * 0.306, 0.376, 0.178, 0.029, 0, yaw)
    panel(
      g,
      x + C * d + S * 0.307,
      0.646,
      z - S * d + C * 0.307,
      0.309,
      0.504,
      i * 249 + 20,
      388,
      224,
      363,
      yaw,
    )
  }
  // The low stone pedestal alongside the bronze, and a recessed grille.
  b.box(0xaba99f, 13.18, 0.381, 26.166, 0.902, 0.762, 0.869, 0, yaw)
  for (let i = -6; i <= 6; i++)
    b.box(lip, 13.18 + C * i * 0.055, 0.77, 26.166 - S * i * 0.055, 0.031, 0.019, 0.648, 0, yaw)
  // Each section has independent kerbs and a shared soil surface.
  const soil = new T.MeshStandardMaterial({ color: 0x443931, roughness: 1, side: T.DoubleSide })
  for (const bed of beds) {
    const pts = bed.flatMap((s) => s.flatMap(([x, z]) => [x, 0.066, z]))
    const tri: number[] = []
    for (let i = 2; i < pts.length / 3; i += 2) tri.push(i - 2, i, i - 1, i - 1, i, i + 1)
    const patch = new T.BufferGeometry()
    patch.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    patch.setIndex(tri)
    patch.computeVertexNormals()
    g.add(new T.Mesh(patch, soil))
    const edge = bed.map((l) => l[0]).concat(bed.map((l) => l[1]).reverse())
    for (const [j, [x, z]] of edge.entries()) {
      const [u, v] = edge[(j + 1) % edge.length]
      const a = Math.atan2(z - v, u - x),
        len = Math.hypot(x - u, z - v)
      b.box(0x88857e, (u + x) / 2, 0.055, (v + z) / 2, len + 0.022, 0.11, 0.102, 0, a)
      b.box(0xb9b6af, (u + x) / 2, 0.112, (v + z) / 2, len + 0.036, 0.014, 0.109, 0, a)
    }
  }
  finish(w, b, 'Service wall/park perimeter')
  w.batch(g)
  w.tick(() => art.color.setScalar(1 - w.illumination * 0.41))
  monument(w)
}
