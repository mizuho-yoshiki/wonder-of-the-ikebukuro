import { monument } from './bronze.ts'
import * as T from 'three'
import { beds, boards, casework, tablet, parkBoundaryBounds } from './parkBoundary.ts'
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
  // Three separate apertures, with small vertical waste sorting cards.
  for (let i = 0; i < 3; i++) {
    const a = 22 + i * 249
    c.fillStyle = '#f7f6ef'
    c.fillRect(a, 391, 222, 356)
    const col = ['#704739', '#343b3a', '#315369'][i]
    const title = ['もえるごみ', 'びん・かん', 'ペットボトル'][i]
    for (const [j, ch] of Array.from(title).entries()) line(ch, a + 148, 448 + 48 * j, 41, col, 53)
    for (let j = 0; j < 3; j++) {
      c.fillStyle = col
      c.beginPath()
      c.arc(a + 60, 477 + j * 85, 23, 0, 2 * Math.PI)
      c.fill()
      c.fillStyle = '#fff'
      c.fillRect(a + 50, 464 + j * 85, 20, 26)
    }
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
  b.box(ink, x, 0.627, z, 1.87, 1.245, 0.605, 0, yaw)
  b.box(lip, x, 1.265, z, 1.91, 0.052, 0.631, metal, yaw)
  for (let i = 0; i < 3; i++) {
    const d = (i - 1) * 0.584
    b.box(black, x + C * d + S * 0.306, 1.018, z - S * d + C * 0.306, 0.426, 0.162, 0.029, 0, yaw)
    panel(
      g,
      x + C * d + S * 0.307,
      0.646,
      z - S * d + C * 0.307,
      0.471,
      0.504,
      i * 249 + 20,
      388,
      224,
      363,
      yaw,
    )
  }
  // Small sloping stone with a recessed tablet beside the statue.
  const u = tablet.x,
    v = tablet.z
  b.box(0xa7a69f, u, 0.353, v, 0.91, 0.706, 0.858, 0, yaw)
  const tilt = new T.Quaternion().setFromEuler(new T.Euler(0.43, yaw, 0, 'YXZ'))
  const slab = new T.BoxGeometry()
  b.add(slab, 0xbebdb8, [u, 0.755, v], [0.905, 0.32, 0.8], 0, tilt)
  b.add(slab, 0x6d6354, [u + S * 0.073, 0.913, v + C * 0.073], [0.716, 0.033, 0.595], metal, tilt)
  for (let i = -10; i <= 10; i++) {
    const t = i * 0.03
    b.add(
      slab,
      0xc5b690,
      [u + S * 0.08 + C * t, 0.931, v + C * 0.08 - S * t],
      [i === 10 ? 0.016 : 0.008, 0.006, i === 10 ? 0.37 : 0.493],
      metal,
      tilt,
    )
  }
  // Slender rails on the edges of the path between the planting strips.
  for (const [index, edge] of [
    [2, 0],
    [3, 1],
  ]) {
    let last: Point | undefined
    for (const row of beds[index]) {
      const [u, v] = row[edge]
      const p: Point = [u, v + (edge ? -0.03 : 0.07)]
      b.rod(ink, [p[0], 0.03, p[1]], [p[0], 0.877, p[1]], 0.019, metal)
      if (last) b.rod(ink, [last[0], 0.875, last[1]], [p[0], 0.875, p[1]], 0.023, metal)
      last = p
    }
  }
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
